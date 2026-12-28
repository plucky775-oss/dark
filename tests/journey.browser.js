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
    const at = () => page.evaluate(() => [run.cycle,stage.wave,battleMap.wave,exploredCount()])
    const reload = async () => { await page.reload(); await ready() }
    const first = await at()
    await reload()
    assert.deepEqual(await at(),first)
    // Use real transitions and storage. Fast-forward each wave to the victory
    // boundary instead of waiting for the full duration of all 300 waves.
    await page.emulateMedia({ reducedMotion:'reduce' })
    const seen=new Set()
    for(let turn=0;turn<60;turn++){
      const [cycle,n,map,total]=await at()
      assert.equal(cycle,1+Math.floor(turn/12))
      assert.equal(n,1+(turn%12)*5)
      assert.equal(total,turn+1)
      assert.equal(Math.ceil(map/5),turn%12+1)
      assert.ok(!seen.has(map))
      seen.add(map)
      if(turn===12){
        const start=await at()
        await page.evaluate(()=>{
          const cell=buildCells[1]
          deploy(cell.x,cell.y);confirmPlacement();$('go').click()
          tick(.05);gameFrame(.01)
        })
        assert.deepEqual(await page.evaluate(()=>[run.round,foes[0].boss,foes[0].max,enemyScale(foes[0]),foes[0].giant]),[1,false,27400,1.08,true])
        await page.evaluate(()=>finishBattle(false))
        await tap('#advance')
        assert.deepEqual(await at(),start)
        await reload()
        assert.deepEqual(await at(),start)
        assert.ok(await page.evaluate(()=>allies.length===1 && $('chapterLabel').textContent.includes('2회차')))
      }
      await page.evaluate(()=>{
        if(run.gift===-1)chooseGift(run.options[0])
        state='live'
        for(let w=1;w<=5;w++){
          if(waveOf(stage.wave)!==w||!queue.length||queue.some((q,i)=>i&&queue[i-1].at>q.at))throw Error('Wave order')
          if(!lanes.every(l=>queue.some(q=>q.lane===l.index)))throw Error('Missing lane')
          if(queue.filter(q=>q.id>60).length!==Number(w===5))throw Error('Boss count')
          if(run.cycle>1){
            for(const q of queue.filter(e=>e.id<=60)){
              beginEntry(q)
              const mob=foes.at(-1)
              if(mob.boss||!mob.giant||mob.max!==giantHealth())throw Error('Road monster scaling')
              foes=[]
            }
          }
          if(w!==5){finishBattle(true);continue}
          const boss=spawn(run.incomingBoss.id)
          if(run.cycle>1&&Math.round(boss.max/3)!==giantHealth())throw Error('Boss health')
          perish(boss)
          if(state!=='won'||!$('outcome').open||run.cycle>1&&run.unlocked.length)throw Error('Victory')
        }
      })
      if(turn===59)break
      if(turn===11){
        assert.match(await page.textContent('#advance'),/2회차/)
        await reload() // close the previous campaign from its last victory
      }else if(turn%12===11)await tap('#advance')
      else await page.evaluate(()=>$('advance').click())
    }
    assert.equal(seen.size,60)
    assert.match(await page.textContent('#verdict'),/60개 전장 정복/)
    await tap('#advance')
    assert.equal(await page.locator('#choices.journey button').count(),12)
    await tap('#dismiss')
    await reload()
    assert.ok(await page.evaluate(()=>state==='won' && run.finished && !run.destination && stage.wave===60 && exploredCount()===60))
    // Only a deliberate restart can replay a completed campaign. Even an
    // older 60/60 collection with no checkpoint should start here.
    await page.evaluate(()=>localStorage.removeItem(campaignSlot))
    await reload()
    assert.ok(await page.evaluate(()=>run.finished && run.cycle===5))
    await menu('restart')
    await tap('#actionAccept')
    await page.waitForFunction(()=>state==='ready' && run.replay)
    await reload()
    assert.ok(await page.evaluate(()=>run.replay && run.cycle===5 && stage.wave===1 && exploredCount()===60))
    await page.evaluate(()=>{
      state='live'
      for(let n=1;n<5;n++)finishBattle(true)
      perish(spawn(run.incomingBoss.id))
    })
    await reload()
    assert.ok(await page.evaluate(()=>run.replay && run.cycle===5 && stage.wave===6 && exploredCount()===60))
    // An older, cleared slot resumes in the first region with unseen terrain.
    await page.evaluate(()=>{
      localStorage.removeItem(campaignSlot)
      localStorage.setItem('dark-defense-discoveries-v1',JSON.stringify({maps:[1,2,3,4,6,11,16,21,26,31,36,41,46,51,56]}))
    })
    await reload()
    assert.deepEqual(await at(),[2,1,5,16])
    // Verify all hero limits and a multi-gate reload.
    for(const [map,limit] of [[1,2],[3,2],[20,3],[52,4],[56,4]]) {
      assert.ok(await page.evaluate(({map,limit})=>{
        setup(chapterStart(chapterOf(map)),2,map)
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
      await menu('journey')
      assert.equal(await page.locator('.mapGems i').count(),60)
      assert.ok(await page.evaluate(() => {
        const c=$('council')
        return c.scrollWidth<=c.clientWidth && !discoveries.has('maps',60)
      }), 'Journey dialog at '+width)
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
    await tap('#choices.journey button:first-child')
    assert.ok(await page.evaluate(()=>touring && battleMap.wave===56 && !discoveries.has('maps',60)))
    assert.deepEqual(errors,[])
    console.log('All 60 stages, giant enemies, retry, migration, atlas, hammer and saved progress passed.')
  } finally {
    await browser.close()
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})
