// Mouse hover previews the strike. Touch users can tap or hold, slide and release.
// Capture lives on the original node, even when moving across the map.
const handKey=$('godHand'),handLabel=handKey.querySelector('span')
const handHint='범위 내 적 전체 피해 · 아군이 있으면 무작위 1기 희생'
let discardHandClick=false
function syncHand(){
 const wait=handWait(),armed=!!handAim
 const name=armed?'취소':'신의 손길',counter=wait?wait+'초':''
 if(handLabel.textContent!==name)handLabel.textContent=name
 if(handKey.lastElementChild.textContent!==counter){
  handKey.lastElementChild.textContent=counter
  handKey.style.setProperty('--charge',(1-wait/handCooldown)*100+'%')
 }
 const label='신의 손길'+(armed?' 취소':wait?' · '+counter+' 후 사용 가능':'')
 if(handKey.getAttribute('aria-label')!==label)handKey.setAttribute('aria-label',label)
 if(handKey.getAttribute('aria-pressed')!==String(armed))handKey.setAttribute('aria-pressed',String(armed))
 handKey.classList.toggle('waiting',!!wait)
 board.classList.toggle('handTarget',armed)
 const disabled=state!=='live'||!!wait
 if(handKey.disabled!==disabled)handKey.disabled=disabled
}
handKey.onclick=armHand
function targetPoint(e){
 const p=screenPoint(e)
 if(!handInBounds(p))return null
 if(mobile.enabled){
  const r=$('pWindow').getBoundingClientRect()
  if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)return null
 }
 return p
}
board.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 discardHandClick=!!handAim
 if(!handAim)return
 e.preventDefault()
 handAim.pointer=e.pointerId
 handAim.point=targetPoint(e)
 board.setPointerCapture(e.pointerId)
})
board.addEventListener('pointermove',e=>{
 if(!handAim||!e.isPrimary)return
 if(handAim.pointer===e.pointerId||handAim.pointer===null&&e.pointerType==='mouse')handAim.point=targetPoint(e)
})
board.addEventListener('pointerleave',()=>{
 if(handAim?.pointer===null)handAim.point=null
})
board.addEventListener('pointerup',e=>{
 if(handAim?.pointer!==e.pointerId)return
 e.preventDefault()
 if(!castHand(targetPoint(e)))stopBuilding()
})
for(const type of ['pointercancel','lostpointercapture'])board.addEventListener(type,e=>{
 if(handAim?.pointer===e.pointerId)stopBuilding()
})
board.addEventListener('contextmenu',e=>{
 if(handAim)e.preventDefault()
})
window.addEventListener('blur',()=>{if(handAim)stopBuilding()})

