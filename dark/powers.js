// All distances are in world pixels. Timers use simulation seconds.
const gargoyleLiftTime=4,gargoylePreviewTime=gargoyleLiftTime+1
const slimeUpdraftTime=6
const powerNames=['',
 '새싹 행진','잎새 질주','도토리 방패','회복 포자','뿌리 결속',
 '돌가죽','가시 구르기','굴 파기','홍옥 비행','바위뿔 돌진',
 '소라 숨기','가시 폭발','수정 방울','물살 도약','비취 장갑',
 '안개 장막','먹물 세례','유인등','갈고리 부활','피 냄새',
 '불씨 가속','화상 흡수','잿불 부화','횃불 행진','용암 갑주',
 '톱니 분열','시한 폭발','삼중 방패','긴급 수리','성벽 분쇄',
 '전류 가속','전광 탈출','뇌전 부양','차단 구름','봉쇄 침',
 '벌떼 비행','정화의 종','태엽 질주','시간 간섭','시간 역행',
 '역풍','날개 질주','잔상 회피','화염 상승류','바위 절단',
 '활공','햇무리 방패','햇살 기도','천마 비상','수호의 맹세',
 '눈밭 도약','빙판 길','무리의 분노','프로스트 아머','한파',
 '흑월 비행','그림자 장막','탐욕의 자물쇠','추월의 가호','공허의 결계',
 '뿌리 소환','철성의 깃발','산호 방벽','심연의 촉수','화산 돌진','용광로 재생',
 '폭풍 흡수','시간 반전','비취 회오리','일륜 방패','서리 사슬','세 개의 왕관',
 '돌벽','밀물','불길','낙뢰','돌풍','얼음창']
for(const id of groupIds(0))powerNames[id]=heroes[heroIndex(id)][2]
const bossStates=['검은 왕관','갈라진 왕관','빛을 삼키는 검']
const cycles={13:4,14:5,17:6,18:8,29:3,37:6,48:5,55:6,60:5,
 61:12,63:8,64:10,66:10,69:9,71:8,72:10}
