// Battle overlays share the camera transform with targeting and the units.
let showGrid=true,mergeTrail=null
function outlineHex(x,y,r,fill,edge,w=1.6){
 c.beginPath()
 for(let i=0;i<6;i++){
  const a=TAU*i/6-PI/2
  c.lineTo(x+r*cos(a),y+r*sin(a))
 }
 c.closePath();paint(fill,edge,w)
}
function deckMark(x,y,key,col){
 begin(x,y)
 c.font='bold 15px sans-serif';c.textAlign='center';c.textBaseline='middle'
 const w=c.measureText(key).width+16
 c.beginPath()
 if(c.roundRect)c.roundRect(-w/2,-11,w,22,6)
 else c.rect(-w/2,-11,w,22)
 paint('#0b1829f5',col,1.5)
 c.fillStyle=col;c.fillText(key,0,1)
 end()
}
function paintCells(){
 if(complete()||castHero||run.ops.armed>=0)return
 const hero=isHero(choice)||choice===-1
 const full=towerList().length>=towerLimit
 const visible=(showGrid||anchor)&&!full
 if(hero){
  if(!showGrid)return
  for(const h of roadCells){
   if(heroOn(h,choice===-1?focus:null))continue
   const hot=anchor?.cell===h.key||hoverCell===h
   outlineHex(h.x,h.y,hot?33:27,hot?'#174c6bde':'#0c385ec4','#112540',5)
   outlineHex(h.x,h.y,hot?33:27,null,hot?white:'#82ecff',2.5)
   gem(h.x,h.y,hot?12:8,'#73efff')
  }
  return
 }
 for(const h of buildCells){
  const u=onCell(h)
  if(u){
   if(u===focus||visible){
    const ink=u===focus?cream:'#e5b765'
    outlineHex(h.x,h.y,cellRadius(h)-3,'#482f1154','#1b1c29bc',4)
    outlineHex(h.x,h.y,cellRadius(h)-3,null,ink,u===focus?3:1.6)
   }
   continue
  }
  if(!visible)continue
  const selected=anchor?.cell===h.key,hot=selected||hoverCell===h
  const ink=selected?'#9bffdf':hot?cream:'#ffedb5'
  const r=cellRadius(h)-2.4
  const alpha=anchor&&!hot?.56:1
  begin(h.x,h.y);c.globalAlpha=alpha
  outlineHex(0,0,r,selected?'#0c6b6e9e':hot?'#89643075':'#101c3461','#07101b9d',4)
  outlineHex(0,0,r,null,ink,hot?2.8:1.25)
  if(hot){
   outlineHex(0,0,r-5,null,ink+'a8',1.4)
   for(let i=0;i<6;i++){
    const a=TAU*i/6-PI/2
    gem(cos(a)*(r-3),sin(a)*(r-3),3,ink)
   }
  }
  if(!selected){
   for(const line of [[-6,0,6,0],[0,-6,0,6]]){
    ln('#0b172590',4,...line);ln(ink,1.9,...line)
   }
  }
  end()
 }
}
function cellLabels(){
 if(complete())return
 if(focus?.cell&&isTower(focus.id)&&!castHero&&run.ops.armed<0)deckMark(focus.x,focus.y+25,focus.cell,cream)
 if(hoverCell&&showGrid&&isTower(choice)&&!anchor&&!onCell(hoverCell)&&towerList().length<towerLimit&&run.ops.armed<0)deckMark(hoverCell.x,hoverCell.y+22,hoverCell.key,cream)
 if(anchor?.cell&&isTower(anchor.id))deckMark(anchor.x,anchor.y+16,anchor.cell,'#a1ffdf')
}
function updateDeck(){
 const count=towerList().length,full=count>=towerLimit,heroes=allies.length-count
 $('capacity').textContent='장치 '+count+' / '+towerLimit
 $('limits').classList.toggle('full',full)
 $('capacity').title=full?'장치를 합성하거나 판매하면 한 칸이 비어요.':(towerLimit-count)+'칸 남음'
 $('sockets').innerHTML=Array.from({length:towerLimit},(_,i)=>'<i class="'+(i<count?'taken':'')+'"></i>').join('')
 $('party').textContent='영웅 '+heroes+' / '+heroLimit
 $('gridMode').setAttribute('aria-pressed',String(showGrid))
 $('gridMode').textContent=showGrid?'격자 숨기기':'격자 보기'
 $('gridMode').disabled=complete()
 $('limits').title=full?'합성 또는 판매로 빈칸을 만드세요.':'육각 칸마다 장치를 한 대씩 설치합니다.'
}
$('gridMode').onclick=()=>{
 showGrid=!showGrid
 if(!showGrid&&(anchor||isHero(choice)||choice===-1)){
  clearMode();focus=null;choice=79;shop()
 }
 updateDeck()
}
function flyCore(from,to){
 mergeTrail={x:from.x,y:from.y,from:from.cell,to,time:performance.now(),color:designs[to.design][2]}
}
function drawMergeTrail(){
 if(!mergeTrail)return
 const {x,y,from,to,time,color}=mergeTrail
 const t=(performance.now()-time)/1700
 if(t>=1||!allies.includes(to)||towerList().some(u=>u.cell===from)||complete()){mergeTrail=null;return}
 const p=sat(t*2.3),a=1-sat((t-.72)/.28)
 begin();c.globalAlpha=a
 if(!reducedMotion()&&p<1){
  const xx=x+(to.x-x)*p,yy=y+(to.y-y)*p-18-55*sin(PI*p)
  traced(x,y-15,xx,yy,t,'#a0f8ff',2);star(xx,yy,13,color,t*6)
 }
 outlineHex(x,y,cellRadius(cellAt({x,y}))-4,'#0c375857','#8eedff',2)
 outlineHex(to.x,to.y,cellRadius(cellAt(to))-4,'#f8aa342a','#ffda78',3)
 deckMark(x,y,from+' 빈칸','#96eaff')
 deckMark(to.x,to.y+24,to.cell+' 완성',cream)
 end()
}

