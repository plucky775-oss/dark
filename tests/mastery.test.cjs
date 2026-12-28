const { test } = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')

const traitKey = 'dark-defense-talents-v1'
const base = Array(6).fill(5)
const maxed = Array(6).fill(30)
const first = n => Array.from({length:n},(_,i)=>i+1)
function savedGame(levels=base, effort=0, extra={}) {
  return new Map([
    ['dark-defense-stars',JSON.stringify(Object.fromEntries(first(60).map(n=>[n,3])))],
    ['dark-defense-relics',JSON.stringify({owned:[5],gear:5})],
    [traitKey,JSON.stringify({levels,effort:first(effort),...extra})]
  ])
}
const finishedGame = effort => savedGame(maxed,effort,{tier:2,repeat:1500})
function load(saved) {
  const game = vm.createContext({
    localStorage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)},
    clears:JSON.parse(saved.get('dark-defense-stars')),state:'ready',clock:0,blastAim:null,
    sound:{cue(){}},hud(){},shop(){},message(){},refreshChapter(){},newOrders:()=>({}),
    groupIds:()=>[],planIncidents(){},planRift(){},queue:[],spawned:0
  })
  const play = code => vm.runInContext(code,game)
  for (const file of ['campaign','rig','arsenals','campaignPlay','routes','advancement','progression','fire']) {
    const name=path.join(__dirname,'../dark',file+'.js')
    vm.runInContext(fs.readFileSync(name,'utf8'),game,{filename:name})
    if (file==='campaign') play('const waves=DATA.waves')
  }
  play('let stage=waves[0],lanes=roadsFor(stage); initRun(1); loadTraining()')
  return play
}

test('Six ranks of 5 promote together, keeping existing points and rewarding replays',()=>{
  const saved=savedGame([5,5,5,5,5,4],20)
  let play=load(saved)
  assert.equal(play('training.tier'),1)
  assert.equal(play('freePoints()'),59)
  assert.equal(play('study(0)'),false)
  assert.equal(play('recordVictory(3);freePoints()'),59)
  assert.equal(play('study(5)'),true)
  assert.equal(play('training.tier'),2)
  assert.equal(play('freePoints()'),50)
  assert.equal(play('embers()'),0)
  assert.equal(play('strengthenHammer(1)'),false)
  assert.equal(play('study(0,5)'),true)
  assert.equal(play('study(1)'),false)
  assert.equal(play('recordVictory(3);freePoints()'),3)
  play=load(saved)
  assert.equal(play('training.levels[0]'),10)
  assert.equal(play('freePoints()'),3)
  assert.equal(play('study(-1);freePoints()'),203)
  play=load(saved)
  assert.equal(play('rankLimit()'),30)
  assert.equal(play('study(2,5);study(2,5);freePoints()'),128)
})

test('Only six ranks of 30 unlock forging, even with enough banked points',()=>{
  const saved=savedGame(base,20)
  let play=load(saved)
  assert.equal(play('training.tier'),2)
  assert.equal(play('recordRepeat(1500);freePoints()'),1500)
  assert.equal(play('for(let i=0;i<6;i++)for(let j=0;j<(i===5?4:5);j++)study(i,5);freePoints()'),50)
  assert.equal(play('study(5,6)'),false)
  assert.equal(play('study(5,4)'),true)
  assert.equal(play('training.mastered'),false)
  assert.equal(play('strengthenHammer(1)'),false)
  assert.equal(play('embers()'),0)
  assert.equal(play('study(5)'),true)
  assert.equal(play('study(5)'),false)
  assert.equal(play('freePoints()'),0)
  assert.equal(play('training.mastered'),true)
  assert.equal(play('embers()'),1)
  play=load(saved)
  assert.equal(play('study(-1);freePoints()'),1650)
  assert.equal(play('strengthenHammer(1)'),false)
  assert.equal(play('for(let i=0;i<6;i++)for(let j=0;j<6;j++)study(i,5);embers()'),1)
  assert.equal(load(saved)('forgePoints()'),50)
})

test('The former 5-rank mastery keeps spent and unspent embers without granting early forging',()=>{
  const saved=savedGame(base,20,{mastered:true,repeat:60,hammer:1})
  const play=load(saved)
  assert.equal(play('training.tier'),2)
  assert.equal(play('training.mastered'),false)
  assert.equal(play('hammerRank()'),2)
  assert.equal(play('embers()'),1)
  assert.equal(play('freePoints()'),10)
  assert.equal(JSON.parse(saved.get(traitKey)).legacyEmbers,2)
  assert.equal(play('recordRepeat(100);strengthenHammer(2)'),false)
  assert.equal(play('freePoints()'),110)
  assert.equal(load(saved)('embers()'),1)
  assert.equal(load(saved)('hammerRank()'),2)
  assert.equal(play('recordRepeat(1440);for(let i=0;i<6;i++)for(let j=0;j<5;j++)study(i,5);embers()'),2)
  assert.equal(play('strengthenHammer(2)'),true)
  assert.equal(load(saved)('hammerRank()'),3)
})

