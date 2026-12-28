// Warnings use simulation time, so pausing to place a tower also pauses the countdown.
const incidents=[
 ['기습','붉은 문에서 빠른 적이 추가로 나옵니다.','#ff9879'],
 ['보물 고블린','쓰러뜨리면 65 G 획득 · 놓쳐도 결정은 안전합니다.','#ffd564'],
 ['운석 낙하','착탄 지점의 적은 피해를 받고 장치는 2초간 멈춥니다.','#f79aff']
]
function planIncidents(round,from){
 const slot=(round-1)%5
 if(slot===0)run.order=shuffled(3)
 if(slot===2||slot===4)return
 const i=run.order[slot===3?2:slot],at=from+assaultSpan()*(slot===0?.53:.41)
 const lane=Math.floor(Math.random()*lanes.length)
 run.events.push({i,at,lane,round})
}
// Divert one existing squad per breach. Match its actual road, keep the
// opening salvo intact and never reschedule a monster or move a living one.
function planRift(group,from,span){
 const wave=waveOf(stage.wave),limit=wave-1
 // The winged horse can sprint at 2.4× speed. Keep it on the full road.
 const eligible=group.filter(q=>q.at>=from+span*.23&&!q.elite&&q.id!==49&&q.rank!=='captain'&&q.rank!=='runner')
 let squad=[]
 for(const q of eligible){
  const pack=eligible.filter(v=>v.lane===q.lane&&v.at>=q.at&&v.at<=q.at+7).slice(0,limit)
  if(pack.length>squad.length)squad=pack
  if(squad.length===limit)break
 }
 if(!squad.length)return
 const {at,lane}=squad[0],d=lanes[lane].length*[.36,.46,.55][wave-3]
 const [x,y]=pos(d,lane)
 const gate={at,lane,d,x,y,count:squad.length,end:squad.at(-1).at+1.1}
 run.rifts.push(gate)
 for(const q of squad)q.rift=gate
}
const riftWarning=8
function activeRift(){
 return !complete()&&run.rifts.find(r=>!r.sealed&&clock>=r.at-riftWarning&&clock<r.end)
}
function encounterStep(){
 const gate=activeRift()
 if(gate&&!gate.warn){
  gate.warn=true
  sound.cue('alert',gate.x,.75)
 }
 const ev=run.events[0]
 if(!ev||ev.at-clock>6)return
 if(!ev.warn){
  ev.warn=true
  if(ev.i===2){
   const lead=foes.filter(v=>live(v)&&!v.boss).sort(ordered)[0]
   if(lead)ev.lane=lead.lane
   const l=lanes[ev.lane],d=lead?min(l.length-75,lead.d+l.length/stage.travel*4):l.length*.42
   const [x,y]=pos(d,ev.lane)
   Object.assign(ev,{x,y})
  }
  sound.cue('alert',ev.x??lanes[ev.lane].points[0][0],.56)
 }
 if(clock<ev.at)return
 run.events.shift()
 const l=lanes[ev.lane]
 if(ev.i===0){
  const count=run.cycle>1?1:stage.wave===1?2:3+Math.floor(stage.wave/26)
  for(let j=0;j<count;j++){
   const v=spawn(stage.wave===1?1:2,j*36,true,null,ev.lane)
   v.raid=true
   if(run.cycle>1){v.giant=true;v.hp=v.max=giantHealth()}
   else v.hp=v.max=Math.round(v.max*(stage.wave===1?1:1.35))
  }
  message(gateSide(l.points[0])+' 기습 · '+count+'마리 접근 중')
  sound.cue('rush',l.points[0][0])
 }else if(ev.i===1){
  const v=spawn(2,0,true,null,ev.lane)
  v.treasure=true;v.first=false
  v.max=v.hp=Math.round(v.max*2.6)
  v.stats={...v.stats,speed:1.21,damage:0}
  message('보물 고블린 등장 · 처치 시 +65 G');sound.cue('coins',v.x)
 }else{
  run.impact={...ev,start:clock}
  for(const u of towerList())if(nearBy(u,ev,99))lock({id:98,x:ev.x,y:ev.y},u,2)
  for(const v of [...foes])if(live(v)&&nearBy(v,ev,99)){
   damage(v,75+stage.wave*2,0,null,{direct:false});debuff(v,'stun',1.4)
  }
  sound.cue('h98',ev.x,1);effect(ev,'#ffaf64',101)
 }
}
const forms=[
 ['가시 군주','가시 뿌리','#abff74'],['강철 거신','장갑 파편','#ffb664'],
 ['심해의 여제','산호 파도','#62efff'],['심연의 포식자','먹물 안개','#bd9aff'],
 ['마그마 수호자','용암 분출','#ff7248'],['과열된 용광로','과열 방벽','#ffc852'],
 ['천둥의 날개','전격 봉쇄','#ba9dff'],['시간의 파수꾼','시간 가속','#7acaff'],
 ['폭풍의 군주','역풍','#94ffd7'],['일식의 짐승','태양의 섬광','#ffe079'],
 ['빙하의 왕','혹한의 숨결','#87ebff'],['공허의 화신','공허 균열','#ff78c4']
]
function ascend(e){
 if(e.ascended)return
 e.ascended=true;e.changed=clock;e.pulse=1.3
 const [name,spell,tint]=forms[e.id-61]
 combatArt.boss(e)
 sound.cue('roar',e.x,.95,.75);effect(e,tint,112)
 message('2단계 · '+name+'　'+spell)
 // The first cast is immediate even against a high-damage build.
 wrath(e)
 awakenGrove(e)
}
function wrath(e){
 combatArt.brace(e,e.id===71)
 const i=e.id,units=towerList().sort((a,b)=>gap(a,e)-gap(b,e))
 const escorts=friends(e,215).filter(v=>!v.boss)
 e.pulse=9;e.pulsed=clock
 switch(i){
  case 61:summon(e,5,2);break
  case 62:grantShield(e,e.max*.055);e.haste=2;break
  case 63:for(const v of escorts)grantShield(v,v.max*.19);e.armor=max(e.armor,3);break
  case 64:for(const a of units.slice(0,2))a.ink=max(a.ink,2.7);break
  case 65:for(const a of units.filter(a=>nearBy(a,e,160)).slice(0,2))lock(e,a,1.35);break
  case 66:if(e.wet<=0)grantShield(e,e.max*.075);else e.stun=max(e.stun,.8);break
  case 67:lock(e,units.find(u=>ids(u.id,81,83,79))||units[0],2.4);break
  case 68:for(const v of escorts){purify(v);v.haste=3}e.haste=1.4;break
  case 69:for(const v of escorts)if(!v.freeze)v.breeze=3.4;e.breeze=2;break
  case 70:for(const a of units.slice(0,3))a.ink=max(2,a.ink);grantShield(e,e.max*.035);break
  case 71:for(const u of allies)if(isHero(u.id))u.skill+=2.5;lock(e,units.at(-1),1.2);break
  case 72:for(const v of escorts.slice(0,3))grantShield(v,v.max*.14);lock(e,units[0],1);break
 }
 proc(e,e,'crown')
 for(const v of escorts.slice(0,4))emit(i,e,v,.65)
 effect(e,forms[i-61][2],78)
}
const formDetails=[
 '뿌리 꼬마 둘을 부릅니다.','최대 체력의 2.75%만큼 보호막을 얻고 질주합니다.','주변 적을 보호하고 집게 방벽을 세웁니다.',
 '가까운 장치 두 대의 사거리를 줄입니다.','근처 장치 두 대를 봉쇄합니다.','젖지 않았다면 최대 체력의 3.75%만큼 보호막을 얻습니다.',
 '연사 장치와 전격탑을 먼저 봉쇄합니다.','호위병을 정화하고 가속합니다.','호위병과 함께 가속합니다.',
 '장치 세 대의 시야를 가리고 최대 체력의 1.75%만큼 보호막을 얻습니다.','영웅의 기술을 늦추고 먼 장치를 얼립니다.','호위병을 보호하고 가장 가까운 장치를 봉쇄합니다.'
]

