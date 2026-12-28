// Playwright, with the same deterministic battle clock as tutorial.browser.js.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const page = await browser.newPage({ hasTouch: true, locale: 'ko-KR' })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.addInitScript(() => {
      const raf = requestAnimationFrame.bind(window)
      window.requestAnimationFrame = fn => fn.name === 'frame' ? 0 : raf(fn)
    })
    await page.goto(new URL('#play', process.argv[2] || 'http://localhost:8000/').href)
    await page.waitForSelector('#loading', { state: 'hidden', timeout: 45000 })
    const tap = selector => page.locator(selector).tap({ timeout: 4000 })
    const snapshot = () => page.evaluate(() => [clock, spawned, run.ops.energy, hp, coins, run.picks])
    const advance = seconds => page.evaluate(seconds => {
      for (let i = 0; i < seconds * 40; i++) tick(.025)
      gameFrame(.01)
    }, seconds)
    await page.evaluate(() => {
      setup(1)
      switchView(true)
      run.options = [1, 4, 6]
      const cell = buildCells[2]
      deploy(cell.x, cell.y)
      confirmPlacement()
      gameFrame(.02)
    })
    const density = await page.evaluate(() => [queue.length, queue.filter(q => q.at <= 53).length])
    assert.deepEqual(density, [75, 55])
    await tap('#prepareGift')
    await page.getByRole('button', { name: /전장의 스승/ }).tap({ timeout: 4000 })
    await tap('#go')
    // A treasure goblin can announce itself first. The gold tip must wait
    // until the alert clears, even though battle time advances in steps.
    await page.evaluate(() => {
      for (let i = 0; i < 16 * 40; i++) tick(.025)
      message('돌발 사건')
      gameFrame(.01)
    })
    assert.equal(await page.textContent('#msg'), '돌발 사건')
    await page.evaluate(() => { message(''); gameFrame(.01) })
    assert.equal(await page.textContent('#roundLabel'), 'WAVE 1/5 · 2차 공세')
    assert.equal(await page.textContent('#prepareGift'), '전장의 스승')
    assert.match(await page.textContent('#msg'), /박격포/)
    const first = await page.evaluate(() => run.draft)
    assert.ok(first)
    const before = await snapshot()
    await tap('#pMenu')
    assert.equal(await page.isVisible('#menuPause'), true)
    assert.equal(await page.isVisible('#pGallery'), false)
    assert.equal(await page.isVisible('#switch'), false)
    assert.equal(await page.isVisible('#show'), true)
    assert.equal(await page.textContent('#journey #record'),'1회차 · '+await page.evaluate(()=>exploredCount())+' / 60 탐사')
    assert.equal(await page.textContent('#pAuto'), '자동 강화 꺼짐')
    await advance(10)
    assert.deepEqual(await snapshot(), before)
    await tap('#bonuses')
    await advance(5)
    assert.deepEqual(await snapshot(), before)
    await tap('#dismiss')
    await page.waitForFunction(() => state === 'live')
    await tap('#go')
    await tap('#pMenu')
    await page.keyboard.press('Escape')
    await advance(5)
    assert.equal(await page.evaluate(() => state), 'pause')
    assert.deepEqual(await snapshot(), before)
    await tap('#go')
    await tap('#speed')
    await tap('#speed')
    await advance(17)
    assert.deepEqual(await page.evaluate(() => [run.draft, run.waiting, run.picks]), [first, 1, 0])
    assert.match(await page.textContent('#pickClock'), /2회/)
    for (const [width, height] of [[1440, 768], [1280, 850], [1024, 768], [768, 1024],
      [320, 568], [568, 320], [844, 390], [390, 844]]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => { mobile.view(); gameFrame(.01) })
      const hidden = await page.evaluate(() => {
        const controls = document.querySelectorAll('#commandKeys button, #prepareGift, #livePicks button')
        return Array.from(controls).filter(el => {
          const r = el.getBoundingClientRect()
          return !r.width || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight ||
            !el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
        }).map(el => el.textContent)
      })
      assert.deepEqual(hidden, [], 'Controls off screen at ' + width + 'px')
      assert.equal(await page.locator('#commandKeys button:visible').count(), 3)
    }
    await tap('#guideKey')
    await page.locator('#guideTopics button').filter({ hasText: '위기 대처' }).tap()
    for (const id of ['energyCount', 'commandKeys', 'godHand']) {
      assert.ok(await page.evaluate(id => {
        const r = $(id).getBoundingClientRect(), spot = $('guideSpot').getBoundingClientRect()
        return r.width && r.left >= spot.left && r.right <= spot.right && r.top >= spot.top && r.bottom <= spot.bottom
      }, id), 'Missing tutorial highlight for ' + id)
      await tap('#guideNext')
    }
    await page.keyboard.press('Escape')
    await tap('#pMenu')
    assert.equal(await page.isVisible('#pGallery'), true)
    assert.equal(await page.isVisible('#show'), false)
    await tap('#pClose')
    await page.waitForFunction(() => state === 'live')
    await tap('#prepareGift')
    assert.match(await page.textContent('#choices'), /전장의 스승/)
    await tap('#dismiss')
    for (const n of [1, 2, 3]) {
      const button = '#commandKeys button:nth-child(' + n + ')'
      await tap(button)
      assert.equal(await page.evaluate(() => run.ops.armed), n - 1)
      if (n !== 3) await tap(button)
    }
    const target = await page.evaluate(() => {
      const r = board.getBoundingClientRect(), u = towerList()[0]
      return [r.left + u.x * r.width / 960, r.top + u.y * r.height / 540]
    })
    await page.touchscreen.tap(...target)
    assert.deepEqual(await page.evaluate(() => run.ops.casts), [0, 0, 1])
    await page.locator('#livePicks button:not(.recommended)').first().tap()
    assert.equal(await page.evaluate(() => run.picks), 1)
    assert.notEqual(await page.evaluate(() => run.lastPerk), first.auto)
    const pending = await page.evaluate(() => {
      const d = run.draft
      carryWave(3)
      retryWave()
      return d
    })
    await tap('#go')
    await advance(0)
    assert.deepEqual(await page.evaluate(() => run.draft), pending)
    await tap('#pMenu')
    await tap('#pAuto')
    assert.deepEqual(await page.evaluate(() => [run.draft, run.picks, run.lastPerk]), [null, 2, pending.auto])
    await tap('#pClose')
    await page.waitForFunction(() => state === 'live')
    assert.deepEqual(await page.evaluate(() => { offerDraft(); return [run.picks, run.draft] }), [3, null])
    await tap('#pMenu')
    await tap('#pAuto')
    await tap('#pClose')
    await page.waitForFunction(() => state === 'live')
    assert.deepEqual(await page.evaluate(() => {
      offerDraft()
      offerDraft()
      return [run.picks, !!run.draft, run.waiting]
    }), [3, true, 1])
    await tap('#pMenu')
    await tap('#pAuto')
    assert.deepEqual(await page.evaluate(() => [run.picks, run.draft, run.waiting]), [5, null, 0])
    assert.deepEqual(errors, [])
    console.log('Battle HUD, menu pause, orders, gift, manual and automatic upgrades passed.')
  } finally {
    await browser.close()
  }
}
check().catch(e => { console.error(e); process.exitCode = 1 })
