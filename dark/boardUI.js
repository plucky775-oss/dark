// Battle overlays share the same board coordinates as targeting and units.
let showGrid=true,gridChosen=false,mergeTrail=null
function outlineHex(x,y,r,fill,edge,w=1.6){
 c.beginPath()
 for(let i=0;i<6;i++){
  const a=TAU*i/6-PI/2
  c.lineTo(x+r*cos(a),y+r*sin(a))
 }
 c.closePath();paint(fill,edge,w)
}
function deckMark(x,y,key,col,scale=1,legendary=false){
 begin(x,y,0,scale)
 c.font='bold 15px sans-serif';c.textAlign='center';c.textBaseline='middle'
 const w=c.measureText(key).width+16+(legendary?16:0)
 c.beginPath()
 if(c.roundRect)c.roundRect(-w/2,-11,w,22,6)
 else c.rect(-w/2,-11,w,22)
 paint('#0b1829f5',col,1.5)
 if(legendary)star(-w/2+14,0,7,col,0)
 c.fillStyle=col;c.fillText(key,legendary?8:0,1)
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
 $('capacity').textContent='장치 '+count+' / '+buildCells.length
 $('limits').classList.toggle('full',full)
 const hint=$('placeHint')
 if(hint&&choice>0)labelText(hint,placementHint(choice))
 $('devicesTab').title=full?'장치를 합체하거나 판매하면 한 칸이 비어요.':(buildCells.length-count)+'칸 남음'
 $('party').textContent='영웅 '+heroes+' / '+heroLimit()
 $('gridMode').setAttribute('aria-pressed',String(showGrid))
 $('gridMode').textContent=showGrid?'격자 숨기기':'격자 보기'
 $('gridMode').disabled=complete()||!!fusion
 $('limits').title=full?'합체 또는 판매로 빈칸을 만드세요.':'육각 칸마다 장치를 한 대씩 설치합니다.'
}
$('gridMode').onclick=()=>{
 gridChosen=true;showGrid=!showGrid
 if(!showGrid&&(anchor||isHero(choice)||choice===-1)){
  clearMode();focus=null;choice=79;shop()
 }
 updateDeck()
}
function flyCore(from,to){
 const m=masterOf(to)
 $('discovery').hidden=true
 if(m||from.fresh){
  const box=$('discovery')
  box.classList.toggle('legendary',!!m)
  box.firstElementChild.innerHTML=crest(m?11:designs[to.design][6],m?'#ffdf8e':designs[to.design][2])
  box.querySelector('small').textContent=(m?'전설 합체':'합체 도감')+(from.fresh?'  ·  최초 발견':'  ·  완성')
  box.querySelector('b').textContent=(m?.name||designs[to.design][0])+'  ·  '+(m?designs[to.design][0]:designs[to.design][5])
  box.hidden=false
 }
 mergeTrail={master:m,x:from.x,y:from.y,from:from.cell,to,time:performance.now(),color:designs[to.design][2]}
}
function drawMergeTrail(){
 if(fusion){mergeTrail=null;$('discovery').hidden=true;return}
 if(!mergeTrail)return
 const {x,y,from,to,time,color}=mergeTrail
 const t=(performance.now()-time)/(mergeTrail.master?3150:2350)
 if(t>=1||!allies.includes(to)||towerList().some(u=>u.cell===from)||complete()){mergeTrail=null;$('discovery').hidden=true;return}
 const p=sat(t*4),a=1-sat((t-.72)/.28)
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
 if(mergeTrail.master)drawAscension(to,mergeTrail.master,t)
 else deckMark(min(898,max(62,to.x)),max(15,to.y-79),designs[to.design][0],color)
 end()
}