// One ordinary soldier carries a banner. No additional spawn or RNG roll.
// Keep the hunt, rift and boss slots distinct even on multi-gate maps.
function planHeralds(){
 const tier=duelTier(chapterOf(stage.wave)),wave=waveOf(stage.wave)
 if(!tier||wave===1)return
 const slots=tier===1?[3]:tier===2?[1,3]:[1,3,5]
 for(const r of slots){
  if(r===5&&wave===5)continue
  const pool=queue.filter(q=>q.round===r&&!q.rift&&!q.hunt&&!q.elite&&q.id<=60&&
   !ids(q.id,8,16,19,23,27,40,49,57))
  // Prefer the middle of a pack over the first monster through the gate.
  const q=pool[Math.floor(pool.length*(r===1?.17:.51))]
  if(!q)continue
  q.signal={tier,rush:(r+wave+battleMap.wave+Math.floor(r/2))%2===0}
 }
}
const signalBearer=()=>foes.find(e=>e.banner&&live(e))
const bannerPoint=e=>({x:max(38,min(922,e.x)),y:e.y<101?e.y+48:e.y-78})
function raiseBanner(e,signal){
 const {tier,rush}=signal
 if(!e.giant)e.hp=e.max=Math.round(e.max*(1.65+tier*.25))
 e.banner={rush,tier,end:clock+16-tier}
 sound.cue('alert',e.x,.59,1.18)
}
function focusBanner(e){
 if(state!=='live'||!e?.banner||!live(e)||clock>=e.banner.end||!foes.includes(e))return false
 mark=e
 sound.cue('shield',e.x,.48,1.25)
 return true
}
function breakBanner(e){
 const reward=run.ops.energy<2
 run.ops.energy=min(2,run.ops.energy+.5)
 run.ops.banners=(run.ops.banners||0)+1
 e.banner=null
 for(const f of friends(e,148).filter(f=>!f.boss))debuff(f,'stun',1.4)
 spectacle(reward?'전령 격파 · 지휘 회복':'전령 격파!',e,76,77,135)
 sound.cue('k77',e.x,.66)
}
function soundHorn(e){
 const {tier,rush}=e.banner
 if(mark===e)mark=null
 e.banner=null
 // Limit the rally to the nearest guards. Bosses and treasure never benefit.
 const pack=friends(e,210).filter(f=>!f.boss&&!f.treasure)
  .sort((a,b)=>gap(a,e)-gap(b,e)).slice(0,2+tier)
 for(const f of [e,...pack]){
  if(rush)f.haste=max(f.haste,1.5+tier*.5)
  else grantShield(f,f.max*(.06+.04*tier),true)
  emit(rush?77:74,e,f,.65)
 }
 spectacle(rush?'진군 나팔!':'수호 나팔!',e,rush?77:74,73,150)
 sound.cue(rush?'rush':'shield',e.x,.65)
}

