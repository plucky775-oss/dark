// Tier 1 uses best stars and first defeats. Replays and endless defenses
// fund tier 2, then the hammer. Reallocating ranks never mints new points.
const traitKey='dark-defense-talents-v1'
const traits=[
 ['영웅의 힘','영웅 피해',3,1],['집중','영웅 스킬과 궁극기 충전 속도',3,7],
 ['정밀 가공','방어장치 피해',2,5],['태엽 강화','방어장치 공격 속도',2,11],
 ['축성','첫 공세 시작 골드',10,4],['마력 증폭','원소 조합 피해',6,2]
]
const firstRankCap=5,finalRankCap=30,advancedPrice=10
function newTraining(){
 return {levels:traits.map(()=>0),effort:[],tier:1,mastered:false,repeat:0,hammer:0,legacyEmbers:0}
}
let training=newTraining(),saveIssue=false
const rankLimit=()=>training.tier===2?finalRankCap:firstRankCap
const trainedThrough=rank=>training.levels.every(n=>n>=rank)
const allTrained=()=>trainedThrough(finalRankCap)
const rankCost=n=>min(n,firstRankCap)**2+max(0,n-firstRankCap)*advancedPrice
const costAt=(rank,count=1)=>rankCost(rank+count)-rankCost(rank)
const firstTraitCap=traits.length*rankCost(firstRankCap)
const traitCap=traits.length*rankCost(finalRankCap)
const hammerId=5,emberPrice=50
const points=()=>waves.reduce((s,w)=>s+(clears[w.wave]||0),0)+training.effort.length+training.repeat
const traitBudget=()=>points()-training.legacyEmbers*emberPrice
const freePoints=()=>min(traitCap,traitBudget())-training.levels.reduce((s,v)=>s+rankCost(v),0)
const hammerRank=()=>1+training.hammer
const hammerDamage=()=>10*hammerRank()
const hammerFactor=id=>run.gear===hammerId&&id>=79&&id<=88?1+hammerDamage()/100:1
const relicEffect=i=>i===hammerId?'기계식 방어장치 피해 '+hammerDamage()+'% 증가':relics[i][1]
// Keep one lifetime total. Resetting, relearning or reloading can never
// award the same overflow again, including points earned in older saves.
const forgePoints=()=>training.mastered?max(0,traitBudget()-traitCap):0
const spentEmbers=n=>n*(n+1)/2
const earnedEmbers=()=>training.legacyEmbers+Math.floor(forgePoints()/emberPrice)
const embers=()=>earnedEmbers()-spentEmbers(training.hammer)
const emberProgress=()=>forgePoints()%emberPrice+' / '+emberPrice+'점'
function recordRepeat(n){
 if(training.tier!==2||!n)return
 training.repeat+=n
 run.earned+=n
 saveTraining()
}
function strengthenHammer(cost){
 if(state!=='ready'||!allTrained()||!collection.owned.includes(hammerId)||
    cost!==hammerRank()||embers()<cost)return false
 training.hammer++
 saveTraining()
 if(saveIssue){training.hammer--;return false}
 sound.cue('up');hud()
 return true
}
function loadTraining(){
 training=newTraining()
 try{
  const data=JSON.parse(localStorage.getItem(traitKey))
  training.effort=waves.map(w=>w.wave).filter(n=>data?.effort?.includes(n))
  training.levels=traits.map((_,i)=>{
   const n=data?.levels?.[i]
   return Number.isInteger(n)&&n>=0&&n<=finalRankCap?n:0
  })
  // In 1.35 "mastered" meant six ranks of 5. Preserve already issued
  // embers (including those spent) without using their points twice.
  const legacy=data?.tier===undefined&&data?.mastered===true
  if(points()>=firstTraitCap&&(legacy||data?.tier===2||trainedThrough(firstRankCap))){
   training.tier=2
   if(Number.isSafeInteger(data.repeat)&&data.repeat>0)training.repeat=data.repeat
   const issued=Math.floor((points()-firstTraitCap)/emberPrice)
   if(legacy)training.legacyEmbers=issued
   else if(Number.isSafeInteger(data.legacyEmbers)&&data.legacyEmbers>0&&data.legacyEmbers<=issued)training.legacyEmbers=data.legacyEmbers
  }
  if(training.levels.some(n=>n>rankLimit())||freePoints()<0)training.levels.fill(0)
  training.mastered=allTrained()||data?.tier===2&&data.mastered===true&&traitBudget()>=traitCap
  if(Number.isSafeInteger(data?.hammer)&&data.hammer>0&&spentEmbers(data.hammer)<=earnedEmbers())training.hammer=data.hammer
  // Freeze the old balance before more campaign stars change points().
  if(legacy&&training.tier===2)saveTraining()
 }catch{}
}
function saveTraining(){
 try{localStorage.setItem(traitKey,JSON.stringify(training));saveIssue=false}
 catch{saveIssue=true}
}
function study(i,count=1){
 if(state!=='ready')return false
 if(i===-1)training.levels.fill(0)
 else{
  const n=training.levels[i]
  if(!traits[i]||!Number.isInteger(count)||count<1||n+count>rankLimit()||costAt(n,count)>freePoints())return false
  training.levels[i]+=count
  if(trainedThrough(firstRankCap))training.tier=2
  if(allTrained())training.mastered=true
 }
 saveTraining();sound.cue('up');hud()
 return true
}
function grantEffort(){
 if(run.endless||run.round<2||training.effort.includes(stage.wave))return
 training.effort.push(stage.wave);saveTraining()
 run.earned++
}
const perks=[
 ['화약 배합','방어장치 피해 +7%',5],
 ['집중 훈련','영웅 피해 +18%',7],
 ['증원 물자','즉시 75 G 획득',9],
 ['긴급 복구','내구도 3 회복 · 초과분 1당 15 G',1],
 ['길잡이','모든 유닛의 사거리 +7%',0],
 ['회심의 일격','정예와 보스에게 피해 +14%',11],
 ['비전 쇄도','영웅 스킬과 궁극기 충전 속도 +25%',8],
 ['서리 각인','감속·빙결·기절한 적에게 피해 +16%',10],
 ['잔광','방어장치 공격 속도 +7%',6],
 ['마지막 보루','결정까지 남은 거리가 30% 이하면 피해 +24%',3],
 ['불굴의 의지','유닛이 봉쇄되는 시간 35% 감소',4],
 ['연쇄 폭발','원소 조합 피해 +70% · 즉시 30 G 획득',2]
]
const perk=i=>run.perks.includes(i)
const chargeRate=()=>1+training.levels[1]*.03+(perk(6)?.25:0)
const ultRate=()=>chargeRate()*(run.gift===4?1.2:1)
const rapidRate=()=>1+training.levels[3]*.02+(perk(8)?.07:0)
const draftSeconds=8
let handsFree=false
try{handsFree=localStorage.getItem('dark-defense-auto-perks')==='1'}catch{}
function recommended(offers,initial=false){
 const choices=initial?[1,2,8,0,3,4,7,6,5]:[
  hp<=6?3:-1,4,8,0,stage.boss?5:-1,allies.some(u=>isHero(u.id))?1:-1,2,9,5,6,7,11,3,10
 ]
 return choices.find(i=>offers.includes(i))??offers[0]
}
function offerDraft(round){
 // Endless replenishes one-use supplies after the first five assaults.
 const pool=shuffled(perks.length).filter(i=>!perk(i)&&(!ids(i,1,6)||allies.some(u=>isHero(u.id))))
 const offers=pool.slice(0,3)
 for(const i of [2,3,11])if(offers.length<3&&!offers.includes(i))offers.push(i)
 const duration=!run.endless&&waveOf(stage.wave)===1&&round<5?min(draftSeconds,assaultSeconds[stage.wave-1]/tempo):draftSeconds
 run.draft={round,offers,auto:recommended(offers),left:duration,duration}
 if(handsFree)takePerk(run.draft,run.draft.auto)
}
function advanceDraft(dt){
 const d=run.draft
 if(!d)return
 // Keep the same selection time at 1×, 2× and 3×. A new assault
 // always settles any remaining choice before offering another.
 d.left-=dt
 if(d.left<=1e-7)takePerk(d,d.auto)
}
function takePerk(draft,i){
 if(!draft||run.draft!==draft||!draft.offers.includes(i)||!['live','pause'].includes(state))return false
 run.draft=null;run.lastPerk=i;run.picks++
 if(!perk(i))run.perks.push(i)
 if(i===2)coins+=75
 if(i===3){coins+=max(0,hp+3-10)*15;hp=min(10,hp+3)}
 if(i===11)coins+=30
 sound.cue('up');hud()
 return true
}
// Device families form an unordered pair. Selection order determines only
// where the new weapon sits. Both original weapons still fire separately.
const schools=['강철','화염','서리','폭풍','비전']
const schoolOf=id=>[0,0,3,0,0,1,1,3,3,0,1,2,2,0,3,4,1,4,4,4][id-79]
const specialties=['4연속 치명타','중심부 장갑 파괴','연쇄 번개','장갑 관통','보호막 파괴','화상 추격','유도 폭발','도탄','견인','빈사 처형','화상 3중첩','감속 · 빙결','물결 · 피해 증폭','지진 기절','돌풍 밀치기','중독 · 회복 억제','집중 광선','화음 기절','중력 흡인','운석 표식']
// Name, combat description, signature color, two schools, effect, crest,
// spell art, damage per combined level, maximum number of targets.
const designs=[
 ['황금 쌍성','장갑을 깨고 보스에 집중 사격','#ffd06e',0,0,'파쇄',5,73,9,2],
 ['화룡포','폭발로 장갑을 깨고 불붙이기','#ff9b55',0,1,'폭발',4,75,5,5],
 ['얼음작살','적을 얼리고 보호막 관통','#83dfff',0,2,'관통',10,78,6,4],
 ['천뢰포','번개가 멀리 있는 적까지 전이','#d2a1ff',0,3,'연쇄',6,76,6,5],
 ['공허 저격수','체력 35% 이하인 적에게 세 배 피해','#ed9fde',0,4,'처형',11,99,9,2],
 ['불사조','넓은 범위에 화상 3중첩','#ff7850',1,1,'화상',4,75,4,6],
 ['서리불꽃','빙결과 화상으로 보호막을 깨뜨림','#ffa2c3',1,2,'열충격',10,78,5,5],
 ['화염 회오리','불붙은 적을 돌풍으로 밀어냄','#ffc15e',1,3,'회오리',8,77,5,5],
 ['잿빛 역병','화상과 중독으로 회복 억제','#d7f979',1,4,'역병',0,75,4,5],
 ['극광 성채','광역 결빙 후 해동 시에도 감속','#96f2ff',2,2,'결빙',10,78,3,6],
 ['눈보라','발을 얼리고 뒤로 밀어냄','#84ffea',2,3,'눈보라',8,77,4,5],
 ['겨울 감옥','중앙으로 끌어당기고 냉기 부여','#9db1ff',2,4,'흡인',3,78,5,6],
 ['폭풍의 눈','연쇄 번개와 강한 밀치기','#78ffbe',3,3,'돌풍',6,76,5,5],
 ['뇌전 장막','주변 적을 감전시키고 기절','#d0a2ff',3,4,'감전',6,76,4,6],
 ['흑월','맹독으로 회복을 억제하고 받는 피해 증가','#f3a3ff',4,4,'침식',11,99,5,5]
]
// Light spell art (99) has no standalone skill sample. Use the sniper and
// gravity hit sounds for these two designs in both the gallery and combat.
function fusionCue(style){
 if(style===4)return 'h88'
 if(style===14)return 'h97'
 return 'k'+designs[style][7]
}
const forgeCost=80
function forgeType(a,b){
 const i=schoolOf(a.id),j=schoolOf(b.id)
 return designs.findIndex(d=>d[3]===min(i,j)&&d[4]===max(i,j))
}
const corePulses=5
const coreReady=u=>!!u?.core&&!repairing(u)&&u.pulses>=corePulses&&u.stun<=0&&state==='live'
function coreBadge(u){return {x:u.x,y:u.y+23}}
function triggerCore(u){
 if(!allies.includes(u)||!coreReady(u))return false
 const near=foes.filter(f=>live(f)&&!untargetable(f)&&nearBy(u,f,range(u))).sort(ordered)
 const target=near.includes(mark)?mark:near.find(v=>v.boss)||near[0]
 if(!target){message('사거리 안에 적이 들어오면 누르세요.');return false}
 u.pulses=0
 pulseCore(u,target,near,true)
 return true
}
const pulseInterval=4
const coreTier=u=>u.lvl+u.core.lvl
const pulsePower=u=>coreTier(u)*designs[u.design][8]
function pulseCore(u,target,near,manual){
 const style=u.design,[name,,color,,,,,spell,,limit]=designs[style]
 const tier=coreTier(u),power=pulsePower(u)*(manual?4.5:1)
 const radius=manual?154:style===5?116:90
 const others=near.filter(v=>v!==target&&live(v)&&(ids(style,0,3,4,12)||nearBy(v,target,radius)))
 const targets=[target,...others].slice(0,limit+(manual?2:0))
 if(manual){
  awakenMaster(u,target,near)
  if(complete())return
  spectacle(masterOf(u)?.name||name,target,spell,spell,radius)
  effect(u,color,76);u.burst=.62
 }
 sound.cue(fusionCue(style),u.x,manual?.85:.32,manual?.89:1.1)
 for(const [k,v] of targets.entries()){
  if(complete())break
  if(!live(v))continue
  if(k===0||manual||ids(style,3,12,13))emit(spell,k?targets[k-1]:u,v,manual?1.16:.62,spell===76?'strike':'')
  if(ids(style,0,1,14))v.cracked=3
  if(ids(style,1,5,6,7,8)){
   const stacks=style===5?3:1
   for(let n=0;n<stacks;n++)applyDot(v,10,tier*5,u)
  }
  if(ids(style,8,14))applyDot(v,15,tier*4,u)
  if(ids(style,2,6,9,10,11)){
   if(style===2||style===6)v.shield=max(0,v.shield-power*2)
   debuff(v,'slow',3)
   if(v.slow)v.chill=v.slow
   if(style===9)soak(v,3)
   if(ids(style,2,6,9))debuff(v,'freeze',(style===9?1.3:.65)*(manual?2:1))
  }
  if(ids(style,7,10,12))gust(v,(style===12?100:65)*(manual?1.6:1))
  if(style===11&&!v.boss&&k&&alongRoad(v,target))startRush(v,roadDelta(target,v)*.86,.34)
  if(style===13)debuff(v,'stun',manual?1.8:.62)
  const bonus=style===0&&v.boss?2:style===4&&v.hp<=v.max*.35?3:1
  damage(v,power*bonus,style===2?82:spell===76?81:u.id,u,{direct:false,chain:spell===76&&k>0})
 }
 if(!complete())effect(target,color,manual?radius:48)
}
const isFusable=u=>isTower(u?.id)&&u.lvl>=1&&!u.core&&!repairing(u)
// Regular hex centers are one pitch apart. Extra corridor cells are snapped
// to a 3px grid, so allow a small offset, below the 100px across-road gap.
const forgeNeighbors=(a,b)=>a!==b&&isFusable(a)&&isFusable(b)&&gap(a,b)<=hexPitch*1.1
const hasPartner=u=>isFusable(u)&&allies.some(v=>forgeNeighbors(u,v))
function candidates(keep=null){
 return keep?allies.filter(u=>u===keep||forgeNeighbors(keep,u)):allies.filter(hasPartner)
}
function canFuse(keep=null){
 return !complete()&&coins>=forgeCost&&(keep?allies.includes(keep)&&hasPartner(keep):allies.some(hasPartner))
}
function fuse(a,b){
 if(complete()||coins<forgeCost||!forgeNeighbors(a,b)||!allies.includes(a)||!allies.includes(b))return false
 coins-=forgeCost
 allies.splice(allies.indexOf(b),1)
 // Retain the damage on both components when the chassis is combined.
 a.integrity=Math.round(((a.integrity??100)+(b.integrity??100))/2)
 a.overloadUntil=max(a.overloadUntil||0,b.overloadUntil||0)
 a.salvoAt=max(a.salvoAt||0,b.salvoAt||0)
 a.core=b;a.design=forgeType(a,b);a.flare=0;a.pulses=0
 a.value+=b.value+forgeCost;a.burst=.62
 b.x=a.x;b.y=a.y;b.cell=a.cell;b.satellite=true
 recordForge(a)
 clearMode();choice=0;focus=quickUnit=a
 effect(a,designs[a.design][2],100);sound.cue('up',a.x);sound.cue('build',a.x)
 shop();hud()
 return true
}
function forgeUpgrade(a){
 // Upgrade the lower tier first. At equal levels both batteries advance together.
 const level=a.core?min(a.lvl,a.core.lvl):a.lvl
 const targets=[a,a.core].filter(u=>u&&u.lvl===level)
 return {cost:level<5?upgradeCost[level]*targets.length:0,targets}
}
function improve(a){
 if(complete()||!allies.includes(a)||!isTower(a.id))return false
 const {cost,targets}=forgeUpgrade(a)
 if(!cost||coins<cost)return false
 coins-=cost;a.value+=cost
 for(const gun of targets)gun.lvl++
 a.burst=.62;sound.cue('up',a.x,.72,.86+a.lvl*.045)
 effect(a,tcols[a.id-79],58);shop();hud();return true
}
// A charge is paid once per emplacement. Projectiles snapshot the bonus
// when fired, so selling or merging a battery cannot multiply its duration.
const salvoPrice=220,salvoTime=15,salvoCooldown=30
const salvoTier=u=>isTower(u?.id)&&!run.endless&&waveOf(stage.wave)>=3&&u.lvl===5&&(!u.core||u.core.lvl===5)
const salvoWait=u=>max(0,Math.ceil((u.salvoAt||0)-clock-1e-7))
const salvoLeft=u=>max(0,Math.ceil((u.salvoUntil||0)-clock-1e-7))
function canSalvo(u){
 return state==='live'&&salvoTier(u)&&allies.includes(u)&&!repairing(u)&&!salvoWait(u)&&coins>=salvoPrice
}
function loadSalvo(u){
 coins-=salvoPrice
 for(const gun of u.core?[u,u.core]:[u]){
  gun.salvoUntil=clock+salvoTime
  gun.salvoAt=clock+salvoCooldown
 }
 run.ops.salvos=(run.ops.salvos||0)+1
 effect(u,'#68efff',84)
}
function buySalvo(u){
 if(!canSalvo(u))return false
 loadSalvo(u)
 sound.cue('up',u.x,.79,1.23)
 message(u.cell+' · 결전탄 장전! 15초간 사격 피해 +65%')
 hud()
 return true
}
function extraVolley(a,e,near,dt){
 const b=a.core
 if(!b)return
 b.cd-=dt*overdriveRate(a);a.flare-=dt
 if(!e)return
 if(b.cd<=0){
  b.ang=atan2(e.y-a.y+24,e.x-a.x)
  fireTower(b,e,near)
 }
 if(a.flare>0)return
 a.flare=pulseInterval
 a.pulses=min(corePulses,(a.pulses||0)+1)
 pulseCore(a,e,near,false)
}