// Both entry points use the same budget and eligibility checks. Recheck on
// income, theft, sale, upgrade and wave transitions as well as on both taps.
function updateForge(){
 const main=$('forge'),hint=$('mergeHint')
 const enabled=canFuse(fusion?.keep)
 if(fusion&&!enabled){
  fusion=null
  if(!complete())message(coins<forgeCost?'합체하려면 '+forgeCost+' G가 필요해요.':'이웃 칸에 합체할 장치가 없어요.')
  if(mobile.enabled)mobile.sync()
 }
 const active=!!fusion,keep=fusion?.keep
 main.disabled=!enabled
 main.classList.toggle('available',enabled)
 main.setAttribute('aria-pressed',String(active))
 const label=active?'합체 취소':'합체 '+forgeCost+' G'
 if(main.textContent!==label)main.textContent=label
 main.title=active?'합체 취소':coins<forgeCost?(forgeCost-coins)+' G 부족':!enabled?'이웃한 두 칸에 일반 장치를 설치하세요.':'남길 장치와 이웃 장치를 순서대로 누르세요.'
 if(quickTarget())syncQuickActions(quickUnit)
 $('limits').classList.toggle('merging',active)
 $('pocket').classList.toggle('merging',active)
 hint.hidden=!active
 const forecast=$('mergeForecast')
 forecast.hidden=!keep||!mobile.enabled
 if(!forecast.hidden){
  const results=[...new Set(candidates(keep).filter(u=>u!==keep).map(u=>{
   const m=masterIndex({id:keep.id,core:u})
   return m>=0?designs.length+m:forgeType(keep,u)
  }))]
  const key=results.map(i=>i+':'+Number(mastered(masterworks[i-designs.length]))).join(',')
  if(forecast.dataset.key!==key){
   forecast.dataset.key=key
   forecast.innerHTML=results.map(i=>{
    const m=masterworks[i-designs.length]
    if(m)return '<div style="color:#ffdf86"><b>'+sparkIcon+'전설</b><span>'+(mastered(m)?m.name:'미발견')+'</span><small>'+(mastered(m)?m.detail:pairName(m))+'</small></div>'
    const [name,effect,color,,,tag]=designs[i]
    return '<div style="color:'+color+'"><b>'+tag+'</b><span>'+name+'</span><small>'+effect+'</small></div>'
   }).join('')
   forecast.scrollTop=0
  }
 }
 const text=!active?'':keep?'② '+keep.cell+'에 합칠 이웃 장치 선택 · '+forgeCost+' G':'① 합체 후 남길 장치를 누르세요'
 if(hint.textContent!==text)hint.textContent=text
}
function drawFusion(){
 const keep=fusion.keep
 const pulse=reducedMotion()?0:.5+.5*sin(performance.now()*.004)
 const list=candidates(keep)
 // Paint above projectiles, including when the build grid is switched off.
 begin()
 c.fillStyle='#070e203d';c.fillRect(0,0,960,540)
 if(keep)for(const u of list){
  if(u===keep)continue
  ln('#070e20ee',7,u.x,u.y,keep.x,keep.y)
  ln('#95ecff',2,u.x,u.y,keep.x,keep.y)
 }
 for(const u of list){
  const fixed=u===keep,hot=hoverCell?.key===u.cell
  const special=keep&&!fixed&&masterOf({id:keep.id,core:u})
  const ink=fixed?'#ffcf63':special?'#ffdf84':'#7cefff'
  const r=min(46,cellRadius(cellAt(u))-2)
  begin(u.x,u.y)
  outlineHex(0,0,r,null,'#081626e6',6)
  outlineHex(0,0,r,hot||fixed?ink+'28':null,ink,hot||fixed?4:2.5)
  if(special)star(0,-r,12,cream,0)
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
  const special=result&&masterOf({id:keep.id,core:u})
  const ink=fixed||special?'#ffd56d':result?result[2]:'#93f4ff'
  const label=fixed?(compact?'✓':'✓ '+u.cell):special?'전설':result?result[5]:schools[schoolOf(u.id)]
  deckMark(u.x,u.y+22,label,ink,compact?1.26:1,!!special)
 }
 end()
}
function resetBoardUI(){
 mobile.reset()
 gridChosen=false;showGrid=true;mergeTrail=null;$('discovery').hidden=true
}

