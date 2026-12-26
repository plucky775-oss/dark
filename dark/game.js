const board=$('map'),bc=board.getContext('2d')
let tickDebt=0,serial=0,bursts=[],cursor=null,anchor=null,castHero=null
let fieldTime=0,stage,bg,lanes,foes,allies,shots,fields,coins,hp,state,clock,queue,spawned,choice,focus,mark,tempo=1,timer,clears={}
try{
 const saved=JSON.parse(localStorage.getItem('dark-defense-stars'))
 for(const w of waves)if([1,2,3].includes(saved?.[w.wave]))clears[w.wave]=saved[w.wave]
}catch{}
loadTraining()
function stages(){
 $('stagePick').innerHTML=waves.map(w=>'<option value="'+w.wave+'">'+String(w.wave).padStart(2,'0')+'　'+w.map+(w.branches?' · '+gateLabel(w):'')+(w.boss?' · 보스':'')+'　'+'★'.repeat(clears[w.wave]||0)+'</option>').join('')
}
function setup(n,endless=false){
 if(endless&&!clears[60])return
 if(endless)n=60
 if($('council').open)$('council').close()
 if($('outcome').open)$('outcome').close()
 sound.stop()
 tickDebt=0;serial=0;bursts=[];cursor=anchor=castHero=null
 resetBoardUI()
 stage=waves[n-1];$('stagePick').value=n;bg=buildLand(stage);fieldTime=0
 towerLimit=towerCapacity(clearCount())
 lanes=roadsFor(stage);mapCells()
 foes=[];allies=[];shots=[];fields=[];coins=stage.startGold;hp=10;state='ready';clock=spawned=0;queue=[];choice=79;focus=mark=null
 initRun(endless)
 const sideNames=gateNotes(stage)
 $('incident').hidden=true
 $('map').setAttribute('aria-label',stage.map+' · '+sideNames+'에서 적 진입')
 $('fronts').hidden=lanes.length===1
 $('fronts').title=sideNames
 message('');shop();hud()
}
function gap(a,b){return hypot(a.x-b.x,a.y-b.y)}
function message(s,stay=false){$('msg').textContent=s;clearTimeout(timer);if(!stay&&s)timer=setTimeout(()=>$('msg').textContent='',2200)}
function hud(){
 if(anchor)refreshPlacement()
 if(lanes.length>1){
  const next=queue[spawned]
  const boss=run.incomingBoss,warning=boss&&boss.at>=clock&&boss.at-clock<=6
  let text=gateLabel(stage)+' 방어'
  if(state==='live'&&next){
   const simultaneous=queue[spawned+1]?.at===next.at
   text=warning?'보스 '+gateSide(lanes[boss.lane].points[0]):simultaneous?'동시 진입':'다음 '+gateSide(lanes[next.lane].points[0])
  }
  $('fronts').textContent=text
  $('fronts').classList.toggle('bossGate',!!warning)
 }
 battleInfo();$('cash').textContent=coins+' G';$('hp').textContent='♥ '+hp+' / 10';$('progress').textContent='출현 '+spawned+' / '+queue.length
 $('go').textContent=({ready:'전투 시작',live:'일시정지',pause:'계속',won:stage.wave<60?'다음 판':'무한 모드',lost:'재도전'})[state]
}
let shopTab=0
function shop(){
 if(isTower(choice))shopTab=choice>=89?1:0
 if(isTower(focus?.id))shopTab=focus.id>=89?1:0
 const count=clearCount(),roster=[...needs.keys()].filter(id=>available(id,count))
 const devices=roster.filter(isTower).sort((a,b)=>a-b),heroesOpen=roster.filter(isHero)
 const tabs=[devices.filter(id=>id<89),devices.filter(id=>id>=89)]
 let el=$('shop')
 el.innerHTML='<div class="shopTabs"></div><div class="grid catalog"></div><div class="buy"></div><h3>영웅 출격　'+allies.filter(u=>isHero(u.id)).length+' / 2</h3><div class="grid team"></div><div class="unlockGoal"><b>전장 클리어　'+count+' / 60</b><meter min="0" max="60" value="'+count+'"></meter><span>'+nextUnlock(count)+'</span><span class="capacityGoal">'+capacityGoal(count)+'</span></div>'
 if(lanes.length>1){
  const plan=document.createElement('div')
  plan.className='routeInfo'
  plan.innerHTML='<b>'+gateLabel(stage)+' 방어</b>　'+gateNotes(stage)+'<small>'+(stage.wave===60?'양쪽 합류 지점과 중앙 결정을 함께 지키세요.':'합류 지점 근처에 사거리가 겹치게 배치하세요.')+'</small>'
  const boss=run.incomingBoss
  if(boss)plan.insertAdjacentHTML('beforeend','<strong>보스 진입 · '+gateSide(lanes[boss.lane].points[0])+'</strong>')
  el.querySelector('.unlockGoal').after(plan)
 }
 const split=devices.length>6
 if(split)for(let tab=0;tab<2;tab++){
  el.querySelector('.shopTabs').append(button((tab?'마법':'기계식')+' 장치 '+tabs[tab].length+'종',()=>{clearMode();showGrid=true;shopTab=tab;choice=tabs[tab][0];focus=null;shop()},tab===shopTab?'sel':''))
 }
 else el.querySelector('.shopTabs').innerHTML='<h3>방어장치　'+devices.length+' / 20</h3>'
 const visible=split&&!mobile.enabled?tabs[shopTab]:devices
 el.querySelector('.catalog').style.setProperty('--cols',visible.length===6?3:min(5,visible.length))
 for(let id of [...visible,...heroesOpen]){
  let ally=allies.find(u=>u.id==id),hero=isHero(id)
  let b=button('',()=>{clearMode();showGrid=true;if(hero&&ally){focus=ally;choice=0}else{choice=id;focus=null}shop()
   if(!mobile.enabled&&!focus&&board.getBoundingClientRect().top<0)board.scrollIntoView({block:'center'})
   if(!hero&&towerList().length>=towerLimit)message(fullDeckMessage())
  },choice==id||focus?.id==id?'sel':'')
  b.dataset.id=id
  let label=document.createElement('span')
  b.title=info(id)[0]+' · '+info(id)[3]
  label.innerHTML=info(id)[0]+'<small>'+(hero?(ally?'출격 중':'200 G'):towers[id-79][1]+' G')+'</small>'
  b.append(pic(id),label);el.querySelector(hero?'.team':'.catalog').append(b)
 }
 let item=focus?.id??choice
 const nextHero=milestones.find(([n])=>n>count&&n%10===0)
 if(nextHero){
  const note=document.createElement('span')
  note.textContent='다음 영웅 · '+info(nextHero.at(-1))[0]+'까지 '+(nextHero[0]-count)+'판'
  el.querySelector('.unlockGoal').append(note)
 }
 if(isTower(item))el.querySelector('.buy').textContent=(focus?.cell?focus.cell+' · ':'')+statText(item-79,focus?.lvl||1)
 if(isHero(item))el.querySelector('.buy').textContent=info(item)[0]+' · '+info(item)[1]+'　'+affinityText(item)
 showPairGuide(el,item,count)
 let description=$('hint')
 if(focus){
 let u=focus,hero=isHero(u.id)
 description.textContent=hero?info(u.id)[0]+' · '+info(u.id)[3]+'　자동 또는 수동을 선택하세요.':info(u.id)[0]+' · 레벨 '+u.lvl+'　'+info(u.id)[3]
 let line=document.createElement('div');line.className='flex'
 if(hero)line.append(button('위치 이동',()=>{clearMode();choice=-1;showGrid=true;updateDeck();description.textContent='이동할 길 위의 푸른 칸을 누르세요.'}))
 else{
 el.append(priorities(u))
 const {cost}=forgeUpgrade(u)
 if(u.core){
  const [name,desc]=designs[u.design]
  description.textContent='전설 · '+name+'　'+desc
  el.querySelector('.buy').textContent=u.cell+' · '+[u,u.core].map(v=>info(v.id)[0]+' Lv.'+v.lvl).join(' + ')
 }
 if(!u.core)showForge(u,el)
 if(cost&&!u.core)el.querySelector('.buy').textContent+='　→　다음 레벨 피해 '+powerAt(u.id-79,u.lvl+1)
 else if(!cost)el.querySelector('.buy').textContent+='　·　최고 레벨'
 if(cost)line.append(button('강화 '+cost+' G',()=>{if(!improve(u))message('골드가 부족합니다')}))
 line.append(button('판매 '+Math.floor(u.value*.7)+' G',()=>{if(complete()||!allies.includes(u))return;if(mobile.enabled&&!window.confirm(info(u.id)[0]+' 판매를 확정할까요?'))return;coins+=Math.floor(u.value*.7);sound.cue('coins',u.x);allies.splice(allies.indexOf(u),1);focus=null;choice=79;shop();hud()}))
 }
 el.append(line)
 }else{
 let s=stage.newEnemy
 el.insertAdjacentHTML('beforeend','<h3>'+s.name+'　·　'+s.role+'</h3><p>'+s.tip+'</p>'+(stage.boss?'<h3>'+stage.boss.name+'</h3><p>'+stage.boss.tip+(stage.wave===5?' 체력이 절반이 되면 빛나는 꽃봉오리 두 개를 차례로 누르세요.':'')+'</p>':''))
 const action=isTower(choice)?'육각 칸을 눌러 사거리를 확인하세요. 같은 칸을 다시 누르면 설치됩니다.':'길 위의 푸른 칸을 누르고 같은 칸을 다시 누르면 출격합니다.'
 description.textContent=choice?info(choice)[0]+'　·　'+info(choice)[3]+'　'+action:'지휘 기술이나 영웅 스킬을 고르고 전장을 누르세요.'
 }
 updateDeck();refreshOrders();mobile.sync()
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
 if(target&&choice!==-1){clearMode();choice=0;focus=target;shop();return}
 if(!choice){
  choice=79;focus=null;shop()
  if(!hit)return
 }
 if(choice===-1){
  const point=heroCellAt(z)
  if(!point)return message('길 위의 푸른 칸을 누르세요.')
  if(heroOn(point,focus))return message('다른 영웅이 있는 칸입니다.')
  if(focus.move>0)return message(Math.ceil(focus.move)+'초 뒤 이동 가능')
  sound.cue('rush',x,.49);focus.dest={x:point.x,y:point.y,d:point.d,lane:point.lane,cell:point.key};focus.move=8;choice=0;shop();return
 }
 if(!available(choice))return message('아직 합류하지 않은 유닛입니다.')
 if(isTower(choice)&&towerList().length>=towerLimit){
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
 let a={...z,id:choice,xp:0,rank:0,ult:0,cd:0,skill:0,move:0,auto:true,ink:0,aim:choice===88?1:0,stun:0,face:-1,ang:-.35,lvl:1,value:cost,anim:1.2,step:0,t:0}
 sound.cue(isHero(choice)?'join':'build',a.x);allies.push(a);effect(a,gold,46)
 clearMode();if(isHero(choice))choice=79
 shop();hud();return true
}
board.onclick=e=>{
 if(mobile.suppressTap())return
 const radius=(e.pointerType==='mouse'?8:14)*960/(board.getBoundingClientRect().width*viewCamera().scale)
 tapField(screenPoint(e),min(32,radius))
}
$('go').onclick=()=>{
 if(state==='ready'&&anchor)return message('먼저 배치를 확정하거나 취소하세요.')
 if(state=='ready'&&!allies.length)return message('먼저 방어장치나 영웅을 배치하세요')
 if(state==='lost')return setup(stage.wave,run.endless)
 if(state==='won')return stage.wave===60?setup(60,true):setup(stage.wave+1)
 if(state==='ready'&&run.gift===-1)chooseGift(recommended(run.options,true))
 if(state==='live')sound.stop()
 else if(state==='ready'){coins+=training.levels[4]*10;if(run.gear===0)coins+=45;sound.cue('start')}
 state=state=='live'?'pause':'live';message(state=='pause'?'일시정지':'',true);hud()
}
$('speed').onclick=()=>{tempo=tempo==1?2:tempo==2?3:1;$('speed').textContent=tempo+'×'}
$('restart').onclick=()=>{if(!mobile.enabled||complete()||!allies.length&&state==='ready'||window.confirm('현재 전투를 처음부터 다시 시작할까요?'))setup(stage.wave,run.endless)}
$('stagePick').onchange=e=>setup(+e.target.value)
function effect(o,col,r){shots.push({x:o.x,y:o.y,color:col,r,life:.44,span:.44})}
function tick(dt,speed=tempo){
 if(state!=='live')return
 advanceDraft(dt/speed)
 clock+=dt;orderStep(dt);encounterStep();run.haste=max(0,run.haste-dt);run.fx=run.fx.filter(f=>clock-f.start<1.28);bursts=bursts.filter(v=>(v.life-=dt)>0)
 while(spawned<queue.length&&queue[spawned].at<=clock){beginEntry(queue[spawned++]);hud()}
 auras()
 for(let e of foes)if(e.hp>0)enemyStep(e,dt)
 for(let u of allies)allyStep(u,dt)
 for(let f of fields)f.life-=dt
 fields=fields.filter(f=>f.life>0)
 for(let s of shots){
 if(s.wait>0){s.wait-=dt;continue}
 if(s.life===s.span&&s.to&&!s.from&&(!s.kind||s.kind==='flight'))sound.fire(s.id,s.x,s.level)
 s.life-=dt
 if(s.life<=0){
  if(s.kind==='flight')contact(s)
  else if(!s.kind&&s.to)damage(s.to,s.power,s.id,s.origin)
 }}
 shots=shots.filter(s=>s.life>0);foes=foes.filter(f=>f.hp>0)
 if(run.endless&&hp>0&&spawned===queue.length&&!foes.length){newDepth();return}
 if(hp<=0||spawned==queue.length&&!foes.length){
 const won=hp>0,stars=won?(hp===10?3:hp>=6?2:1):0
 run.draft=null;run.film=null;run.films=[];state=won?'won':'lost'
 clearMode();focus=null;choice=79
 if(won&&!run.endless){
  run.earned=max(0,stars-(clears[stage.wave]||0))
  recordVictory(stars)
 }else if(!won)grantEffort()
 shop();message(won?stage.wave+'판 클리어　'+'★'.repeat(stars):'패배　·　결정이 파괴되었습니다',true);hud()
 presentResult(won,stars)
 sound.outcome(won,run.unlocked)
 }
}
function paintField(){
 c=bc;c.setTransform(1.6,0,0,1.6,0,0);c.lineJoin=c.lineCap='round'
 if(!bg)return
 const camera=viewCamera()
 c.translate(camera.dx,camera.dy);c.scale(camera.scale,camera.scale)
 drawLand(bg,fieldTime,true,allies)
 paintCells();drawIncident()
 if(focus){el(focus.x,focus.y,range(focus),range(focus),'#b5ccff29','#ffecaa',1.6)}
 foundationArt();drawLinkPreview();drawPowerGround()
 for(let u of [...foes,...allies].sort((a,b)=>a.y-b.y)){
 let enemy=u.id<73,s=enemy?u.boss?bossArtScale(u):u.rankType==='captain'?1.05:u.elite?.82:.68:isHero(u.id)?.77+.042*u.rank:turretSize(u)
 let t=enemy?u.t+(u.id===7?0:u.seed):u.t
 let target=enemy?min(1,u.vel/26):u.dest?1:0
 if(!enemy&&isHero(u.id))el(u.x,u.y,20,7,'#122543bb',hcols[heroIndex(u.id)],2.6)
 if(u.egg>0){eggArt(u);continue}
 if(u.rank)drawEvolved(u)
 if(u.ascended)ascendedArt(u,fieldTime,clock-u.changed)
 if(u.core)forgeArt(u,false)
 if(u.treasure||u.raid)eventArt(u,false)
 if(u.veil>0){begin();c.globalAlpha=.33}
 if(u.treasure)goblinArt(u)
 else unit(u.id,u.x,u.y,s,t,u.step,target,u.anim,u.face,u.ang,u.lvl,u.hit/.16||0,enemy?u:null)
 if(u.veil>0)end()
 if(enemy)statusArt(u,fieldTime)
 if(u.core)forgeArt(u,true)
 if(u.treasure||u.raid)eventArt(u,true)
 if(u.ink>0){
  halo(u.x,u.y-39,45,'#45085e',.91)
  for(let k=-1;k<=1;k++)el(u.x+12*k,u.y-30+7*sin(t*4+k),7,10,'#270934c2','#a260de',1.1)
 }
 if(u.burst>0)levelBurst(u.x,u.y,1-u.burst/.62,tcols[u.id-79])
 if(u.ailments?.[10])flame(u.x-8,u.y-14,t,.64)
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
  c.fillStyle=white;c.font='bold 13px sans-serif';c.fillText(Math.ceil(u.stun)+'초',-10,-23);end()
 }
 if(u.freeze>0||!enemy&&u.stun>0&&ids(u.bound,55,71)){
  const size=bossSize(u)
  gem(u.x,u.y-30*size,23*size,'#8edeff99',1.63);halo(u.x,u.y-32*size,34*size,'#91ffff',.58)
 }
 if(enemy){
 const size=bossSize(u),w=u.boss?68*bossMagnification:31
 const y=max(10,u.y-(u.boss?112*size:59)),barX=u.boss?min(957-w/2,max(3+w/2,u.x)):u.x
 if(u.elite)gem(u.x-38,y,4,'#ffb246',1.5)
 if(u.armor>0){
  el(u.x,u.y-42*size,57*size,44*size,'#ff6ddc22','#ffd17a',1.4)
  c.fillStyle='#fff8d3';c.font='bold 15px sans-serif';c.fillText(u.armor,barX+w/2+4,y+6)
 }
 if(u.cast)ln(soul(u.id),2.6,barX-w/2,y+6,barX-w/2+w*(1-u.cast.left/u.cast.duration),y+6)
 if(mark===u)el(u.x,u.y,26*size,10*size,null,'#ff3e2a',3)
 ln(dark,6,barX-w/2,y,barX+w/2,y);ln(u.shield>0?'#66dfff':u.boss?'#ffa534':'#fa555d',3,barX-w/2,y,barX-w/2+w*max(0,u.hp/u.max),y)
 }else if(isTower(u.id))for(let i=0;i<u.lvl;i++)gem(u.x+8*(i-(u.lvl-1)/2),u.y+6,4,gold)
 }
 for(let fx of bursts)spellArt(fx)
 for(let s of shots){
 if(s.wait>0)continue
 if(s.kind){paintShot(s);continue}
 let h=1-s.life/s.span
 if(!s.to){begin(s.x,s.y,0,1,.6);c.globalAlpha=1-h;el(0,0,s.r*h,s.r*h,null,s.color,6);halo(0,0,s.r,s.color,.6);end();continue}
 let xx=s.to.x,yy=s.to.y-(s.to.boss?aimHeight(s.to):17),x=s.x+h*(xx-s.x),y=s.y+h*(yy-s.y)
 if(s.id==76){shock(s.x,s.y,xx,yy,clock,s.color);continue}
 ln(s.color,4,x,y,x-(xx-s.x)*.15,y-(yy-s.y)*.15)
 el(x,y,3,3,cream,s.color,2)
 }
}
function gameFrame(dt){
 if(mobile.menuOpen)return
 const playingNow=state==='live'&&!$('council').open
 if(playingNow&&run.film){
  advanceFilm(dt)
  if(anchor)positionPlacement()
 }
 const rateNow=state==='live'?(run.film&&!reducedMotion()?.24:tempo):1
 if(state==='live'&&!$('council').open)sound.score(stage.wave,foes.some(f=>f.boss&&live(f)))
 if(!$('council').open&&(state==='ready'||state==='live'))fieldTime+=dt*rateNow
 if(state==='live'&&!$('council').open){
  tickDebt+=dt*rateNow
  while(tickDebt>=.025-1e-9&&state==='live'){tick(.025,rateNow);tickDebt-=.025}
 }
 if(state=='ready'){for(let u of allies){u.t+=dt;u.anim+=dt;u.burst=max(0,(u.burst||0)-dt);if(u.dest){Object.assign(u,u.dest);u.dest=null;u.move=0}}shots=shots.filter(s=>(s.life-=dt)>0)}
 updateMeters();paintField();drawReactions();drawUpgradeBar();drawOrders();cellLabels();drawMergeTrail()
 c.setTransform(1.6,0,0,1.6,0,0);drawFilm();incidentLabel();mobile.status()
}
stages()
