// Playwright smoke test against a local build. No user saves are required.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const page = await browser.newPage({ hasTouch:true, locale:'ko-KR', viewport:{width:390,height:844} })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = fn => fn.name === 'frame' ? 0 : raf(fn)
    })
    await page.goto(new URL('#play',process.argv[2] || 'http://localhost:8000/').href)
    const ready = () => page.waitForSelector('#loading',{ state:'hidden', timeout:45000 })
    const selected = () => page.locator('#graphics [aria-pressed=true]').getAttribute('data-quality')
    await ready()
    assert.equal(await selected(),'medium')
    await page.evaluate(() => {
      const cell=buildCells[0]
      deploy(cell.x,cell.y);confirmPlacement();$('go').click();gameFrame(.1)
      if(state!=='live')throw Error('Unable to start')
    })
    await page.tap('#soundButton')
    const time = await page.evaluate(() => clock)
    await page.tap('[data-quality=low]')
    assert.equal(await selected(),'low')
    assert.equal(await page.evaluate(() => {gameFrame(.2);return clock}),time)
    await page.tap('#soundClose')
    assert.ok(await page.evaluate(() => {gameFrame(.2);return clock})>time)
    await page.reload()
    await ready()
    assert.equal(await selected(),'low')
    await page.setViewportSize({width:844,height:390})
    await page.tap('#soundButton')
    await page.tap('[data-quality=high]')
    await page.tap('#soundClose')
    await page.setViewportSize({width:1280,height:850})
    assert.equal(await selected(),'high')
    // Check a real mirrored pixel below the platform's contact line. A test
    // silhouette distinguishes reflection from an unrelated background glow.
    const reflection=await page.evaluate(() => {
      switchView(false);catalog(0,75);drawScene(.05)
      const red=()=>{
        c=ctx;c.setTransform(1.5,0,0,1.5,0,0)
        c.clearRect(0,0,1000,667)
        lighting.exhibit(500,493,0,'#000000',()=>{
          c.fillStyle='#ff0000';c.fillRect(460,410,80,82)
        },false)
        return [...ctx.getImageData(750,759,1,1).data]
      }
      const high=red()
      document.querySelector('[data-quality=low]').click()
      const low=red()
      document.querySelector('[data-quality=high]').click()
      drawScene(.04)
      choose(75);drawScene(.02)
      return { high,low,outgoing:document.querySelectorAll('.outgoing').length }
    })
    assert.ok(reflection.high[0]>200 && reflection.high[3]>60)
    assert.deepEqual(reflection.low,[0,0,0,0])
    assert.equal(reflection.outgoing,1)
    await page.waitForSelector('.outgoing',{state:'detached',timeout:2500})
    // The reflection has to move with the monster and stay behind the road.
    assert.ok(await page.evaluate(() => {
      switchView(true);setup(11,1,11);state='pause'
      const u=spawn(11,440);u.vel=12
      c=bc
      const surface=()=>{
        c.setTransform(1.6,0,0,1.6,0,0)
        c.clearRect(0,0,960,540);lighting.water(bg,1,true)
        return bc.getImageData(640,241,130,86).data
      }
      const a=surface()
      u.x+=125
      const b=surface()
      const changed=a.reduce((n,v,i)=>n+(Math.abs(v-b[i])>25),0)
      return changed>100
    }))
    // Verify that drawing effects is read-only, even with a boss, a charging
    // enemy, attack effects, a fusion-capable device and an ultimate together.
    await page.evaluate(() => {
      setup(15,1,11)
      const cell=buildCells[2]
      deploy(cell.x,cell.y);confirmPlacement()
      state='pause'
      const e=spawn(63,440),r=spawn(14,600)
      startRush(r,105,.4);r.rush.elapsed=.23
      bossArt.enter(e);bossArt.advance(.45)
      const u={id:75,x:330,y:169}
      ultimateArt.cast(u,e,[e,r]);ultimateArt.advance(.56)
      emit(75,u,e);shots.push({kind:'hit',id:81,x:330,y:172,level:2,span:.39,life:.34})
      const snapshot=()=>JSON.stringify([clock,coins,hp,spawned,foes,allies,localStorage.getItem(campaignSlot)])
      const before=snapshot()
      for(const level of ['low','medium','high']){
        document.querySelector('[data-quality='+level+']').click()
        gameFrame(.04)
        if(snapshot()!==before)throw Error('Rendering changed the battle')
      }
      // Cover each environment, including cooled lava, lightning and snow.
      c=bc
      for(const w of waves)drawLand(buildLand(w),1.48,false,[])
    })
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForFunction(()=>reducedMotion())
    await page.evaluate(()=>{
      switchView(false);choose(75);drawScene(.04)
      if(ctx.canvas.getAnimations().length||document.querySelector('.outgoing'))throw Error('Motion preference')
    })
    assert.deepEqual(errors,[])
    console.log('Graphics presets, panel pause, fade, gallery and water reflections, 60 environments and reduced motion passed.')
  } finally { await browser.close() }
}
run().catch(e=>{console.error(e);process.exitCode=1})
