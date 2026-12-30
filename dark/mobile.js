// The mobile layout uses the same canvas, selection and controls as the desktop game.
// Move nodes instead of copying handlers, so rotating never recreates the battle.
const mobile=(()=>{
 const phone=matchMedia('(max-width: 700px), (max-width: 1024px) and (max-height: 560px)')
 const shell=$('pocket'),menu=$('pBook'),frame=$('pWindow'),field=board.parentElement
 const modes=[...$('pModes').children],saved=[],pages={build:0,party:0}
 let enabled=false,pane='build',unit=null,shelfSize=4
 let projection=1
 function move(node,parent){
  const slot=document.createComment('battle control')
  node.before(slot);saved.push([node,slot]);parent.append(node)
 }
 function view(){
  syncZoom()
  const next=active&&phone.matches
  if(next===enabled)return
  menu.close();closeSupport()
  enabled=next
  document.documentElement.classList.toggle('playingPhone',enabled)
  shell.hidden=!enabled
  if(enabled){
   const place=(name,...ids)=>ids.forEach(id=>move($(id),$(name)))
   place('pTop','cash','hp','guideKey','soundBox','pMenu')
   $('pTop').prepend($('pMenu'))
   move(field,frame);move($('msg'),frame)
   place('pStatus','king','incident','marked','huntPanel','signalPanel','listenGuide')
   move($('discovery'),frame)
   place('pRun','go','speed','gridMode','godHand','supportKey','supportDock')
   place('pModes','forge')
   place('pCards','shop')
   place('pPanel','mergeHint','orders','perkBar')
   place('pView','tactics')
   pane=!choice&&!focus?'cast':isHero(choice)?'party':'build'
   window.scrollTo(0,0)
  }else{
   $('soundPanel').hidden=true;$('soundButton').setAttribute('aria-expanded','false')
   reset()
   for(const [node,slot] of saved.splice(0))slot.replaceWith(node)
   $('pDetail').replaceChildren()
  }
  // Rebuild once at the breakpoint, preserving the selected unit, coins and timers.
  if(stage)shop()
  if(enabled){resize();status()}
 }
 function reset(){
  pane='build';pages.build=pages.party=0;unit=null
  closeSupport()
  if(!enabled)projection=1
 }
 const write=(el,text)=>{if(el.textContent!==text)el.textContent=text}
 function switchPane(name){
  if(name==='cast'&&pane==='cast'&&(castHero||run.ops.armed>=0)){stopBuilding();return}
  clearMode();focus=null;choice=0;message('')
  pane=name
  if(name!=='cast'){
   const items=[...$('shop').querySelectorAll(name==='party'?'.team button':'.catalog button')]
   const current=items.slice(pages[name]*shelfSize,(pages[name]+1)*shelfSize).find(b=>!b.disabled)||items.find(b=>!b.disabled)
   if(current){unit=null;current.click();return}
  }
  shop()
 }
 modes.forEach(el=>el.onclick=()=>switchPane(el.dataset.pane))
 function paginate(step=0){
  if(!enabled||!['build','party'].includes(pane))return
  const list=[...$('shop').querySelectorAll(pane==='build'?'.catalog button':'.team button')]
  const n=Math.ceil(list.length/shelfSize)||1
  let p=pages[pane]
  const selected=focus?.id||choice
  if(!step&&selected!==unit){
   const index=list.findIndex(b=>Number(b.dataset.id)===selected)
   if(index>=0)p=Math.floor(index/shelfSize)
   unit=selected
  }
  p=pages[pane]=((p+step)%n+n)%n
  $('pPrev').hidden=$('pNext').hidden=n<2
  $('pCards').style.setProperty('--slots',Math.min(shelfSize,list.length))
  list.forEach((el,i)=>{el.hidden=Math.floor(i/shelfSize)!==p})
  $('pShelf').setAttribute('aria-label',(pane==='build'?'방어장치':'영웅')+' '+(p+1)+' / '+n)
  $('pShelf').dataset.page=n>1?(p+1)+' / '+n:''
 }
 $('pPrev').onclick=()=>paginate(-1)
 $('pNext').onclick=()=>paginate(1)
 let swipe=null
 $('pCards').addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0].clientX:null},{passive:true})
 $('pCards').addEventListener('touchend',e=>{
  if(swipe===null)return
  const dx=e.changedTouches[0].clientX-swipe
  if(Math.abs(dx)>38){if(e.cancelable)e.preventDefault();paginate(dx<0?1:-1)}
  swipe=null
 },{passive:false})
 function sync(){
  if(!enabled)return
  const shopBox=$('shop'),detail=$('pDetail')
  detail.replaceChildren()
  if(castHero||!focus&&!choice)pane='cast'
  else if(focus&&isTower(focus.id))pane='unit'
  else if(isHero(choice)||isHero(focus?.id)&&pane!=='cast')pane='party'
  else if(pane==='unit'||!focus&&isTower(choice))pane='build'
  const n=towerList().length
  write(modes[0],'장치 '+n+'대')
  write(modes[1],'영웅 '+(allies.length-n)+'/'+heroLimit())
  for(const b of modes)b.setAttribute('aria-pressed',String(!fusion&&(pane===b.dataset.pane||pane==='unit'&&b===modes[0])))
  shell.dataset.pane=pane
  $('pShelf').hidden=pane!=='party'&&pane!=='build'
  if(pane==='unit'||pane==='party'&&focus){
   for(const line of shopBox.querySelectorAll('.flex'))detail.append(line)
  }
  if(pane==='unit'&&!blastAim)detail.append(button('목록',()=>switchPane('build'),'pBack'))
  if(pane==='party'&&focus)detail.append(button('스킬 보기',()=>switchPane('cast'),'pCast'))
  detail.hidden=!detail.children.length
  const name=focus?.core?forgeName(focus):focus?info(focus.id)[0]+(focus.lvl&&isTower(focus.id)?'  Lv.'+focus.lvl:''):''
  const summary=$('pSummary'),buy=shopBox.querySelector('.buy')
  summary.replaceChildren()
  if(pane==='cast'){
   const title=document.createElement('strong'),tip=document.createElement('p')
   title.textContent=$('orders').hidden?'영웅을 출격시키면 스킬을 쓸 수 있어요.':'영웅 스킬'
   tip.textContent=$('orders').hidden?'지휘 기술을 고르고 전장을 누르세요.':'일반 스킬은 길을 지정하고 궁극기는 반짝이는 영웅을 누르세요.'
   summary.append(title,tip)
  }else{
   const title=document.createElement('strong'),copy=document.createElement('small')
   title.textContent=name||(choice>0?info(choice)[0]:'장치를 선택하세요')
   const stats=buy.querySelector('.deviceStats')
   if(stats){
    if(focus?.core&&masterOf(focus))title.insertAdjacentHTML('afterbegin',sparkIcon)
    const suffix=Array.from(buy.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE)
    copy.textContent=suffix.map(n=>n.textContent).join('').trim()
    summary.append(title,stats.cloneNode(true),copy)
   }else{
    copy.textContent=buy.textContent.replace(buy.firstElementChild?.textContent||'', '').replace(title.textContent+' · ','').trim()
    summary.append(title,copy)
   }
   const tip=document.createElement('p')
   const pair=shopBox.querySelector('.pairGuide')
   tip.textContent=pair?readable(pair):focus?.core?masterOf(focus)?.detail||designs[focus.design][1]:info(focus?.id||choice)[3]
   summary.append(tip)
  }
  if(blastAim){
   summary.replaceChildren()
   const details=document.createElement('p')
   details.textContent=blastAim.detail+' · 보스 피해 50% · 골드 환급 없음'
   summary.append(details)
  }
  paginate()
  status()
 }
 function status(){
  if(!enabled||!stage)return
  const title=$('pStage')
  write(title.firstChild,(run.cycle>1?run.cycle+'회차 '+chapterOf(stage.wave)+'판':chapterName(chapterOf(stage.wave)))+' · '+battleMap.map)
  const side=$('fronts').hidden?'':$('fronts').textContent
  write(title.lastChild,$('roundLabel').textContent+(side?' · '+side:''))
  const armed=run.ops.armed
  const tip=handAim?handHint:
   repairing(focus)?(isHero(focus.id)?'영웅 회복 중':'장치 수리 중')+' · '+Math.ceil(focus.repairUntil-clock)+'초':
   blastAim?blastAim.name+' · 피해 '+blastAim.power+' · '+blastAim.detail:
   salvoTier(focus)?focus.cell+' · 결전탄 15초간 사격 피해 +65% · 재사용 30초':
   focus?.core?forgeName(focus)+' · '+rangeText(focus)+' · 피해 '+statNumber(shownShotPower(focus))+' / '+statNumber(shownShotPower(focus.core)):
   anchor?anchor.problem||$('placeNote').textContent:
   castHero?'사거리 안의 길을 눌러 '+heroes[heroIndex(castHero.id)][2]+' 시전':
   armed>=0?commands[armed].hint:
   choice===-1?'영웅을 옮길 푸른 칸을 누르세요':
   focus?info(focus.id)[0]+(isTower(focus.id)?' · '+focus.cell+'  Lv.'+focus.lvl+' · '+rangeText(focus):' · '+affinityText(focus.id)):
   state==='ready'&&choice>0?placementHint(choice):
   complete()?readable($('results')):
   run.interlude>clock?'다음 공격까지 '+Math.ceil(run.interlude-clock)+'초 · 유닛과 골드 유지':
   pane==='cast'?state==='ready'?'전투가 시작되면 지휘할 수 있어요':$('commandHelp').textContent:
   isHero(choice)?placementHint(choice):
   state==='ready'&&$('limits').classList.contains('full')?fullDeckMessage():
   state==='ready'?(showGrid?'빈 육각 칸 '+(buildCells.length-towerList().length)+'개 · 보스까지 유닛과 골드 유지':'장치를 고르거나 격자를 켜세요'):
   $('progress').textContent+'  ·  '+$('elapsed').textContent+($('reserve').hidden?'':'  ·  '+$('reserve').textContent)
  write($('pTip'),tip)
  shell.classList.toggle('drafting',!!run.draft&&state!=='ready')
 }
 const readable=node=>Array.from(node.childNodes,n=>n.textContent.trim()).filter(Boolean).join('  ')
 // A pause owned by this menu must not resume a manually paused game
 // or a different run. Nested dialogs maintain their own simulation lock.
 let pausedRun=null
 menu.addEventListener('close',()=>{
  if(menu.open)return
  if(pausedRun===run&&state==='pause'){state='live';hud();updateOrders()}
  pausedRun=null
 })
 function showMenu(browsing=false){
  closeSupport()
  if(!browsing&&(blastAim||handAim))stopBuilding()
  const intel=$('pIntel')
  intel.replaceChildren()
  const notes=enabled?$('shop').querySelectorAll('.unlockGoal,.routeInfo,.enemyNote'):[]
  for(const node of notes){
   if(node.hidden||!node.textContent||node.nextElementSibling?.classList.contains('team'))continue
   const row=document.createElement('p');row.textContent=readable(node);intel.append(row)
  }
  if(!browsing&&state==='live'){
   pausedRun=run
   state='pause'
   hud()
  }
  $('menuPause').hidden=state!=='pause'
  showAutoSetting();updateOrders()
  sound.stop();menu.showModal();menu.scrollTop=0
 }
 $('pMenu').onclick=()=>showMenu()
 $('pClose').onclick=()=>menu.close()
 $('pAtlas').onclick=()=>{menu.close();openAtlas(battleMap.wave)}
 $('pGallery').onclick=()=>{menu.close();switchView(false)}
 menu.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b&&!b.disabled&&b.id!=='pAuto')menu.close()
 },true)
 // The camera is fixed. A taller portrait projection separates the six
 // rows while retaining every road. Paint unit art at its original proportions.
 function resize(){
  if(!enabled)return
  const count=$('pPad').clientWidth<312?3:4
  if(count!==shelfSize){unit=null;shelfSize=count}
  const r=board.getBoundingClientRect()
  projection=r.width?r.height*16/(9*r.width):1
  paginate();positionPlacement()
 }
 // Include the header, dialog layer and gutters. Two contacts do not have
 // to start on the same element. Restore browser zoom for reading and galleries.
 const viewport=document.querySelector('meta[name=viewport]'),normalScale=viewport.content
 const inBattle=()=>active&&!$('story').open&&!$('archive').open
 let multi=false,start=null,lastTap=null
 function resetTouches(){multi=false;start=lastTap=swipe=null}
 function syncZoom(){
  const fixed=inBattle(),root=document.documentElement
  if(root.classList.contains('inBattle')===fixed)return
  resetTouches()
  root.classList.toggle('inBattle',fixed)
  viewport.content=fixed?normalScale+', maximum-scale=1, user-scalable=no':normalScale
 }
 const reading=new MutationObserver(syncZoom)
 for(const node of [$('story'),$('archive')])reading.observe(node,{attributes:true,attributeFilter:['open']})
 const capture={capture:true,passive:false}
 const block=e=>{if(e.cancelable)e.preventDefault()}
 for(const type of ['gesturestart','gesturechange','gestureend','dblclick','wheel']){
  document.addEventListener(type,e=>{
   if(inBattle()&&(type!=='wheel'||e.ctrlKey))block(e)
  },capture)
 }
 // Safari may ignore the viewport limit. Intercept a pinch before it can
 // fire a skill on release, or turn a sliding finger into a shop page change.
 function pinch(e){
  if(!multi&&e.touches.length<2)return false
  if(!multi&&handAim)stopBuilding()
  start=lastTap=swipe=null
  multi=e.touches.length>0
  block(e)
  return true
 }
 document.addEventListener('touchstart',e=>{
  if(!inBattle()||pinch(e))return
  start=e.touches[0]
 },capture)
 document.addEventListener('touchmove',e=>{
  if(!inBattle()||pinch(e))return
  const p=e.touches[0]
  if(start&&hypot(p.clientX-start.clientX,p.clientY-start.clientY)>12)start=lastTap=null
 },capture)
 document.addEventListener('touchend',e=>{
  if(!inBattle()||pinch(e)||!start)return
  const {clientX:x,clientY:y}=e.changedTouches[0],now=performance.now()
  const tap=hypot(x-start.clientX,y-start.clientY)<=12
  const repeat=tap&&lastTap&&now-lastTap.time<360&&hypot(x-lastTap.x,y-lastTap.y)<38
  start=null
  lastTap=tap?{x,y,time:now}:null
  if(!repeat||!e.cancelable||e.defaultPrevented||e.target.closest('input,select,label'))return
  // Prevent smart zoom without dropping the second tap used to buy a unit.
  block(e)
  const target=e.target.closest('button,canvas')
  if(!target||target.disabled||!target.contains(document.elementFromPoint(x,y)))return
  if(target===board)target.dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y,bubbles:true,cancelable:true}))
  else target.click()
 },capture)
 document.addEventListener('touchcancel',resetTouches,true)
 window.addEventListener('blur',resetTouches)
 phone.addEventListener('change',view)
 if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(resize);observer.observe(frame);observer.observe(board);observer.observe($('pPad'))
 }
 window.addEventListener('resize',resize)
 return {reset,view,sync,status,showMenu,get projection(){return projection},get enabled(){return enabled},get menuOpen(){return menu.open}}
})()
