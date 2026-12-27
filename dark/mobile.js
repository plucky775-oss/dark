// The mobile layout uses the same canvas, selection and controls as the desktop game.
// Move nodes instead of copying handlers, so rotating never recreates the battle.
const mobile=(()=>{
 const phone=matchMedia('(max-width: 700px), (max-width: 1024px) and (max-height: 560px)')
 const shell=$('pocket'),menu=$('pBook'),frame=$('pWindow'),field=board.parentElement
 const modes=[...$('pModes').children],saved=[],pages={build:0,party:0}
 let enabled=false,pane='build',unit=null,shelfSize=4
 let zoom=1,x=0,y=0,pan=null,dragged=false
 function move(node,parent){
  const slot=document.createComment('battle control')
  node.before(slot);saved.push([node,slot]);parent.append(node)
 }
 function view(){
  const next=active&&phone.matches
  if(next===enabled)return
  menu.close()
  enabled=next
  document.documentElement.classList.toggle('playingPhone',enabled)
  shell.hidden=!enabled
  if(enabled){
   const place=(name,...ids)=>ids.forEach(id=>move($(id),$(name)))
   place('pTop','cash','hp','soundBox','pMenu')
   $('pTop').prepend($('pMenu'))
   move(field,frame);move($('msg'),frame)
   place('pStatus','king','incident','marked','huntPanel')
   move($('discovery'),frame)
   place('pRun','go','speed','gridMode','godHand')
   place('pModes','forge')
   place('pCards','shop')
   place('pPanel','mergeHint','orders','commands','perkBar')
   place('pSelect','restart')
   place('pOptions','tools')
   $('pOptions').prepend($('tools'))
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
  zoom=1;x=y=0;pan=null;dragged=false
  field.style.removeProperty('transform');board.style.removeProperty('transform')
  shell.classList.remove('magnified')
  $('pZoom').setAttribute('aria-pressed','false')
  $('pZoom').lastChild.textContent='확대'
  $('pZoom').setAttribute('aria-label','전장 확대')
 }
 const write=(el,text)=>{if(el.textContent!==text)el.textContent=text}
 function switchPane(name){
  if(name==='cast'&&isHero(focus?.id))heroPage=allies.filter(u=>isHero(u.id)).indexOf(focus)
  if(name==='cast'&&pane==='cast'&&(castHero||run.ops.armed>=0)){stopBuilding();return}
  clearMode();focus=null;choice=0;message('')
  pane=name
  if(name!=='cast'){
   const items=[...$('shop').querySelectorAll(name==='party'?'.team button':'.catalog button')]
   const current=items[pages[name]*shelfSize]||items[0]
   if(current){current.click();return}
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
 $('pCards').addEventListener('touchstart',e=>{swipe=e.touches[0].clientX},{passive:true})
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
  if(run.ops.armed>=0||castHero||!focus&&!choice)pane='cast'
  else if(focus&&isTower(focus.id))pane='unit'
  else if(isHero(choice)||isHero(focus?.id)&&pane!=='cast')pane='party'
  else if(pane==='unit'||!focus&&isTower(choice))pane='build'
  const n=towerList().length
  write(modes[0],'장치 '+n+'대')
  write(modes[1],'영웅 '+(allies.length-n)+'/'+heroRoster())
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
   copy.textContent=buy.textContent.replace(buy.firstElementChild?.textContent||'', '').replace(title.textContent+' · ','').trim()
   summary.append(title,copy)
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
  write(title.firstChild,(run.endless?'∞':chapterName(chapterOf(stage.wave)))+' · '+battleMap.map)
  const side=$('fronts').hidden?'':$('fronts').textContent
  write(title.lastChild,$('roundLabel').textContent+(side?' · '+side:''))
  const armed=run.ops.armed
  const tip=handAim?'길게 눌러 조준 · 손을 떼면 아군도 피해를 입어요':
   repairing(focus)?(isHero(focus.id)?'영웅 회복 중':'장치 수리 중')+' · '+Math.ceil(focus.repairUntil-clock)+'초':
   blastAim?blastAim.name+' · 피해 '+blastAim.power+' · '+blastAim.detail:
   salvoTier(focus)?focus.cell+' · 결전탄 15초간 사격 피해 +65% · 재사용 30초':
   focus?.core?forgeName(focus)+' · '+(masterOf(focus)?.detail||designs[focus.design][1]):
   anchor?anchor.problem||$('placeNote').textContent:
   castHero?'사거리 안의 길을 눌러 '+heroes[heroIndex(castHero.id)][2]+' 시전':
   armed>=0?commands[armed].hint:
   choice===-1?'영웅을 옮길 푸른 칸을 누르세요':
   focus?info(focus.id)[0]+(isTower(focus.id)?' · '+focus.cell+'  Lv.'+focus.lvl+' · '+specialties[focus.id-79]:' · '+affinityText(focus.id)):
   isTower(choice)&&state==='ready'?info(choice)[0]+' · '+schools[schoolOf(choice)]+' · '+specialties[choice-79]:
   complete()?readable($('results')):
   run.interlude>clock?'다음 공격까지 '+Math.ceil(run.interlude-clock)+'초 · 유닛과 골드 유지':
   pane==='cast'?state==='ready'?'전투가 시작되면 지휘할 수 있어요':$('commandHelp').textContent:
   isHero(choice)?info(choice)[0]+' · 길 위의 푸른 칸을 누르세요':
   state==='ready'&&$('limits').classList.contains('full')?fullDeckMessage():
   state==='ready'?(showGrid?'빈 육각 칸 '+(buildCells.length-towerList().length)+'개 · 보스까지 유닛과 골드 유지':'장치를 고르거나 격자를 켜세요'):
   $('progress').textContent+'  ·  '+$('elapsed').textContent+($('reserve').hidden?'':'  ·  '+$('reserve').textContent)
  write($('pTip'),tip)
  if(shell.classList.contains('drafting')!==!!run.draft)shell.classList.toggle('drafting',!!run.draft)
 }
 const readable=node=>Array.from(node.childNodes,n=>n.textContent.trim()).filter(Boolean).join('  ')
 function showMenu(){
  if(blastAim||handAim)stopBuilding()
  const intel=$('pIntel')
  intel.replaceChildren()
  const notes=enabled?$('shop').querySelectorAll('.pairGuide,.unlockGoal,.routeInfo,h3:not(:first-child),p'):[]
  for(const node of notes){
   if(node.hidden||!node.textContent||node.nextElementSibling?.classList.contains('team'))continue
   const row=document.createElement('p');row.textContent=readable(node);intel.append(row)
  }
  showAutoSetting();updateOrders()
  sound.stop();menu.showModal();menu.scrollTop=0
 }
 $('pMenu').onclick=showMenu
 $('pClose').onclick=()=>menu.close()
 $('pAtlas').onclick=()=>{menu.close();openAtlas(battleMap.wave)}
 $('pGallery').onclick=()=>{menu.close();switchView(false)}
 menu.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b&&!b.disabled&&b.id!=='pAuto')menu.close()
 },true)
 function clamp(){
  const w=field.offsetWidth,h=field.offsetHeight
  const rx=Math.max(0,(w*zoom-frame.clientWidth)/2),ry=Math.max(0,(h*zoom-frame.clientHeight)/2)
  x=Math.max(-rx,Math.min(rx,x));y=Math.max(-ry,Math.min(ry,y))
  field.style.transform='translate('+x+'px,'+y+'px)'
  board.style.transform=zoom===1?'':'scale('+zoom+')'
  positionPlacement()
 }
 function resize(){
  if(!enabled)return
  const w=$('pPad').clientWidth
  const count=w<312?3:4
  if(count!==shelfSize){unit=null;shelfSize=count}
  paginate();clamp()
 }
 $('pZoom').onclick=()=>{
  const target=anchor||focus||{x:480,y:270}
  zoom=zoom===1?1.8:1
  shell.classList.toggle('magnified',zoom>1)
  $('pZoom').setAttribute('aria-pressed',String(zoom>1))
  $('pZoom').lastChild.textContent=zoom>1?'축소':'확대'
  $('pZoom').setAttribute('aria-label',zoom>1?'전장 축소':'전장 확대')
  x=zoom===1?0:(.5-target.x/960)*field.offsetWidth*zoom
  y=zoom===1?0:(.5-target.y/540)*field.offsetHeight*zoom
  clamp()
  if(zoom>1)message('드래그해 전장을 이동하세요')
  else message('')
 }
 board.addEventListener('pointerdown',e=>{
  dragged=false
  if(handAim||!enabled||zoom===1||!e.isPrimary)return
  pan={id:e.pointerId,a:e.clientX,b:e.clientY,x,y}
  board.setPointerCapture(e.pointerId)
 })
 board.addEventListener('pointermove',e=>{
  if(handAim||!pan||pan.id!==e.pointerId)return
  const dx=e.clientX-pan.a,dy=e.clientY-pan.b
  if(!dragged&&Math.hypot(dx,dy)<7)return
  if(!dragged&&anchor){anchor=null;refreshPlacement()}
  dragged=true;x=pan.x+dx;y=pan.y+dy;clamp()
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  board.addEventListener(type,e=>{if(pan?.id===e.pointerId)pan=null})
 }
 function suppressTap(){return enabled&&dragged}
 phone.addEventListener('change',view)
 if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(resize);observer.observe(frame);observer.observe($('pPad'))
 }
 window.addEventListener('resize',resize)
 return {reset,view,sync,status,suppressTap,get enabled(){return enabled},get menuOpen(){return menu.open}}
})()
