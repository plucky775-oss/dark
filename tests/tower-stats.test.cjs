// The game uses classic scripts. Run the combat and display code together
// without loading a browser, audio, saves or campaign assets.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function battle() {
  const run = { gift: -1, gear: -1, perks: [], haste: 0 }
  const game = vm.createContext({ run, clock: 0, groupIds: () => [], info: id => [String(id)] })
  for (const name of ['rig', 'arsenals', 'advancement', 'powers', 'fire']) {
    const file = path.join(__dirname, '..', 'dark', name + '.js')
    vm.runInContext(fs.readFileSync(file, 'utf8'), game, { filename: file })
  }
  return vm.runInContext('({run,range,rangeText,statText,fusionStats,towers,forgeType})', game)
}

test('Precision Aim applies to the entire tower roster but leaves the book and heroes unchanged', () => {
  const { run, range, rangeText, statText, towers } = battle()
  run.gift = 1
  for (const [i, tower] of towers.entries()) {
    const u = { id: i + 79, lvl: 1 }
    const tiles = tower[4] * 1.12
    assert.ok(Math.abs(range(u) - tiles * 48) < 1e-8)
    assert.equal(rangeText(u), '사거리 ' + Number(tiles.toFixed(2)) + '칸')
    assert.ok(statText(i, 1, u).endsWith(rangeText(u)))
    assert.ok(statText(i, 1).endsWith('사거리 ' + tower[4] + '칸'))
  }
  assert.equal(range({ id: 78 }), 144)
})

test('Both weapons retain their levels and share the longer modified range', () => {
  const { run, fusionStats, rangeText, forgeType } = battle()
  const u = { id: 79, lvl: 1, core: { id: 80, lvl: 2 } }
  u.design = forgeType(u, u.core)
  run.gift = 1
  const html = fusionStats(u, true)
  assert.match(html, /피해 8 · 0.35초 간격/)
  assert.match(html, /피해 58.8 · 2초 간격/)
  assert.match(html, /공통 사거리 5.15칸/)
  assert.match(html, /합체 기술 피해 27 · 4초 간격/)
  assert.match(fusionStats(u), /공통 사거리 4.6칸/)
  run.gear = 3
  run.perks = [4]
  assert.equal(rangeText(u), '사거리 5.95칸')
  u.ink = 2
  assert.match(fusionStats(u, true), /공통 사거리 4.17칸/)
})

test('Burst and temporary shot modifiers appear only on the affected weapon', () => {
  const { fusionStats, forgeType } = battle()
  const u = { id: 83, lvl: 5, salvoUntil: 5, core: { id: 98, lvl: 4 } }
  u.design = forgeType(u, u.core)
  const html = fusionStats(u, true)
  assert.match(html, /피해 34.65 × 4/)
  assert.match(html, /피해 148.2 \+ 77.06/)
  assert.match(fusionStats(u), /피해 21 × 4/)
})
