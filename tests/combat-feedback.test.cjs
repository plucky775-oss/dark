const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function load(...files) {
  const game = vm.createContext()
  for (const name of files) {
    const file = path.join(__dirname, '..', 'dark', name + '.js')
    vm.runInContext(fs.readFileSync(file, 'utf8'), game, { filename: file })
  }
  return game
}

test('All seven heroes draw, strike at projectile release, and settle', () => {
  const game = load('rig', 'legends')
  for (const id of [73, 74, 75, 76, 77, 78, 99]) {
    const pose = u => Array.from(game.attackPose(id, u))
    assert.deepEqual(pose(-1), [0, 0])
    assert.deepEqual(pose(1), [0, 0])
    assert.ok(pose(.22)[0] > .9)
    assert.ok(pose(.325 * 1.3)[1] > .9)
    for (let i = 0; i <= 100; i++) {
      const a = pose(i / 100)
      assert.ok(a.every(x => x >= 0 && x <= 1))
      if (i > 46) assert.ok(a[1] <= pose((i - 1) / 100)[1])
    }
  }
})

test('Impact leans away from the shot without moving the target or persisting through a reset', () => {
  const game = load('rig', 'arsenals', 'monsters', 'combatArt')
  const angles = []
  const el = {}
  Object.assign(game, {
    $: () => el, reducedMotion: () => false, sound: { accent() {} },
    mark: null, mobile: { enabled: false }, ctx: { translate() {}, rotate(a) { angles.push(a) } }
  })
  const art = vm.runInContext('c=ctx;combatArt', game)
  const target = Object.freeze({ x: 250, y: 200, seq: 9, hp: 40, face: 1 })
  for (const [x, sign] of [[50, 1], [450, -1]]) {
    art.strike(target, 80, { x, y: 200 }, 42)
    art.advance(.06)
    art.react(target, 1)
    assert.equal(Math.sign(angles.at(-1)), sign)
    art.reset()
    const count = angles.length
    art.react(target, 0)
    assert.equal(angles.length, count)
  }
  game.reducedMotion = () => true
  art.strike(target, 80, { x: 50, y: 200 }, 42)
  art.advance(.05)
  art.react(target, 1)
  assert.equal(angles.length, 2)
})

test('A crossbow critical uses the real fourth shot, with the same damage and no extra hits', () => {
  const game = load('rig', 'arsenals', 'fire')
  const hits = []
  Object.assign(game, {
    shots: [], run: {}, emit() {}, linkHit() {},
    damage(e, power, id, origin, flags) { hits.push([power, flags.critical]); return true }
  })
  const shot = { id: 79, origin: {}, to: { x: 10, y: 30, seq: 1, hp: 95 }, level: 1, power: 8 }
  for (let i = 0; i < 5; i++) game.contact(shot)
  assert.deepEqual(hits, [[8, false], [8, false], [8, false], [16, true], [8, false]])
})

test('A volley shares one number and leaves room for a critical above Nox', () => {
  const game = load('rig', 'arsenals', 'monsters', 'combatArt')
  const positions = [], text = []
  Object.assign(game, {
    mobile: { enabled: false, projection: 1 }, mark: null,
    reducedMotion: () => true, sound: { accent() {} }, noxFrame: () => ({ bar: 225 }),
    ctx: {
      save() {}, restore() {}, rotate() {}, scale() {}, strokeText() {},
      translate(x, y) { positions.push([x, y]) }, fillText(value) { text.push(value) }
    }
  })
  const art = vm.runInContext('c=ctx;combatArt', game)
  const target = { x: 380, y: 340, seq: 1, id: 72, boss: true }
  for (const power of [45, 38, 20]) {
    art.strike(target, 80, null, power)
    art.advance(.04)
  }
  art.strike(target, 79, null, 49, 'crit')
  art.overlay()
  assert.deepEqual(text, ['103', '치명타 49'])
  assert.ok(positions.every(([, y]) => y < 115))
  assert.ok(Math.abs(positions[1][1] - positions[0][1]) >= 34)
})
