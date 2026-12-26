// Battle overlays share the same board coordinates as targeting and units.
let showGrid=true,mergeTrail=null
function outlineHex(x,y,r,fill,edge,w=1.6){
 c.beginPath()
 for(let i=0;i<6;i++){
  const a=TAU*i/6-PI/2
  c.lineTo(x+r*cos(a),y+r*sin(a))
 }
 c.closePath();paint(fill,edge,w)
}
function deckMark(x,y,key,col,scale=1){
 begin(x,y,0,scale)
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
 if(handAim||blastAim||fusion||complete()||castHero||run.ops.armed>=0)return
 const hero=isHero(choice)||choice===-1
 const full=towerList().length>=buildCells.length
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
 if(handAim||blastAim||fusion||complete())return
 if(focus?.cell&&isTower(focus.id)&&!castHero&&run.ops.armed<0)deckMark(focus.x,focus.y+25,focus.cell,cream)
 if(hoverCell&&showGrid&&isTower(choice)&&!anchor&&!onCell(hoverCell)&&towerList().length<buildCells.length&&run.ops.armed<0)deckMark(hoverCell.x,hoverCell.y+22,hoverCell.key,cream)
 if(anchor?.cell&&isTower(anchor.id))deckMark(anchor.x,anchor.y+16,anchor.cell,'#a1ffdf')
}
function updateDeck(){
 updateForge()
 const count=towerList().length,full=count>=buildCells.length,heroes=allies.length-count
 $('capacity').textContent='장치 '+count+'대 · 빈칸 '+(buildCells.length-count)
 $('limits').classList.toggle('full',full)
 $('capacity').title=full?'장치를 합체하거나 판매하면 한 칸이 비어요.':(buildCells.length-count)+'칸 남음'
 $('party').textContent='영웅 '+heroes+' / '+heroRoster()
 $('gridMode').setAttribute('aria-pressed',String(showGrid))
 $('gridMode').textContent=showGrid?'격자 숨기기':'격자 보기'
 $('gridMode').disabled=complete()||!!fusion
 $('limits').title=full?'합체 또는 판매로 빈칸을 만드세요.':'육각 칸마다 장치를 한 대씩 설치합니다.'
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
 if(fusion){mergeTrail=null;return}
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
 if(!reducedMotion()&&p>.75){
  const q=sat((t-.32)/.52)
  begin(to.x,to.y-31);c.globalAlpha*=sin(q*PI)
  sigil(25+q*56,q*3,color,6)
  for(let j=0;j<10;j++){
   const angle=j*PI/5+q,d=28+q*47
   star(cos(angle)*d,sin(angle)*d,7*(1-q)+2,j%2?color:cream,angle)
  }
  end()
 }
 deckMark(min(898,max(62,to.x)),max(15,to.y-79),designs[to.design][0],color)
 end()
}

// Both entry points use the same budget and eligibility checks. Recheck on
// income, theft, sale, upgrade and wave transitions as well as on both taps.
function updateForge(){
 const main=$('forge'),shortcut=$('forgeShortcut'),hint=$('mergeHint')
 const enabled=canFuse()
 if(fusion&&!enabled){
  fusion=null
  if(!complete())message(coins<forgeCost?'골드가 80G 미만이라 합체를 취소했어요.':'합체할 장치가 부족해요.')
  if(mobile.enabled)mobile.sync()
 }
 const active=!!fusion,keep=fusion?.keep
 main.disabled=!enabled
 main.classList.toggle('available',enabled)
 main.setAttribute('aria-pressed',String(active))
 const label=active?'합체 취소':'합체 '+forgeCost+'G'
 if(main.textContent!==label)main.textContent=label
 main.title=active?'합체 취소':coins<forgeCost?(forgeCost-coins)+'G 부족':!enabled?'레벨 2 이상 일반 장치가 두 대 필요해요.':'남길 장치와 재료를 순서대로 누르세요.'
 if(shortcut){
  shortcut.disabled=!enabled||!isFusable(focus)
  shortcut.title=main.title
 }
 $('limits').classList.toggle('merging',active)
 $('pocket').classList.toggle('merging',active)
 hint.hidden=!active
 const forecast=$('mergeForecast')
 forecast.hidden=!keep||!mobile.enabled
 if(!forecast.hidden){
  const results=[...new Set(candidates().filter(u=>u!==keep).map(u=>forgeType(keep,u)))]
  const key=results.join(',')
  if(forecast.dataset.key!==key){
   forecast.dataset.key=key
   forecast.innerHTML=results.map(i=>{
    const [name,effect,color,,,tag]=designs[i]
    return '<div style="color:'+color+'"><b>'+tag+'</b><span>'+name+'</span><small>'+effect+'</small></div>'
   }).join('')
   forecast.scrollTop=0
  }
 }
 const text=!active?'':keep?'② '+keep.cell+'에 합칠 효과 선택 · 80G':'① 합체 후 남길 장치를 누르세요'
 if(hint.textContent!==text)hint.textContent=text
}
function showForge(u,container){
 const label=u.lvl<2?'레벨 2부터 합체 가능':candidates().length<2?'레벨 2 이상 장치가 한 대 더 필요해요':'✦ 합체할 장치 선택　80G'
 const b=button(label,toggleFusion,'forgeShortcut')
 b.id='forgeShortcut'
 container.append(b)
}
function drawFusion(){
 const keep=fusion.keep
 const pulse=reducedMotion()?0:.5+.5*sin(performance.now()*.004)
 const list=candidates()
 // Paint above projectiles, including when the build grid is switched off.
 begin()
 c.fillStyle='#070e203d';c.fillRect(0,0,960,540)
 for(const u of list){
  const fixed=u===keep,hot=hoverCell?.key===u.cell
  const ink=fixed?'#ffcf63':'#7cefff'
  const r=min(46,cellRadius(cellAt(u))-2)
  begin(u.x,u.y)
  outlineHex(0,0,r,null,'#081626e6',6)
  outlineHex(0,0,r,hot||fixed?ink+'28':null,ink,hot||fixed?4:2.5)
  if(fixed)outlineHex(0,0,r-5,null,cream,1.6)
  for(const s of [-1,1]){
   const x=s*r*.87
   halo(x,0,15,ink,.45+.35*pulse)
   poly(ink,x-s*8,0,x+s*2,-7,x+s*2,7)
  }
  end()
 }
 const compact=mobile.enabled&&board.clientWidth<590
 for(const u of list){
  const fixed=u===keep
  const result=keep&&!fixed?designs[forgeType(keep,u)]:null
  const ink=fixed?'#ffd56d':result?result[2]:'#93f4ff'
  const label=fixed?(compact?'✓':'✓ '+u.cell):result?result[5]:schools[schoolOf(u.id)]
  deckMark(u.x,u.y+22,label,ink,compact?1.26:1)
 }
 end()
}
function resetBoardUI(){
 mobile.reset();heroPage=0
 showGrid=true;mergeTrail=null
}