function drawAllyHealth(u){
 if(!(u.integrity<100))return
 const down=repairing(u),hot=overloaded(u),x=u.x,y=u.y
 if(hot){
  const q=(u.overloadUntil-clock)/overloadDuration
  begin(x,y-4)
  const t=reducedMotion()?0:glowTime
  halo(0,-26,59,'#ff2915',.58+.15*cos(t*8))
  el(0,0,27,11,'#b3292c66','#ff6548',2.8)
  c.beginPath();c.ellipse(0,0,30,15,0,-PI/2,TAU*q-PI/2);paint(null,cream,3)
  for(let i=0;i<4;i++){
   const f=(i*.25+t*.92)%1
   const side=i%2?1:-1
   ln('#ff3517',4,side*20,-8-f*36,side*26,-16-f*36,side*23,-17-f*36,side*29,-26-f*36)
   ln('#ffde8c',1.6,side*20,-8-f*36,side*26,-16-f*36,side*23,-17-f*36,side*29,-26-f*36)
  }
  end()
 }
 const y1=max(8,y-(isHero(u.id)?87:70))
 ln('#141025',8,x-19,y1,x+19,y1)
 if(down){
  const left=max(0,u.repairUntil-clock)
  ln('#74f9ff',4,x-19,y1,x-19+38*(1-left/repairDuration),y1)
  deckMark(x,y-28,(isHero(u.id)?'회복 ':'수리 ')+Math.ceil(left)+'초','#99efff',1.05)
 }else{
  ln(hot?'#ff674d':u.integrity<=30?'#ff9871':'#8cf6d3',4,x-19,y1,x-19+38*u.integrity/100,y1)
  if(hot&&blastAim?.unit!==u)deckMark(x,y1+16,'×2','#ffad82')
 }
}
function sunCircle(r,t){
 blastRing(r,'#ffd466',t,12)
 el(0,0,r-14,r-14,null,'#fff4b9',1.5)
 el(0,0,r-19,r-19,null,'#ffca62',1)
 for(let i=0;i<12;i++){
  begin(0,0,i*PI/6-t*.6)
  ln('#fff0b980',1.5,r-18,0,0,r-18)
  if(i%3===0){
   gem(r-16,0,9,cream,1.2)
   ln(cream,2.5,r-38,0,r+12,0)
  }
  for(let k=0;k<4;k++){
   c.rotate(PI/24)
   ln('#ffd987',1.5,r-14,0,r-9,0)
  }
  end()
 }
}
function handNote(x,y,text,color){
 c.save();c.font='bold 15px sans-serif'
 const width=c.measureText(text).width+24
 c.restore()
 const s=min(2.1,928/width,max(1.12,750/board.clientWidth)),edge=width*s/2+6
 begin(max(edge,min(960-edge,x)),y,0,s,s/mobile.projection)
 deckMark(0,0,text,color)
 end()
}
function drawHandTarget(){
 const p=handAim.point,t=reducedMotion()?0:glowTime*.28
 if(!p){
  handNote(480,38,'길게 눌러 조준 · 손을 떼면 범위 내 적 전체 피해','#ffe4a1')
  handNote(480,38+56/mobile.projection,'범위 안에 아군이 있으면 무작위 1기가 사라집니다','#ffb1a3')
  return
 }
 const friends=handAllies(p)
 const targets=foes.filter(v=>live(v)&&inHand(p,v))
 begin(p.x,p.y)
 el(0,0,handRadius,handRadius,'#632e0b28',null)
 sunCircle(handRadius,t)
 el(0,0,12,12,'#220d0aaa',cream,2)
 for(let i=0;i<4;i++){c.rotate(PI/2);ln(cream,2,6,0,21,0)}
 end()
 for(const e of targets){
  begin(e.x,e.y-12)
  el(0,0,16,21,null,'#422036',4)
  el(0,0,16,21,null,'#ffda71',2.1)
  end()
 }
 for(const u of friends){
  begin(u.x,u.y-21,0,1,1/mobile.projection)
  const r=isHero(u.id)?35:30
  el(0,0,r,r,'#ff112c24','#40061c',6)
  el(0,0,r,r,null,'#ff5c61',3)
  el(0,-r,12,12,'#a10c29','#ffb5a2',2)
  ln(cream,3,0,-r-7,0,-r+1)
  el(0,-r+6,2,2,cream,null)
  end()
 }
 const gate=activeRift()
 const seal=gate&&!gate.open&&clock<gate.at&&inHand(p,gate)
 if(seal){
  el(gate.x,gate.y,45,32,'#06453555','#85ffdc',4)
  deckMark(gate.x,gate.y,'봉인','#85ffdc',mobile.enabled?1.6:1.12)
 }
 const risk=friends.length>1?'아군 '+friends.length+'기 중 무작위 1기 희생':friends.length?'아군 1기 희생':'아군 피해 없음'
 const y=p.y>190?p.y-155:p.y+155
 handNote(p.x,y,'적 '+targets.length+'명 피해  ·  '+risk,friends.length?'#ffab98':'#a0ffde')
}

