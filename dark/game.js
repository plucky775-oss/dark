const board=$('map'),bc=board.getContext('2d')
let tickDebt=0,serial=0,bursts=[],cursor=null,anchor=null,quickUnit=null,castHero=null,fusion=null
let fieldTime=0,stage,bg,lanes,foes,allies,shots,fields,coins,hp,state,clock,queue,spawned,choice,focus,mark,tempo=1,timer,clears={}
try{
 const saved=JSON.parse(localStorage.getItem('dark-defense-stars'))
 for(const w of waves)if([1,2,3].includes(saved?.[w.wave]))clears[w.wave]=saved[w.wave]
}catch{}
const legacyUnits=migrateRoster()
loadTraining()
// One campaign slot. A previous stage's deployment is never loaded by index.
const campaignSlot='dark-defense-campaign-v1'
function writeCampaign(data){
 try{
  if(data===null)localStorage.removeItem(campaignSlot)
  else localStorage.setItem(campaignSlot,data)
 }catch{run.unsaved=true}
}
function readCampaign(){
 try{
  const s=JSON.parse(localStorage.getItem(campaignSlot))
  if(!s)return null
  // Old checkpoints were always ordinary campaign battles.
  s.cycle??=1
  if(!Number.isInteger(s.cycle)||s.cycle<1||s.cycle>cycleCount||s.cycle>1&&!clears[60])return null
  if(s.replay&&(s.replay!==true||s.cycle!==cycleCount||exploredCount()!==waves.length))return null
  if(s.finished)return clears[60]&&exploredCount()===waves.length&&Number.isInteger(s.map)&&waves[s.map-1]?s:null
  const n=s.next??s.wave
  if(!Number.isInteger(n)||!waves[n-1]||n>1&&!clears[n-1])return null
  if(s.next!==undefined)return waveOf(n)===1&&(n>1||s.cycle>1)?s:null
  if(!Number.isInteger(s.map)||!waves[s.map-1]||chapterOf(n)!==chapterOf(s.map)||
     !Number.isSafeInteger(s.coins)||s.coins<0||!Number.isInteger(s.hp)||s.hp<1||s.hp>10||
     !Number.isFinite(s.clock)||s.clock<0||!Number.isFinite(s.carry)||!Number.isFinite(s.ops?.energy)||
     ![s.ops.links,s.ops.casts].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||
     !Array.isArray(s.options)||s.options.length!==3||!s.options.every(i=>gifts[i])||
     !(s.gift===-1&&s.preparing||s.options.includes(s.gift))||
     !Array.isArray(s.perks)||!s.perks.every(i=>perks[i])||
     !Array.isArray(s.units)||!s.units.every(u=>u&&available(u.id)&&
       (!u.core||isTower(u.id)&&!u.core.core&&Number.isInteger(u.core.lvl)&&u.core.lvl>=1&&u.core.lvl<=5))||
     s.preparing&&waveOf(n)!==1||s.gear!==-1&&!relics[s.gear])return null
  return s
 }catch{return null}
}
function restoreConquest(map,cycle){
 setup(chapterOf(map)*5,cycle,map)
 state='won';run.finished=true;run.round=5
 queue=[];run.incomingBoss=null;run.events=[];run.rifts=[]
 showWave();hud()
 message('60개 전장 정복 완료 · 전장 일지에서 여정을 돌아보세요.',true)
 return true
}
function resumeCampaign(){
 const saved=readCampaign()
 if(saved){
  if(saved.finished)return restoreConquest(saved.map,saved.cycle)
  // Badges are cosmetic only. A save can never grant units through this field.
  recentPrizes=Array.isArray(saved.recruits)?saved.recruits.filter(id=>available(id)&&needs.get(id)===(chapterOf(saved.next??saved.wave)-1||chapterCount)):[]
  if(saved.next){
   if(startAt(saved))return true
  }else if(setup(saved.wave,saved.cycle,saved.map,saved)){
   run.continuing=true
   hud()
   if(run.heroRefund)message('영웅 '+heroLimit()+'명 유지 · 초과 출격비 '+run.heroRefund+' G 반환',false,5000)
   else message(waveLabel(stage.wave)+' · 진행 기록을 불러왔어요')
   return true
  }
 }
 // Before 1.41 the last victory removed the campaign slot entirely.
 if(clears[60]){
  const stop=nextStop(waves.length,1)
  return stop?startAt(stop):restoreConquest(waves.length,cycleCount)
 }
 return startAt({next:1,cycle:1})
}
let battleMap,checkpoint=null
const waveStars=()=>hp===10?3:hp>=6?2:1
function refreshChapter(){
 const j=chapterOf(stage.wave)
 $('chapterLabel').textContent=run.cycle>1?stageTitle():chapterName(j)+' · '+stage.region
 $('chapterScore').textContent=run.cycle>1?'전장 '+exploredCount()+' / '+waves.length:'★ '+chapterStars(j)+' / 15'
}
function saveStage(preparing=false){
 const {options,gift,gear,perks,lastPerk,picks,carry,ops,combo,kills}=run
 // Never serialize an enemy reference, aim preview or transient projectile.
 const clean=u=>{
  const {previous,dest,core,overdrive,rays,streak,lastVictim,...v}=u
  if(core)v.core=clean(core)
  if(dest)Object.assign(v,{x:dest.x,y:dest.y,cell:dest.cell})
  return v
 }
 const data=JSON.stringify({preparing,cycle:run.cycle,replay:run.replay,longCooldowns:true,map:battleMap.wave,wave:stage.wave,coins,hp,clock,
  recruits:recentPrizes,units:allies.map(clean),earned:run.earned,options,gift,gear,perks,lastPerk,picks,carry,combo,kills,
  draft:run.draft,waiting:run.waiting,ops:{...ops,fx:[],armed:-1}})
 if(!preparing)checkpoint=data
 writeCampaign(data)
}
function restoreStage(s){
 const seen=new Set()
 for(const u of s.units){
  const hero=isHero(u.id),h=(hero?roadCells:buildCells).find(p=>p.key===u.cell)
  if(!h||seen.has(h.key)||!Number.isInteger(u.lvl)||u.lvl<1||u.lvl>5||
     hero&&seen.has(u.id)||u.core&&(!isTower(u.core.id)||!available(u.core.id)))return false
  seen.add(h.key);seen.add(u.id)
  u.x=h.x;u.y=h.y
  if(u.core){
   Object.assign(u.core,{x:h.x,y:h.y,cell:h.key})
   u.design=forgeType(u,u.core)
  }
  if(hero&&!s.longCooldowns){u.ult*=2;u.skill*=2}
 }
 // The saved map is already active. Refund only heroes above its limit.
 const reserve=s.units.filter(u=>isHero(u.id)).slice(heroLimit())
 if(reserve.length){
  run.heroRefund=reserve.reduce((sum,u)=>sum+priceOf(u.id),0)
  s.coins+=run.heroRefund
  s.units=s.units.filter(u=>!reserve.includes(u))
 }
 s.longCooldowns=true
 checkpoint=s.preparing?null:JSON.stringify(s)
 allies=s.units;coins=s.coins;hp=s.hp;clock=s.clock
 for(const k of ['options','gift','gear','perks','lastPerk','picks','carry','combo','kills','ops'])run[k]=s[k]
 // Previous saves have no pending choices. Only resume a complete offer.
 if(Array.isArray(s.draft?.offers)&&s.draft.offers.length===3&&
    s.draft.offers.every(i=>Number.isInteger(i)&&perks[i])&&s.draft.offers.includes(s.draft.auto)){
  run.draft=s.draft
  run.waiting=Number.isInteger(s.waiting)&&s.waiting>=0&&s.waiting<8?s.waiting:0
 }
 run.earned=s.earned||0
 run.resumed=!s.preparing
 return true
}
function startAt({next:n,cycle,replay=false}){
 const j=chapterOf(n),unknown=unknownMaps(j)
 // A new game does not reroll a previously visited first-lap map into a
 // free discovery. Consecutive laps only visit unexplored battlefields.
 const known=chapterMaps(j).filter(w=>discoveries.has('maps',w.wave))
 const pool=replay||cycle===1&&known.length?known:unknown
 if(!pool.length)return false
 const map=pool[Math.floor(Math.random()*pool.length)]
 if(!setup(n,cycle,map.wave,null,replay))return false
 saveStage(true)
 if(cycle>1)message(stageTitle()+' · 중간보스급 몬스터 체력 '+giantHealth().toLocaleString('ko-KR'),false,5200)
 return true
}
function retryWave(){
 if(checkpoint){
  const s=JSON.parse(checkpoint)
  if(setup(s.wave,run.cycle,s.map,s))return
 }
 restartStage()
}
function restartStage(){
 setup(chapterStart(chapterOf(stage.wave)),run.cycle,battleMap.wave,null,run.replay)
 saveStage(true)
}
function nextBattle(){
 if(state!=='won')return false
 if(run.finished)return openCouncil('journey')
 if(!stage.boss||!run.destination)return false
 return startAt(run.destination)
}
function advanceLabel(){
 if(run.finished)return '전장 일지'
 return run.destination?.cycle>run.cycle?run.destination.cycle+'회차 시작':'다음 스테이지'
}
function carryWave(stars){
 const justWon=waveOf(stage.wave)
 const before=embers()
 recordVictory(stars)
 // The board, hero settings, XP, upgrades, fusions and purse are kept in place.
 stage=waves[stage.wave]
 run.unlocked=[];run.round=1;run.impact=null;run.fx=[];run.haste=0
 run.ops.fx=[]
 mark=null;shots=[];fields=[];bursts=[];run.blasts=[];blastAim=handAim=null
 for(const u of allies){
  if(u.dest){Object.assign(u,u.dest);u.dest=null}
  u.stun=u.ink=u.overdrive=0
  u.previous=null
  if(u.core)u.core.previous=null
 }
 run.interlude=clock+5
 planWave(run.interlude)
 saveStage()
 showWave();combatArt.startWave()
 shop();hud()
 const next=stage.boss?'보스 · '+stage.boss.name:waveOf(stage.wave)===3?'지원 개방 · 결전탄'+(stage.wave>10?' / 서리 폭풍':''):'WAVE '+waveOf(stage.wave)+' 준비'
 message('WAVE '+justWon+' 클리어  '+'★'.repeat(stars)+' · '+(embers()>before?'용광로의 불씨 +1개 · ':'')+next+(run.unsaved||saveIssue?' · 저장 실패':''))
 sound.cue('up',480)
}
function showWave(){
 refreshChapter()
 const restartHere=run.cycle>1&&!run.finished
 $('restart').textContent=run.finished?'최고 난이도 재도전':restartHere?'스테이지 재시작':'새 게임'
 $('restart').title=run.finished?'5회차 난이도로 12개 스테이지 다시 도전':restartHere?'같은 전장에서 다시 시작':'스테이지 1부터 새로 시작'
 $('landName').textContent=battleMap.map
 $('map').setAttribute('aria-label',stageTitle()+' · WAVE '+waveOf(stage.wave)+' · '+battleMap.map+' · '+gateNotes(battleMap)+'에서 적 진입')
}
function setup(n,cycle=1,mapId=n,saved=null,replay=saved?.replay===true){
 if(!Number.isInteger(cycle)||cycle<1||cycle>cycleCount||cycle>1&&!clears[60]||
    !Number.isInteger(n)||!waves[n-1]||!Number.isInteger(mapId)||chapterOf(n)!==chapterOf(mapId))return false
 if($('council').open)$('council').close()
 if($('outcome').open)$('outcome').close()
 sound.stop()
 handImpact=handAim=blastAim=null;tickDebt=0;serial=0;bursts=[];cursor=anchor=quickUnit=castHero=fusion=null
 resetBoardUI();bossArt.reset();combatArt.reset();ultimateArt.reset();fieldGuide.reset()
 if(active)lighting.transition(board,!!bg)
 stage=waves[n-1];battleMap=waves[mapId-1];bg=buildLand(battleMap);fieldTime=0
 lanes=roadsFor(battleMap);mapCells()
 foes=[];allies=[];shots=[];fields=[];coins=startingGold(stage,cycle,lanes.length);hp=10;state='ready';clock=spawned=0;queue=[];choice=79;focus=mark=null
 checkpoint=null
 initRun(cycle,replay)
 if(saved&&!restoreStage(saved))return false
 discoveries.add('maps',battleMap.wave)
 for(const u of allies)if(u.core)recordForge(u)
 planWave(clock)
 $('incident').hidden=true
 showWave()
 $('fronts').hidden=lanes.length===1
 $('fronts').title=gateNotes(battleMap)
 message(saved?'WAVE '+waveOf(n)+' · 유닛과 골드 복구 완료':'')
 shop();hud();run.canRemember=true
 return true
}
// Preserve edits made on the preparation board, never partial-wave kills or spending.
function rememberPreparation(){
 if(!stage||state!=='ready')return
 if(stage.wave>1||run.cycle>1||allies.length||run.gift!==-1||checkpoint||coins!==stage.startGold||run.continuing)
  saveStage(!run.resumed)
}
window.addEventListener('pagehide',rememberPreparation)
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberPreparation()})
function gap(a,b){return hypot(a.x-b.x,a.y-b.y)}
function message(s,stay=false,ms=2200){$('msg').textContent=s;clearTimeout(timer);if(!stay&&s)timer=setTimeout(()=>$('msg').textContent='',ms)}
function hud(){
 $('listenGuide').hidden=!(state==='ready'&&stage.wave===1&&run.cycle===1||sound.guiding)
 if(state==='ready'&&run.canRemember)rememberPreparation()
 refreshTowerStats()
 if(anchor||quickUnit)refreshPlacement()
 if(lanes.length>1){
  const next=queue[spawned]
  const boss=run.incomingBoss,warning=boss&&boss.at>=clock&&boss.at-clock<=6
  let text=gateLabel(battleMap)+' 방어'
  if(state==='live'&&next){
   const simultaneous=queue[spawned+1]?.at===next.at
   text=next.rift&&!next.rift.sealed?'균열 진입':warning?'보스 '+gateSide(lanes[boss.lane].points[0]):simultaneous?'동시 진입':'다음 '+gateSide(lanes[next.lane].points[0])
  }
  $('fronts').textContent=text
  $('fronts').classList.toggle('bossGate',!!warning)
 }
 battleInfo();$('cash').textContent=coins+' G';$('hp').textContent='♥ '+hp+' / 10';$('progress').textContent=run.finished?'전장 정복 완료':'출현 '+spawned+' / '+queue.length
 $('go').textContent=({ready:run.continuing?'이어하기':run.resumed?'재도전 시작':'전투 시작',live:'일시정지',pause:'계속',won:advanceLabel(),lost:'재도전'})[state]
}
let shopTab=0
function placementHint(id){
 const name=info(id)[0]+' · '
 if(isTower(id)&&$('limits').classList.contains('full'))return fullDeckMessage()
 const short=priceOf(id)-coins
 if(short>0)return name+short+' G 부족'
 if(!showGrid)return name+'카드를 누르면 배치할 칸이 보여요'
 return name+(isHero(id)?'길 위의 푸른 칸을 누르세요':'빈 육각 칸을 누르세요')
}
// Select a real card. The same click also restores the grid, skill controls
// and price preview when returning from a different targeting mode.
function chooseRoster(heroes){
 const selector=heroes?'.team':'.catalog'
 const list=$('shop').querySelector(selector)
 const tab=heroes?$('heroesTab'):$('devicesTab')
 const selected=tab.getAttribute('aria-pressed')==='true'
 const card=(selected&&list.querySelector('button.sel'))||list.querySelector('button:enabled')
 if(card)card.click()
}
$('heroesTab').onclick=()=>chooseRoster(true)
$('devicesTab').onclick=()=>chooseRoster(false)
$('prepareGift').onclick=()=>openCouncil('gift')
// Update the numbers in place when an automatic gift, perk, relic, or
// temporary effect changes. Keep the selected card and mobile controls.
let shopRange,shopAttack,shopUnit
function refreshTowerStats(){
 const factor=towerRangeScale()
 if(factor!==shopRange){
  shopRange=factor
  for(const b of $('shop').querySelectorAll('.catalog button[data-id]')){
   const id=+b.dataset.id,tiles=rangeTiles({id}),reach='사거리 '+tiles
   const badge=b.querySelector('.cardRange')
   badge.textContent=tiles
   badge.classList.toggle('boosted',factor>1)
   b.title=info(id)[0]+' · '+reach+' · '+info(id)[3]
   b.setAttribute('aria-label',info(id)[0]+' · '+priceOf(id)+' G · '+reach)
  }
 }
 const u=shopUnit
 if(!u)return
 const reach=range(u),interval=shotInterval(u.id-79)/overdriveRate(u)
 const main=shownShotPower(u),second=u.core?shownShotPower(u.core):0
 if(shopAttack?.reach===reach&&shopAttack.interval===interval&&shopAttack.main===main&&shopAttack.second===second)return
 shopAttack={reach,interval,main,second}
 const html=u.core?fusionStats(u,true):statText(u.id-79,u.lvl,u)
 for(const node of document.querySelectorAll('.deviceStats'))node.innerHTML=html
}
function shop(){
 if(isTower(choice))shopTab=choice>=89?1:0
 if(isTower(focus?.id))shopTab=focus.id>=89?1:0
 const count=bossCount(),roster=[...needs.keys()].filter(available)
 const devices=roster.filter(isTower).sort((a,b)=>a-b),heroesOpen=roster.filter(isHero)
 const recent=id=>recentPrizes.includes(id)
 // Preserve the default selected crossbow in the first mobile slot.
 devices.sort((a,b)=>(b===79?2:+recent(b))-(a===79?2:+recent(a)))
 const party=deployedHeroes(),full=party.length>=heroLimit()
 const serving=id=>party.some(u=>u.id===id)
 heroesOpen.sort((a,b)=>full?+serving(b)-+serving(a):+recent(b)-+recent(a))
 const tabs=[devices.filter(id=>id<89),devices.filter(id=>id>=89)]
 let el=$('shop')
 const heroPane=isHero(focus?.id)||isHero(choice)
 el.classList.toggle('heroPane',heroPane)
 $('devicesTab').setAttribute('aria-pressed',String(!heroPane))
 $('heroesTab').setAttribute('aria-pressed',String(heroPane))
 el.innerHTML='<div class="shopTabs"></div><div class="grid catalog"></div><div class="grid team"></div><div class="buy"></div><div class="unlockGoal"><b>보스 격파　'+count+' / '+chapterCount+'</b><meter min="0" max="'+chapterCount+'" value="'+count+'"></meter><span>'+nextUnlock()+'</span><span>보스까지 유닛·강화·골드 유지</span></div>'
 if(lanes.length>1){
  const plan=document.createElement('div')
  plan.className='routeInfo'
  plan.innerHTML='<b>'+gateLabel(battleMap)+' 방어 · 영웅 '+heroLimit()+'명</b>　'+gateNotes(battleMap)+'<small>'+(battleMap.wave===60?'양쪽 합류 지점과 중앙 결정을 함께 지키세요.':'합류 지점 근처에 사거리가 겹치게 배치하세요.')+'</small>'
  const boss=run.incomingBoss
  if(boss)plan.insertAdjacentHTML('beforeend','<strong>보스 진입 · '+gateSide(lanes[boss.lane].points[0])+'</strong>')
  el.querySelector('.unlockGoal').after(plan)
 }
 const split=devices.length>6
 if(split)for(let tab=0;tab<2;tab++){
  el.querySelector('.shopTabs').append(button((tab?'마법':'기계식')+' 장치 '+tabs[tab].length+'종',()=>{clearMode();showGrid=true;shopTab=tab;choice=tabs[tab][0];focus=null;shop()},tab===shopTab?'sel':''))
 }
 else el.querySelector('.shopTabs').hidden=true
 const visible=split&&!mobile.enabled?tabs[shopTab]:devices
 el.querySelector('.catalog').style.setProperty('--cols',visible.length===6?3:min(5,visible.length))
 for(let id of [...visible,...heroesOpen]){
  let ally=allies.find(u=>u.id==id),hero=isHero(id)
  let b=button('',()=>{clearMode();showGrid=true;if(hero&&ally){focus=ally;choice=0}else{choice=id;focus=null}shop()
   if(!hero&&towerList().length>=buildCells.length)message(fullDeckMessage())
  },choice==id||focus?.id==id?'sel':'')
  b.dataset.id=id
  b.disabled=hero&&full&&!ally
  if(recent(id)&&!ally&&!b.disabled)b.classList.add('newRecruit')
  let label=document.createElement('span')
  b.title=info(id)[0]+' · '+(b.disabled?'영웅 '+heroLimit()+'명이 모두 출격 중입니다.':info(id)[3])
  label.innerHTML=info(id)[0]+'<small>'+(hero&&ally?'출격 중':b.disabled?'대기':priceOf(id)+' G')+'</small>'
  if(!hero)label.insertAdjacentHTML('beforeend','<em class="cardRange" aria-hidden="true"></em>')
  b.append(pic(id),label);el.querySelector(hero?'.team':'.catalog').append(b)
 }
 let item=focus?.id??choice
 shopUnit=isTower(item)&&!blastAim?focus||{id:item,lvl:1}:null
 if(isTower(item)){
  const label=el.querySelector('.buy')
  const tag=document.createElement('strong')
  tag.className='purpose';tag.style.color=tcols[item-79]
  tag.textContent=schools[schoolOf(item)]+' · '+specialties[item-79]
  if(focus?.cell)tag.append(' · '+focus.cell+' Lv.'+focus.lvl)
  label.append(tag)
  label.insertAdjacentHTML('beforeend','<div class="deviceStats"></div>')
 }
 if(isHero(item))el.querySelector('.buy').textContent=info(item)[0]+' · '+info(item)[1]+'　'+affinityText(item)
 if(!mobile.enabled&&!focus&&item>0&&!fusion&&!handAim&&!castHero&&run.ops.armed<0){
  const hint=document.createElement('div')
  hint.id='placeHint'
  el.querySelector('.buy').before(hint)
  if(isHero(item)){
   const skill=document.createElement('p')
   skill.textContent=info(item)[2]+' · '+info(item)[3]
   el.querySelector('.buy').append(skill)
  }
 }
 if(!focus?.core&&!blastAim)showPairGuide(el,item)
 if(focus){
 let u=focus,hero=isHero(u.id)
 let line=document.createElement('div');line.className='flex'
 if(hero&&mobile.enabled)line.append(moveHeroButton())
 if(!hero){
 if(blastAim)showBlastPanel(el,line,u)
 else{
 el.append(priorities(u))
 const {cost}=forgeUpgrade(u)
 if(u.core){
  const [title,desc,tint]=designs[u.design],master=masterOf(u),name=master?sparkIcon+master.name:title
  const label=el.querySelector('.buy')
  const tag=label.querySelector('.purpose')
  tag.style.color=tint
  tag.innerHTML=name
  tag.append(' · '+u.cell)
  label.insertAdjacentHTML('afterend','<div class="pairGuide fusionDesc" style="border-color:'+tint+'">'+(master?title+' · '+desc+'<br>전설 증폭 · '+master.detail:desc)+'<small>합체 기술 5회 충전 후 장치를 눌러 증폭</small></div>')
 }
 
 if(cost&&!u.core)el.querySelector('.buy').append('다음 레벨 피해 '+powerAt(u.id-79,u.lvl+1))
 else if(!cost)el.querySelector('.buy').append('최고 레벨')
 if(cost)line.append(button('강화 '+cost+' G',()=>{if(!improve(u))message('골드가 부족합니다')}))
 else if(salvoTier(u)){
  const load=button('',()=>{if(buySalvo(u))syncBlastButton()},'salvoKey')
  load.id='salvo'
  load.title='결전탄 · 15초간 사격 피해 +65% · 재사용 30초'
  el.querySelector('.buy').append(' · 결전탄 15초간 사격 피해 +65%')
  line.append(load)
 }
 const refund=Math.floor(u.value*.7)
 line.append(button('판매 '+refund+' G',()=>{
  const sell=()=>{
   if(complete()||!allies.includes(u))return
   coins+=refund;sound.cue('coins',u.x);allies.splice(allies.indexOf(u),1)
   clearMode();focus=null;choice=79;shop();hud()
  }
  if(mobile.enabled){
   const name=u.core?forgeName(u):info(u.id)[0]
   requestGameAction('장치 판매',name+' 판매',u.cell+'의 '+(u.core?'합체 장치를 구성하는 두 무기를 모두':'장치를')+' 판매하고 '+refund+' G를 돌려받습니다.','판매하기',sell)
  }else sell()
 }))
 }
 }
 if(!blastAim&&u.integrity<100){
  const status=repairing(u)?(hero?'회복 중':'수리 중'):(hero?'체력 ':'내구도 ')+u.integrity+'%'
  el.querySelector('.buy').append(' · '+status)
 }
 if(!hero){line.classList.add('blastActions');if(!blastAim)line.append(blastButton(u))}
 if(line.childElementCount)el.append(line)
 if(!hero&&!mobile.enabled){
  const controls=document.createElement('div')
  controls.className='unitControls'
  for(const n of el.querySelectorAll('.flex,.blastNote'))controls.append(n)
  el.querySelector('.buy').after(controls)
 }
 }
 const enemy=stage.newEnemy
 const report=document.createElement('details')
 report.className='stageBrief'
 report.innerHTML='<summary>전장 정보 <small>'+enemy.name+' · '+enemy.role+'</small></summary>'+
  '<p class="enemyNote mission">'+chronicle.briefing()+'</p>'+
  '<p class="enemyNote">'+enemy.name+' · '+enemy.tip+'</p>'+(stage.boss?'<p class="enemyNote">'+stage.boss.name+' · '+stage.boss.tip+(stage.wave===5?' 체력이 절반이 되면 빛나는 꽃봉오리 두 개를 차례로 누르세요.':'')+'</p>':'')
 for(const note of el.querySelectorAll('.routeInfo,.unlockGoal'))report.append(note)
 el.append(report)
 shopRange=shopAttack=null
 refreshTowerStats()
 updateDeck();refreshOrders();mobile.sync();syncBlastButton();syncHand()
}
function nearest(list,z){return list.reduce((a,b)=>!a||gap(b,z)<gap(a,z)?b:a,null)}
function deploy(x,y){
 if(['won','lost'].includes(state))return
 let z={x,y},u=nearest(allies,z)
 // Let a finger select the body as well as the foot of an installed unit.
 const body=nearest(allies.filter(a=>abs(x-a.x)<21&&y>a.y-53&&y<a.y),z)
 if(castHero)return castAt(z)
 if(!choice||isTower(choice)){
  const found=nearest(foes.filter(e=>e.hp>0&&insideEnemy(e,z)),z)
  // When a boss overlaps a tile, keep explicit building and occupied tiles selectable.
  const hit=cellAt(z)
  if(found&&(!u||gap(z,u)>22)&&(!hit||found.boss&&!choice&&!onCell(hit))&&(!choice||groundAt(z).distance<50)){
   if(untargetable(found))return message('은신 중에는 직접 조준할 수 없습니다.')
   mark=mark===found?null:found;updateMeters();return
  }
 }
 const hit=cellAt(z)
 let target=u&&gap(u,z)<27?u:null
 if(!target&&(!choice||isTower(choice)))target=onCell(hit)||(!hit?body:null)
 if(target&&choice!==-1){
  clearMode();choice=0;focus=target
  if(isTower(target.id))quickUnit=target
  shop();return
 }
 if(!choice){
  choice=79;focus=null;shop()
  if(!hit)return
 }
 if(choice===-1){
  const point=heroCellAt(z)
  if(!point)return message('길 위의 푸른 칸을 누르세요.')
  if(heroOn(point,focus))return message('다른 영웅이 있는 칸입니다.')
  if(repairing(focus))return message('영웅 회복 중')
  if(focus.move>0)return message('아직 이동할 수 없습니다.')
  if(humanHero(focus.id))focus.step=0
  sound.cue('rush',x,.49);focus.dest={x:point.x,y:point.y,d:point.d,lane:point.lane,cell:point.key};focus.move=8;choice=0;shop();return
 }
 if(!available(choice))return message('아직 합류하지 않은 유닛입니다.')
 if(isTower(choice)&&towerList().length>=buildCells.length){
  clearMode();refreshPlacement()
  return message(fullDeckMessage())
 }
 if(!showGrid){showGrid=true;updateDeck()}
 anchor={...placementAt(choice,z),tap:z}
 message('');refreshPlacement()
}
function confirmPlacement(){
 if(complete()||!anchor||anchor.id!==choice||!available(choice))return false
 anchor={...placementAt(choice,anchor),tap:anchor.tap}
 refreshPlacement()
 const cost=priceOf(choice)
 if(anchor.problem||coins<cost)return false
 const z={x:anchor.x,y:anchor.y,cell:anchor.cell}
 coins-=cost
 recentPrizes=recentPrizes.filter(id=>id!==choice)
 let a={...z,id:choice,builtAt:clock,xp:0,rank:0,ult:0,cd:0,skill:0,move:0,auto:true,ink:0,aim:choice===88?1:0,stun:0,face:-1,ang:-.35,lvl:1,value:cost,anim:1.2,step:0,t:0}
 sound.cue(isHero(choice)?'join':'build',a.x);allies.push(a);effect(a,gold,46)
 clearMode();if(isHero(choice))choice=79
 if(!gridChosen&&state==='live')showGrid=false
 shop();hud();return true
}
board.onclick=e=>{
 if(discardHandClick||bossArt.skip())return
 const radius=(e.pointerType==='mouse'?8:14)*960/board.getBoundingClientRect().width
 tapField(screenPoint(e),min(32,radius))
}
$('go').onclick=()=>{
 if(bossArt.skip())return
 if(state==='ready'&&anchor)return message('먼저 배치를 확정하거나 취소하세요.')
 if(state=='ready'&&!allies.length&&!run.resumed)return message('먼저 방어장치나 영웅을 배치하세요')
 if(state==='lost')return retryWave()
 if(state==='won')return nextBattle()
 if(state==='ready'&&run.gift===-1)chooseGift(recommended(run.options,true))
 if(state==='live'){sound.stop();if(blastAim||handAim){clearMode();shop()}}
 else if(state==='ready'){
  if(!run.resumed){coins+=training.levels[4]*10;if(run.gear===0)coins+=45}
  if(!gridChosen&&isTower(choice))showGrid=false
  saveStage()
  run.continuing=false
  sound.cue('start');combatArt.startWave()
 }
 state=state=='live'?'pause':'live'
 if(state==='live'&&handsFree&&run.draft)takePerk(run.draft,run.draft.auto)
 message(state=='pause'?'일시정지':'',true);hud()
}
$('speed').onclick=()=>{tempo=tempo==1?2:tempo==2?3:1;$('speed').textContent=tempo+'×'}
// Native modal focus trapping and Escape cancellation, styled like the council.
const actionDialog=$('confirmAction')
function requestGameAction(label,title,description,accept,apply){
 if(actionDialog.open)return
 $('actionLabel').textContent=label
 $('actionTitle').textContent=title
 $('actionDetail').textContent=description
 $('actionAccept').textContent=accept
 actionDialog.returnValue='cancel'
 actionDialog.onclose=()=>{
  actionDialog.onclose=null
  if(actionDialog.returnValue==='confirm')apply()
 }
 sound.stop()
 actionDialog.showModal()
}
$('restart').onclick=()=>{
 if(run.finished){
  requestGameAction('최고 난이도 재도전','스테이지 1부터 다시 도전할까요?','5회차 난이도로 열두 지역을 다시 방어합니다. 별과 특성, 전장 기록은 유지됩니다.','재도전 시작',()=>{
   recentPrizes=[]
   startAt({next:1,cycle:cycleCount,replay:true})
  })
 }else if(run.cycle>1){
  requestGameAction('스테이지 재시작',battleMap.map+'에서 다시 시작할까요?','현재 배치와 골드를 초기화하고 같은 회차의 WAVE 1부터 시작합니다.','다시 시작',restartStage)
 }else{
  requestGameAction('새 게임','스테이지 1부터 시작할까요?','진행 중인 전투와 배치, 보유 골드가 초기화됩니다. 획득한 별과 해금 기록은 유지됩니다.','새 게임 시작',()=>{recentPrizes=[];startAt({next:1,cycle:1})})
 }
}
function effect(o,col,r){shots.push({x:o.x,y:o.y,color:col,r,life:.44,span:.44})}
function battleDialogOpen(){
 return mobile.menuOpen||actionDialog.open||!$('soundPanel').hidden||$('council').open||$('guide').open||$('archive').open||$('story').open
}
function tick(dt){
 if(state!=='live'||battleDialogOpen())return
 clock+=dt;orderStep(dt);huntStep();encounterStep();if(complete())return
 run.haste=max(0,run.haste-dt);run.fx=run.fx.filter(f=>clock-f.start<1.28);bursts=bursts.filter(v=>(v.life-=dt)>0)
 while(spawned<queue.length&&queue[spawned].at<=clock){beginEntry(queue[spawned++]);hud()}
 auras()
 if(run.blasts.length){stepBlasts(dt);if(complete())return}
 for(let e of foes){
  if(e.hp>0)enemyStep(e,dt)
  if(complete())return
  if(hp<=0)return finishBattle(false)
 }
 for(let u of allies){allyStep(u,dt);if(complete())return}
 for(let f of fields)f.life-=dt
 fields=fields.filter(f=>f.life>0)
 for(let s of shots){
 if(s.wait>0){s.wait-=dt;continue}
 if(s.life===s.span&&s.to&&!s.from&&(!s.kind||s.kind==='flight'))sound.fire(s.id,s.x,s.level)
 s.life-=dt
 if(s.life<=0){
  if(s.kind==='flight')contact(s)
  else if(!s.kind&&s.to)damage(s.to,s.power,s.id,s.origin)
  if(complete())return
 }}
 shots=shots.filter(s=>s.life>0);foes=foes.filter(f=>f.hp>0)
 if(hp<=0||spawned===queue.length&&!foes.length)finishBattle(hp>0)
}
function finishBattle(won,defeated=null){
 if(state!=='live')return
 const stars=won?waveStars():0
 if(won&&waveOf(stage.wave)<5)return carryWave(stars)
 run.hunts=[];run.masterFx=null
 run.blasts=[];run.draft=null;run.waiting=0;state=won?'won':'lost'
 if(run.bossSlain){
  // Cancel all remaining spawns and effects without granting phantom kills.
  queue.length=spawned;mark=null;run.incomingBoss=run.impact=null
  run.events=[];run.rifts=[];run.ops.fx=[];run.fx=[];foes=[];fields=[];shots=[];bursts=[]
 }
 clearMode();focus=null;choice=79
 const before=embers()
 if(won){
  recordVictory(stars)
  checkpoint=null
  // Closing the result before pressing Next must not repeat a defeated boss.
  run.destination=nextStop(stage.wave,run.cycle,run.replay)
  run.finished=!run.destination
  writeCampaign(JSON.stringify(run.finished?{finished:true,cycle:run.cycle,map:battleMap.wave}:
   {...run.destination,recruits:recentPrizes}))
  showWave()
 }else grantEffort()
 run.emberReward=embers()>before
 shop();message(won?stageTitle()+' 클리어　'+'★'.repeat(stars):'패배　·　결정이 파괴되었습니다',true);hud()
 const finisher=won&&run.lastStrike?.life>1
 const reveal=()=>{
  hud();presentResult(won,stars)
  sound.outcome(won,run.unlocked,finisher)
 }
 if(won&&run.bossSlain&&defeated)bossArt.finish(defeated,reveal)
 else{bossArt.reset();reveal()}
}
const enemyScale=u=>u.boss?bossArtScale(u):u.giant?1.08:u.rankType==='captain'?1.05:u.elite?.82:.68
const heroScale=u=>.77+.042*u.rank
const fieldArtScale=projection=>projection>1.01?min(1.14,Math.sqrt(projection)):1
const heroStepDistance=u=>humanFieldStride(heroIndex(u.id))*heroScale(u)*fieldArtScale(mobile.projection)
function paintField(){
 c=bc;c.setTransform(1.6,0,0,1.6,0,0);c.lineJoin=c.lineCap='round'
 if(!bg)return
 drawLand(bg,fieldTime,true,allies)
 lighting.battlefield()
 paintCells();drawIncident()
 drawBlastGround()
 if(focus&&!blastAim&&!handAim){el(focus.x,focus.y,range(focus),range(focus),'#b5ccff29','#ffecaa',1.6)}
 foundationArt();drawLinkPreview();drawPowerGround();ultimateArt.ground();bossArt.ground();combatArt.remnants()
 for(let u of [...foes,...allies].sort((a,b)=>a.y-b.y)){
 let enemy=u.id<73,s=enemy?enemyScale(u):isHero(u.id)?heroScale(u):turretSize(u)
 // A phone in portrait has more space between lanes. Keep silhouettes
 // round at their feet, with a small size increase for readability.
 const projection=mobile.projection
 const framing=u.id===72?noxFrame(u):null
 if(framing||projection>1.01){
  const art=fieldArtScale(projection)
  begin(u.x,u.y,0,framing?.x??art,framing?.y??art/projection);c.translate(-u.x,-u.y)
 }
 let t=enemy?u.t+(u.id===7?0:u.seed):u.t
 let target=enemy?min(1,u.vel/(u.id===72||marchSteps[u.id]?10:26)):u.dest?1:0
 if(u.dest&&humanHero(u.id)){
  // Blend at each end of a move without changing the route or arrival time.
  target=stepEase(min(u.step/PI,gap(u,u.dest)/heroStepDistance(u))/.46)
 }
 if(!enemy&&isHero(u.id))el(u.x,u.y,20,7,'#122543bb',hcols[heroIndex(u.id)],2.6)
 if(u.egg>0){eggArt(u);if(framing||projection>1.01)end();continue}
 if(u.rank)drawEvolved(u)
 if(ultimateReady(u))readyAura(u)
 if(u.ascended)ascendedArt(u,fieldTime,clock-u.changed)
 if(u.core)forgeArt(u,false)
 if(u.treasure||u.raid)eventArt(u,false)
 const lifted=enemy&&u.rush?.lift&&u.rush.elapsed>=0&&!reducedMotion()
 if(lifted){
  const arc=sin(PI*sat(u.rush.elapsed/u.rush.duration))
  shadow(u.x,u.y,21,.4);begin(u.x,u.y-u.rush.lift*arc,-u.face*.25*arc)
  c.translate(-u.x,-u.y)
 }
 if(u.veil>0||!enemy&&repairing(u)){begin();c.globalAlpha=.33}
 if(enemy&&u.rush)lighting.rush(u,s,t,target)
 if(u.treasure)goblinArt(u)
 else unit(u.id,u.x,u.y,s,t,u.step,target,u.anim,u.face,u.ang,u.lvl,u.hit/.16||0,u)
 if(u.veil>0||!enemy&&repairing(u))end()
 if(enemy)statusArt(u,fieldTime)
 if(lifted)end()
 if(u.core)forgeArt(u,true)
 if(u.treasure||u.raid)eventArt(u,true)
 if(u.ink>0){
  halo(u.x,u.y-39,45,'#45085e',.91)
  for(let k=-1;k<=1;k++)el(u.x+12*k,u.y-30+7*sin(t*4+k),7,10,'#270934c2','#a260de',1.1)
 }
 if(u.burst>0)levelBurst(u.x,u.y,1-u.burst/.62,tcols[u.id-79])
 if(u.ailments?.[15])halo(u.x,u.y-15,22,tcols[15],.67)
 if(enemy&&u.cast){
  showCast(u)
  const z=soul(u.id),targets=u.cast.targets
  if(targets.length===2)shock(targets[0].x,targets[0].y-18,targets[1].x,targets[1].y-18,t,z)
  for(let a of targets)el(a.x,a.y,31+4*sin(t*7),14,'#1d143977',z,2)
  if(u.id===69)el(u.x-44*u.face,u.y,52+12*cos(t*7),16,null,z,2)
 }
 if(!enemy&&u.stun>0){
  let color=magicColor(u.bound)
  begin(u.x,u.y-40);sigil(32,clock,color,5)
  for(let k=-1;k<=1;k+=2)ln(color,3,20*k,-16,-20*k,16)
  if(isTower(u.id)){c.fillStyle=white;c.font='bold 13px sans-serif';c.fillText(Math.ceil(u.stun)+'초',-10,-23)}
  end()
 }
 if(!enemy&&u.stun>0&&ids(u.bound,55,71)){
  const size=bossSize(u)
  gem(u.x,u.y-30*size,23*size,'#8edeff99',1.63);halo(u.x,u.y-32*size,34*size,'#91ffff',.58)
 }
 if(framing||projection>1.01)end()
 if(enemy){
 const size=bossSize(u),w=u.boss?68*bossMagnification:u.giant?46:31
 const clearance=u.id===33?max(59,88*s):u.giant?78:59
 const y=max(10,u.y-(framing?.bar??(u.boss?112*size:clearance))),barX=u.boss?min(957-w/2,max(3+w/2,u.x)):u.x
 if(u.fromRift)gem(u.x-22,y,5,'#de90ff',1.35)
 if(u.elite)gem(u.x-38,y,4,'#ffb246',1.5)
 if(u.armor>0){
  el(u.x,u.y-42*size,57*size,44*size,'#ff6ddc22','#ffd17a',1.4)
  c.fillStyle='#fff8d3';c.font='bold 15px sans-serif';c.fillText(u.armor,barX+w/2+4,y+6)
 }
 if(u.cast)ln(soul(u.id),2.6,barX-w/2,y+6,barX-w/2+w*(1-u.cast.left/u.cast.duration),y+6)
 if(mark===u)el(u.x,u.y,26*size,10*size,null,'#ff3e2a',3)
 const left=barX-w/2,now=left+w*sat(u.hp/u.max)
 ln(dark,7,left,y,left+w,y)
 if(clock-u.tickAt<.43){
  const prev=left+w*sat(u.tickHP/u.max)
  ln(u.tickTint,4,now,y,prev+(now-prev)*sat((clock-u.tickAt-.1)/.33),y)
  star(now,y,3,u.tickTint,0)
 }
 ln(u.shield>0?'#66dfff':u.freeze>0?'#c2faff':u.boss?'#ffa534':'#fa555d',3,left,y,now,y)
 }else if(isTower(u.id))for(let i=0;i<u.lvl;i++)gem(u.x+8*(i-(u.lvl-1)/2),u.y+6,4,gold)
 }
 for(let fx of bursts)spellArt(fx)
 for(let s of shots){
 if(s.wait>0)continue
 if(s.kind){paintShot(s);continue}
 let h=1-s.life/s.span
 if(!s.to){begin(s.x,s.y,0,1,.6);c.globalAlpha=1-h;el(0,0,s.r*h,s.r*h,null,s.color,6);halo(0,0,s.r,s.color,.6);end();continue}
 heroArt.shot(s,h)
 }
}
let glowTime=0
function gameFrame(dt){
 if(mobile.menuOpen||actionDialog.open)return
 const unblocked=$('soundPanel').hidden&&!$('council').open&&!$('guide').open
 const playingNow=state==='live'&&unblocked
 if(playingNow||complete()&&unblocked){combatArt.advance(dt);ultimateArt.advance(dt);bossArt.advance(dt)}
 if(state==='ready'&&unblocked)fieldTime+=dt
 if(playingNow){
  sound.score(battleMap.wave,foes.some(f=>f.boss&&live(f)))
  fieldTime+=dt*tempo
  if(!reducedMotion())glowTime+=dt
  tickDebt+=dt*tempo
  while(tickDebt>=.025-1e-9&&state==='live'){tick(.025);tickDebt-=.025}
 }
 if(state==='ready'&&unblocked){for(let u of allies){u.t+=dt;u.anim+=dt;u.burst=max(0,(u.burst||0)-dt);if(u.dest){Object.assign(u,u.dest);u.dest=null;u.move=0}}shots=shots.filter(s=>(s.life-=dt)>0)}
 updateMeters();syncSupport();paintField();ultimateArt.overlay();combatArt.overlay();drawReactions();drawUpgradeBar();drawOrders();cellLabels();drawMergeTrail()
 c.setTransform(1.6,0,0,1.6,0,0)
 if(!bossArt.finishing())bossArt.overlay()
 drawRiftBadge();drawTacticalCues();drawReinforcements()
 if(fusion)drawFusion()
 else for(const u of allies){
  if(u.salvoUntil>clock||u.core?.salvoUntil>clock)drawSalvo(u)
  drawAllyHealth(u)
  if(ultimateReady(u))readySparkles(u)
  if(u.core&&!complete()&&!repairing(u))drawCoreCharge(u)
 }
 drawBlastOverlay(playingNow?dt:0);syncBlastButton();drawHand(playingNow||complete()?dt:0);syncHand();incidentLabel();mobile.status()
 if(bossArt.finishing())bossArt.overlay()
 if(playingNow&&state==='live')fieldGuide.coach()
}
