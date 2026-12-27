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
    const tap = selector => page.locator(selector).tap({ timeout: 5000 })
    const menu = async id => { await tap('#pMenu'); await tap('#' + id) }
    await ready()
    assert.ok(await page.evaluate(() => $('infinity').disabled && !setup(60,true,8)))
    // Reach the last victory using a different terrain from the requested one.
    await page.evaluate(() => {
      clears = Object.fromEntries(waves.slice(0,-1).map(w => [w.wave,3]))
      setup(60,false,56)
      state='live'
      finishBattle(true)
    })
    await tap('#advance')
    assert.ok(await page.isVisible('#choices.infinite'))
    const selected = await page.evaluate(() => waves.find(w => w.branches && !discoveries.has('maps',w.wave)).wave)
    await tap('[data-map="'+selected+'"]')
    assert.ok(await page.evaluate(n => !discoveries.has('maps',n) && !run.endless, selected))
    await tap('#dismiss')
    await tap('#go')
    await tap('[data-map="'+selected+'"]')
    await tap('#after .prime')
    assert.ok(await page.evaluate(n => run.endless && stage.wave===60 && battleMap.wave===n &&
      discoveries.has('maps',n) && lanes.length>1 && lanes.every(l=>queue.some(e=>e.lane===l.index)), selected))
    await page.evaluate(() => {
      deploy(buildCells[0].x,buildCells[0].y)
      confirmPlacement()
      $('go').click()
      gameFrame(.05)
    })
    assert.ok(await page.evaluate(() => state==='live' && foes.length>0))
    await page.evaluate(() => finishBattle(false))
    await tap('#advance')
    assert.ok(await page.evaluate(n => state==='ready' && battleMap.wave===n && run.endless, selected))

    // Endless uses the selected terrain. The same terrain must keep veterans
    // on a campaign reload even when the wave number differs from the map.
    for(const [map,limit] of [[1,2],[3,2],[20,3],[52,4],[56,4]]) {
      assert.ok(await page.evaluate(({map,limit})=>{
        const endless=map!==56
        setup(endless?60:56,endless,map)
        coins=1200
        for(let i=0;i<limit;i++){
          const id=73+i, button=document.querySelector('#shop [data-id="'+id+'"]')
          if(!button||button.disabled)return false
          button.click()
          deploy(roadCells[i].x,roadCells[i].y)
          if(!confirmPlacement())return false
        }
        const h=roadCells[limit]
        return deployedHeroes().length===limit && coins===1200-limit*200 &&
          $('party').textContent==='영웅 '+limit+' / '+limit &&
          document.querySelector('#shop [data-id="78"]').disabled &&
          placementAt(78,h).problem.includes(limit+'명')
      },{map,limit}), 'Party limit for '+map)
    }
    // Existing excess points now pay for tier 2. The old five-rank cap
    // alone cannot grant an ember or enable hammer upgrades.
    await page.evaluate(() => {
      localStorage.setItem(traitKey, JSON.stringify({levels:[5,5,5,5,5,4],effort:waves.slice(0,20).map(w=>w.wave)}))
      localStorage.setItem('dark-defense-relics',JSON.stringify({owned:[5],gear:5,best:8}))
    })
    await page.reload()
    await ready()
    assert.ok(await page.evaluate(() => battleMap.wave===56 && deployedHeroes().length===4 && !run.heroRefund && coins===400))
    await menu('training')
    await tap('[data-trait="5"]')
    assert.ok(await page.evaluate(() => $('cTitle').textContent.includes('레벨 2') &&
      !$('strengthenHammer') && freePoints()===50 && !embers()))
    await tap('.traitSteps button:last-child')
    await tap('[data-trait="0"]')
    assert.ok(await page.evaluate(() => training.levels[0]===10 && !freePoints()))
    await tap('#dismiss')
    await page.evaluate(()=>{
      recordRepeat(1500)
      for(let i=0;i<6;i++)while(training.levels[i]<(i===5?25:30)){
        if(!study(i,5))throw Error('advanced trait purchase')
      }
    })
    await menu('training')
    assert.equal(await page.locator('#strengthenHammer').count(),0)
    await tap('.traitSteps button:last-child')
    await tap('[data-trait="5"]')
    await tap('#dismiss')
    assert.ok(await page.evaluate(() => embers()===1 && hammerRank()===1 && collection.best===8))
    for(const [width,height] of [[1280,900],[390,844],[844,390],[320,568]]) {
      await page.setViewportSize({ width,height })
      await page.evaluate(() => gameFrame(.01))
      if(width<=844){
        await tap('#pModes [data-pane="cast"]')
        assert.equal(await page.locator('#orders .casting').count(),4)
        await tap('#orders .casting:last-child button:nth-child(2)')
        assert.ok(await page.evaluate(() => !deployedHeroes()[3].auto))
        await tap('#orders .casting:last-child button:nth-child(2)')
      }
      await menu('infinity')
      assert.equal(await page.locator('[data-map="'+selected+'"]').count(),0)
      await tap('#choices nav button:last-child')
      assert.equal(await page.locator('[data-map]').count(),60)
      await tap('[data-map="60"]')
      assert.ok(await page.evaluate(() => {
        const c=$('council'),b=$('after').lastChild.getBoundingClientRect()
        return c.scrollWidth<=c.clientWidth && b.bottom<=innerHeight && !discoveries.has('maps',60)
      }), 'Selection dialog at '+width)
      await tap('#dismiss')
      await menu('training')
      assert.ok(await page.evaluate(() => $('council').scrollWidth<=$('council').clientWidth &&
        !$('strengthenHammer').disabled), 'Training at '+width)
      await tap('#dismiss')
    }
    await menu('relic')
    await tap('#strengthenHammer')
    assert.ok(await page.evaluate(() => embers()===0 && hammerRank()===2 && $('strengthenHammer').disabled &&
      $('choices').textContent.includes('기계식 방어장치 피해 20% 증가')))
    await tap('#dismiss')
    await page.reload()
    await ready()
    assert.ok(await page.evaluate(() => hammerRank()===2 && embers()===0))
    await page.evaluate(() => openAtlas(60))
    await tap('#chapterInfo div:first-child button')
    await tap('#after .prime')
    assert.ok(await page.evaluate(() => active && !touring && battleMap.wave===60 && run.endless))
    // All maps visited: keep the full picker usable, and preserve campaign progress.
    await page.evaluate(() => {
      for(const w of waves)discoveries.add('maps',w.wave)
      setup(6,false,8)
      saveStage(true)
      setup(60,true,3)
    })
    await menu('infinity')
    assert.equal(await page.locator('[data-map]').count(),60)
    await tap('#after button:first-child')
    assert.ok(await page.evaluate(() => stage.wave===6 && battleMap.wave===8 && !run.endless))
    assert.deepEqual(errors,[])
    console.log('Endless picker, combat, retry, atlas, hammer and saved progress passed.')
  } finally {
    await browser.close()
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})
