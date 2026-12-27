const { test } = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')

const traitKey = 'dark-defense-talents-v1'
const maxed = Array(6).fill(5)
const first = n => Array.from({length:n},(_,i)=>i+1)
function savedGame(levels=maxed, effort=0) {
  return new Map([
    ['dark-defense-stars',JSON.stringify(Object.fromEntries(first(60).map(n=>[n,3])))],
    ['dark-defense-relics',JSON.stringify({owned:[5],gear:5})],
    [traitKey,JSON.stringify({levels,effort:first(effort)})]
  ])
}
function load(saved) {
  const game = vm.createContext({
    localStorage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)},
    clears:JSON.parse(saved.get('dark-defense-stars')),state:'ready',clock:0,blastAim:null,
    sound:{cue(){}},hud(){},shop(){},message(){},refreshChapter(){},newOrders:()=>({}),
    groupIds:()=>[],planIncidents(){},queue:[],spawned:0
  })
  const play = code => vm.runInContext(code,game)
  for (const file of ['campaign','rig','arsenals','campaignPlay','routes','advancement','progression','fire']) {
    const name=path.join(__dirname,'../dark',file+'.js')
    vm.runInContext(fs.readFileSync(name,'utf8'),game,{filename:name})
    if (file==='campaign') play('const waves=DATA.waves')
  }
  play('let stage=waves[0],lanes=roadsFor(stage); initRun(false); loadTraining()')
  return play
}

test('Only finishing all six traits unlocks overflow, including old unspent points',()=>{
  const saved = savedGame([5,5,5,5,5,4],20)
  const play = load(saved)
  assert.equal(play('freePoints()'),59)
  assert.equal(play('recordVictory(3);embers()'),0)
  assert.equal(play('study(5)'),true)
  assert.equal(play('freePoints()'),0)
  assert.equal(play('embers()'),1)
  assert.equal(play('study(-1); freePoints()'),150)
  assert.equal(play('for(let i=0;i<6;i++)for(let j=0;j<5;j++)study(i);embers()'),1)
  assert.equal(load(saved)('forgePoints()'),50)
})

test('A 49-point balance rolls over once, carrying the remainder and each new star only once',()=>{
  const saved=savedGame(maxed,20)
  const stars=JSON.parse(saved.get('dark-defense-stars'))
  stars[1]=2
  saved.set('dark-defense-stars',JSON.stringify(stars))
  const play=load(saved)
  assert.equal(play('forgePoints()'),49)
  assert.equal(play('embers()'),0)
  assert.equal(play('recordVictory(3);forgePoints()'),52)
  assert.equal(play('run.earned'),3)
  assert.equal(play('embers()'),1)
  assert.equal(play('recordVictory(1);forgePoints()'),53)
  assert.equal(play('stage=waves[21];run.round=2;grantEffort();grantEffort();forgePoints()'),54)
  assert.equal(load(saved)('forgePoints()'),54)
})

test('Every successful endless defense grants one point after mastery, including repeat runs',()=>{
  const saved = savedGame(maxed,19)
  const play = load(saved)
  play('stage=waves[59];run.endless=true;collection.best=90;newDepth()')
  assert.equal(play('embers()'),1)
  assert.equal(play('run.earned'),1)
  assert.equal(play('collection.best'),90)
  assert.equal(play('grantEffort();forgePoints()'),50)
  assert.equal(load(saved)('forgePoints()'),50)
  assert.equal(load(savedGame([0,0,0,0,0,0]))('run.endless=true;newDepth();training.repeat'),0)
})

test('Hammer ranks consume 1, 2, 3, 4 embers and persist through resets and reloads',()=>{
  const saved=savedGame(maxed,20)
  let play=load(saved)
  for (let cost=1;cost<=4;cost++) {
    assert.equal(play('hammerRank()'),cost)
    if(cost>1){
      play('recordRepeat('+ (cost*50-1) +')')
      assert.equal(play('strengthenHammer(hammerRank())'),false)
      play('recordRepeat(1)')
    }
    assert.equal(play('embers()'),cost)
    assert.equal(play('strengthenHammer(hammerRank()-1)'),false)
    assert.equal(play('strengthenHammer(hammerRank())'),true)
    assert.equal(play('embers()'),0)
    assert.equal(play('hammerDamage()'),(cost+1)*10)
    play=load(saved)
    assert.equal(play('hammerRank()'),cost+1)
    assert.equal(play('embers()'),0)
  }
  play('study(-1)')
  assert.equal(load(saved)('hammerDamage()'),50)
})

test('Hammer applies once to mechanical hits and display only when equipped',()=>{
  const play=load(savedGame(maxed,20))
  assert.equal(play("state='live';strengthenHammer(1)"),false)
  assert.equal(play("state='ready';collection.owned=[];strengthenHammer(1)"),false)
  assert.equal(play('embers()'),1)
  play('collection.owned=[5];strengthenHammer(1);study(-1)')
  assert.equal(play('damageBonus({},79)'),1.2)
  assert.equal(play('damageBonus({},88)'),1.2)
  assert.equal(play('damageBonus({},89)'),1)
  assert.equal(play('damageBonus({},0)'),1)
  assert.equal(play('shotPower({id:79,lvl:1})'),8)
  assert.equal(play('shownShotPower({id:79,lvl:1})'),9.6)
  assert.equal(play('run.gear=-1;damageBonus({},79)'),1)
  assert.equal(play('shownShotPower({id:79,lvl:1})'),8)
})

test('All terrains supply valid lanes to the final roster and rotating endless boss',()=>{
  const play=load(savedGame())
  assert.equal(play(`stage=waves[59];initRun(true);waves.every(w=>{
    lanes=roadsFor(w);queue=[];makeAssault(5,0)
    return queue.every(e=>!!lanes[e.lane]) && lanes.every(l=>queue.some(e=>e.lane===l.index))
      && queue.filter(e=>e.id===61).length===1
  })`),true)
})
