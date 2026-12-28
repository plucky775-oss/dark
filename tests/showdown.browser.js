// Optional Playwright check. Serve the game locally and pass its URL as argv[2].
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const page = await browser.newPage({ hasTouch: true, locale: 'ko-KR' })
    const errors = []
    page.on('pageerror', e => { errors.push(e.message); console.error(e.message) })
    await page.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = fn => fn.name === 'frame' ? 0 : raf(fn)
    })
    await page.goto(new URL('#play', process.argv[2] || 'http://localhost:8000/').href)
    const ready = () => page.waitForSelector('#loading', { state: 'hidden', timeout: 45000 })
    await ready()
    await page.evaluate(() => {
      window.encounter = (id,cycle=1) => {
        const n = (id-60)*5
        setup(n,cycle,n)
        switchView(true)
        state='live'
        run.gift=1
        queue=[]; run.hunts=[]; run.events=[]; run.rifts=[]; run.incomingBoss=null
        const boss=spawn(id,lanes[0].length*.42)
        gameFrame(.04)
        return boss
      }
    })
    // The first completion is recorded before a frame of the finish plays.
    assert.ok(await page.evaluate(() => {
      const boss=encounter(61)
      damage(boss,boss.max*.6,0,null,{divine:true})
      gameFrame(.04)
      if(!boss.ascended||!boss.grove)return false
      for(const bud of boss.grove.nodes){
        clock=bud.at
        if(!cutBud(bud,8))return false
      }
      damage(boss,boss.max*2,0,null,{divine:true})
      return state==='won' && bossArt.finishing() && !$('outcome').open &&
        JSON.parse(localStorage.getItem('dark-defense-stars'))[5]===3 && run.unlocked.includes(74)
    }))
    await page.locator('#map').tap()
    assert.ok(await page.evaluate(() => $('outcome').open && !bossArt.skip()))
    // Sample every rig at release and during its final cut. A skip, a normal
    // finish and the reduced-motion path must all end on the same result.
    await page.setViewportSize({width:390,height:844})
    await page.evaluate(() => {
      clears=Object.fromEntries(waves.map(w=>[w.wave,3]))
      for(let id=62;id<=72;id++){
        const boss=encounter(id)
        tempo=3
        boss.hp=boss.max*.48
        ascend(boss)
        gameFrame(.35)
        if(!boss.ascended||$('battleCue').hidden)throw Error('missing awakening '+id)
        perish(boss)
        const at=clock
        gameFrame(.64)
        if(clock!==at||!bossArt.finishing()||$('outcome').open)throw Error('premature result '+id)
        if(id===72)break
        gameFrame(1.5)
        if(!$('outcome').open||bossArt.finishing())throw Error('missing result '+id)
      }
    })
    await page.locator('#go').tap()
    assert.ok(await page.evaluate(() => $('outcome').open && state==='won'))
    await page.emulateMedia({reducedMotion:'reduce'})
    assert.ok(await page.evaluate(() => {
      const boss=encounter(72)
      perish(boss)
      return state==='won' && !bossArt.finishing() && $('outcome').open
    }))
    await page.emulateMedia({reducedMotion:'no-preference'})
    assert.ok(await page.evaluate(() => {
      const boss=encounter(61,2)
      const guard=spawn(2)
      if(guard.boss||!guard.giant||guard.max!==Math.round(boss.max/3))return false
      perish(guard)
      if(state!=='live'||bossArt.finishing())return false
      perish(boss)
      gameFrame(.08)
      return state==='won' && !$('outcome').open && bossArt.finishing() && !run.unlocked.length
    }))
    // Compare the three adjacent relics at the frame of a real attack.
    const intervals=await page.evaluate(() => {
      const enemy=encounter(68)
      const x=enemy.x-40,y=enemy.y
      return [7,8,9].map(gear=>{
        const u={id:75,x,y,lvl:1,t:0,ang:0,rank:0,cd:0,skill:0,stun:0,ink:0,move:0,auto:true,anim:2}
        allies=[u];shots=[];run.gear=gear
        allyStep(u,.025)
        return [Math.round(u.cd*100),Math.round(100*u.skill/heroes[2][4]),shots.length]
      })
    })
    assert.deepEqual(intervals,[[100,82,1],[84,100,1],[100,100,1]])
    await page.evaluate(() => {
      setup(60)
      switchView(false)
      catalog(0,75)
      for(const id of groupIds(0)){
        choose(id);mode=6
        for(const t of [.17,.327,.43,.58,.9]){time=t;drawScene(0)}
      }
    })
    assert.deepEqual(errors,[])
    console.log('Boss sequences, saves, skip, reduced motion, return waves, relics and hero attacks passed.')
  } finally {
    await browser.close()
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})