// Procedural gilded gauntlet. Separate knuckles and overlapping finger plates
// extend as the hand descends, then flex as the fingers meet the ground.
function goldPlate(w){
 const g=c.createLinearGradient(-w,0,w,0)
 for(const [at,tone] of [[0,'#7a310e'],[.13,'#efaa44'],[.28,'#fff2a2'],[.49,'#bc6419'],[.70,'#713017'],[.88,'#eeac46'],[1,'#ffe397']])g.addColorStop(at,tone)
 return g
}
function divineDigit(x,y,a,size,bend,thumb=false){
 begin(x,y,a,size)
 const n=thumb?2:3
 for(let k=0;k<n;k++){
  const last=k===n-1,h=(thumb?25:21)-k*2
  c.rotate(bend*(.06+.08*k))
  begin(0,0,0,1-k*.08,1-bend*.15)
  el(0,0,10,9,'#432339','#ffce68',1.5)
  path(last?'M-9 1Q0 -5 9 1L8 13 0 24 -8 13Z':'M-10 0Q-2 -5 10 0L9 16 0 21 -9 16Z',goldPlate(10),'#58220d',3.6)
  ln('#fff7b9',1.5,-8,1,-6,13,0,last?22:18,7,13)
  poly('#88391a',-4,4,0,8,5,4,0,15)
  ln(gold,1.6,-5,6,0,10,6,6)
  if(k===0)gem(0,1,5,'#b8fbff',1.42)
  if(last)halo(0,20,12,cream,.8)
  end()
  c.translate(0,h*(1-bend*.15))
 }
 end()
}
function divineGauntlet(f){
 const bend=1-f
 path('M-31 -149L-27 -63 25 -60 34 -149Z',goldPlate(34),cream,2)
 for(let i=0;i<3;i++){
  begin(0,-116+20*i)
  path('M-43 -23L-13 -7 0 -16 14 -7 44 -23 34 5 0 23 -34 5Z',goldPlate(44),'#5d270f',3)
  ln(cream,1.8,-40,-18,-32,3,0,19,32,3,41,-18)
  path('M-25 -4L0 4 25 -4 0 15Z','#61222c',gold,1.6)
  gem(0,4,6,'#9cf9ff',1.8)
  end()
 }
 begin(0,-23)
 divineDigit(-35,-3,.82+.18*f,1.04,bend,true)
 for(const [x,y,a,s] of [[-27,22,.20,1],[-6,27,.04,1.12],[15,23,-.11,.99],[35,15,-.35,.81]])divineDigit(x,y,a*(.4+.6*f),s,bend)
 path('M-32 -46Q-38 -26 -44 -11L-34 22 -24 28 -15 21 -5 29 5 21 17 26 26 17 36 21 45 6 35 -21 30 -43Z',goldPlate(46),'#522218',4)
 path('M-34 -36L-6 -25 0 -35 9 -25 34 -36 40 -2 27 14 0 25 -29 14 -39 -2Z',grad('#502241','#8a3520'),cream,3)
 for(const side of [-1,1]){
  begin(0,0,0,side,1)
  for(let i=0;i<3;i++){
   begin(0,i*9)
   path('M6 -7L42 -29 35 -13 20 -5 27 -6 10 5Z',grad(cream,'#b45516',-19,5),gold,1.5)
   end()
  }
  end()
 }
 begin(0,-6)
 el(0,0,20,20,'#542032',cream,2.5)
 for(let i=0;i<8;i++){
  c.rotate(PI/4)
  poly(cream,-6,-10,0,i%2?-30:-22,6,-10)
 }
 el(0,0,12,12,'#3b3756',gold,2)
 gem(0,0,12,'#9dffff',1.4)
 halo(0,-1,23,'#65efff',.7)
 end();end()
}
// A local burst marks the lost unit without triggering a tactical warhead.
function drawHandLoss(u,t,still){
 const h=sat((t-.18)/.72),reach=still?.75:1-(1-h)**3
 if(h<1){
  begin(u.x,u.y-18,0,1,1/mobile.projection)
  c.globalAlpha=sat((1-h)*2)
  halo(0,0,54,'#ff1837',.9)
  const r=12+34*reach
  el(0,0,r,r,'#c8143355','#92112a',6)
  el(0,0,r,r,null,'#ffad86',2)
  if(!still)for(let k=0;k<12;k++){
   const a=k*TAU/12,d=(33+k%3*12)*reach
   begin(d*cos(a),d*sin(a)+28*h*h,a)
   blastFragment('shell','#ff5042',h,k,.62)
   end()
  }
  end()
 }
 if(t>.32){
  const name=u.core?forgeName(u):info(u.id)[0]
  begin()
  c.globalAlpha=sat((1.28-t)*3)
  handNote(u.x,max(34,u.y-54-(still?0:22*h)),name+' 희생','#ffaaa0')
  end()
 }
}
function handStrike(z){
 const still=reducedMotion(),t=z.time,h=sat((t-.18)/.98),reach=1-(1-sat(h*2.3))**3
 begin(z.x,z.y)
 c.globalAlpha=sat((1.21-t)*3)
 begin()
 c.globalAlpha*=.82
 sunCircle(handRadius,still?0:t*.26)
 end()
 if(t>.18){
  for(let j=0;j<13;j++){
   begin(0,0,TAU*j/13)
   const r=handRadius*(still?.92:reach)*(.7+.35*sin(j*2.15)**2)
   const crack=[0,0,r*.41,-5,r*.6,5,r*.7,1,r,-10]
   ln('#421629',7,...crack);ln('#ff9f18',4,...crack);ln(cream,1.5,...crack)
   ln(gold,2,r*.6,5,r*.67,14,r*.87,16)
   end()
  }
  if(!still){
   begin()
   c.globalAlpha*=1-sat(h*1.6)
   const r=15+handRadius*reach
   el(0,0,r,r,null,'#ffbe4db0',13)
   el(0,0,r+4,r+4,null,cream,4)
   halo(0,0,160,'#ffe27c',.7)
   end()
  }
 }
 const lift=still?0:1-sat(t/.2)**2
 const retreat=still?0:sat((t-.42)*3)
 if(t<.8){
  // Angle the wrist inward for strikes near the upper edge.
  const edge=sat((140-z.y)/130),turn=edge*(z.x<480?1:-1)
  begin(turn*44,-37+edge*27-220*lift-50*retreat**2,-.11+turn*1.23,1.13)
  c.globalAlpha*=sat((.8-t)*3.2)
  halo(0,0,136,'#ffb720',.75)
  for(let j=-4;j<=4;j++){
   const x=j*11
   ln('#ffda7066',4,x,8,x,-215+17*sin(j))
   ln(cream,1,x-3,-39,x-3,-204+15*cos(j))
  }
  divineGauntlet(still?1:sat(t/.23)*(1-retreat))
  end()
 }
 if(!still&&t>.18){
  for(let j=0;j<38;j++){
   const a=j*2.4,d=41+(22+96*((j*5)%13)/13)*(1-(1-h)**3)
   const rise=(45+27*sin(j*7))*4*h*(1-h)
   begin(d*cos(a),d*sin(a)-rise,a+6*h)
   gem(0,0,2+3*(j%3)/2,j%3?gold:cream,1.75)
   end()
  }
 }
 end()
 if(z.victim&&t>.18)drawHandLoss(z.victim,t,still)
}
function drawHand(dt){
 if(handImpact){
  handImpact.time+=dt
  if(handImpact.time<1.28)handStrike(handImpact)
  else handImpact=null
 }
 if(handAim)drawHandTarget()
}