// Group loading is a shortcut for ordinary shots, with the exact same price,
// damage and cooldown. Never charge for an idle gun or silently change a quote.
const frostPrice=260,frostSeconds=8,frostCooldown=35
const supportTier=()=>waveOf(stage.wave)>=3
const frostWait=()=>max(0,Math.ceil((run.ops.frostAt||0)-clock-1e-7))
const frostTargets=()=>foes.filter(e=>live(e)&&!e.boss&&!e.treasure)
function canFrost(){
 return state==='live'&&supportTier()&&chapterOf(stage.wave)>=3&&
  !frostWait()&&coins>=frostPrice&&frostTargets().length>0
}
function sendFrost(){
 if(!canFrost())return false
 const group=frostTargets()
 coins-=frostPrice
 run.ops.frostAt=clock+frostCooldown
 run.ops.frostCasts=(run.ops.frostCasts||0)+1
 for(const e of group)e.frostUntil=clock+frostSeconds
 sound.cue('k78',480,.85)
 spectacle('서리 폭풍',group.sort(ordered)[0],78,74,148)
 message('서리 폭풍 · '+group.length+'명 감속 8초')
 hud()
 return true
}
function firingLine(){
 if(state!=='live'||!supportTier()||coins<salvoPrice)return []
 const guns=towerList().filter(u=>canSalvo(u)&&u.stun<=0)
 if(!guns.length)return []
 const priority=e=>e===mark?3:e.boss?2:e.banner?1:0
 const targets=foes.filter(e=>live(e)&&!untargetable(e)).sort((a,b)=>priority(b)-priority(a)||ordered(a,b))
 const result=[],limit=min(3,Math.floor(coins/salvoPrice))
 for(const e of targets){
  for(const u of guns)if(!result.includes(u)&&nearBy(u,e,range(u))){
   result.push(u)
   if(result.length===limit)return result
  }
 }
 return result
}
function loadBattery(quoted){
 if(!quoted?.length)return false
 const guns=firingLine()
 if(guns.length!==quoted.length||guns.some(u=>!quoted.includes(u)))return false
 for(const u of guns)loadSalvo(u)
 run.ops.batteries=(run.ops.batteries||0)+1
 sound.cue('up',guns[0].x,.83,1.16)
 message('결전탄 장전 · '+guns.map(u=>u.cell).join(' / ')+' · 15초간 사격 피해 +65%')
 hud()
 return true
}
