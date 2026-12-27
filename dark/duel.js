// Campaign encounters use the simulation clock. No new spawn, reroll or pause.
// Wind-ups sit outside the boss's ordinary cast cycle. Crowd control still
// buys time against the old skills, but it cannot stall the weak point timer.
const omens=[
 null,null,
 ['산호 감옥','가까운 장치 봉쇄','bind',1],
 ['심해의 장막','고가 장치 시야 감소','ink',2],
 ['분화구','가까운 장치 봉쇄','bind',2],
 ['용광로 점화','보스 가속','rush',0],
 ['벼락 우리','연사 장치 봉쇄','bolt',2],
 ['시간 도약','호위병 가속','march',0],
 ['폭풍 전선','보스와 호위병 가속','storm',0],
 ['일식','먼 장치 시야 감소','eclipse',3],
 ['빙하 쇄도','먼 장치 봉쇄','frost',2],
 ['공허의 낙인','강한 장치 봉쇄','void',3]
]
function duelTier(j){return j<3?0:j<6?1:j<10?2:3}
const exposed=e=>e.weakUntil>clock
// The last three bosses give the shortest opening. Reward a timed counter.
const exposurePercent=id=>id>=70?40:25
const goldWindow=e=>!!e?.omen&&clock>=e.omen.open&&clock<e.omen.end
function forecastBlow(e,tier){
 const [name,desc,kind,count]=omens[e.id-61]
 const units=towerList().filter(u=>!repairing(u))
 const score=u=>kind==='void'||kind==='ink'?u.value:
  kind==='frost'||kind==='eclipse'?gap(u,e):
  kind==='bolt'?1000/towers[u.id-79][3]:-gap(u,e)
 const targets=units.sort((a,b)=>score(b)-score(a)).slice(0,count).map(u=>u.cell)
 const open=clock+2.5,end=open+[0,5,4.4,3.9][tier]
 e.omen={name,desc,kind,targets,start:clock,open,end}
 e.blowCount=(e.blowCount||0)+1
 sound.cue('alert',e.x,.74,.78)
}
function counterBlow(e,skill=false){
 if(state!=='live'||!e?.omen||!live(e)||clock>=e.omen.end||!skill&&!goldWindow(e))return false
 e.omen=null;e.weakUntil=clock+5;e.nextOmen=clock+9
 run.ops.counters=(run.ops.counters||0)+1
 effect(e,'#ffcf61',103)
 spectacle('강공 차단!',e,76,73,118)
 sound.cue('k73',e.x,.7,1.25);sound.cue('up',e.x,.6,1.17)
 return true
}
function landBlow(e){
 combatArt.brace(e)
 const {kind,targets,name}=e.omen
 e.omen=null;e.nextOmen=clock+7
 const group=friends(e,215).filter(v=>!v.boss).slice(0,5)
 if(['rush','march','storm'].includes(kind)){
  if(kind!=='march'||!group.length)e.haste=max(e.haste,kind==='rush'?2.6:1.65)
  if(kind!=='rush')for(const v of group){
   v.haste=max(v.haste,3);emit(e.id,e,v,.85)
  }
 }else for(const u of towerList()){
  if(!targets.includes(u.cell)||repairing(u))continue
  if(kind==='ink'||kind==='eclipse'){
   u.ink=max(u.ink,4);emit(e.id,e,u,1,'lock')
  }else lock(e,u,kind==='frost'?2.25:1.8)
 }
 spectacle(name,e,75,76,108)
 sound.cue('rush',e.x,.77,.85)
}
function duelStep(e){
 if(run.endless||e.id<63||stage.wave!==(e.id-60)*5||state!=='live')return
 if(e.omen){
  if(clock>=e.omen.end)landBlow(e)
  else if(goldWindow(e)&&!e.omen.rang){
   e.omen.rang=true;sound.cue('shield',e.x,.84,1.34)
  }
  return
 }
 if(clock<e.nextOmen)return
 const tier=duelTier(e.id-60),i=e.blowCount||0
 const threshold=[null,[.78,.38],[.83,.55,.26],[.88,.66,.43,.21]][tier][i]
 if(threshold&&e.hp<=threshold*e.max)forecastBlow(e,tier)
}
// Both drawing and hit testing use this position, including at a gate or bend.
function weakPoint(e){
 return {x:max(48,min(912,e.x)),y:max(48,min(492,e.y-20*bossSize(e)))}
}
function strikePoint(p){
 if(state!=='live')return false
 const e=foes.find(f=>f.omen&&live(f))
 if(!e||!nearBy(p,weakPoint(e),board.clientWidth<600?47:35))return false
 if(goldWindow(e))return counterBlow(e)
 message('금빛으로 바뀌면 약점을 누르세요.')
 return true
}