test('Return waves fund advanced ranks before forging unlocks',()=>{
  const saved=savedGame()
  const play=load(saved)
  assert.equal(play('stage=waves[0];run.cycle=2;recordVictory(1);freePoints()'),36)
  assert.equal(play('study(1,3);freePoints()'),6)
  assert.equal(load(saved)('training.levels[1]'),8)
  assert.equal(play('embers()'),0)
})

test('A 49-point balance rolls over once, carrying the remainder and each new star only once',()=>{
  const saved=finishedGame(20)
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

test('Return waves pay five extra points on victory, preserving legacy records',()=>{
  const saved = finishedGame(19)
  const play = load(saved)
  play('stage=waves[1];run.cycle=2;collection.best=90;recordVictory(1)')
  assert.equal(play('embers()'),1)
  assert.equal(play('run.earned'),6)
  assert.equal(play('collection.best'),90)
  assert.equal(play('grantEffort();forgePoints()'),55)
  assert.equal(load(saved)('forgePoints()'),55)
  assert.equal(load(savedGame([0,0,0,0,0,0]))('run.cycle=2;recordVictory(1);training.repeat'),0)
})

test('Hammer ranks consume 1, 2, 3, 4 embers and persist through resets and reloads',()=>{
  const saved=finishedGame(20)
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
  const play=load(finishedGame(20))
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

test('All 60 terrains keep their party limits and boss lanes on the second tour',()=>{
  const play=load(savedGame())
  assert.equal(play(`initRun(2);waves.every(w=>{
    stage=waves[chapterOf(w.wave)*5-1]
    lanes=roadsFor(w);queue=[];makeAssault(5,0)
    if(heroLimit(w)!==Math.max(2,lanes.length))return false
    return queue.every(e=>!!lanes[e.lane]) && lanes.every(l=>queue.some(e=>e.lane===l.index))
      && queue.filter(e=>e.id===60+chapterOf(w.wave)).length===1 && queue.every((q,i)=>!i||q.at>=queue[i-1].at)
  })`),true)
})

test('The last regions share wave boundaries, preserve boss HP and taper the escort budget',()=>{
  const play=load(savedGame())
  play('const sat=x=>min(1,max(0,x))')
  const budget=(n,r)=>play('stage=waves['+(n-1)+'];stage.baseHp*strength('+r+',false)')
  for(let region=8;region<=12;region++){
    const start=5*region-4
    let prev=budget(start,1)
    for(let n=start;n<start+5;n++){
      assert.ok(Math.abs(budget(n,1)-prev)<1e-7)
      for(let r=2;r<=5;r++){
        const next=budget(n,r)
        assert.ok(next>prev)
        prev=next
      }
      assert.equal(play('strength(5,true)'),1)
    }
    const ratio=prev/budget(start,5)
    assert.ok(Math.abs(ratio-(8.1-Math.max(0,region-9)*.95/3))<1e-7)
  }
})

test('Exactly five tours discover the 60 terrains and boss health rises across every wrap',()=>{
  const play=load(savedGame())
  const rows=play(`let route={next:1,cycle:1},toured=[]
    while(route&&toured.length<61){
     const j=chapterOf(route.next)
     const w=unknownMaps(j)[0]
     discoveries.add('maps',w.wave)
     run.cycle=route.cycle;stage=waves[route.next-1]
     toured.push([run.cycle,j,w.wave,bossHealth(j,run.cycle),giantHealth()])
     route=nextStop(j*5,run.cycle)
    }
    toured`)
  assert.equal(rows.length,60)
  assert.equal(new Set(rows.map(r=>r[2])).size,60)
  rows.forEach(([cycle,j,map,hp,giant],i)=>{
    assert.equal(cycle,1+Math.floor(i/12))
    assert.equal(j,1+i%12)
    assert.equal(j,Math.ceil(map/5))
    if(i)assert.ok(hp>rows[i-1][3])
    if(cycle>1)assert.equal(giant,Math.round(hp/3))
  })
  assert.equal(play('route'),null)
})

test('Former map selections skip exhausted regions without losing any hidden maps',()=>{
 const play=load(savedGame())
 play("for(const w of waves)if(![9,10,56].includes(w.wave))discoveries.add('maps',w.wave)")
 assert.equal(play("nextStop(60,1).next"),6)
 assert.equal(play("discoveries.add('maps',10);nextStop(10,2).next"),56)
 assert.equal(play("discoveries.add('maps',56);nextStop(60,2).cycle"),3)
 assert.equal(play("discoveries.add('maps',9);nextStop(10,3)"),null)
})

test('Optional post-conquest replay stays at max difficulty for exactly 12 stages',()=>{
 const play=load(savedGame(base,20))
 assert.equal(play('let dest={next:1,cycle:5,replay:true},visits=0; while(dest&&dest.replay&&dest.cycle===5&&visits<13){visits++;dest=nextStop(dest.next+4,dest.cycle,dest.replay)};visits'),12)
 assert.equal(play('dest'),null)
})