const winds={61:2,63:.55,64:2,65:2,66:.65,68:3,69:2,71:2,72:2}
const nearBy=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<=r*r
const live=e=>e.hp>0&&!e.egg
// Scale only the new grant. A refresh must never shrink an existing shield.
function grantShield(target,amount,refresh=false){
 const value=target.boss?amount*.5:amount
 target.shield=refresh?max(target.shield,value):target.shield+value
}
const towerList=()=>allies.filter(a=>isTower(a.id))
const friends=(e,r=144)=>foes.filter(f=>f!==e&&live(f)&&nearBy(f,e,r))
const ordered=(a,b)=>roadDelta(b,a)||a.seq-b.seq
const untargetable=e=>e.hidden>0||e.veil>0
function emit(id,from,to=from,scale=1,type=''){
 if(bursts.length>=96)bursts.shift()
 const span=id>60?1.04:.69
 bursts.push({id,type,scale,sx:from.x,sy:from.y,x:to.x,y:to.y,span,life:span})
}
function proc(e,to=e,type=''){
 e.anim=.04
 emit(e.id,e,to,e.boss?1.45:1,type)
}
function spawn(id,d=0,extra=false,entry=null,lane=entry?.lane??0){
 const boss=id>60,stats=boss?{hp:1,speed:.5,gold:0,damage:10}:DATA.roles[waves[id-1].newEnemy.role]
 const round=entry?.round||run.round,elite=!!entry?.elite
 // Only road monsters are giants. A boss summon, clone or treasure
 // courier keeps its own rules and cannot trigger the boss victory.
 const giant=run.cycle>1&&!boss&&!extra
 const baseHP=Math.round(stage.baseHp*stats.hp*strength(round,boss)*(elite?1.55:1))
 const density=stage.wave===1?.59:.70
 const life=boss?bossHealth(id-60,run.cycle):giant?giantHealth():max(1,Math.round(enemyHealth(baseHP,entry)*density))
 let [x,y]=pos(d,lane)
 let e={id,x,y,d,lane,seq:++serial,round,elite,hp:life,max:life,stats,boss,giant,extra,t:0,age:0,step:0,face:gateSide(lanes[lane].points[0])==='동쪽'?-1:1,anim:2,
  hit:0,freeze:0,stun:0,slow:0,wet:0,fire:0,fireCD:0,shield:0,cd:cycles[id]??Infinity,
  cast:null,rush:null,hidden:0,veil:id===16?3:0,count:0,armor:0,first:true,cracked:0,seed:(serial*2.37)%6,vel:0,
  phase:0,bank:0,egg:0,taunt:0,armored:0,haste:0,breeze:0,healing:0,rest:0,wing:0,
  flying:false,group:0,sun:false,cloud:false,guard:null,lines:[],dots:0}
 if(id===61)e.cd=2
 if(id===63||id===66)e.cd-=winds[id]
 if(id===18)e.cd=3
 if(id===40)e.past=[{t:0,hp:life}]
 if(id===58){e.bank=min(coins,20);coins-=e.bank;hud()}
 if(id===59)e.ahead=new Set(foes.filter(f=>alongRoad(e,f)&&roadDelta(f,e)>0).map(f=>f.seq))
 e.flying=airborne(e);foes.push(e)
 discoveries.add('enemies',id)
 if(boss){sound.cue('roar',x,.8,.84+(id%5)*.07);combatArt.boss(e)}
 if(id===72)phaseChange(e)
 if(ids(id,1,3,7,9,15,16,28,33,42,43,44,46,54,56,58,62,67,70,72))emit(id,e)
 return e
}
function refund(e){
 if(e.bank){coins+=e.bank;e.bank=0;emit(58,e,e,1,'open');hud()}
}
// Repeated percentage heals on a large, continually pushed-back squad
// can otherwise outheal the entire board indefinitely.
const exhausted=e=>e.giant&&e.age>=60
function heal(e,f,fraction){
 if(!live(f)||blocksHealing(f)||exhausted(f)&&ids(e.id,29,48))return
 let actual=min(f.max-f.hp,f.max*fraction*(f.ailments?.[15]?.left>0?.5:1))
 f.hp+=actual
 if(actual>0)emit(e.id,e,f,.91,'heal')
}
function lock(e,u,seconds){
 if(u?.satellite)u=allies.find(a=>a.core===u)
 if(!u||!allies.includes(u))return
 u.stun=max(u.stun,seconds*(perk(10)?.65:1));u.bound=e.id
 emit(e.id,e,u,1,'lock')
}
function perish(e,suicide=false,blast=null){
 if(e.gone)return
 const i=e.id
 if(e.first&&!suicide&&ids(i,19,23)){
  e.first=false;e.hp=e.max*(i===19?.25:.2);purify(e);e.rush=null;proc(e)
  if(i===23){e.egg=3;e.vel=0}
  return
 }
 e.gone=true;e.hp=0;refund(e)
 if(!suicide)combatArt.fall(e)
 if(e.hunt)settleHunt(e,!suicide)
 if(e.banner&&!suicide)breakBanner(e)
 if(blast)noteBlastKill(blast)
 if(e.treasure){coins+=65;sound.cue('coins',e.x);message('보물 고블린 처치 · +65 G');effect(e,gold,65)}
 if(!e.extra&&!suicide){
  reward(e)
  if(e.boss){
   sound.creature(i,e.x)
   if(stage.boss&&i===60+chapterOf(stage.wave)&&state==='live'&&hp>0){
    run.bossSlain=true
    finishBattle(true,e)
    return
   }
  }
  else if(e.stats.gold)sound.cue('coins',e.x,.23,1.04+(i%5)*.06)
 }
 if(mark===e)mark=null
 if(i===4){proc(e);for(let f of friends(e,96))heal(e,f,.10)}
 if(i===12){proc(e);lock(e,nearest(towerList().filter(a=>nearBy(e,a,120)),e),1)}
 if(i===52){proc(e);fields.push({id:i,lane:e.lane,x:e.x,y:e.y,life:3,d:e.d})}
 for(let f of foes)if(live(f)){
  if(f.id===20&&alongRoad(e,f)&&roadDelta(e,f)>0&&f.count<5){f.count++;proc(f)}
  if(f.id===53&&i===53&&f.count<4){f.count++;proc(f)}
 }
 effect(e,'#ffe089',e.boss?90:27);hud()
}
function cancelCharge(e){
 if(!ids(e.id,65,72)||!(e.cast?.charge||e.rush?.charge))return false
 e.cast=e.rush=null;e.anim=1;e.stun=max(e.stun,2);e.vel=0
 emit(78,e,e,1.3,'interrupt');return true
}
function purify(e){
 e.stun=e.freeze=e.slow=e.fire=e.wet=e.fireCD=e.firePower=0;e.chill=e.cracked=e.frostHits=0;e.ailments={}
}
function soak(e,time){
 e.wet=max(e.wet,time)
 if(e.healing>0){e.healing=0;emit(74,e,e,1.3,'cool')}
}
function debuff(e,status,time){
 if(!live(e))return
 if(status==='slow'){
  if((e.id===7&&e.t<4)||(e.id===46&&e.first))return
  if(e.id===32&&e.first){e.first=false;proc(e);startRush(e,48,.37);return}
 }
 if(status==='freeze'){
  if(e.id===51){proc(e);startRush(e,96,.53);return}
  if(cancelCharge(e))return
 }
 e[status]=max(e[status],time*(e.boss?.5:1))
}
function ignite(e){
 if(e.id===21&&!e.burning){proc(e);e.haste=3;e.burning=true}
 if(e.id===54&&e.first){e.first=false;proc(e,e,'melt')}
}
function startRush(e,distance,duration,delay=0,charge=false){
 if(!live(e)||distance<0&&e.boss)return
 if(e.id===41&&distance<0){
  for(let f of friends(e))f.breeze=3
  proc(e)
 }
 e.rush={distance,duration,elapsed:-delay,charge}
 if(distance<=-46&&e.d>18)e.rush.lift=min(25,abs(distance)*.24)
 if(ids(e.id,14,51,32,43))e.anim=0
}
function rushStep(e,dt){
 let r=e.rush
 if(!r)return 0
 const ease=t=>sat(t)**2*(3-2*sat(t))
 let prev=ease(r.elapsed/r.duration)
 r.elapsed+=dt
 if(r.elapsed>=r.duration-1e-8)e.rush=null
 return r.distance*(ease(r.elapsed/r.duration)-prev)
}
function rewind(e){
 let sample=e.past[0]
 for(let h of e.past){if(h.t>e.age-3+1e-6)break;sample=h}
 e.first=false;e.hp=sample.hp;proc(e)
}
// A direct hit can be dodged. A splash, a secondary arc and an ailment tick
// are different events, even if all four originated from the same turret.
function damage(e,amount,id,origin=null,flags={}){
 if(run.bossSlain||!e||e.hp<=0||amount<=0)return false
 if(!flags.divine)amount*=damageBonus(e,id,flags.dot,origin)
 let i=e.id,hit=!flags.dot&&!flags.combo,lightning=elements[id]===76,pierce=id===82
 if(e.egg){e.hp-=amount;e.hit=.16;if(e.hp<=0)perish(e,false,flags.blast);return false}
 // Divine damage is fixed before shields. Keep revives, phase changes and boss gates.
 if(!flags.divine){
  if(i===43&&e.first&&hit&&flags.direct!==false){
   e.first=false;startRush(e,96,.49);proc(e);return false
  }
  if(i===3&&e.first){e.first=false;proc(e);return false}
  if(e.armor>0){
   if(hit){sound.cue('shield',e.x);e.armor--;combatArt.strike(e,id,origin,0,e.armor?'block':'break');emit(63,e,e,.61,'block')}
   return false
  }
  if(flags.burn){
   if(i===22){heal(e,e,amount/e.max);return false}
   ignite(e)
  }
  if(i===67&&lightning&&e.t%13<5){grantShield(e,amount);proc(e);return false}
  if(i===28&&hit&&e.count<3){e.count++;amount*=.2;proc(e)}
  if(i===62&&e.t%12>=6)amount*=1.3
  if(i===70&&e.t%12<4&&origin&&isTower(id)){
   let [x1,y1]=pos(e.d-3,e.lane),[x2,y2]=pos(e.d+3,e.lane)
   if((origin.x-e.x)*(x2-x1)+(origin.y-e.y)*(y2-y1)>0)amount*=.1
  }
  if(i===5&&e.group>=3)amount*=.8
  if(i===6)amount=max(1,amount-5)
  if(i===11&&e.rest>0)amount*=.5
  if(i===53)amount*=1-.1*e.count
  if(i===59&&e.armored>0)amount*=.6
  if(e.cloud&&flags.chain)amount*=.5
  if(!pierce){
   if(i===15&&e.hp>e.max*.5)amount*=.65
   if(i===25&&e.armored>0)amount*=.6
   if(i===54&&e.first)amount*=.5
   if(i===62&&e.t%12<6)amount*=.25
   if(i===72&&!e.phase)amount*=.4
   if(e.sun)amount*=.7
  }
  if(e.wet>0)amount*=1.2
  if(e.cracked>0||e.shatterUntil>clock)amount*=1.18
  if(e.boss&&e.guard&&live(e.guard)&&nearBy(e,e.guard,144)){
   let g=e.guard
   amount*=.5;g.hp-=amount;g.hit=.16
   emit(50,g,e,.9,'guard')
   if(g.hp<=0)perish(g,false,flags.blast)
  }
  if(hit&&!flags.blast&&(isTower(id)||isHero(id))){
   if(e.shield>0||e.armored>0)sound.cue('shield',e.x,.48)
   if(!e.shield||amount>e.shield)sound.hit(id,e.x,origin?.lvl)
  }
 }
 const shielded=e.shield>0
 if(shielded){let block=min(amount,e.shield);e.shield-=block;amount-=block}
 if(i===26&&e.first&&!e.extra){
  e.first=false;let copy=spawn(26,max(0,e.d-22),true,null,e.lane)
  copy.max=copy.hp=max(1,Math.round(e.max*.2));proc(e,copy)
 }
 if(i===31&&lightning){e.haste=1;proc(e)}
 if(i===35&&hit&&isTower(origin?.id)&&++e.count%5===0){lock(e,origin,2);e.anim=0}
 if(i===46&&e.first){e.first=e.flying=false;proc(e)}
 if(flags.dot&&amount>0){
  e.tickHP=e.hp;e.tickAt=clock;e.tickTint=flags.burn?'#ffab43':'#c7ff6c'
 }
 if(e.grove)amount=min(amount*.10,max(0,e.hp-e.grove.floor))
 if(!flags.dot){
  const kind=shielded?(e.shield>0?'block':'break'):flags.critical?'crit':''
  if(kind||amount>0)combatArt.strike(e,id,origin,amount,kind)
 }
 e.hp-=amount;e.hit=.16
 if(e.boss&&!e.ascended&&e.hp<=e.max*.5){
  e.hp=max(1,e.hp)
  ascend(e)
 }
 if(hit&&!flags.blast&&!flags.divine&&e.hp>0&&amount>0)infuse(e,elements[id])
 if(e.gone)return false
 if(i===40&&e.first&&e.hp<=e.max*.5)rewind(e)
 if(e.hp<=0){perish(e,false,flags.blast);return false}
 if(i===11&&e.first&&e.hp<=e.max*.5){e.rest=2;e.first=false;proc(e)}
 if(i===25&&e.first){e.armored=5;e.first=false;proc(e)}
 if(i===57&&e.first){e.veil=2;e.first=false;proc(e)}
 if(i===49&&e.first&&e.hp<=e.max*.5){e.first=false;proc(e)}
 if(i===72)phaseChange(e)
 return true
}
// Re-evaluate proximity effects as a snapshot, independently of spawn order.
function auras(){
 for(let e of foes){
  e.sun=e.cloud=e.tailwind=false;e.guard=null;e.wing=0;e.group=1;e.lines.length=0
 }
 for(let e of foes){
  if(!live(e))continue
  if(ids(e.id,5,36)){
   for(let f of foes)if(f!==e&&f.id===e.id&&live(f)&&nearBy(e,f,144))e.group++
   let together=e.group>=(e.id===5?3:4)
   if(together&&!e.together)proc(e)
   e.together=together
  }
  if(!ids(e.id,24,34,44,47,50))continue
  if(e.id===44&&e.t>=slimeUpdraftTime)continue
  let group=friends(e,144)
  if(e.id===44)group=group.sort((a,b)=>gap(a,e)-gap(b,e)).slice(0,2)
  for(let f of group){
   if(e.id===24)f.tailwind=true
   if(e.id===34)f.cloud=true
   if(e.id===44)f.wing=1
   if(e.id===47)f.sun=true
   if(e.id===50){
    if(!f.boss)continue
    if(!f.guard||gap(f,e)<gap(f,f.guard))f.guard=e
   }
   e.lines.push(f)
  }
  if(!e.linked&&e.lines.length)proc(e,e.lines[0])
  e.linked=e.lines.length>0
 }
}
function airborne(e){
 let i=e.id
 return !!(e.wing||ids(i,9,36,43,44)||i===33&&e.t<gargoyleLiftTime||i===42&&e.t<5||
  i===46&&e.first||i===49&&e.hp<=e.max*.5||i===56&&e.d<roadOf(e).length*.3||i===67&&e.t%13<5)
}
function activeMob(e){
 let i=e.id
 if(i===8&&e.first&&e.d>=roadOf(e).length/2){e.first=false;e.hidden=2;proc(e)}
 if(i===2&&e.first&&e.d>=roadOf(e).dist[1]){e.first=false;e.haste=2;proc(e)}
 if(i===10&&e.first&&e.d>=.7*roadOf(e).length){e.first=false;e.haste=3;proc(e)}
 if(i===27&&e.age>=8-1e-6){
  for(let a of towerList())if(nearBy(e,a,144))lock(e,a,3)
  proc(e);perish(e,true);return
 }
 if(i===39&&e.first){
  let heroes=allies.filter(a=>isHero(a.id)&&nearBy(e,a,96))
  if(heroes.length){e.first=false;for(let a of heroes){a.skill=max(0,a.skill)+3;proc(e,a)}}
 }
 if(i===59){
  for(let f of foes)if(f!==e&&live(f)){
   if(!alongRoad(e,f))continue
   const delta=roadDelta(f,e)
   if(delta>0)e.ahead.add(f.seq)
   if(delta<0&&e.ahead.delete(f.seq)){e.armored=1;proc(e)}
  }
 }
 if(i===40){
  if(e.past.at(-1).t+0.05<=e.age+1e-6)e.past.push({t:e.age,hp:e.hp})
  while(e.past.length>1&&e.past[1].t<=e.age-3)e.past.shift()
 }
 if(e.cd>1e-6)return
 e.cd+=cycles[i]
 let pool=friends(e),target
 if(i===13){
  target=pool.filter(f=>!exhausted(f)).sort((a,b)=>a.shield/a.max-b.shield/b.max||ordered(a,b))[0]
  if(target)grantShield(target,target.max*.25,true)
 }
 if(i===14)startRush(e,48,.41)
 if(i===17||i===55){
  target=nearest(towerList(),e)
  if(target&&i===17)target.ink=3
  if(target&&i===55)lock(e,target,2)
 }
 if(i===18)e.taunt=3
 if(i===29){
  target=foes.filter(f=>f!==e&&live(f)&&f.hp<f.max).sort((a,b)=>a.hp-b.hp)[0]
  if(target)heal(e,target,.15)
 }
 if(i===37){
  target=nearest(foes.filter(f=>f!==e&&live(f)),e)
  if(target)purify(target)
 }
 if(i===48)for(let f of [e,...pool])heal(e,f,.08)
 if(i===60){
  target=foes.find(f=>f.boss&&live(f))
  if(target)grantShield(target,target.max*.02)
 }
 proc(e,target||e)
}
function phaseChange(e){
 let phase=e.hp>e.max*.7?0:e.hp>e.max*.35?1:2
 if(phase<=e.phase)return
 e.phase=phase;e.cast=null;e.cd=0;proc(e,e,'crown')
 if(phase===1){summon(e,56,6);e.cd=10}
 else{prepare(e,2);e.cd=10}
}
function summon(e,id,n){
 for(let k=0;k<n;k++){
  let f=spawn(id,max(0,e.d-21*k),true,null,e.lane)
  emit(e.id,e,f,.86,'summon')
 }
}
function prepare(e,duration){
 let i=e.id,targets=[],list=towerList()
 if(i===64)targets=list.sort((a,b)=>b.value-a.value).slice(0,1)
 if(i===71){
  let d=Infinity
  for(let a of list)for(let b of list)if(a!==b&&gap(a,b)<d){targets=[a,b];d=gap(a,b)}
  if(list.length===1)targets=list
 }
 sound.creature(i,e.x)
 e.cast={left:duration,duration,targets,charge:i===65||i===72&&e.phase===2}
 e.anim=0
}
function release(e){
 combatArt.brace(e)
 let {targets,charge}=e.cast
 sound.cue(charge?'rush':'alert',e.x,.65,.91+(e.id%4)*.07)
 e.cast=null;e.anim=.42
 proc(e);e.anim=.42
 switch(e.id){
  case 61:summon(e,5,4);break
  case 63:e.armor=12;break
  case 64:case 71:for(let a of targets)lock(e,a,e.id===64?5:4);break
  case 66:if(e.wet<=0)e.healing=4;else emit(74,e);break
  case 68:for(let f of foes)if(live(f)&&!f.boss)heal(e,f,1);break
  case 69:
   for(let f of foes)if(live(f)&&!f.boss&&alongRoad(e,f)&&roadDelta(e,f)>=0&&roadDelta(e,f)<=144&&f.freeze<=0){
    startRush(f,144,.59);emit(e.id,e,f)
   }
   break
  case 72:if(e.phase===1)summon(e,56,6);break
 }
 if(charge)startRush(e,192,.68,0,true)
}
function bossStep(e,dt){
 if(e.ascended&&(e.pulse-=dt)<=0)wrath(e)
 let i=e.id
 if(ids(i,62,67,70)){
  let on=i===62?e.t%12<6:i===67?e.t%13<5:e.t%12<4
  if(e.on!==on){e.on=on;proc(e,e,on?'guard':'break')}
 }
 if(!e.cast&&!e.rush){
  if(i===65||i===68){
   let hp=(i===65?[.75,.35]:[.6,.25])[e.count]
   if(e.hp<=e.max*hp){e.count++;prepare(e,winds[i])}
  }else if(e.cd<=1e-6&&(i!==72||e.phase)){
   e.cd+=cycles[i]
   prepare(e,winds[i])
  }
 }
 if(e.cast){
  e.cast.left-=dt;e.anim=.4*(1-e.cast.left/e.cast.duration)
  if(e.cast.left<1e-6)release(e)
 }
 if(e.healing>0){
  if(e.wet>0)e.healing=0
  else if(blocksHealing(e))e.healing=max(0,e.healing-dt)
  else{e.hp=min(e.max,e.hp+e.max*(e.ailments?.[15]?.015:.03)*min(dt,e.healing));e.healing=max(0,e.healing-dt)}
 }
}
function heroCast(u,at){
 if(repairing(u))return
 let id=u.id,color=hcols[heroIndex(id)]
 u.skill=heroes[heroIndex(id)][4]*(run.gear===7?.82:1);u.anim=0;u.face=at.x<u.x?-1:1
 sound.skill(id,u.x,at.x)
 emit(id,u,at,1.2)
 if(id===73||id===75){
  let d=at.d
  fields.push({x:at.x,y:at.y,lane:at.lane,id,life:id===73?4:5,d,color,blocked:new Set()})
  if(id===73)for(let e of foes)if(e.cast?.charge&&alongRoad(e,at)&&roadDelta(at,e)>=-18&&roadDelta(at,e)<=192)cancelCharge(e)
  return
 }
 if(id===77)for(let a of allies)if(a.stun>0){
  emit(77,a,a,.95,'clean');a.stun=0;a.bound=0
 }
 let near=foes.filter(f=>live(f)&&nearBy(at,f,id===77?120:96))
 if(id===76||id===100)near.sort((a,b)=>gap(a,at)-gap(b,at)).splice(id===100?8:6)
 for(let f of near){
  if(run.bossSlain)return
  if(guardianOf(id)){
   const power=id===103&&f.shield>0?220:[130,80,100,140,100,110][id-100]
   if(id===103)f.shield=0
   if(id===100)emit(id,u,f,.7,'strike')
   if(!damage(f,power,id,u,{direct:false}))continue
   if(id===100)debuff(f,'stun',1)
   if(id===101)debuff(f,'slow',6)
   if(id===102)startRush(f,-96,.52)
   if(id===104){debuff(f,'freeze',2);debuff(f,'slow',5)}
   if(id===105)f.cracked=max(f.cracked,4)
   continue
  }
  if(id===74){soak(f,6);debuff(f,'slow',6);infuse(f,74)}
  if(id===76){
   emit(id,u,f,.87,'strike')
   if(damage(f,180,id,u,{direct:false,chain:f!==near[0]})&&f.wet>0)debuff(f,'stun',1)
  }
  if(id===77){infuse(f,77);if(!f.boss)startRush(f,-132,.56)}
  if(id===99){f.shield=0;damage(f,160,id,u,{direct:false})}
  if(id===78&&damage(f,120,id,u,{direct:false}))debuff(f,'freeze',f.wet>0?3.5:2.5)
 }
}
const rangeScale=()=>perk(4)?1.07:1
const towerRangeScale=()=>rangeScale()*(run.gift===1?1.12:1)*(run.gear===3?1.08:1)
function range(u){
 if(isHero(u.id))return 144*rangeScale()
 return baseReach(u)*48*towerRangeScale()*(u.ink>0?.7:1)
}
function aim(u,near){
 if(near.includes(mark)){
  // A banner should not pull the last line of defense off a breach.
  const front=near[0]
  if(mark.banner&&front!==mark&&remaining(front)<=roadOf(front).length*.18)return front
  return mark
 }
 if(isTower(u.id)){
  let lure=near.find(e=>e.taunt>0&&nearBy(e,u,144))
  if(lure)return lure
  if(u.aim===1)return near.reduce((a,b)=>!a||a.hp<b.hp?b:a,null)
  if(u.aim===2)return near.find(e=>!e.boss&&waves[e.id-1].newEnemy.role==='지원')||near[0]
 }
 return near[0]
}
function allyStep(u,dt){
 if(repairing(u)){repairAlly(u);if(repairing(u))return}
 u.t+=dt;u.anim+=dt*(isTower(u.id)?1/animDuration(u.id-79):1.3)
 u.burst=max(0,(u.burst||0)-dt);u.stun-=dt;u.move-=dt;u.ink-=dt;u.skill=max(0,u.skill-dt*chargeRate());u.cd-=dt*overdriveRate(u)
 if(u.dest){
  let d=gap(u,u.dest),s=min(d,158*dt)
  if(d<1){Object.assign(u,u.dest);u.dest=null}
  else{
   u.face=u.dest.x<u.x?-1:1;u.x+=(u.dest.x-u.x)*s/d;u.y+=(u.dest.y-u.y)*s/d
   const step=humanHero(u.id)?heroStepDistance(u):28*.77
   u.step+=s*PI/step
   return
  }
 }
 if(u.stun>0)return
 let id=u.id,hero=isHero(id)
 if(hero)heroCharge(u,dt)
 if(id===77&&u.auto&&u.skill<=0&&towerList().some(a=>a.stun>0))heroCast(u,u)
 let near=foes.filter(e=>e.hp>0&&!untargetable(e)&&nearBy(u,e,range(u))).sort(ordered)
 let e=aim(u,near)
 if(u.core)extraVolley(u,e,near,dt)
 if(run.bossSlain||!e||e.hp<=0)return
 let theta=atan2(e.y-(e.giant?30:e.boss?35:19)-(u.y+(hero?-33:pivot(id-79,u.lvl)*turretSize(u))),e.x-u.x),delta=theta-u.ang
 u.ang+=atan2(sin(delta),cos(delta))*(1-exp(-dt*17))
 if(!hero||u.anim>=.51||u.cd<=0)u.face=e.x<u.x?-1:1
 if(!hero){
  if(u.cd<=0&&(!aimed(id-79)||abs(atan2(sin(theta-u.ang),cos(theta-u.ang)))<=.18))fireTower(u,e,near)
  return
 }
 if(u.auto&&u.skill<=0)heroCast(u,e)
 if(run.bossSlain||u.cd>0||e.hp<=0)return
 u.cd=(run.gear===8?.84:1)*(u.rank===2?.84:1);u.anim=0
 shots.push({x:u.x,y:u.y,face:u.face,origin:u,wait:.31,to:e,color:hcols[heroIndex(id)],id,life:.26,span:.26,level:1,power:40})
}
function fieldStep(e,dt){
 let blocked=false,inside=false,ice=false
 for(let f of fields){
  if(f.life<=0||!alongRoad(e,f))continue
  let diff=abs(roadDelta(e,f))
  if(f.id===75&&diff<=72)inside=true
  if(f.id===52&&diff<=63)ice=true
  if(f.id!==73||e.flying||diff>26)continue
  if(e.first&&ids(e.id,30,45)){
   e.first=false;f.life=0;proc(e)
   if(e.id===30)e.stun=2
   else e.haste=3
   continue
  }
  if(e.boss){
   if(!f.blocked.has(e.seq)){
    f.blocked.add(e.seq)
    if(!cancelCharge(e))e.stun=max(2,e.stun)
   }
  }else blocked=true
 }
 if(inside){
  if(e.fire<=0){e.fireCD=.25;ignite(e)}
  e.fire=2;e.firePower=16
 }
 if(inside||e.fire>1e-6){
  e.fireCD-=dt
  if(e.fireCD<=1e-6){damage(e,e.firePower||8,75,null,{burn:true,dot:true,direct:false});e.fireCD+=.25}
  if(!inside)e.fire=max(0,e.fire-dt)
  if(!e.fire)e.firePower=0
 }
 return blocked?0:ice?1.35:1
}
// The opening march ends at mid-route. Later bosses with tight travel
// margins already have dedicated rush, freeze or shield mechanics.
const marchRate=[1.32,1,1.08,1.12,1.18,1,1.06,1,1.12,1,1,1]
function bossMarch(e){
 return e.boss&&e.d<roadOf(e).length*.5?marchRate[e.id-61]:1
}
function moveFactor(e){
 let i=e.id,f=(e.chill>0?(e.boss?.72:.55):e.slow>0?.75:1)*(e.tailwind||e.breeze>0?1.25:1)
 if(e.boss)f*=bossMarch(e)
 if(e.frostUntil>clock)f*=.55
 if(e.hunt)f*=e.pace*(e.hunt.choice==='bind'&&e.age<12?.60:1)
 if(e.rankType==='runner')f*=i===2?1.15:1.65
 if(e.rankType==='captain')f*=.89
 if(i===20)f*=1+.1*e.count
 if(i===36&&e.group>=4)f*=1.35
 if(i===38&&e.t>=4-1e-6){
  let p=(e.t+1e-6)%4
  if(p<1)return 0
  if(p<3)f*=3
 }
 if(i===42&&e.t<5)f*=1.2
 if(i===49&&e.hp<=e.max*.5)f*=1.6
 if(e.haste>0)f*=i===10?2:ids(i,2,45)?1.4:1.5
 return run.ops.fx.length?f*iceFactor(e):f
}
const decayKeys=['hit','freeze','stun','slow','chill','cracked','wet','hidden','veil','taunt','armored','haste','rest','breeze']
function enemyStep(e,dt){
 e.age+=dt
 if(e.boss)duelStep(e)
 else if(e.banner&&clock>=e.banner.end)soundHorn(e)
 for(let k of decayKeys)if(e[k]>0)e[k]=max(0,e[k]-dt)
 if(e.egg>0){
  e.egg-=dt
  if(e.egg<=1e-6){e.egg=0;e.hp=e.max*.5;proc(e)}
  return
 }
 lingering(e,dt)
 if(!live(e))return
 if(!(e.fire>0||e.ailments?.[10]))e.burning=false
 e.flying=airborne(e)
 let ground=fieldStep(e,dt)
 if(!live(e))return
 if(e.id===27&&e.age>=8-1e-6){activeMob(e);return}
 if(e.grove){
  if(clock-e.grove.start<groveDuration){e.vel=0;e.anim+=dt;return}
  finishGrove(e,false)
 }
 if(e.freeze>0||e.stun>0){
  e.vel=0
  if(e.rush?.blast){
   e.d=max(0,min(roadOf(e).length-1,e.d+rushStep(e,dt)))
   const p=pos(e.d,e.lane);e.x=p[0];e.y=p[1]
  }
  return
 }
 e.t+=dt;e.cd-=dt;e.anim+=dt
 if(e.boss)bossStep(e,dt)
 else activeMob(e)
 if(!live(e))return
 const i=e.id
 let v=roadOf(e).length/(stage.travel||26)*e.stats.speed*moveFactor(e)*ground
 if(e.healing>0||e.rest>0||e.cast?.charge||e.rush?.charge)v=0
 e.vel+=(v-e.vel)*(1-exp(-dt*14));if(v===0)e.vel=0
 let extra=rushStep(e,dt)
 if(!ground&&extra>0)extra=0
 e.d=max(0,e.d+dt*e.vel+extra)
 // Measure a full step in map units so the planted foot follows the road.
 const gait=i===72?noxStep:marchSteps[i]
 const halfStep=gait?gait.step:ids(i,6,25,61,66)?18:i==7&&e.t<4?75:parts[i][0]==='beasts'?24:22
 const scale=gait?enemyScale(e)*(i===72?noxFrame(e).x:fieldArtScale(mobile.projection)):e.boss?bossArtScale(e):e.giant?enemyScale(e):.68
 e.step+=(dt*e.vel+max(0,min(extra,dt*120)))*PI/(halfStep*scale)
 let [x,y]=pos(e.d,e.lane),[fx]=pos(e.d+8,e.lane)
 if(abs(fx-x)>1)e.face=fx<x?-1:1
 e.x=x;e.y=y
 if(e.d>=roadOf(e).length){
  if(!e.treasure)sound.cue('alert',e.x,.74)
  else message('보물 고블린이 달아났습니다.')
  if(e.hunt)settleHunt(e,false)
  refund(e);hp=max(0,hp-e.stats.damage);e.hp=0
  if(mark===e)mark=null
  effect(e,'#ff5d42',66);hud()
 }
}
