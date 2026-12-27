// Optional Playwright check. Serve the game locally and pass its URL as argv[2].
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const page = await browser.newPage({ hasTouch: true, locale: 'ko-KR' })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    // Advance the battle explicitly. Keep layout and the normal DOM event loop.
    await page.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = fn => fn.name === 'frame' ? 0 : raf(fn)
    })
    await page.goto(process.argv[2] || 'http://localhost:8000/')
    await page.waitForSelector('#loading', { state: 'hidden', timeout: 45000 })
    const tap = selector => page.locator(selector).tap({ timeout: 5000 })
    await tap('#skipStory')
    await tap('#guideStart')
    await page.keyboard.press('Escape')
    assert.equal(await page.evaluate(() => allies.length), 0)

    for (const [width, height] of [[1280, 900], [390, 844], [844, 390]]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => {
        setup(1)
        switchView(true)
        gameFrame(.02)
      })
      await tap('#guideKey')
      await tap('#guideTopics button:first-of-type')
      for (const [part, count] of [7, 3, 3].entries()) {
        if (part) await page.evaluate(() => {
          // Skip the wait for kill income without bypassing the actual purchase.
          coins = 200
          hud()
          gameFrame(.03)
        })
        for (let i = 0; i < count; i++) {
          const ok = await page.evaluate(() => {
            const a = $('guideSpot').getBoundingClientRect()
            const b = $('guideTip').getBoundingClientRect()
            const inside = r => r.width > 15 && r.left >= 0 && r.top >= 0 &&
              r.right <= innerWidth && r.bottom <= innerHeight
            return inside(a) && inside(b) &&
              (a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom)
          })
          assert.ok(ok, 'Guide target obscured at ' + [width, part, i].join('/'))
          await tap('#guideSpot')
          await page.evaluate(() => gameFrame(.02))
        }
      }
      assert.deepEqual(await page.evaluate(() => [
        state, coins, allies.map(u => u.id), towerList()[0].core?.id
      ]), ['live', 120, [79, 75], 80])
      await tap('#quickUpgrade')
      assert.deepEqual(await page.evaluate(() => [
        coins, towerList()[0].lvl, towerList()[0].core.lvl
      ]), [0, 2, 2])

      const snapshot = () => page.evaluate(() => [clock, coins, state, localStorage.getItem(campaignSlot)])
      const before = await snapshot()
      await tap('#guideKey')
      await tap('#guideTopics button:last-of-type')
      // Walk from the field into the menu and back without activating a control.
      for (const selector of ['#pMenu', '#blessing', '#relic', '#training', '#infinity', '#pAuto',
        width === 1280 ? '#shop .stageBrief summary' : '#pMenu']) {
        const clear = await page.evaluate(selector => {
          const target = document.querySelector(selector).getBoundingClientRect()
          const spot = $('guideSpot').getBoundingClientRect()
          const tip = $('guideTip').getBoundingClientRect()
          const x = target.x + target.width / 2, y = target.y + target.height / 2
          return target.width > 0 && x > spot.left && x < spot.right && y > spot.top && y < spot.bottom &&
            (spot.right <= tip.left || spot.left >= tip.right || spot.bottom <= tip.top || spot.top >= tip.bottom)
        }, selector)
        assert.ok(clear, 'Guide missed ' + selector + ' at ' + width)
        await tap('#guideNext')
      }
      await page.evaluate(() => gameFrame(.05))
      await page.keyboard.press('Escape')
      assert.deepEqual(await snapshot(), before)
      await page.evaluate(() => gameFrame(.05))
      assert.ok((await snapshot())[0] > before[0])
    }
    assert.deepEqual(errors, [])
    console.log('Tutorial, purchases, pause and resume passed.')
  } finally {
    await browser.close()
  }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
