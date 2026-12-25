// Purchases are local to a run. Never modify the campaign or the atlas cache.
const complete=()=>state==='won'||state==='lost'
function blockedAt(p){
 if(!p||!Number.isFinite(p.x+p.y)||p.x<33||p.x>927||p.y<65||p.y>514)return '전장 가장자리에서 조금 안쪽으로 옮기세요.'
 if(groundAt(p).distance<50)return '길에서 한 칸 이상 떨어진 곳을 선택하세요.'
 if(towerList().some(a=>nearBy(a,p,58)))return '다른 방어장치와 너무 가깝습니다.'
 if(nearBy(p,{x:stage.route.at(-1)[0],y:stage.route.at(-1)[1]},70))return '결정에서 조금 더 떨어진 곳을 선택하세요.'
 return ''
}
function clearMode(){
 if(run?.ops)run.ops.armed=-1
 cursor=anchor=castHero=null
 if(choice===-1){choice=79;focus=null}
}
function stopBuilding(){
 clearMode();shop();message(state==='pause'?'일시정지':'',true)
}
function placementAt(id,p){
 if(isTower(id))return {id,x:p.x,y:p.y,problem:blockedAt(p)}
 const {point,distance}=groundAt(p)
 if(distance>56)return {id,x:p.x,y:p.y,problem:'길 위를 눌러 영웅을 배치하세요.'}
 const heroes=allies.filter(a=>isHero(a.id))
 const problem=heroes.some(a=>a.id===id)?'이미 출격한 영웅입니다.':
   heroes.length>=2?'영웅은 최대 두 명까지 출격합니다.':
   heroes.some(a=>nearBy(a,point,34))?'다른 영웅에게서 더 떨어진 위치를 고르세요.':''
 return {id,x:point.x,y:point.y,problem}
}
// Position the two controls in screen pixels. Unit locations use the 960 × 540
// game board, including the pan and zoom of an ultimate.
function placementPosition(x,y,scale,w,h,left,top,right,bottom,tapY=y){
 const fit=(v,lo,hi)=>max(lo,min(hi,v))
 const low=max(y,tapY)+max(26,scale*28)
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
 if(!anchor)return
 const panel=$('placement'),r=board.getBoundingClientRect()
 if(!r.width||panel.hidden)return
 const camera=viewCamera(),scale=camera.scale*r.width/960
 const x=anchor.x*scale+camera.dx*r.width/960,y=anchor.y*scale+camera.dy*r.height/540
 const tapY=y+((anchor.tap?.y??anchor.y)-anchor.y)*scale
 const w=panel.offsetWidth,h=panel.offsetHeight,pad=5
 const left=max(pad,-r.left+pad),right=min(r.width,window.innerWidth-r.left)-pad
 let top=max(pad,-r.top+pad),bottom=min(r.height,window.innerHeight-r.top)-pad
 if(bottom-top<h){top=pad;bottom=r.height-pad}
 const p=placementPosition(x,y,scale,w,h,left,top,right,bottom,tapY)
 const style=panel.style
 style.left=Math.round(p.x)+'px';style.top=Math.round(p.y)+'px'
 panel.dataset.side=p.side
 style.setProperty('--pin',max(15,min(w-15,x-p.x))+'px')
}
function refreshPlacement(){
 const panel=$('placement'),note=$('placeNote'),ok=$('confirmPlace')
 panel.hidden=note.hidden=!anchor
 if(!anchor)return
 const id=anchor.id,cost=priceOf(id),action=isHero(id)?'출격':'설치'
 const warning=anchor.problem||(coins<cost?(cost-coins)+' G 부족':'')
 anchor.link=anchor.problem?null:linkPreview(anchor)
 const text=info(id)[0]+' · 사거리 '+Number((range(anchor)/48).toFixed(2))+'칸'+(anchor.link?' · '+(anchor.link.paths.length?anchor.link.name+' 가능':'공통 사거리 없음'):'')
 if(note.textContent!==text)note.textContent=text
 const label=warning||action+'  '+cost+' G'
 if(ok.textContent!==label)ok.textContent=label
 ok.disabled=!!warning
 ok.setAttribute('aria-label',warning||info(id)[0]+' '+action+' 확정 · '+cost+' G')
 panel.classList.toggle('invalid',!!warning)
 positionPlacement()
}
function tapField(p,tolerance){
 if(run.ops.armed>=0)return executeOrder(p)
 if(!castHero&&!anchor&&choice!==-1&&cutBud(p,max(43,2*tolerance)))return true
 // A hero snaps to the nearest road. Accept the actual tap as well as the
 // snapped position, but never treat a different spot as a second purchase.
 if(anchor&&anchor.id===choice&&!anchor.problem&&!castHero&&
    (nearBy(anchor,p,tolerance)||nearBy(anchor.tap||anchor,p,tolerance))){
  return confirmPlacement()
 }
 deploy(p.x,p.y)
}
function castStart(u){
 if(complete()||state==='ready')return message('전투가 시작되면 사용할 수 있습니다.')
 if(castHero===u){castHero=null;cursor=null;shop();return}
 if(u.dest)return message('영웅이 이동 중입니다.')
 if(u.skill>0)return message(Math.ceil(u.skill/chargeRate())+'초 후에 다시 사용할 수 있습니다.')
 clearMode();u.auto=false;castHero=focus=u;choice=0;shop()
}
function castAt(p){
 let u=castHero
 if(!u||!allies.includes(u)||u.skill>0||u.dest||complete()||state==='ready')return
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
function refreshOrders(){
 refreshPlacement()
 let heroesInPlay=allies.filter(a=>isHero(a.id))
 $('orders').replaceChildren()
 for(let u of heroesInPlay){
  let i=heroIndex(u.id),[name,,spell]=heroes[i],row=document.createElement('div')
  row.className='casting';row.style.setProperty('--tone',hcols[i])
  let cast=button('',()=>castStart(u),castHero===u?'targeting':'')
  cast.id='spell'+u.id
  cast.innerHTML='<strong>'+name+' · '+spell+'</strong><small></small><i></i>'
  let flip=button(u.auto?'자동':'수동',()=>{
   if(complete())return
   u.auto=!u.auto;clearMode();focus=u;choice=0;shop()
  },u.auto?'sel':'')
  flip.title='자동 또는 수동 사용 전환'
  cast.disabled=flip.disabled=complete()
  let ult=button('',()=>{
   if(u.rank!==2)return message('출격 후 처치 경험치 55가 필요합니다.')
   if(!ultimate(u))message(state!=='live'?'전투 중에만 사용할 수 있습니다.':u.ult>0?'궁극기를 충전하고 있습니다.':'공격 가능한 적이 있어야 합니다.')
  },'ultimate')
  ult.id='ult'+u.id
  ult.title=ultimates[i].join(' · ')
  ult.innerHTML='<strong></strong><small></small><i></i>'
  ult.disabled=complete()
  row.append(cast,flip,ult);$('orders').append(row)
 }
 $('orders').hidden=heroesInPlay.length===0
 if(castHero)$('hint').textContent=powerNames[castHero.id]+'　·　표시된 사거리 안에서 시전할 길을 누르세요. 다시 스킬을 누르면 취소됩니다.'
 updateMeters()
}
function bossLabel(e){
 if(e.cast){
  let name=e.cast.charge?'돌진 준비':powerNames[e.id]
  return name+'　'+max(0,e.cast.left).toFixed(1)+'초'
 }
 if(e.stun>0||e.freeze>0)return e.freeze>0?'빙결':'기절'
 if(e.rush?.charge)return '돌진'
 switch(e.id){
  case 62:return e.t%12<6?'장갑 75%':'약점 노출'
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
 if(boss){
  $('king').classList.toggle('formTwo',!!boss.ascended)
  $('kingName').textContent=boss.ascended?'Ⅱ · '+forms[boss.id-61][0]:waves[(boss.id-60)*5-1].boss.name
  $('kingState').textContent=boss.ascended&&clock-boss.pulsed<2?forms[boss.id-61][1]:bossLabel(boss)
  if(boss.grove)$('kingState').textContent=grovePrompt(boss)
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
  cast.querySelector('small').textContent=castHero===u?'취소':u.skill>0?Math.ceil(u.skill/chargeRate())+'초':u.auto?'준비':'시전'
  cast.querySelector('i').style.width=100*sat(1-u.skill/(heroes[heroIndex(u.id)][4]*(run.gear===8?.82:1)))+'%'
  let ult=$('ult'+u.id),evolved=u.rank===2,need=u.rank?55:20
  ult.classList.toggle('lit',evolved&&u.ult<=0)
  ult.querySelector('strong').textContent=evolved?ultimates[heroIndex(u.id)][0]:u.rank?'최종 진화':'1차 진화'
  ult.querySelector('small').textContent=evolved?(u.ult>0?Math.ceil(u.ult/ultRate())+'초':u.auto?'자동':'발동'):u.xp+' / '+need+' XP'
  ult.querySelector('i').style.width=100*sat(evolved?1-u.ult/45:u.xp/need)+'%'
 }
}
function screenPoint(e){
 const r=board.getBoundingClientRect(),camera=viewCamera()
 const x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*540/r.height
 return {x:(x-camera.dx)/camera.scale,y:(y-camera.dy)/camera.scale}
}
window.addEventListener('resize',positionPlacement)
window.addEventListener('scroll',positionPlacement,{passive:true})
if(typeof ResizeObserver!=='undefined')new ResizeObserver(positionPlacement).observe(board)
$('cancelPlace').onclick=stopBuilding
$('confirmPlace').onclick=confirmPlacement
$('marked').onclick=()=>{mark=null;updateMeters()}
board.onpointermove=e=>{if(castHero||run?.ops.armed>=0)cursor=screenPoint(e)}
board.onpointerleave=()=>cursor=null
window.addEventListener('keydown',e=>{
 if(active&&e.key==='Escape'&&(anchor||choice<0||castHero||run.ops.armed>=0))stopBuilding()
})
