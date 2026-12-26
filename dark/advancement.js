// Permanent upgrades are purchased with the best star total. Existing saves
// automatically qualify. Replaying one map can never mint the same points twice.
const traitKey='dark-defense-talents-v1'
const traits=[
 ['영웅의 힘','영웅 피해',3,1],['집중','영웅 스킬과 궁극기 충전 속도',3,7],
 ['정밀 가공','방어장치 피해',2,5],['태엽 강화','방어장치 공격 속도',2,11],
 ['축성','첫 공세 시작 골드',10,4],['마력 증폭','원소 조합 피해',6,2]
]
let training={levels:traits.map(()=>0),effort:[]},saveIssue=false
const points=()=>waves.reduce((s,w)=>s+(clears[w.wave]||0),0)+training.effort.length
const costAt=rank=>1+2*rank
const freePoints=()=>points()-training.levels.reduce((s,v)=>s+v*v,0)
function loadTraining(){
 try{
  const data=JSON.parse(localStorage.getItem(traitKey))
  training.effort=waves.map(w=>w.wave).filter(n=>data?.effort?.includes(n))
  training.levels=traits.map((_,i)=>{
   const n=data?.levels?.[i]
   return Number.isInteger(n)&&n>=0&&n<=5?n:0
  })
  if(freePoints()<0)training.levels.fill(0)
 }catch{}
}
function saveTraining(){
 try{localStorage.setItem(traitKey,JSON.stringify(training));saveIssue=false}
 catch{saveIssue=true}
}
function study(i){
 if(state!=='ready')return false
 if(i===-1)training.levels.fill(0)
 else{
  const n=training.levels[i]
  if(!traits[i]||n>=5||costAt(n)>freePoints())return false
  training.levels[i]++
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
 run.draft={round,offers,auto:recommended(offers),left:draftSeconds}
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
// Any two different or identical installed devices can be paired. Both guns
// keep their own fire rate and level. The second one fires from an orbiting core.
const designs=[
 ['황금 쌍성','4초마다 전격탄이 최대 3명을 공격합니다.','#ffc55d'],
 ['황혼의 심장','4초마다 마력탄이 폭발해 주위의 적을 둔화합니다.','#d89cff'],
 ['극광 성채','4초마다 주위의 적을 얼리고 적십니다.','#70edff']
]
const forgeCost=80
const forgeType=(a,b)=>Number(a.id>=89)+Number(b.id>=89)
const isFusable=u=>isTower(u?.id)&&u.lvl>=2&&!u.core
const candidates=()=>allies.filter(isFusable)
const canFuse=()=>!complete()&&coins>=forgeCost&&candidates().length>=2
function fuse(a,b){
 if(complete()||coins<forgeCost||a===b||!isFusable(a)||!isFusable(b)||!allies.includes(a)||!allies.includes(b))return false
 coins-=forgeCost
 allies.splice(allies.indexOf(b),1)
 a.core=b;a.design=forgeType(a,b);a.flare=0
 a.value+=b.value+forgeCost;a.burst=.62
 b.x=a.x;b.y=a.y;b.cell=a.cell;b.satellite=true
 clearMode();choice=0;focus=a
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
function extraVolley(a,e,near,dt){
 const b=a.core
 if(!b)return
 b.cd-=dt*(a.overdrive>clock?1.4:1);a.flare-=dt
 if(!e)return
 if(b.cd<=0){
  b.ang=atan2(e.y-a.y+24,e.x-a.x)
  fireTower(b,e,near)
 }
 if(a.flare>0)return
 a.flare=4
 const style=a.design,power=(a.lvl+b.lvl)*[5,3.5,2][style]
 const group=[e,...near.filter(v=>v!==e&&(style===0||nearBy(v,e,82)))].slice(0,style===0?3:6)
 for(const v of group){
  emit([76,75,78][style],a,v,.8,style===0?'strike':'')
  if(style===1)debuff(v,'slow',1.65)
  if(style===2){soak(v,2.6);debuff(v,'freeze',.6)}
  damage(v,power,a.id,a,{direct:false})
 }
 effect(e,designs[style][2],style===0?32:85)
 sound.cue(['k76','k75','k78'][style],a.x,.42)
}
