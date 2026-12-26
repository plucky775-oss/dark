// Count unique victories from the existing star save, even if stages were cleared out of order.
const milestones=[
 [0,79,80,89,90,75], [5,81,91], [10,82,74], [15,84,92],
 [20,83,76], [25,85,93], [30,86,73], [35,87,94],
 [40,88,77], [45,95], [50,96,78], [55,97], [60,98,99]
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
// Keep access to regions reached in the previous version, including out-of-order wins.
function unlockedChapter(){
 let highest=1
 for(const w of waves)if(clears[w.wave])highest=max(highest,chapterOf(w.wave+1))
 return min(chapterCount,highest)
}
const fullDeckMessage=()=>'빈 육각 칸이 없어요. 합체하거나 판매해 자리를 만드세요.'
const heroRoster=()=>groupIds(0).filter(id=>available(id)).length
const available=(id,count=clearCount())=>needs.get(id)<=count
const priceOf=id=>isHero(id)?200:towers[id-79][1]
function nextUnlock(count){
 const next=milestones.find(([n])=>n>count)
 return next?'누적 '+next[0]+'웨이브 달성 시 '+next.slice(1).map(id=>info(id)[0]).join(' · '):'모든 유닛을 획득했습니다!'
}
const matchup={
 73:['질주','무리'],74:['지원','질주'],75:['무리','중갑'],76:['중갑','지원'],
 77:['비행','중갑'],78:['보통','지원'],99:['보스','무리']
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
function recordVictory(stars){
 const before=clearCount()
 run.earned+=max(0,stars-(clears[stage.wave]||0))
 clears[stage.wave]=max(stars,clears[stage.wave]||0)
 try{localStorage.setItem('dark-defense-stars',JSON.stringify(clears))}catch{run.unsaved=true}
 const count=clearCount()
 run.unlocked=count>before?(milestones.find(([n])=>n===count)?.slice(1)??[]):[]
 stages();$('stagePick').value=chapterOf(stage.wave)
}