// The action strip shares the fixed status row with boss warnings.
$('bindHunt').onclick=()=>chooseHunt('bind')
$('claimHunt').onclick=()=>chooseHunt('bounty')
$('weakKey').onclick=()=>counterBlow(foes.find(e=>live(e)&&e.omen))
function duelLabel(boss){
 const f=boss.omen,short=mobile.enabled
 if(exposed(boss))return '피해 +'+exposurePercent(boss.id)+'% · '+Math.ceil(boss.weakUntil-clock)+'초'
 const gold=goldWindow(boss)
 const left=Math.ceil((gold?f.end:f.open)-clock)
 if(gold)return (short?'금빛 약점':f.name+' · 약점 노출')+' '+left+'초'
 return f.name+' · '+(short?'':f.desc+' · ')+'약점까지 '+left+'초'
}
function syncDuel(boss){
 const key=$('weakKey'),bar=$('king')
 const phase=boss?.omen?goldWindow(boss)?'gold':'warn':boss&&exposed(boss)?'broken':''
 if(bar.dataset.duel!==phase)bar.dataset.duel=phase
 key.hidden=phase!=='gold'
 key.disabled=state!=='live'
 const panel=$('huntPanel')
 const h=huntOffer()||run.hunts.find(h=>h.choice&&!h.resolved&&clock<h.deadline&&clock>=h.start)
 const prompt=h&&!h.choice
 panel.hidden=!h||!!boss||(!prompt&&(activeRift()||run.events[0]?.warn))||complete()
 if(panel.hidden)return
 const text=(node,str)=>{if(node.textContent!==str)node.textContent=str}
 const side=gateSide(lanes[h.lane].points[0])
 const sec=Math.ceil((prompt?h.at:h.deadline)-clock)
 const phaseName=h.choice==='bind'?'감속 작전':h.choice==='bounty'?'현상금 '+h.bonus+' G':side+' · '+sec+'초'
 text($('huntTitle'),phaseName)
 const compact=mobile.enabled
 const pack=(h.swift?'질주':'중갑')+' '+h.count+'명'
 text($('huntInfo'),prompt?(compact?pack:pack+' · 현상금 선택 시 적 가속'):
  clock<h.at?side+' · '+pack+' 진입 '+Math.ceil(h.at-clock)+'초':
  h.choice==='bind'?'속도 −40% · 추격대 '+h.remaining+'명':'남은 추격대 '+h.remaining+'명 · '+sec+'초')
 for(const id of ['bindHunt','claimHunt']){
  $(id).hidden=!prompt
  $(id).disabled=state!=='live'
 }
 text($('claimHunt').lastElementChild,(compact?'가속 · ':'')+'+'+h.bonus+' G')
 const intent=h.choice||'pick'
 if(panel.dataset.intent!==intent)panel.dataset.intent=intent
 panel.style.setProperty('--portion',sat((prompt?h.at-clock:h.deadline-clock)/(prompt?12:h.deadline-h.start)))
}
function drawTacticalCues(){
 if(complete())return
 const t=reducedMotion()?0:glowTime
 const h=huntOffer()
 if(h){
  const road=lanes[h.lane],r=min(236,road.length*.21)
  const col=h.swift?'#ffad66':'#ffe199'
  begin()
  c.lineJoin='round'
  for(let k=0;k<5;k++){
   const d=r*(k+(t*1.55)%1)/5
   const [x,y]=pos(d,h.lane),[x1,y1]=pos(d+8,h.lane)
   begin(x,y,atan2(y1-y,x1-x))
   c.globalAlpha*=.45+.55*(1-d/r)
   ln('#2e1323',9,-7,-8,2,0,-7,8)
   ln(col,5,-7,-8,2,0,-7,8)
   end()
  }
  end()
 }
 for(const v of foes){
  if(!live(v))continue
  if(v.hunt){
   const col=v.hunt.choice==='bind'?'#72efff':'#ffcc54'
   begin(v.x,max(20,v.y-77))
   path('M-12 -7L0 -3L12 -7L9 2L0 9L-9 2Z','#181332',col,2)
   gem(0,0,6,col)
   end()
  }
  if(!v.boss||!v.omen&&!exposed(v))continue
  const p=weakPoint(v),f=v.omen
  if(!f){
   begin(v.x,v.y);sigil(58,t,'#76fff0',8);end()
   continue
  }
  const active=goldWindow(v),col=active?'#ffdd78':'#ff705c'
  // Mark each threatened cell, not just the center of the boss sprite.
  for(const tower of towerList())if(f.targets.includes(tower.cell)){
   begin(tower.x,tower.y)
   outlineHex(0,0,42,'#fc3d2926','#521e2b',6)
   outlineHex(0,0,42,null,'#ff8e77',2.6)
   begin(0,-58);el(0,0,13,13,'#48142b','#ff8264',2)
   ln(cream,3,0,-7,0,1);el(0,7,2,2,cream,null);end()
   end()
  }
  if(!f.targets.length){
   begin(v.x,v.y);sigil(70,t,'#ff6e52',7);end()
  }
  const part=sat(active?(f.end-clock)/(f.end-f.open):(f.open-clock)/(f.open-f.start))
  const r=active?28:22
  begin(p.x,p.y,0,board.clientWidth<600?1.22:1)
  halo(0,0,r*1.8,col,active?.46:.28)
  el(0,0,r,r,active?'#37230fc7':'#360e22b8','#110e1d',6)
  el(0,0,r,r,null,col,1.4)
  c.beginPath();c.arc(0,0,r-4,-PI/2,part*TAU-PI/2);paint(null,col,3.7)
  for(let j=0;j<4;j++){
   c.rotate(PI/2)
   const d=r+6+(active?2*sin(t*5):0)
   poly(col,0,d-7,-5,d+2,0,d+7,5,d+2)
  }
  if(active){
   star(0,0,19,cream,t*.6)
   gem(0,0,12,'#fff481',1.35)
  }else{
   ln(col,4,0,-10,0,1);el(0,9,2.6,2.6,cream,null)
  }
  end()
 }
 drawMasterStrike()
}
function drawCrown(m,t){
 begin(0,-74+sin(t)*1.2)
 halo(0,0,21,m.color,.74)
 path('M-15 -6L-7 -2L0 -11L7 -2L15 -6L11 5L-11 5Z','#8a5025','#ffe6a0',1.5)
 ln(gold,2,-10,8,10,8)
 gem(0,-2,6,m.color,1.55)
 end()
}
function drawAscension(to,m,t){
 if(reducedMotion()||t<.17)return
 const q=sat((t-.17)/.70),col=m.color
 begin(to.x,to.y-26);c.globalAlpha*=sin(PI*q)
 halo(0,-20,88,col,.52)
 for(const s of [-1,1]){
  begin(0,0,0,s,1)
  for(let k=0;k<5;k++){
   begin(26,10-k*5,.18-k*.15)
   const x=46+20*q+k*5,y=-12-k*7
   poly('#f6bd4abe',0,0,x*.58,y+4,x,y-10,x*.42,y+17)
   ln(cream,1.7,0,0,x*.58,y+4,x,y-10)
   gem(x*.58,y+5,3.4,col,1.5)
   end()
  }
  end()
 }
 for(let k=0;k<15;k++){
  const theta=2*PI*k/15+q
  star(cos(theta)*(42+60*q),sin(theta)*62-50*q,3+k%5,k%2?cream:col,theta)
 }
 end()
}
function drawMasterStrike(){
 const fx=run.masterFx
 if(!fx||reducedMotion()||clock-fx.start>1.25)return
 const m=masterworks[fx.index],p=sat((clock-fx.start)/1.25)
 begin();c.globalAlpha=(1-p)**.65
 if(p<.4){
  ln(m.color,10*(1-p),fx.sx,fx.sy-52,fx.x,fx.y-22)
  ln(white,2,fx.sx,fx.sy-52,fx.x,fx.y-22)
 }
 begin(fx.x,fx.y-20)
 const r=45+90*(1-(1-p)**3)
 halo(0,0,r,m.color,.59);sigil(r,p*2,m.color,5+fx.index)
 for(let j=0;j<12;j++){
  begin(0,0,j*PI/6+p,1,1)
  if(fx.index===0)gem(0,-r*.8,7,m.color,3.5)
  if(fx.index===1)flame(0,-r*.7,p,1.3)
  if(fx.index===2)star(0,-r*.85,11,m.color,p*4)
  if(fx.index===3)ln(cream,2,4,-r,-4,-r*.65,10,-r*.5)
  if(fx.index===4)el(0,-r*.8,12,12,'#1a0e29',m.color,2)
  end()
 }
 end();end()
}

