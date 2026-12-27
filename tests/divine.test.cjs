const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const center = { x: 400, y: 220 }
function battle(allies, foes = []) {
  const game = vm.createContext({
    allies, foes, state: 'live', clock: 15, run: { ops: {} },
    groupIds: () => [], elements: {}, mark: null, coins: 75,
    $: () => ({ open: false }), activeRift: () => null, complete: () => false,
    shop() {}, hud() {}, effect() {}, message() {}, clearMode() {},
    sound: { hand() {} }, combatArt: { strike() {}, fall() {} }
  })
  for (const name of ['rig', 'powers', 'divine']) {
    const file = path.join(__dirname, '..', 'dark', name + '.js')
    vm.runInContext(fs.readFileSync(file, 'utf8'), game, { filename: file })
  }
  vm.runInContext('Math.random=()=>roll()', game)
  game.roll = () => assert.fail('Unexpected random selection')
  assert.ok(game.armHand())
  return game
}

test('A clear strike doubles each enemy tier before shields and includes the radius boundary', () => {
  const enemy = opts => ({ ...center, id: 1, hp: 1000, max: 1000, extra: true, ...opts })
  const foes = [
    enemy({ shield: 700 }), enemy({ elite: true, x: 520 }),
    enemy({ boss: true, id: 61, shield: 50 }), enemy({ x: 520.01 })
  ]
  const safe = { ...center, id: 75, y: 340.01 }
  const game = battle([safe], foes)
  assert.ok(game.castHand(center))
  assert.deepEqual(foes.map(e => e.hp), [100, 0, 890, 1000])
  assert.equal(foes[0].shield, 0)
  assert.deepEqual(game.allies, [safe])
  assert.equal(vm.runInContext('handImpact.victim', game), null)
})

test('One roll can select a hero, a tower or a fusion. The rest stay intact.', () => {
  for (const [index, value] of [0, .5, .999].entries()) {
    const units = [
      { ...center, id: 75 }, { ...center, id: 79, x: 520 },
      { ...center, id: 80, core: { id: 79 } }, { ...center, id: 79, x: 600 }
    ]
    const enemy = { ...center, id: 61, hp: 1000, max: 1000, boss: true }
    const game = battle(structuredClone(units), [enemy])
    let rolls = 0
    game.roll = () => { rolls++; return value }
    assert.ok(game.castHand(center))
    assert.equal(game.castHand(center), false)
    assert.equal(game.armHand(), false)
    assert.equal(rolls, 1)
    assert.deepEqual(vm.runInContext('handImpact.victim', game), units[index])
    assert.deepEqual(game.allies, units.filter((_, i) => i !== index))
    assert.equal(game.coins, 75)
    assert.equal(enemy.hp, 840)
    assert.deepEqual(game.run.ops, { hands: 1, handAt: 75 })
  }
})

test('Invalid aim costs nothing. A rift strike uses ally positions at release even without enemies.', () => {
  const hero = { ...center, id: 75 }
  const tower = { ...center, id: 79 }
  const game = battle([hero, tower])
  const rift = { ...center, at: 20 }
  game.activeRift = () => rift
  assert.equal(game.castHand({ x: -1, y: 20 }), false)
  assert.deepEqual(game.run.ops, {})
  assert.deepEqual(game.allies, [hero, tower])
  hero.x += 121
  game.roll = () => 0
  assert.ok(game.castHand(center))
  assert.deepEqual(game.allies, [hero])
  assert.ok(rift.sealed)
  assert.equal(game.run.ops.seals, 1)
})
