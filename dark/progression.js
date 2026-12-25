// Count unique victories from the existing star save, even if stages were cleared out of order.
const milestones=[
 [0,79,80,89,90,75], [5,81,91], [10,82,74], [15,84,92],
 [20,83,76], [25,85,93], [30,86,73], [35,87,94],
 [40,88,77], [45,95], [50,96,78], [55,97], [60,98,99]
]
const needs=new Map(milestones.flatMap(([n,...ids])=>ids.map(id=>[id,n])))
const clearCount=()=>waves.filter(w=>clears[w.wave]>0).length
const available=(id,count=clearCount())=>needs.get(id)<=count
const priceOf=id=>isHero(id)?200:towers[id-79][1]
function nextUnlock(count){
 const next=milestones.find(([n])=>n>count)
 return next?'누적 '+next[0]+'판 달성 시 '+next.slice(1).map(id=>info(id)[0]).join(' · '):'모든 유닛을 획득했습니다!'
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
 clears[stage.wave]=max(stars,clears[stage.wave]||0)
 try{localStorage.setItem('dark-defense-stars',JSON.stringify(clears))}catch{run.unsaved=true}
 const count=clearCount()
 run.unlocked=count>before?(milestones.find(([n])=>n===count)?.slice(1)??[]):[]
 stages();$('stagePick').value=stage.wave
}