// These actions reuse one row, so a timed warning never moves the field.
// While a finger is down, pin the exact quoted set. Revalidate at release.
let batteryQuote=[],pinnedBattery=null
function closeSupport(){
 $('supportDock').hidden=true
 $('supportKey').setAttribute('aria-expanded','false')
 batteryQuote=[];pinnedBattery=null
}
const labelText=(node,value)=>{if(node.textContent!==value)node.textContent=value}
$('supportKey').onclick=()=>{
 if(!supportTier()||state!=='live')return
 if(!$('supportDock').hidden)return closeSupport()
 $('supportDock').hidden=false
 $('supportKey').setAttribute('aria-expanded','true')
 syncSupport()
}
$('endSupport').onclick=closeSupport
document.addEventListener('pointerdown',event=>{
 if(!$('supportDock').hidden&&!event.target.closest('#supportKey,#supportDock'))closeSupport()
},true)
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeSupport()})
$('battery').onpointerdown=()=>{pinnedBattery=batteryQuote}
$('battery').onpointercancel=()=>{pinnedBattery=null}
$('battery').onclick=()=>{
 const quoted=pinnedBattery||batteryQuote
 pinnedBattery=null
 if(loadBattery(quoted))closeSupport()
 else message('사격할 수 있는 장치가 바뀌었어요. 표시된 칸과 가격을 확인하세요.')
 syncSupport()
}
$('frostTeam').onclick=()=>{if(sendFrost())closeSupport();syncSupport()}
$('targetBanner').onclick=()=>{
 const v=signalBearer()
 if(!v||state!=='live')return
 if(mark===v)mark=null
 else focusBanner(v)
}
function syncSupport(){
 const target=signalBearer(),panel=$('signalPanel')
 panel.hidden=!target||complete()||!$('king').hidden||!!huntOffer()||!!activeRift()
 if(!panel.hidden){
  const f=target.banner,button=$('targetBanner'),on=mark===target
  const time=Math.ceil(f.end-clock)
  const title=gateSide(lanes[target.lane].points[0])+' · '+(f.rush?'가속':'보호막')+' '+time+'초'
  labelText(panel.querySelector('b'),title)
  labelText(panel.querySelector('small'),on?'집중 공격 +35%':'격파 시 주변 기절')
  labelText(button,on?'조준 해제':'전령 조준')
  if(button.disabled!==(state!=='live'))button.disabled=state!=='live'
  button.setAttribute('aria-pressed',String(on))
  panel.style.setProperty('--portion',sat((f.end-clock)/(16-f.tier)))
 }
 const support=$('supportKey'),box=$('supportDock')
 const available=supportTier()
 support.toggleAttribute('data-wave',!available&&!run.endless)
 const disabled=!available||state!=='live'
 if(support.disabled!==disabled)support.disabled=disabled
 const title=available?'전투 지원 · 결전탄 장전'+(stage.wave>10?' / 서리 폭풍':''):run.endless?'일반 전투 전용':'WAVE 3부터 지원 가능'
 if(support.title!==title)support.title=title
 if(disabled){if(!box.hidden)closeSupport();support.classList.remove('lit');return}
 const canChill=canFrost()
 // No need to sort targets to show the glow when frost is already available.
 const guns=box.hidden&&canChill?[]:firingLine()
 support.classList.toggle('lit',!!guns.length||canChill)
 if(box.hidden)return
 batteryQuote=guns
 const load=$('battery'),chill=$('frostTeam')
 load.disabled=!guns.length
 const cells=guns.map(u=>u.cell).join(' ')
 labelText(load.firstElementChild,guns.length?'결전탄 '+(guns.length*salvoPrice)+' G':'결전탄 220 G')
 labelText(load.lastElementChild,cells|| (coins<salvoPrice?'골드 부족':'사격 중인 Lv.5 필요'))
 load.title='사거리 안에 적이 있는 최고 레벨 장치 최대 3대 · 15초간 사격 피해 +65%'
 chill.hidden=stage.wave<=10
 chill.disabled=!canChill
 labelText(chill.firstElementChild,'서리 폭풍 260 G')
 labelText(chill.lastElementChild,frostWait()?'대기 '+frostWait()+'초':coins<frostPrice?'골드 부족':canChill?'8초간 감속 45%':'대상 없음')
 chill.title='현재 전장의 적을 8초간 감속 · 보스와 보물 고블린 제외'
}
function drawReinforcements(){
 if(complete())return
 const t=reducedMotion()?0:glowTime
 for(const u of batteryQuote){
  begin(u.x,u.y)
  outlineHex(0,0,40,'#82e5ff25','#08172e',6)
  outlineHex(0,0,40,null,'#97f7ff',3)
  deckMark(0,17,u.cell,'#c6ffff',1.35)
  end()
 }
 for(const e of foes){
  if(!live(e))continue
  if(e.frostUntil>clock){
   begin(e.x,e.y)
   c.globalAlpha*=sat(e.frostUntil-clock)
   el(0,0,25,10,'#a5faff4f','#b8ffff',2.3)
   for(let i=0;i<4;i++){
    const a=i*PI*.5+t*1.6
    gem(25*cos(a),10*sin(a)-5,4,'#93ecff',1.65)
   }
   end()
  }
  if(!e.banner||fusion)continue
  const {x,y}=bannerPoint(e),col=e.banner.rush?'#ff8564':'#a38bff'
  const r=board.clientWidth<600?29:23
  ln('#2d152e',5,x,y,e.x,e.y-12)
  ln(col,2,x,y,e.x,e.y-12)
  begin(x,y,0,1,1/mobile.projection)
  const ink=mark===e?'#ffe883':col
  halo(0,0,r*1.7,ink,.48)
  el(0,0,r,r,'#20132d','#100e21',6)
  c.beginPath();c.arc(0,0,r-1,-PI/2,TAU*sat((e.banner.end-clock)/(16-e.banner.tier))-PI/2)
  paint(null,ink,4)
  begin(-8,-11+sin(t*3))
  ln(cream,3,0,0,0,24)
  path('M2 0 L21 3 L16 10 L21 17 L2 14Z',ink,cream,1.4)
  end()
  if(mark===e)for(let j=0;j<4;j++){
   c.rotate(PI/2)
   poly(ink,-5,r+9,0,r+2,5,r+9)
  }
  end()
 }
}
