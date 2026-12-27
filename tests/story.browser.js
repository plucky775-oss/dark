// Play the actual campaign reward and archive paths with a fresh save.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function check() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const page = await browser.newPage({ locale: 'ko-KR', hasTouch: true })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.addInitScript(() => {
      const raf = requestAnimationFrame.bind(window)
      window.requestAnimationFrame = fn => fn.name === 'frame' ? 0 : raf(fn)
    })
    await page.goto(new URL('#story', process.argv[2] || 'http://localhost:8000/').href)
    await page.waitForSelector('#story[open]', { timeout: 45000 })
    const read = () => page.textContent('#storyLines')
    for (const part of ['헤일로와 날개', '공허왕으로', '열한 수호자', '신의 손길']) {
      assert.ok((await read()).includes(part))
      await page.locator('#nextStory').tap()
    }
    const allies = ['세라','렌','바론','아린','설휘','아우렐','볼타','티크','실피르','라온','니벨','오르목']
    for (let j = 1; j <= 12; j++) {
      const hero = allies[j - 1]
      const result = await page.evaluate(j => {
        setup(chapterStart(j))
        if (chronicle.accessible(j) !== 1) throw Error('Arrival ' + j)
        setup(j * 5)
        if (chronicle.accessible(j) !== 2) throw Error('Confrontation ' + j)
        state = 'live'
        queue = []
        const enemy = spawn(60 + j, lanes[0].length * .42)
        const label = chronicle.bossCaption(enemy.id)
        perish(enemy)
        gameFrame(.67)
        if (!bossArt.finishing()) throw Error('Finale ' + j)
        gameFrame(1.5)
        if (!$('outcome').open) throw Error('No result for ' + j)
        const recruits = run.unlocked.filter(isHero).map(id => info(id)[0])
        const summary = $('epilogue').textContent
        $('epilogue').click()
        const scenes = []
        while ($('story').open && scenes.length < 8) {
          scenes.push($('storyLines').textContent)
          $('nextStory').click()
        }
        $('outcome').close()
        return { label, recruits, summary, scenes, tree: available(105) }
      }, j)
      assert.deepEqual(result.recruits, [hero])
      assert.equal(result.tree, j === 12)
      assert.equal(result.label, j === 12 ? '타락한 공허왕' : '공허에 잠식된 수호자')
      assert.ok(result.summary.includes(hero), 'Missing ' + hero + ' in result')
      assert.equal(result.scenes.length, j === 12 ? 6 : 3)
      assert.ok(result.scenes.at(-1).includes(hero), 'Missing ' + hero + ' in story')
    }
    await page.evaluate(() => {
      chronicle.archive(12)
      if ($('volumes').querySelectorAll('button').length !== 43) throw Error('Incomplete archive')
      $('archive').close()
      for (const [i, g] of guardians.entries()) {
        showUnitNotes(100 + i)
        if (!$('notes').textContent.includes('빛의 서약') || !$('notes').textContent.includes(guardianStories[g.boss])) throw Error('Hero entry ' + i)
        showUnitNotes(g.boss)
        if (!$('notes').textContent.includes('수비대 합류')) throw Error('Boss entry ' + i)
      }
      showUnitNotes(72)
      if (!$('notes').textContent.includes('수문')) throw Error('Missing final watch')
      setup(5)
      if (!chronicle.briefing().includes('잔상')) throw Error('Replay')
      setup(60, true, 1)
      if (!chronicle.bossCaption(61).includes('잔상')) throw Error('Endless')
    })
    assert.deepEqual(errors, [])
    console.log('All 43 scenes, 12 first victories, guardian recruitment, archive and replays passed.')
  } finally {
    await browser.close()
  }
}
check().catch(e => { console.error(e); process.exitCode = 1 })
