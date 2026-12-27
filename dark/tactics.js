// Purchases are local to a run. Never modify the campaign or the atlas cache.
const complete=()=>state==='won'||state==='lost'
function clearMode(){
 handAim=blastAim=null
 if(run?.ops)run.ops.armed=-1
 hoverCell=cursor=anchor=quickUnit=castHero=fusion=null
 if(choice===-1){choice=79;focus=null}
}
function stopBuilding(){
 clearMode();shop();message(state==='pause'?'일시정지':'',true)
}
// Map coordinates stay tied to the full visible canvas in either orientation.
function placementPosition(x,y,scale,w,h,left,top,right,bottom,tapY=y,clearance=28){
 const fit=(v,lo,hi)=>max(lo,min(hi,v))
 const low=max(y,tapY)+max(26,scale*clearance)
 const high=min(y-max(29,scale*75),tapY-24)-h
 // Start below the base. Leave the unit's head clear if we flip above.
 let px=x-w/2+25,py=low,side='below'
 if(low+h>bottom){
  if(high>=top){py=high;side='above'}
  else{
   const gap=max(26,scale*32)
   const rightSide=x+gap+w<=right,leftSide=x-gap-w>=left
   if(rightSide||leftSide){
    side=rightSide?'right':'left'
    px=rightSide?x+gap:x-gap-w
    py=y-h/2
   }else if(bottom-y<y-top){
    side='above';py=high
   }
  }
 }
 return {x:fit(px,left,right-w),y:fit(py,top,bottom-h),side}
}
function positionPlacement(){
 const target=anchor||quickUnit
 if(!target)return
 const panel=$('placement'),r=board.getBoundingClientRect()
 if(!r.width||panel.hidden)return
 const scale=r.width/960
 const x=target.x*scale,y=target.y*r.height/540
 const tapY=y+((target.tap?.y??target.y)-target.y)*r.height/540
 const w=panel.offsetWidth,h=panel.offsetHeight,pad=5
 const clip=mobile.enabled?$('pWindow').getBoundingClientRect():{left:0,top:0,right:window.innerWidth,bottom:window.innerHeight}
 const left=max(pad,clip.left-r.left+pad),right=min(r.width,clip.right-r.left)-pad
 let top=max(pad,clip.top-r.top+pad),bottom=min(r.height,clip.bottom-r.top)-pad
 if(bottom-top<h){top=pad;bottom=r.height-pad}
 // Keep the pointer inside the visible area on short screens.
 const offscreen=!!quickUnit&&(x<left-pad||x>right+pad||y<top-pad||y>bottom+pad)
 panel.style.visibility=offscreen?'hidden':''
 if(offscreen)return
 const p=placementPosition(x,y,scale,w,h,left,top,right,bottom,tapY,quickUnit?(target.core?50:45):28)
 const style=panel.style,host=board.parentElement.getBoundingClientRect()
 style.left=Math.round(p.x+r.left-host.left)+'px';style.top=Math.round(p.y+r.top-host.top)+'px'
 panel.dataset.side=p.side
 style.setProperty('--pin',max(15,min(w-15,x-p.x))+'px')
}
// Keep the upgrade slot disabled at max. A double tap must never buy ammunition.
function quickTarget(){
 return quickUnit&&quickUnit===focus&&!complete()&&!anchor&&!fusion&&!blastAim&&
  !handAim&&!castHero&&run.ops.armed<0&&allies.includes(quickUnit)?quickUnit:null
}
function upgradeHere(){
 const u=quickTarget()
 if(!u||!forgeUpgrade(u).cost)return false
 return improve(u)
}
function syncQuickActions(u){
 const fuseKey=$('quickFuse'),pulseKey=$('quickPulse'),salvoKey=$('quickSalvo')
 function status(key,sub,enabled,title){
  const label=key.querySelector('small')
  if(label.textContent!==sub)label.textContent=sub
  if(key.disabled===enabled)key.disabled=!enabled
  if(key.title!==title)key.title=title
 }
 if(!u.core){
  const reason=repairing(u)?'수리 중':!hasPartner(u)?'이웃 없음':coins<forgeCost?(forgeCost-coins)+' G 부족':''
  status(fuseKey,reason||forgeCost+' G',!reason,reason||'이 칸에 이웃 장치 합체 · 80 G')
 }else{
  const ready=coreReady(u)
  status(pulseKey,ready?'발사':(u.pulses||0)+' / '+corePulses,ready,'합체 기술 5회 충전 후 증폭 발사')
 }
 if(!salvoKey.hidden){
  const left=max(salvoLeft(u),u.core?salvoLeft(u.core):0),wait=salvoWait(u)
  const text=left?left+'초 적용':wait?wait+'초 대기':!salvoTier(u)?'WAVE 3':coins<salvoPrice?(salvoPrice-coins)+' G 부족':salvoPrice+' G'
  status(salvoKey,text,canSalvo(u),'전투 중 220 G · 15초간 사격 피해 +65% · 재사용 30초')
 }
}
function refreshPlacement(){
 const panel=$('placement'),note=$('placeNote'),ok=$('confirmPlace'),key=$('quickUpgrade')
 const u=quickTarget()
 if(!u)quickUnit=null
 note.hidden=!anchor
 panel.hidden=!anchor&&!u
 key.hidden=!u;ok.hidden=!!u
 $('quickFuse').hidden=!u||!!u.core
 $('quickPulse').hidden=!u?.core
 $('quickSalvo').hidden=!u||run.endless||!!forgeUpgrade(u).cost
 if(panel.hidden)return
 panel.setAttribute('aria-label',u?'방어장치 관리':'유닛 배치')
 $('cancelPlace').setAttribute('aria-label',u?'메뉴 닫기':'배치 취소')
 $('cancelPlace').title=u?'메뉴 닫기':'취소'
 if(u){
  const {cost,targets}=forgeUpgrade(u)
  const level=targets[0].lvl
  const short=max(0,cost-coins)
  const name=u.core?forgeName(u):info(u.id)[0]
  const levels='Lv.'+level+' → '+(level+1)+(targets.length===2?' ×2':'')
  $('quickLevel').textContent=!cost?u.cell+'  ·  Lv.5':short?short+' G 부족':levels
  $('quickPrice').textContent=cost?'강화 '+cost+' G':'최고 레벨'
  key.disabled=!cost||!!short
  key.setAttribute('aria-label',name+' '+(cost?levels+' 강화 '+cost+' G'+(short?' · '+short+' G 부족':''):'최고 레벨'))
  syncQuickActions(u)
  panel.classList.toggle('invalid',!!short)
  positionPlacement()
  return
 }
 if(!anchor)return
 const id=anchor.id,cost=priceOf(id),action=isHero(id)?'출격':'설치'
 const warning=anchor.problem||(coins<cost?(cost-coins)+' G 부족':'')
 anchor.link=anchor.problem?null:linkPreview(anchor)
 const text=(anchor.cell?anchor.cell+' · ':'')+info(id)[0]+' · 사거리 '+Number((range(anchor)/48).toFixed(2))+'칸'+(anchor.link?' · '+(anchor.link.paths.length?anchor.link.name+' 가능':'공통 사거리 없음'):'')
 if(note.textContent!==text)note.textContent=text
 const label=warning||action+'  '+cost+' G'
 if(ok.textContent!==label)ok.textContent=label
 ok.disabled=!!warning
 ok.setAttribute('aria-label',warning||info(id)[0]+' '+action+' 확정 · '+cost+' G')
 panel.classList.toggle('invalid',!!warning)
 positionPlacement()
}
// Share the badge position with the renderer, including along the top edge.
function ultimateBadge(u){
 return roadCells.find(p=>p.key===u.cell)?.badge||{x:u.x,y:max(18,u.y-86)}
}
function glowingHeroAt(p,tolerance){
 if(state!=='live'||!allies.some(ultimateReady))return null
 const r=max(22,tolerance)
 // The center of another unit or a build tile stays selectable.
 if(buildCells.some(h=>nearBy(h,p,17))||roadCells.some(h=>nearBy(h,p,17)&&
    !allies.some(u=>u.cell===h.key&&ultimateReady(u))))return null
 let closest=null,best=Infinity
 for(const u of allies){
  if(!ultimateReady(u))continue
  const badge=gap(ultimateBadge(u),p)
  const dy=p.y-u.y,body=hypot(p.x-u.x,dy+min(59,max(0,-dy)))
  const score=min(badge,body)
  if(score<=r&&score<best){closest=u;best=score}
 }
 return closest
}
function startFusion(keep){
 if(fusion||!canFuse(keep))return false
 clearMode()
 focus=null;choice=79;fusion={keep}
 shop();message('')
 return true
}
function toggleFusion(){
 if(fusion)return stopBuilding()
 return startFusion(null)
}
function tapFusion(p){
 if(!canFuse(fusion.keep)){
  stopBuilding()
  return false
 }
 // Count taps on the weapon, base or glowing badge. Never snap a miss to
 // a remote candidate or through an ineligible tower.
 const hit=nearest(towerList().filter(u=>abs(u.x-p.x)<=40&&p.y>=u.y-55&&p.y<=u.y+37),{x:p.x,y:p.y+9})
 if(!isFusable(hit))return false
 const keep=fusion.keep
 if(!keep&&!hasPartner(hit))return false
 if(keep&&hit!==keep&&!forgeNeighbors(keep,hit)){
  message('빛나는 이웃 장치를 눌러 주세요.')
  return false
 }
 if(!keep||keep===hit){
  fusion.keep=keep?null:hit
  updateDeck()
  return true
 }
 const index=masterIndex({id:keep.id,core:hit})
 const from={cell:hit.cell,x:hit.x,y:hit.y,fresh:index>=0?!discoveries.has('masters',index):!discoveries.has('recipes',forgeType(keep,hit))}
 if(!fuse(keep,hit))return false
 flyCore(from,keep)
 if(from.fresh||index>=0)celebrateForge(keep)
 else message(designs[keep.design][0]+' 완성 · 장치를 눌러 강화하거나 증폭하세요')
 return true
}
function tapField(p,tolerance=16){
 if(handAim)return castHand(p)
 if(blastAim){stopBuilding();return true}
 if(fusion)return tapFusion(p)
 if(run.ops.armed>=0)return executeOrder(p)
 if(castHero||choice===-1)return deploy(p.x,p.y)
 // Only a second tap inside this same cell commits a purchase.
 if(anchor&&anchor.id===choice&&!anchor.problem){
  const cell=isTower(choice)?cellAt(p):heroCellAt(p)
  if(cell&&cell.key===anchor.cell)return confirmPlacement()
 }
 if(!anchor&&cutBud(p,max(43,2*tolerance)))return true
 if(!anchor&&!isHero(choice)&&choice!==-1&&strikePoint(p))return true
 if(!anchor&&!isHero(choice)&&state==='live'){
  const v=signalBearer()
  if(v&&nearBy(p,bannerPoint(v),max(28,tolerance))&&
     !allies.some(u=>nearBy(u,p,19)))return focusBanner(v)
 }
 if(state==='live'){
  // A tap on the pedestal still opens upgrades. The lightning gem is separate.
  if(!anchor){
   const charged=nearest(allies.filter(u=>coreReady(u)&&p.y>=u.y+6&&nearBy(p,coreBadge(u),max(19,min(26,tolerance)))),p)
   if(charged)return triggerCore(charged)
  }
  const u=glowingHeroAt(p,tolerance)
  if(u){
   if(ultimate(u))return true
   message('적이 나타나면 궁극기를 쓸 수 있어요.')
   return false
  }
 }
 deploy(p.x,p.y)
}
function castStart(u){
 if(repairing(u))return message('영웅 회복 중')
 if(complete()||state==='ready')return message('전투가 시작되면 사용할 수 있습니다.')
 if(castHero===u){castHero=null;cursor=null;shop();return}
 if(u.dest)return message('영웅이 이동 중입니다.')
 if(u.skill>0)return
 clearMode();u.auto=false;castHero=focus=u;choice=0;shop()
}
function castAt(p){
 let u=castHero
 if(!u||repairing(u)||!allies.includes(u)||u.skill>0||u.dest||complete()||state==='ready')return
 let {point,distance}=groundAt(p)
 if(distance>62||!nearBy(point,u,range(u)+2))return message('영웅의 사거리 안에 있는 길을 선택하세요.')
 heroCast(u,point);castHero=cursor=null;shop();message('')
}
function priorities(u){
 let bar=document.createElement('div');bar.className='flex priority'
 for(let [j,title] of ['선두','체력 최대','지원 우선'].entries())
  bar.append(button(title,()=>{u.aim=j;shop()},u.aim===j?'sel':''))
 return bar
}
function moveHeroButton(){
 return button('위치 이동',()=>{
  if(repairing(focus))return message('영웅 회복 중')
  if(choice===-1)return stopBuilding()
  clearMode();choice=-1;showGrid=true;updateDeck()
  message('이동할 길 위의 푸른 칸을 누르세요.')
 })
}
let heroPage=0
function refreshOrders(){
 refreshPlacement()
 let heroesInPlay=allies.filter(a=>isHero(a.id)&&(mobile.enabled||a===focus))
 $('orders').replaceChildren()
 if(mobile.enabled&&heroesInPlay.length>2){
  if(isHero(focus?.id))heroPage=heroesInPlay.indexOf(focus)
  if(heroPage<0||heroPage>=heroesInPlay.length)heroPage=0
  const total=heroesInPlay.length,g=document.createElement('div')
  g.className='heroPager'
  const turn=step=>{
   clearMode();focus=null;choice=0
   heroPage=(heroPage+step+total)%total
   shop()
  }
  const prev=button('‹',()=>turn(-1)),next=button('›',()=>turn(1))
  prev.setAttribute('aria-label','이전 영웅');next.setAttribute('aria-label','다음 영웅')
  g.append(prev,info(heroesInPlay[heroPage].id)[0]+'　'+(heroPage+1)+' / '+heroesInPlay.length,next)
  $('orders').append(g)
  heroesInPlay=[heroesInPlay[heroPage]]
 }
 for(let u of heroesInPlay){
  let i=heroIndex(u.id),[name,,spell]=heroes[i],row=document.createElement('div')
  row.className='casting';row.style.setProperty('--tone',hcols[i])
  let cast=button('',()=>castStart(u),castHero===u?'targeting':'')
  cast.id='spell'+u.id
  cast.innerHTML='<strong>'+name+' · '+spell+'</strong><small></small>'
  let flip=button(u.auto?'자동':'수동',()=>{
   if(complete())return
   u.auto=!u.auto;clearMode();focus=u;choice=0;shop()
  },u.auto?'sel':'')
  flip.title=spell+' 자동·수동 전환 · 궁극기는 직접 발동'
  flip.setAttribute('aria-label',name+' 일반 스킬 '+(u.auto?'자동':'수동')+' · 전환')
  flip.disabled=complete()
  let ult=button('',()=>{
   if(u.rank!==2)return message('출격 후 처치 경험치 55가 필요합니다.')
   if(!ultimate(u))message(state!=='live'?'전투 중에만 사용할 수 있습니다.':'공격 가능한 적이 있어야 합니다.')
  },'ultimate')
  ult.id='ult'+u.id
  ult.title=ultimates[i].join(' · ')+' · 반짝이는 영웅을 눌러 발동'
  ult.innerHTML='<strong></strong><small></small>'
  row.append(cast,flip,ult)
  if(!mobile.enabled)row.append(moveHeroButton())
  $('orders').append(row)
 }
 $('orders').hidden=heroesInPlay.length===0
 updateMeters()
}
function bossLabel(e){
 if(e.cast){
  let name=e.cast.charge?'돌진 준비':powerNames[e.id]
  return name+'　'+max(0,e.cast.left).toFixed(1)+'초'
 }
 if(e.stun>0||e.freeze>0)return e.freeze>0?'빙결':'기절'
 if(e.rush?.charge)return '돌진'
 if(e.id===62)return e.t%12<6?'장갑 75% · '+Math.ceil(6-e.t%12)+'초':'약점 +30% · '+Math.ceil(12-e.t%12)+'초'
 if(e.id===61&&e.cd<=5)return '뿌리 소환 · '+Math.ceil(max(0,e.cd))+'초'
 if(bossMarch(e)>1)return '진격 +'+Math.round(100*(bossMarch(e)-1))+'%'
 switch(e.id){
  case 63:if(e.armor)return '산호 방벽 '+e.armor+'회';break
  case 65:return '돌진 '+e.count+' / 2'
  case 66:if(e.healing>0)return '재생 중';break
  case 67:return e.t%13<5?'번개 흡수':'착지'
  case 68:return '시간 반전 '+e.count+' / 2'
  case 70:return e.t%12<4?'정면 방어':'방패 해제'
  case 72:return bossStates[e.phase]
 }
 return powerNames[e.id]+'　'+Math.ceil(max(0,e.cd))+'초'
}
function updateMeters(){
 updateTime()
 updateOrders()
 let boss=foes.find(e=>e.boss&&live(e))
 $('king').hidden=!boss
 syncDuel(boss)
 if(boss){
  $('king').classList.toggle('formTwo',!!boss.ascended)
  $('kingName').textContent=boss.ascended?'Ⅱ · '+forms[boss.id-61][0]:waves[(boss.id-60)*5-1].boss.name
  $('kingState').textContent=boss.ascended&&clock-boss.pulsed<2?forms[boss.id-61][1]:bossLabel(boss)
  if(boss.grove)$('kingState').textContent=grovePrompt(boss)
  if(boss.omen||exposed(boss))$('kingState').textContent=duelLabel(boss)
  $('kingHp').textContent=Math.ceil(boss.hp)+' / '+boss.max+(boss.shield>0?' +'+Math.ceil(boss.shield):'')
  $('kingBar').style.width=100*sat(boss.hp/boss.max)+'%'
 }
 let held=foes.reduce((s,f)=>s+f.bank,0)
 $('reserve').hidden=!held
 if(held)$('reserve').textContent='잠금 '+held+' G'
 $('marked').hidden=!mark
 if(mark)$('marked').textContent='조준　'+(mark.treasure?'보물 고블린':info(mark.id)[0])+'　×'
 for(let u of allies)if(isHero(u.id)){
  let cast=$('spell'+u.id)
  if(!cast)continue
  cast.disabled=repairing(u)||complete()||u.skill>0&&castHero!==u
  cast.querySelector('small').textContent=castHero===u?'취소':cast.disabled?'':u.auto?'준비':'시전'
  const ult=$('ult'+u.id),evolved=u.rank===2,need=u.rank?55:20
  const ready=ultimateReady(u)
  ult.disabled=repairing(u)||complete()||evolved&&!ready
  ult.classList.toggle('lit',ready)
  ult.querySelector('strong').textContent=evolved?ultimates[heroIndex(u.id)][0]:u.rank?'최종 진화':'1차 진화'
  ult.querySelector('small').textContent=evolved?(ready?'발동':''):u.xp+' / '+need+' XP'
 }
}
function screenPoint(e){
 const r=board.getBoundingClientRect()
 return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*540/r.height}
}
window.addEventListener('resize',positionPlacement)
window.addEventListener('scroll',positionPlacement,{passive:true})
if(typeof ResizeObserver!=='undefined')new ResizeObserver(positionPlacement).observe(board)
$('cancelPlace').onclick=stopBuilding
$('confirmPlace').onclick=confirmPlacement
$('quickUpgrade').onclick=upgradeHere
$('quickFuse').onclick=()=>{
 const u=quickTarget()
 if(u)startFusion(u)
}
$('quickPulse').onclick=()=>{
 const u=quickTarget()
 if(u&&triggerCore(u)&&quickTarget()===u)syncQuickActions(u)
}
$('quickSalvo').onclick=()=>{
 const u=quickTarget()
 if(u&&buySalvo(u))syncBlastButton()
}
$('marked').onclick=()=>{mark=null;updateMeters()}
board.onpointermove=e=>{
 if(!run||handAim)return
 const p=screenPoint(e)
 if(castHero||run.ops.armed>=0)cursor=p
 else if(e.pointerType==='mouse')hoverCell=isHero(choice)||choice===-1?heroCellAt(p):cellAt(p)
}
board.onpointerleave=()=>{hoverCell=cursor=null}
window.addEventListener('keydown',e=>{
 if(active&&!$('archive').open&&!$('story').open&&!$('council').open&&e.key==='Escape'&&(handAim||blastAim||fusion||anchor||quickUnit||choice<0||castHero||run.ops.armed>=0))stopBuilding()
})
