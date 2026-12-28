const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function load(...files) {
  const game = vm.createContext({ groupIds: () => [] })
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

test('Flame Slime lifts only the nearest two monsters in range for its first six seconds', () => {
  const game = load('campaign', 'rig', 'monsters', 'powers', 'magic')
  assert.equal(vm.runInContext('DATA.waves[43].newEnemy.name', game), '화염 슬라임')
  assert.equal(vm.runInContext('parts[44][0]', game), 'flameSlime')
  assert.equal(vm.runInContext('motifs[44]', game), 'updraft')
  const unit = (id, x) => ({ id, x, y: 0, t: 0, hp: 10, lines: [] })
  const slime = unit(44, 0), a = unit(1, 20), b = unit(2, 70), c = unit(3, 125)
  Object.assign(game, { foes: [slime, c, b, a], bursts: [], gap: (u,v) => Math.abs(u.x-v.x) })
  game.auras()
  assert.deepEqual(slime.lines, [a,b])
  assert.equal(game.airborne(a), true)
  a.x = 150
  slime.t = 5.99
  game.auras()
  assert.deepEqual(slime.lines, [b,c])
  assert.equal(game.airborne(a), false)
  slime.t = 6
  game.auras()
  assert.equal(slime.lines.length, 0)
  assert.equal(game.airborne(b) || game.airborne(c), false)
  assert.equal(game.airborne(slime), true)
})

test('Thunder gargoyle stays on its cloud after the four-second barrier bypass', () => {
  const game = load('rig', 'monsters', 'powers', 'magic')
  const preview = vm.runInContext('gargoylePreviewTime', game)
  assert.equal(vm.runInContext('motifs[33]', game), 'levitate')
  assert.equal(vm.runInContext('flyingFeet[33]', game), undefined)
  const enemy = { id: 33, t: 0 }
  const idle = game.gargoyleMotion(null, -1, 0)
  assert.equal(idle.charge, 0)
  assert.ok(game.gargoyleMotion(enemy, -1, 0).height > idle.height)
  for (const t of [1, 3.8, 4, 4.09, 4.5]) {
    enemy.t = t
    const pose = game.gargoyleMotion(enemy, -1, t)
    assert.equal(game.airborne(enemy), t < 4)
    assert.equal(pose.charge > 0, game.airborne(enemy))
    const gallery = game.gargoyleMotion(null, (t + .32) / preview, t)
    assert.ok(Math.abs(pose.height - gallery.height) < 1e-6)
    assert.ok(pose.height > 14, 'even the underside of the cloud clears the ground')
  }
  enemy.wing = 1
  assert.equal(game.gargoyleMotion(enemy, -1, 5).charge, 1)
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

test('Each guardian banks into release and settles before the next shot', () => {
  const game = load('rig')
  const beats = new Set()
  for (const id of [73,74,75,76,77,78,99,100,101,102,103,104,105]) {
    const pose = u => Array.from(game.attackPose(id,u))
    beats.add([.15,.29,.51,.74].map(pose).join())
    assert.ok(pose(.325 * 1.3)[1] > .9)
    assert.deepEqual(pose(1), [0,0])
  }
  assert.equal(beats.size,13)
})

test('Nearby heroes react to a cast without altering their cooldowns or movement', () => {
  const game = load('rig','combatArt')
  const rotations = []
  const hero = x => Object.freeze({ id:78, x, y:120, skill:3, stun:0, cd:.65 })
  const allies = [hero(240),hero(735)]
  Object.assign(game, {
    allies, reducedMotion:()=>false, forms:[['','','#ff4455']],
    nearBy:(a,b,d)=>Math.abs(a.x-b.x)<d, mobile:{projection:1},
    ctx:{translate(){},rotate(a){rotations.push(a)}}
  })
  const art = vm.runInContext('c=ctx;combatArt',game)
  const boss = Object.freeze({id:61,x:130,y:120,seq:3})
  art.brace(boss)
  art.advance(.06)
  allies.forEach(h=>art.react(h,0))
  assert.equal(rotations.length,1)
  assert.ok(rotations[0]>0)
  art.advance(.4)
  allies.forEach(h=>art.react(h,0))
  assert.equal(rotations.length,1)
  art.brace(boss,true)
  art.advance(.06)
  allies.forEach(h=>art.react(h,0))
  assert.equal(rotations.length,3)
})

test('A boss finish reveals its result once, can be skipped, and resets with the map', () => {
  const game = vm.createContext({Path2D:class {}, $:()=>({}), sound:{cue(){}}, reducedMotion:()=>false})
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../dark/bossArt.js'),'utf8'),game)
  const art = vm.runInContext('bossArt',game)
  let results=0
  const finish = () => art.finish({id:72},()=>results++)
  finish()
  art.advance(.45)
  assert.equal(results,0)
  assert.ok(art.skip())
  assert.ok(!art.skip())
  art.advance(3)
  assert.equal(results,1)
  finish()
  art.reset()
  art.advance(3)
  assert.equal(results,1)
  finish()
  art.advance(2.1)
  assert.equal(results,2)
  game.reducedMotion=()=>true
  finish()
  assert.equal(results,3)
  assert.equal(art.finishing(),false)
})
