// Shorter assaults leave room for enemy travel time and a longer boss duel.
// Movement, targeting and cooldowns use the normal simulation clock.
const standardSpans=[26,40,43,44,47,48,49,51,53,56,75,75,74,73,86,81,78,78,80,88,86,80,83,82,92,88,86,92,88,121,89,89,92,86,95,80,90,90,88,100,94,100,100,94,109,100,94,90,96,100,96,102,100,90,93,104,98,99,100,98].map(seconds=>Math.max(24.75,seconds*.9))
// Only tighten the three middle waves. The first two regions, opening
// buildup, boss escorts, bounty totals and endless mode keep their cadence.
const assaultSeconds=standardSpans.map((span,i)=>{
 const base=span*(i===0?.44:.46)
 if(i<10||i%5===0||i%5===4)return base
 return base*(i<25?.92:i<45?.89:.86)
})
function assaultSpan(){return (run.endless?standardSpans:assaultSeconds)[stage.wave-1]}
const gifts=[
 ['선발대','전투 시작 시 65 G를 받습니다.'],
 ['정밀 조준','모든 방어장치의 사거리가 12% 늘어납니다.'],
 ['속사','방어장치의 공격 간격이 9% 줄어듭니다.'],
 ['금맥','적 처치로 얻는 골드가 13% 늘어납니다.'],
 ['전장의 스승','영웅 경험치가 2배가 되고 궁극기 충전이 20% 빨라집니다.'],
 ['재생의 결정','두 번째 공세부터 공세가 시작될 때마다 내구도를 2 회복합니다.'],
 ['원소 공명','속성 조합의 추가 피해가 65% 증가합니다.'],
 ['결전의 맹세','정예와 보스에게 주는 피해가 22% 증가합니다.'],
 ['수호자의 빛','모든 공격 피해가 8% 증가합니다.']
]
const relics=[
 ['고목의 심장','전투 시작 시 45 G 추가'],
 ['성채의 인장','공세를 시작할 때 결정 내구도 1 회복'],
 ['산호의 눈물','젖은 적에게 주는 피해 18% 증가'],
 ['심연의 갈고리','방어장치 사거리 8% 증가'],
 ['용암의 송곳니','화상과 중독 피해 22% 증가'],
 ['용광로의 망치','기계식 방어장치 피해 10% 증가'],
 ['폭풍의 심장','원소 조합 추가 피해 40% 증가'],
 ['자정의 시곗바늘','영웅 일반 스킬 대기 시간 18% 단축'],
 ['비취 깃털','모든 영웅의 기본 공격 간격 16% 단축'],
 ['일륜의 왕홀','마법 방어장치 피해 10% 증가'],
 ['서리의 뿔','감속·빙결·기절한 적에게 피해 20% 증가'],
 ['공허의 왕관','보스와 정예에게 피해 18% 증가']
]
const ultimates=[
 ['대지의 심판','땅을 갈라 주변 적을 3초 기절시키고 결정 내구도를 1 회복합니다.'],
 ['해신의 격류','전장의 모든 적을 적시고 둔화시키며 일반 적을 밀어냅니다.'],
 ['홍련 대폭발','넓은 범위를 불태우고 8초간 화염 지대를 남깁니다.'],
 ['뇌신의 창','번개가 최대 열 명을 관통합니다. 젖은 적은 기절합니다.'],
 ['천공의 폭풍','모든 장치의 봉쇄를 해제하고 10초간 공격 간격을 30% 줄입니다.'],
 ['영원의 겨울','전장의 모든 적을 4초간 얼립니다. 젖은 적은 더 오래 얼어붙습니다.'],
 ['태양 강림','모든 적의 보호막을 없애고 빛의 일격으로 2초간 기절시킵니다.'],
 ['하늘 가르기','선두와 주변을 번개로 내리쳐 2초간 기절시킵니다. 젖은 적은 4초간 기절합니다.'],
 ['새벽 되감기','전장의 모든 적을 7초간 둔화시키고 다른 영웅의 일반 스킬 대기 시간을 6초 줄입니다.'],
 ['역풍의 회랑','모든 일반 적을 세 칸 밀어내고 모든 적이 4초간 받는 피해를 18% 늘립니다.'],
 ['백야의 송곳니','보스나 선두 한 명의 보호막을 부수고 580의 빛 피해를 줍니다.'],
 ['설원의 왕관','주변 적을 3초간 얼리고 6초간 받는 피해를 18% 늘립니다.'],
 ['첫잎의 약속','결정 내구도를 1 회복하고 모든 적을 뿌리로 2초간 붙잡습니다.']
]
const reactions=[
 ['감전 폭발','물 + 번개','주변 적 최대 5명에게 번개 피해와 짧은 기절',74,76,30],
 ['빙쇄','물 + 냉기','얼음 파편으로 추가 피해와 빙결',74,78,26],
 ['화염 회오리','불 + 바람','주변에 화상 확산',75,77,24],
 ['쇄석','땅 + 냉기','방어막을 부수고 강한 단일 피해',73,78,58],
 ['용암 분출','땅 + 불','대상을 중심으로 폭발과 감속',73,75,32],
 ['폭풍 사슬','번개 + 바람','주변 적에게 연쇄 피해',76,77,38]
]
let run,collection={owned:[],gear:-1,best:0}
try{
 const saved=JSON.parse(localStorage.getItem('dark-defense-relics'))
 collection.owned=relics.map((_,i)=>i).filter(i=>saved?.owned?.includes(i))
 if(collection.owned.includes(saved?.gear))collection.gear=saved.gear
 if(Number.isSafeInteger(saved?.best)&&saved.best>0)collection.best=saved.best
}catch{}
function persistLoot(){
 try{localStorage.setItem('dark-defense-relics',JSON.stringify(collection))}catch{}
}
function shuffled(n){
 const order=Array.from({length:n},(_,j)=>j)
 for(let i=n-1;i>0;i--){
  let j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]
 }
 return order
}
function initRun(endless){
 run={endless,blasts:[],perks:[],picks:0,lastPerk:null,draft:null,events:[],earned:0,round:1,done:0,gift:-1,options:shuffled(gifts.length).slice(0,3),gear:collection.gear,
  ops:newOrders(),unlocked:[],loot:-1,kills:0,combo:0,haste:0,carry:0,fx:[]}
}
function planWave(from){
 queue=[];spawned=0
 run.round=1;run.events=[];run.rifts=[];run.incomingBoss=null
 if(run.endless)makeAssault(1,from)
 else for(let r=1;r<=5;r++)makeAssault(r,from+(r-1)*assaultSeconds[stage.wave-1])
 planHunts();planHeralds();run.masterFx=null
}
// The first two regions alternate shielded vanguards, short rushes
// and a captain with escorts. Use existing species in their original order.
const openingHealth=[2.50,2.08,1.86,2.15,2.31,1.85,2.11,2.25,2.28,2.18]
// Apply the reduction after the formation and elite multipliers so that
// rounding the HP of a basic monster never gets magnified by a captain.
function enemyHealth(base,entry){
 if(stage.wave>10||run.endless)return base
 let hp=base
 if(entry){
  const captain=entry.rank==='captain'?(entry.round===5?4.2:3.1):1
  hp=Math.round(hp*(openingHealth[stage.wave-1]*captain))
 }
 return max(1,Math.round(hp*.9))
}
function openingEntry(entry,k,j,n){
 const r=entry.round
 const captain=k===2&&j===n-3&&(r===3||r===5&&!stage.boss)
 const guard=!captain&&(j===0&&k>0||r>=3&&j===Math.floor(n/2))
 const runner=!guard&&!captain&&(j===1||j===n-2||r===4&&j%3===2)
 if(captain)entry.rank='captain'
 else if(guard)entry.rank='guard'
 else if(runner)entry.rank='runner'
 if(j===0||j===1||j===n-3)entry.gap=.52
 if(j===n-1)entry.gap=2.15
}
function makeAssault(r,from){
 planIncidents(r,from)
 const w=stage,span=assaultSpan(),base=run.endless?(r-1)%5+1:r
 let boss=run.endless?(r%5?0:61+((r/5-1)%12)):r===5&&w.boss?60+w.wave/5:0
 // Preserve the first encounter, alternate formations and compress the middle of each pack.
 let group=[]
 for(let k=0;k<3;k++){
  let pack=[...w.packs[(k+(base===1?0:r-1))%3]]
  if(r%2===0)pack.reverse()
  if(base===3||base===5)pack.sort((a,b)=>DATA.roles[waves[b-1].newEnemy.role].hp-DATA.roles[waves[a-1].newEnemy.role].hp)
  for(let j=0;j<pack.length;j++){
   let id=pack[j],elite=r>1&&(j===pack.length-1||base>=4&&j===4)
   let gap=j===pack.length-1?4.2:ids(id,5,36)&&pack[j+1]===id?.51:w.spawnInterval*(base===2&&j%4===0?.6:1)
   // Start each assault from a different gate. The first volley enters from
   // every side, then short alternating squads keep pack abilities useful.
   const count=lanes.length,lead=(r-1+k)%count
   const offset=j<count?j:count+Math.floor((j-count)/(base===4?1:3))
   const lane=(lead+offset)%count
   const entry={id,round:r,elite,gap,lane}
   if(w.wave<=10)openingEntry(entry,k,j,pack.length)
   group.push(entry)
  }
 }
 // Spread out Nibel and the freeze casters so that both cannot lock the line at once.
 const bossArrival=run.endless?(boss===71?.44:.62):(boss===71?.36:.50)
 const last=group.at(-1),duration=span-(r===5&&!run.endless?0:3)
 const factor=duration/(group.reduce((v,e)=>v+e.gap,0)-last.gap)
 let at=from
 for(let j=0;j<group.length;j++){
  const entry=group[j]
  if(boss&&j===Math.floor(group.length*bossArrival)){
   run.incomingBoss={id:boss,at:at-(w.wave<=10?.14:.38),round:r,lane:((boss-61)+Math.floor((r-1)/5))%lanes.length}
   queue.push(run.incomingBoss)
  }
  entry.at=j<lanes.length?from:at
  queue.push(entry);at+=entry.gap*factor
 }
 if(!run.endless&&waveOf(w.wave)>=3&&(r===3||r===5))planRift(group,from,span)
}
function openingStrength(n,r){
 const late=n/60
 const curve=[1,1.4,1.78,2.16,2.55]
 const local=curve[min(r,5)-1]+(r>1?.27*sin(PI*late):0)
 const pressure=n===1?1:1+(r-1)*(.054+.06*sat((49-n)/34))
 return pressure*(local+(r-1)*.075*late)
}
// The opening five assaults teach the formations. Continue from their
// endpoint, without multiplying an unbounded opening curve by another ramp.
// Boss durability uses its own budget so escorts don't swallow the duel.
function endlessStrength(r,boss){
 if(r<=5&&!boss)return openingStrength(60,r)
 const base=boss?2.15:openingStrength(60,5)
 const first=min(15,max(0,r-5)),middle=min(15,max(0,r-20))
 return base*(boss?1.12:1.135)**first*1.095**middle*1.075**max(0,r-35)
}
function strength(r,boss){
 if(run.endless)return endlessStrength(r,boss)
 const n=stage.wave,chapter=chapterOf(n),j=waveOf(n)-1
 if(boss)return 1
 const start=chapterStart(chapter)
 const firstBoost=chapter<=2?1:chapter<=5?1.20:1.08
 if(!j)return openingStrength(n,r)*firstBoost
 // Each wave opens at the preceding wave's final strength. Use the same
 // normal enemy as reference so a change in roster never resets the curve.
 const relative=waves[start-1].baseHp/stage.baseHp*(start<=10?openingHealth[start-1]/openingHealth[n-1]:1)
 const curve=chapter<=2?[1,2.18,3.76,5.54,7.5]:[1,2.20,3.78,5.8,8.1]
 // Ease the escort budget across the last three regions as the number
 // of lanes, escorts and boss casts rises. Adjacent waves share endpoints.
 const relief=max(0,chapter-9)/3
 const endpoint=k=>curve[k]-relief*[0,.04,.24,.55,.95][k]
 const ramp=endpoint(j-1)+(endpoint(j)-endpoint(j-1))*(r-1)/4
 return relative*firstBoost*openingStrength(start,5)*ramp
}
function beginEntry(q){
 if(run.round!==q.round){
  if(run.draft)takePerk(run.draft,run.draft.auto)
  if(run.endless)run.loot=-1
  run.round=q.round
  hp=min(10,hp+(run.gift===5?2:0)+(run.gear===1?1:0))
  if(run.endless||waveOf(stage.wave)===1||q.round===3)offerDraft(q.round)
  sound.cue('start',480,.5)
 }
 const rift=q.rift
 const diverted=rift&&!rift.sealed
 const enemy=spawn(q.id,diverted?rift.d:0,false,q)
 if(q.hunt)joinHunt(enemy,q.hunt)
 if(q.signal)raiseBanner(enemy,q.signal)
 if(diverted){
  enemy.fromRift=true
  if(!rift.open){
   rift.open=true
   effect(enemy,'#da91ff',68)
   sound.cue('rush',enemy.x,.73)
  }
 }
 if(stage.wave<=10&&!enemy.boss){
  enemy.rankType=q.rank
  if(q.rank==='guard')enemy.shield=Math.round(enemy.max*.48)
  if(q.rank==='captain')sound.cue('roar',enemy.x,.6)
 }
}
function chooseGift(i){
 if(state!=='ready'||run.gift!==-1||!run.options.includes(i))return false
 run.gift=i
 coins+=i===0?65:0
 return true
}
function newDepth(){
 if(blastAim)stopBuilding()
 run.done=run.round
 const before=embers()
 recordRepeat(1)
 if(run.done>collection.best){collection.best=run.done;persistLoot()}
 queue=[];spawned=0;run.incomingBoss=null
 makeAssault(run.round+1,clock+4)
 const reward=embers()>before?'용광로의 불씨 +1개 · ':training.mastered?'불씨 '+emberProgress()+' · ':training.tier===2?'특성 +1점 · ':''
 message('무한 '+run.done+'차 방어 성공 · '+reward+'4초 후 다음 공세')
 sound.cue('up')
 if(run.incomingBoss||run.done%5===0)shop()
 hud()
}
function dropRelic(e){
 let index=e.id-61
 const fresh=!collection.owned.includes(index)
 if(fresh){collection.owned.push(index);persistLoot()}
 else coins+=80
 run.loot=index;run.fresh=fresh
 message((fresh?'전설 장비 획득 · ':'중복 보상 · ')+relics[index][0]+(fresh?'':' +80 G'))
 sound.cue('up',e.x)
}
function reward(e){
 if(e.boss){dropRelic(e);return}
 run.kills++
 const wave=waveOf(stage.wave)
 // Keep the full bounty for elite kills, including their 40% bonus.
 // Preserve purchasing power against the flying wave in the last regions.
 const rate=run.endless||wave<3||e.elite?1:(stage.wave<=5?[.88,.77,.68]:
  stage.wave>45?[1,1,.96]:[.96,.93,.90])[wave-3]
 const amount=e.stats.gold*rate*(e.round>1?.65:1)*(e.elite?1.4:1)*(run.gift===3?1.13:1)+run.carry
 coins+=Math.floor(amount+1e-7);run.carry=amount-Math.floor(amount+1e-7)
 for(let u of allies)if(isHero(u.id)){
  u.xp=(u.xp||0)+(run.gift===4?2:1)
  let rank=u.xp>=55?2:u.xp>=20?1:0
  if(rank>(u.rank||0)){
   u.rank=rank
   emit(u.id,u,u,1.33);sound.cue('up',u.x)
   message(heroes[heroIndex(u.id)][0]+(rank===1?' · 1차 진화':' · 최종 진화! 반짝이는 영웅을 눌러 궁극기 발동'))
  }
 }
}
function damageBonus(e,id,dot,origin){
 const g=run.gear,strong=e.boss||e.elite
 let mult=isHero(id)&&!(e.id===22&&dot)?affinity(id,e):1
 if(e.boss&&exposed(e))mult*=1+exposurePercent(e.id)/100
 if(e.banner&&e===mark)mult*=1.35
 if(isTower(id))mult*=1+.02*training.levels[2]+(perk(0)?.07:0)
 if(isHero(id))mult*=1+.03*training.levels[0]+(perk(1)?.18:0)
 if(strong&&perk(5))mult*=1.14
 if(perk(7)&&(e.slow>0||e.stun>0||e.freeze>0))mult*=1.16
 if(perk(9)&&e.d>=.7*roadOf(e).length)mult*=1.24
 if(run.gift===8)mult*=1.08
 if(strong&&run.gift===7)mult*=1.22
 if(g===2&&e.wet>0)mult*=1.18
 if(g===4&&dot)mult*=1.22
 mult*=hammerFactor(id)
 if(g===9&&id>=89&&id<=98)mult*=1.1
 if(g===10&&(e.slow>0||e.freeze>0||e.stun>0))mult*=1.2
 if(g===11&&strong)mult*=1.18
 if(origin?.rank&&isHero(origin.id))mult*=origin.rank===1?1.32:1.75
 return mult
}
const elements={73:73,74:74,75:75,76:76,77:77,78:78,81:76,89:75,90:78,91:74,92:73,93:77,95:75,98:73,100:76,102:77,104:78,105:73}
function infuse(e,element){
 if(!element||!live(e))return
 let other=clock<e.until?e.element:0
 if(!other&&e.wet>0&&element!==74)other=74
 if(!other&&e.fire>0&&element!==75)other=75
 e.element=element;e.until=clock+4
 if(!other||other===element||clock<e.recover)return
 let i=reactions.findIndex(([, , ,a,b])=>a===other&&b===element||a===element&&b===other)
 if(i<0)return
 e.element=0;e.recover=clock+2.4
 let [name,,,a,b,power]=reactions[i]
 run.combo++
 const targets=i===3||i===1?[e]:[e,...friends(e,98).slice(0,4)]
 const value=power*(1+.06*training.levels[5]+(perk(11)?.7:0))*(1+stage.wave/100)*(run.gift===6?1.65:1)*(run.gear===6?1.4:1)
 spectacle(name,e,a,b,100)
 sound.cue('k'+b,e.x,.46,1.22)
 for(let f of targets){
  if(i===0)debuff(f,'stun',.55)
  if(i===1)debuff(f,'freeze',1.4)
  if(i===2){f.fire=max(f.fire,2.5);ignite(f)}
  if(i===3)f.shield=0
  if(i===4)debuff(f,'slow',3)
  if(i===5||i===0)emit(76,e,f,.58,'strike')
  damage(f,value,0,null,{direct:false,combo:true})
 }
}
function spectacle(name,z,a,b,r){
 // Consolidate overlapping reaction captions without suppressing hits.
 if(a!==b&&run.fx.some(f=>f.name===name&&clock-f.start<.9&&nearBy(f,z,145)))return
 if(run.fx.length>=14)run.fx.shift()
 run.fx.push({name,x:z.x,y:z.y,a,b,r,start:clock})
}
// Stage saves store the energy still needed in u.ult. Final evolution grants
// the first charge. A full charge is held indefinitely, even on auto.
const ultimateCost=90
const ultimateReady=u=>state==='live'&&!repairing(u)&&isHero(u.id)&&u.rank===2&&u.ult===0&&!u.dest&&u.stun<=0
function ultimate(u){
 if(!ultimateReady(u)||!allies.includes(u))return false
 const id=u.id,targets=foes.filter(live).sort(ordered)
 if(!targets.length)return false
 const center=targets.find(e=>e.boss)||targets[0]
 u.ult=ultimateCost;u.anim=0;u.face=center.x>u.x?1:-1
 let points=targets.filter(e=>nearBy(e,center,id===75?165:140))
 if(ids(id,74,77,78,99,101,102,105))points=targets
 if(id===103)points=[center]
 if(id===101)for(const ally of allies)if(ally!==u&&isHero(ally.id))ally.skill=max(0,ally.skill-6)
 if(id===76)points=[center,...targets.filter(e=>e!==center).slice(0,9)]
 if(id===73||id===105)hp=min(10,hp+1)
 if(id===75)fields.push({id,lane:center.lane,d:center.d,x:center.x,y:center.y,color:hcols[2],life:8})
 if(id===77){
  run.haste=10
  for(let a of towerList()){a.stun=a.ink=0}
 }
 ultimateArt.cast(u,center,points)
 sound.invocation(id,center.x)
 for(let f of points){
  if(run.bossSlain)break
  if(id===73)debuff(f,'stun',3)
  if(id===74){soak(f,9);debuff(f,'slow',7);if(!f.boss)startRush(f,-120,.5)}
  if(id===76&&f.wet>0)debuff(f,'stun',2.2)
  if(id===99){f.shield=0;debuff(f,'stun',2)}
  if(id===78)debuff(f,'freeze',f.wet>0?6:4)
  if(id===100)debuff(f,'stun',f.wet>0?4:2)
  if(id===101)debuff(f,'slow',7)
  if(id===102){startRush(f,-144,.62);f.cracked=max(f.cracked,4)}
  if(id===103)f.shield=0
  if(id===104){debuff(f,'freeze',3);f.cracked=max(f.cracked,6)}
  if(id===105)debuff(f,'stun',2)
  damage(f,2*[88,48,158,114,50,66,94,122,46,48,290,79,62][heroIndex(id)],id,u,{direct:false})
 }
 hud();return true
}
function heroCharge(u,dt){
 if(u.rank!==2||u.ult<=0||!foes.some(live))return
 u.ult=max(0,u.ult-dt*ultRate())
 if(u.ult<1e-8)u.ult=0
}
