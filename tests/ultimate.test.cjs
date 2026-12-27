const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function battle() {
  const hits = [], calls = []
  const game = vm.createContext({
    state: 'live', hp: 6, allies: [], foes: [], fields: [],
    repairing: () => false, groupIds: () => [], roadDelta: (a,b) => a.d - b.d,
    $: () => ({ hidden: true }), hud() {}, sound: { invocation: (id, x) => calls.push([id, x]) }
  })
  for (const name of ['rig', 'powers', 'campaignPlay', 'ultimateArt']) {
    const file = path.join(__dirname, '..', 'dark', name + '.js')
    vm.runInContext(fs.readFileSync(file, 'utf8'), game, { filename: file })
  }
  Object.assign(game, {
    damage(target, amount) { hits.push([target.seq, amount]) },
    debuff() {}, soak() {}, startRush() {}
  })
  vm.runInContext('run={}', game)
  const art = vm.runInContext('ultimateArt', game)
  return { game, hits, calls, art }
}

test('Each ultimate consumes one charge and resolves its original targets once, independent of animation time', () => {
  // 12 enemies, one boss off the main pack. Only two are within 140px of it.
  const expected = [
    [73, 2, 176], [74, 12, 96], [75, 3, 316], [76, 10, 228], [77, 12, 100],
    [78, 12, 132], [99, 12, 188], [100, 2, 244], [101, 12, 92], [102, 12, 96],
    [103, 1, 580], [104, 2, 158], [105, 12, 124]
  ]
  for (const [id, count, power] of expected) {
    const { game, hits, calls, art } = battle()
    const hero = { id, x: 50, y: 210, rank: 2, ult: 0, stun: 0 }
    game.allies.push(hero)
    assert.equal(game.ultimate(hero), false)
    assert.equal(hero.ult, 0)
    for (let i = 0; i < 12; i++) {
      game.foes.push({ x: [200, 290, 348][i] || 500, y: 210, hp: 800, boss: i === 0, d: i, seq: i })
    }
    assert.ok(game.ultimate(hero))
    assert.equal(game.ultimate(hero), false)
    for (let i = 0; i < 60; i++) art.advance(.05)
    assert.equal(hero.ult, 90)
    assert.deepEqual(calls, [[id, 200]])
    assert.equal(hits.length, count, String(id))
    assert.equal(new Set(hits.map(([seq]) => seq)).size, count)
    assert.ok(hits.every(([, n]) => n === power))
    assert.ok(hits.some(([seq]) => seq === 0))
    assert.equal(game.hp, [73, 105].includes(id) ? 7 : 6)
    assert.equal(game.fields.length, id === 75 ? 1 : 0)
    // Expired artwork must no longer read any canvas or battle dependencies.
    art.ground()
    art.overlay()
  }
})
