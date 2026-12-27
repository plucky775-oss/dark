// Run with node --test tests/gait.test.cjs. No browser or art assets needed.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const game = vm.createContext()
for (const name of ['rig', 'legends', 'monsters', 'nox']) {
  const file = path.join(__dirname, '..', 'dark', name + '.js')
  vm.runInContext(fs.readFileSync(file, 'utf8'), game, { filename: file })
}
const { humanSteps, humanFieldStride, marchSteps, noxStep, plantedLeg } =
  vm.runInContext('({humanSteps,humanFieldStride,marchSteps,noxStep,plantedLeg})', game)

for (const fast of [false, true]) {
  const rigs = fast
    ? humanSteps.map((spec, i) => ({ ...spec, step: humanFieldStride(i) }))
    : [...humanSteps, ...Object.values(marchSteps), noxStep]

  test(fast ? 'Fast hero transfers' : 'Hero, monster and Nox walks', () => {
    for (const spec of rigs) for (const side of [1, -1]) {
      let contactX
      for (let n = 0; n <= 100; n++) {
        const q = n / 100
        const phase = 2 * Math.PI * (q + (side === 1 ? 0 : .5))
        const hx = side * spec.lane, hy = -spec.reach - spec.sole + Math.cos(2 * phase - .56)
        const { kx, ky, ax, ay, foot } = plantedLeg(phase, side, hx, hy, spec, fast)
        const cross = (kx - hx) * (ay - ky) - (ky - hy) * (ax - kx)
        const dot = (kx - hx) * (ax - kx) + (ky - hy) * (ay - ky)
        const bend = Math.atan2(cross, dot) * 180 / Math.PI
        assert.ok(bend >= -1e-6 && bend < 90, 'knee must bend forward')
        if (n >= 40 && n <= 50) assert.ok(Math.abs(bend) < 1e-6, 'straight through opposite heel strike')
        if (n === 60) assert.ok(bend > 25, 'knee folds after weight transfer')

        if (n > (fast ? 45 : 60)) continue
        const pivot = foot < 0 ? spec.heel : spec.toe
        const floor = ay + pivot * Math.sin(foot) + spec.sole * Math.cos(foot)
        const x = ax + pivot * (Math.cos(foot) - 1) - spec.sole * Math.sin(foot) + 2 * spec.step * q
        if (n === 0) contactX = x
        assert.ok(Math.abs(floor) < 1e-6, 'loaded sole stays on ground')
        assert.ok(Math.abs(x - contactX) < 1e-6, 'planted foot stays in place')
      }
    }
  })
}