// Use a fresh, unzoomed view so the target never moves during confirmation.
// Only the final button calls fuse(). Selecting a tile is reversible.
const isFusable=u=>isTower(u?.id)&&allies.includes(u)&&u.lvl>=2&&!u.core
function showForge(u,container){
 const ok=isFusable(u)&&candidates(u).length>0
 const b=button(ok?'✦ '+u.cell+'에 합성　'+forgeCost+' G':u.lvl<2?'레벨 2부터 합성 가능':'합성할 다른 장치도 레벨 2가 필요해요',()=>openCouncil('forge',u),'forgeShortcut')
 b.disabled=complete()||!ok
 container.append(b)
}
function arrowBetween(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)
 // Bow toward the map center on long transfers. Neighbors need
 // a short, raised arrow that stays above the two labels.
 const bend=(d<135?-1:a.y+b.y<540?1:-1)*(dx<0?-1:1)*min(54,d*.23)
 const x=(a.x+b.x)/2-dy/d*bend*2,y=(a.y+b.y)/2+dx/d*bend*2
 function point(t){
  return [(1-t)**2*a.x+2*t*(1-t)*x+t*t*b.x,(1-t)**2*a.y+2*t*(1-t)*y+t*t*b.y]
 }
 const trim=min(.21,38/d),path=[]
 for(let j=0;j<=32;j++)path.push(...point(trim+(1-trim*2)*j/32))
 const [xx,yy]=path.slice(-2),[px,py]=path.slice(-4,-2)
 const g=c.createLinearGradient(a.x,a.y,b.x,b.y)
 g.addColorStop(0,'#83ebff');g.addColorStop(1,'#ffce62')
 ln('#061321',14,...path);ln(g,8,...path)
 begin(xx,yy,atan2(yy-py,xx-px))
 c.beginPath();c.moveTo(7,0);c.lineTo(-18,-16);c.lineTo(-12,0);c.lineTo(-18,16);c.closePath()
 paint('#ffdc80','#172138',2)
 end()
}
function forgeBoard(keep,source){
 const wrap=document.createElement('section')
 wrap.className='forgeMap'
 const plan=surface(()=>{
  c.drawImage(bg.back,0,0,960,540);c.drawImage(bg.trail(),0,0,960,540)
  c.fillStyle='#070e2591';c.fillRect(0,0,960,540)
  if(keep){
   const reach=range(source?{...keep,core:source}:keep)
   c.setLineDash([10,7]);el(keep.x,keep.y,reach,reach,'#ffde751e','#ffdc88be',2.6);c.setLineDash([])
  }
  for(const h of buildCells)outlineHex(h.x,h.y,cellRadius(h)-3,'#0f193d20','#dce5ff34')
  for(const u of towerList()){
   const target=u===keep,empty=u===source,valid=isFusable(u)
   const ink=target?'#ffdc79':empty?'#74ecff':valid?'#e1f5fa':'#9fa5b9'
   begin(u.x,u.y)
   if(!valid)c.globalAlpha=.44
   const radius=cellRadius(cellAt(u))
   outlineHex(0,0,radius-3,target?'#8d5705da':empty?'#073e57dc':'#0c1d30cc',ink,valid?3:1)
   if(target||empty)outlineHex(0,0,radius-9,null,ink,1.8)
   if(empty)c.globalAlpha=.35
   if(target&&source)halo(0,-21,61,'#ffcc62',.85)
   fieldPiece('garrison',0,0,0,61,54)
   unit(u.id,0,0,turretSize(u),fieldTime,0,0,-1,1,u.ang,u.lvl)
   end()
  }
  if(source)arrowBetween({...source,y:source.y-7},{...keep,y:keep.y-7})
 })
 plan.setAttribute('aria-hidden','true');wrap.append(plan)
 for(const u of towerList()){
  const target=u===keep,empty=u===source,valid=isFusable(u)
  const role=target?'남음':empty?'비움':valid?'':u.core?'합성됨':'Lv.1'
  const tile=button('',()=>{
   if(!valid)return
   if(!keep||target)openCouncil('forge',target?false:u)
   else if(empty)openCouncil('forge',keep)
   else openCouncil('confirmForge',[keep,u])
  },'mapSocket'+(target?' keep':empty?' move':''))
  tile.disabled=!valid
  tile.style.left=u.x/9.6+'%';tile.style.top=u.y/5.4+'%'
  tile.dataset.cell=u.cell
  tile.setAttribute('aria-label',u.cell+' '+info(u.id)[0]+' 레벨 '+u.lvl+' '+(role||(keep?'옮길 장치':'남길 장치')))
  tile.setAttribute('aria-pressed',String(target||empty))
  tile.innerHTML='<b>'+u.cell+(role?' '+role:'')+'</b>'
  wrap.append(tile)
 }
 return wrap
}
function forgeSlot(u,keep){
 const item=document.createElement('section')
 item.className='mergeSlot '+(keep?'keep':'move')
 const words=document.createElement('span')
 words.innerHTML='<b>'+(u?u.cell+' · ':'')+(keep?'남는 자리':'비는 자리')+'</b><small>'+(u?info(u.id)[0]+' Lv.'+u.lvl:'전장에서 선택')+'</small>'
 if(u)item.append(pic(u.id))
 item.append(words);return item
}
function renderForge(box,footer,start){
 const [a,b]=Array.isArray(start)?start:[start,null]
 const keep=isFusable(a)?a:null,source=keep&&isFusable(b)&&b!==keep?b:null
 const count=candidates(null).length
 const enough=count>=2
 const pair=!!source
 const [name,desc]=pair?designs[forgeType(keep,source)]:[]
 $('cTitle').textContent=pair?name+' · '+keep.cell+'에 합성':'전설 합성'
 $('lead').textContent=!enough?'레벨 2 이상 장치가 두 대 필요해요. 현재 '+count+'대입니다.':
  pair?source.cell+' 장치가 '+keep.cell+'로 이동해요. '+source.cell+' 칸은 다시 쓸 수 있어요.':
  keep?keep.cell+'에 남길 장치를 골랐어요. 이곳으로 옮길 장치를 누르세요.':'먼저 전장에서 합성 후 남길 장치를 누르세요.'
 box.className='mergeView'
 if(!enough){
  const tip=document.createElement('p')
  tip.className='forgeTip'
  tip.textContent='장치를 눌러 레벨 2까지 강화하세요. 합성할 때 두 장치는 레벨을 유지하며 한 칸에서 함께 공격합니다.'
  box.append(tip)
  for(const [i,[title,detail,color]] of designs.entries()){
   const row=document.createElement('div')
   row.innerHTML=crest([5,7,10][i],color)+'<span><strong>'+title+'</strong><small>'+['기계식 + 기계식','기계식 + 마법','마법 + 마법'][i]+' · '+detail+'</small></span>'
   box.append(row)
  }
  footer.textContent='합성 비용 80 G　·　보유 '+coins+' G'
  return
 }
 box.append(forgeBoard(keep,source))
 const slots=document.createElement('section')
 slots.className='mergeRoute'
 const swap=button(pair?'⇄':'→',()=>{
  openCouncil('confirmForge',[source,keep]);$('swapForge').focus({preventScroll:true})
 })
 swap.disabled=!pair;swap.title='남길 위치 바꾸기';swap.setAttribute('aria-label',swap.title)
 swap.id='swapForge'
 slots.append(forgeSlot(source,false),swap,forgeSlot(keep,true))
 box.append(slots)
 const detail=document.createElement('p')
 detail.className='forgeTip'
 detail.textContent=pair?desc+' · 사거리 '+Number((range({...keep,core:source})/48).toFixed(2))+'칸 · 합성 후 분리 불가':'레벨 2 이상 장치 두 대가 한 칸에서 긴 쪽 사거리를 공유합니다.'
 box.append(detail)
 footer.className='mergeActions'
 const wallet=document.createElement('span');wallet.textContent='보유 '+coins+' G'
 const reset=button(keep?'다시 선택':'취소',()=>keep?openCouncil('forge'):book.close())
 const ok=button(coins<forgeCost?(forgeCost-coins)+' G 부족':pair?keep.cell+'에 합성 · 80 G':'합성 · 80 G',()=>{
  if(!pair||!book.open||!ok.isConnected)return
  const from={x:source.x,y:source.y,cell:source.cell}
  if(fuse(keep,source)){
   book.close();flyCore(from,keep)
   message(keep.cell+'에 '+name+' 완성 · '+from.cell+' 칸 사용 가능')
   if(!mobile.enabled)board.scrollIntoView({block:'nearest'})
  }
 },'prime')
 ok.id='confirmForge';ok.disabled=!pair||complete()||coins<forgeCost
 footer.append(wallet,reset,ok)
}
function resetBoardUI(){
 mobile.reset()
 showGrid=true;mergeTrail=null
}
