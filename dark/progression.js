// Each campaign boss owns one permanent reward bundle. A map roll never changes it.
const milestones=[
 [0,79,80,89,90,75], [1,74,81,91], [2,76,82], [3,73,84,92],
 [4,77,83], [5,78,85,93], [6,99,86], [7,100,87,94],
 [8,101,88], [9,102,95], [10,103,96], [11,104,97], [12,105,98]
]
const needs=new Map(milestones.flatMap(([n,...ids])=>ids.map(id=>[id,n])))
const clearCount=()=>waves.filter(w=>clears[w.wave]>0).length
const chapterOf=n=>Math.ceil(n/5)
const waveOf=n=>(n-1)%5+1
const chapterStart=j=>(j-1)*5+1
const chapterCount=waves.length/5
const chapterName=j=>'스테이지 '+j
const waveLabel=n=>chapterName(chapterOf(n))+' · WAVE '+waveOf(n)
const chapterStars=j=>waves.slice((j-1)*5,j*5).reduce((s,w)=>s+(clears[w.wave]||0),0)
const fullDeckMessage=()=>'빈 육각 칸이 없어요. 합체하거나 판매해 자리를 만드세요.'
const heroRoster=()=>groupIds(0).filter(id=>available(id)).length
// The terrain, not the encounter number, determines the size of the party.
const heroLimit=(map=battleMap)=>max(2,gateCount(map))
const deployedHeroes=()=>allies.filter(u=>isHero(u.id))
// Earlier saves allowed out-of-order victories and used total wave counts.
// Freeze that entitlement once, before validating the current campaign units.
function legacyRoster(count){
 const old=[[81,91],[82,74],[84,92],[83,76],[85,93],[86,73],[87,94],[88,77],[95],[96,78],[97],[98,99]]
 return old.slice(0,Math.floor(count/5)).flat()
}
function migrateRoster(){
 const key='dark-defense-legacy-roster-v1',ids=legacyRoster(clearCount())
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(saved))return new Set(saved.filter(id=>needs.has(id)&&id<100))
  localStorage.setItem(key,JSON.stringify(ids))
 }catch{}
 return new Set(ids)
}
const available=id=>needs.has(id)&&(needs.get(id)===0||clears[needs.get(id)*5]>0||legacyUnits.has(id))
const bossCount=()=>milestones.slice(1).filter(([j])=>clears[j*5]>0).length
const rewardsFor=j=>milestones[j].slice(1).filter(id=>!available(id))
const rewardSource=j=>chapterName(j)+' 보스 '+waves[j*5-1].boss.name
const priceOf=id=>isHero(id)?200:towers[id-79][1]
function nextUnlock(){
 for(let j=1;j<=chapterCount;j++){
  const ids=rewardsFor(j)
  if(ids.length)return chapterName(j)+' 보상 · '+ids.map(id=>info(id)[0]).join(' · ')
 }
 return '모든 영웅과 방어장치를 획득했습니다!'
}
const matchup={
 73:['질주','무리'],74:['지원','질주'],75:['무리','중갑'],76:['중갑','지원'],
 77:['비행','중갑'],78:['보통','지원'],99:['보스','무리'],
 100:['비행','지원'],101:['질주','중갑'],102:['지원','보통'],
 103:['중갑','질주'],104:['무리','보스'],105:['보스','비행']
}
function affinity(id,e){
 const role=e.boss?'보스':e.flying?'비행':waves[e.id-1].newEnemy.role
 const [strong,weak]=matchup[id]
 return role===strong?1.3:role===weak?.85:1
}
function affinityText(id){
 const [strong,weak]=matchup[id]
 return strong+'에 +30% · '+weak+'에 −15%'
}
// Keep the latest recruits together on the first page of the next shop.
let recentPrizes=[]
function recordVictory(stars){
 const j=chapterOf(stage.wave)
 run.unlocked=stage.boss&&waveOf(stage.wave)===5&&!clears[stage.wave]?rewardsFor(j):[]
 if(stage.boss)recentPrizes=run.unlocked.slice()
 const previous=clears[stage.wave]||0
 run.earned+=max(0,stars-previous)
 clears[stage.wave]=max(stars,previous)
 try{localStorage.setItem('dark-defense-stars',JSON.stringify(clears))}catch{run.unsaved=true}
 // New best stars already count in points(). Only add repeat credit in tier 2.
 // Each return wave also replaces five former survival-round credits.
 recordRepeat(min(stars,previous)+(run.cycle>1?5:0))
 refreshChapter()
}

// A battle rolls one map for all five waves. A cleared wave alone cannot
// identify that map. Only the real battle, enemy and fusion paths register art.
const discoveries=(()=>{
 const key='dark-defense-discoveries-v1'
 const ids={maps:new Set(),enemies:new Set(),recipes:new Set(),masters:new Set()}
 try{
  const data=JSON.parse(localStorage.getItem(key))
  for(const type in ids)if(Array.isArray(data?.[type])){
   for(const id of data[type])if(Number.isInteger(id))ids[type].add(id)
  }
 }catch{}
 function add(type,id){
  if(ids[type].has(id))return
  ids[type].add(id)
  try{localStorage.setItem(key,JSON.stringify(ids,(_,v)=>v instanceof Set?[...v]:v))}catch{}
 }
 function has(type,id){
  if(type==='enemies'&&clears[id>60?(id-60)*5:id])return true
  return ids[type].has(id)
 }
 return {add,has}
})()
// One chapter uses one of its five terrains for the whole battle. Route the
// next victory from visits, never from stars (the same waves recur each lap).
const cycleCount=waves.length/chapterCount
const chapterMaps=j=>waves.slice(chapterStart(j)-1,j*5)
const unknownMaps=j=>chapterMaps(j).filter(w=>!discoveries.has('maps',w.wave))
const exploredCount=()=>waves.filter(w=>discoveries.has('maps',w.wave)).length
const stageTitle=()=> (run.cycle>1?run.cycle+'회차 · ':'')+chapterName(chapterOf(stage.wave))
function nextStop(n,cycle,replay=false){
 const j=chapterOf(n)
 // After conquest the player can explicitly replay the twelve stages once
 // at maximum difficulty. No sixth lap or automatic restart.
 if(replay)return j<chapterCount?{next:chapterStart(j+1),cycle,replay:true}:null
 if(cycle===1&&j<chapterCount)return {next:chapterStart(j+1),cycle}
 // Old saves can have explored more than one map in a region. Skip a full
 // region, but only wrap to stage 1 after checking the end of the route.
 for(let i=1;i<=chapterCount;i++){
  const next=(j+i-1)%chapterCount+1
  if(unknownMaps(next).length)return {
   next:chapterStart(next),cycle:min(cycleCount,cycle+(next<=j?1:0))
  }
 }
 return null
}
function discovered(group,id){
 if(group===4){
  // Partial or older saves can retain a recipe without its two schools.
  return discoveries.has('recipes',id)&&designs[id].slice(3,5).every(school=>
   groupIds(3).some(tower=>available(tower)&&schoolOf(tower)===school))
 }
 return group===0||group===3?available(id):discoveries.has('enemies',id)
}