// Mark a few members of an actual pack. They keep their paths, bounties,
// species and spawn times. Tactical choices cannot add more monsters.
function planHunts(){
 run.hunts=[]
 const j=chapterOf(stage.wave),w=waveOf(stage.wave),tier=duelTier(j)
 if(run.endless||!tier||w===1)return
 const rounds=tier===1?[(w+j)%2?2:4]:[2,4]
 for(const round of rounds){
  const pack=queue.filter(q=>q.round===round)
  const start=pack[0].at
  const pool=pack.filter(q=>!q.elite&&q.id<=60&&!q.rift&&!ids(q.id,19,23,27,49,58))
  const lane=pool[0]?.lane
  const members=pool.filter(q=>q.lane===lane&&q.at<start+assaultSpan()*.66).slice(0,2+tier)
  if(!members.length)continue
  const at=members[0].at
  const swift=(stage.wave+round/2+battleMap.wave)%2===0
  const hunt={lane,at,start:at-12,count:members.length,remaining:members.length,
   swift,bonus:30+10*tier,choice:'',tier,deadline:members.at(-1).at+12}
  run.hunts.push(hunt)
  for(const q of members)q.hunt=hunt
 }
}
function huntOffer(){
 return run.hunts?.find(h=>!h.choice&&clock>=h.start&&clock<h.at)
}
function chooseHunt(option){
 const h=huntOffer()
 if(!h||state!=='live'||!['bind','bounty'].includes(option))return false
 h.choice=option
 const x=lanes[h.lane].points[0][0]
 sound.cue(option==='bind'?'k78':'coins',x,.72)
 return true
}
function huntStep(){
 for(const h of run.hunts){
  if(!h.warned&&clock>=h.start&&clock<h.at){
   h.warned=true;sound.cue('alert',lanes[h.lane].points[0][0],.5,1.18)
  }
  if(!h.resolved&&h.choice==='bounty'&&clock>=h.deadline){
   h.resolved=true
   message('추격 시간 종료 · 추가 보상 없음')
  }
 }
}
function joinHunt(e,h){
 e.hunt=h
 // Difficulty is localized to a named squad. No global HP or speed increase.
 const scale=(h.swift?.07:.20)+.055*h.tier
 e.hp=e.max=Math.round(e.max*(1+scale))
 e.pace=1+(h.swift?.09+.04*h.tier:0)+(h.choice==='bounty'?.14:0)
 effect(e,h.choice==='bind'?'#88ecff':'#ffbb64',39)
}
function settleHunt(e,kill){
 const h=e.hunt
 if(!h||h.resolved)return
 if(!kill){
  h.resolved=true
  if(h.choice==='bounty')message('추격대 돌파 · 추가 보상 없음')
  return
 }
 if(--h.remaining>0)return
 h.resolved=true
 if(h.choice!=='bounty'||clock>=h.deadline)return
 coins+=h.bonus
 run.ops.bounty=(run.ops.bounty||0)+h.bonus
 sound.cue('coins',e.x,.85);spectacle('현상금 +'+h.bonus+' G',e,73,75,90)
}

// Exact pairs, independent of placement order. No random drop and no
// permanent damage bonus. A relic's extra effect needs a manual discharge.
const masterworks=[
 {pair:[82,90],name:'얼음창',detail:'보호막을 최대 360 깎고 3초간 냉각',color:'#87eaff',cue:'k78'},
 {pair:[84,92],name:'분화의 심장',detail:'장갑을 벗기고 5초간 받는 피해 +18%',color:'#ff9453',cue:'k75'},
 {pair:[85,93],name:'혜성비',detail:'주변 적에게 추가 폭발 피해 160',color:'#8bffd1',cue:'k77'},
 {pair:[88,97],name:'별을 삼킨 눈',detail:'남은 체력이 35% 이하면 추가 피해 600',color:'#f1a2ff',cue:'h88'},
 {pair:[94,98],name:'개기월식',detail:'중독시키고 5초간 회복 차단',color:'#dcb3ff',cue:'h97'}
]
function masterIndex(u){
 if(!u?.core)return -1
 const a=u.id,b=u.core.id
 return masterworks.findIndex(({pair})=>pair[0]===min(a,b)&&pair[1]===max(a,b))
}
const masterOf=u=>masterworks[masterIndex(u)]
const forgeName=u=>masterOf(u)?.name||designs[u.design][0]
const masterForDesign=d=>masterworks.find(m=>forgeType({id:m.pair[0]},{id:m.pair[1]})===d)
const mastered=m=>!!m&&discoveries.has('masters',masterworks.indexOf(m))&&m.pair.every(available)
const masterClue=m=>{
 const [a,b]=m.pair
 const hint=id=>available(id)?info(id)[0]:chapterName(needs.get(id))+' 보상'
 return hint(a)+' + '+hint(b)
}
const pairName=m=>m.pair.map(id=>info(id)[0]).join(' + ')
function recordForge(u){
 discoveries.add('recipes',u.design)
 const i=masterIndex(u)
 if(i>=0)discoveries.add('masters',i)
}
function awakenMaster(u,e,near){
 const i=masterIndex(u),m=masterworks[i]
 if(!m||stage.wave<=10||run.endless)return
 const targets=[e,...near.filter(f=>f!==e&&nearBy(f,e,145))].slice(0,5)
 run.ops.masterCasts=(run.ops.masterCasts||0)+1
 run.masterFx={x:e.x,y:e.y,sx:u.x,sy:u.y,index:i,start:clock}
 sound.cue(m.cue,e.x,.65,1.19)
 for(const v of targets){
  if(complete()||!live(v))continue
  if(i===0){v.shield=max(0,v.shield-360);debuff(v,'slow',3);v.chill=max(v.chill||0,v.slow)}
  if(i===1){v.armor=0;v.shatterUntil=clock+5}
  if(i===2)damage(v,160,0,u,{direct:false,combo:true})
  if(i===3&&v.hp<=v.max*.35)damage(v,600,0,u,{direct:false,combo:true})
  if(i===4){v.eclipseUntil=clock+5;applyDot(v,15,48,u)}
 }
}
function celebrateForge(u){
 const m=masterOf(u)
 sound.cue(m?.cue||fusionCue(u.design),u.x,.68,1.04)
 if(m)sound.cue('join',u.x,.7,.89)
}
