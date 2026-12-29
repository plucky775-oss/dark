// Presentation clock only. A campaign victory is already committed before
// the last shot begins.
const bossArt=(()=>{
 let scene=null
 function reset(){scene=null}
 const finishing=()=>!!scene?.done
 function enter(e){
  scene=reducedMotion()?null:{e,age:0,awake:!!e.ascended,right:e.x<480,duration:2.1}
 }
 function fall(e){
  reset()
 }
 function finish(e,done){
  if(reducedMotion())return done()
  scene={e,age:0,done,duration:e.id===72?2.05:1.72}
  $('go').textContent='결과 보기'
 }
 function skip(){
  if(!finishing())return false
  const {done}=scene
  reset();done()
  return true
 }
 function advance(dt){
  if(!scene)return
  const f=scene
  f.age+=dt
  if(f.age>=f.duration||reducedMotion()||!f.done&&f.e.hp<=0){
   if(!skip())reset()
  }else if(f.done&&f.age-dt<.47&&f.age>=.47)sound.cue('shield',480,.82,.68)
 }
 // Each seal has its own repeating silhouette, shared with the bestiary.
 const emblems=[
  'M-5 -44Q6 -62 -2 -90L9 -73L16 -79L9 -62L12 -51L5 -55L0 -41Z',
  'M-14 -47L-16 -67L-10 -67L-10 -79H10V-67H16L14 -47L0 -57Z',
  'M-3 -42L-5 -60L-17 -68L-16 -79L-10 -69L-5 -68L1 -89L5 -62L14 -74L10 -59L4 -55L3 -42Z',
  'M-6 -42Q-13 -75 16 -86Q-3 -66 10 -56Q23 -44 2 -43Q12 -53 1 -54Z',
  'M-13 -44L-18 -70L-6 -62L1 -94L7 -63L16 -73L11 -44L0 -58Z',
  'M-8 -46V-63H-17V-80H17V-63H8V-46L0 -54Z',
  'M-7 -43L-2 -60H-13L10 -90L4 -69H15L-1 -43Z',
  'M-2 -44L-3 -63L0 -76L3 -63L2 -44Z',
  'M-2 -42Q-29 -62 21 -85Q-9 -62 14 -45L4 -55Z',
  'M-10 -46L-3 -61L0 -92L4 -63L11 -46L0 -54Z',
  'M-2 -42V-60L-15 -73L-13 -78L-2 -67L0 -93L3 -67L14 -78L16 -73L3 -60L2 -42Z',
  'M-16 -50L-23 -82L-8 -67L0 -100L8 -67L23 -82L16 -50L0 -61Z'
 ].map(d=>new Path2D(d))
 function seal(id,t,r,col){
  const j=id-61,n=[8,8,7,8,6,8,7,12,6,12,6,5][j]
  begin(0,0,(id===68?0:.17*t)*(j%2?1:-1),r/92)
  for(const rad of [40,44,62])el(0,0,rad,rad,null,col,rad===40?2.1:.8)
  for(let k=0;k<n;k++){
   begin(0,0,k*TAU/n)
   c.fillStyle=col+'4d';c.fill(emblems[j]);c.strokeStyle=col;c.lineWidth=1.3;c.stroke(emblems[j])
   gem(0,-53,3,col,1.55);end()
  }
  if(id===68){
   begin(0,0,t*4);ln(cream,2,0,-54,0,0,24,12);end()
  }
  end()
 }
 function debris(n,p,r,col){
  for(let k=0;k<n;k++){
   const a=k*2.4,d=r*(.18+.84*(1-(1-p)**3))*(.8+.25*sin(17*k))
   begin(d*cos(a),d*sin(a)+r*.28*p*p,a+3*p)
   const w=(2+k%4)*(1-p*.66)
   poly(k%3?col:cream,-w,0,0,-w*.7,3*w,0,0,w)
   poly('#25174080',-w,0,3*w,0,0,w);end()
  }
 }
 function focus(map){
  if(!scene||scene.done)return
  const {e,age}=scene
  lighting.focus(map,e,forms[e.id-61][2],sat(age*5)*sat((1.55-age)*1.6))
 }
 function ground(){
  if(!scene||scene.done)return
  const {e,age,awake}=scene,col=forms[e.id-61][2],z=mobile.projection
  const p=sat(age/1.48),bloom=1-(1-p)**4
  if(p===1)return
  begin(e.x,e.y-aimHeight(e)/z,0,1,1/z)
  c.globalAlpha*=sat(age*8)*sat((1-p)*2.3)
  halo(0,0,148,col,.36)
  seal(e.id,age,(awake?125:97)*bloom,col)
  if(lighting.enabled&&age>.21){
   const q=sat((age-.21)/.79),radius=191*(1-(1-q)**3)
   begin(0,aimHeight(e),0,1,.38)
   c.globalAlpha*=.74*(1-q)
   el(0,0,radius,radius,null,col,9-8*q)
   el(0,0,radius*.92,radius*.92,null,cream,2.2)
   end()
  }
  if(awake)debris(24,p,145,col)
  begin(0,aimHeight(e)-1,0,1,.29)
  el(0,0,140*bloom,140*bloom,null,col,4*(1-p));end()
  for(let i=-3;i<=3;i++){
   const h=(80+62*cos(i*4.4))*(1-p)*bloom*2
   const x=i*(17+8*bloom),y=aimHeight(e)
   poly(grad(col+'00',col+'af',y-h,y),x-5,y,x*1.22,y-h,x+5,y)
  }
  end()
 }
 // Points of focus are in the original rig's coordinates, measured
 // from the feet to the face or the keep on the walking fortress.
 const portraits=[
  [3,49,1.5],[6,50,1.45],[8,46,1.43],[0,52,1.46],
  [19,35,1.36],[3,47,1.42],[9,54,1.43],[4,61,1.43],
  [20,63,1.35],[21,39,1.4],[18,40,1.4],[1,104,2.55]
 ]
 function panel(f){
  const {e,age,awake,right}=f,id=e.id,col=forms[id-61][2]
  const scale=mobile.enabled?min(1.42,760/board.clientWidth):1
  const slide=(1-sat(age*4))**3*130
  begin(right?945-357*scale+slide:15-slide,10,0,scale,scale/mobile.projection)
  c.globalAlpha*=sat(age*10)*sat((f.duration-age)*3.5)
  const g=c.createLinearGradient(0,0,362,0)
  g.addColorStop(0,shade(col,-102));g.addColorStop(.38,'#120d1ffd');g.addColorStop(.88,'#0b0715ed');g.addColorStop(1,'#0b071500')
  poly(g,0,94,25,3,365,3,342,94)
  ln(col,1.5,0,94,25,3,326,3)
  ln(gold,1,3,98,103,98,111,94,302,94)
  begin()
  c.beginPath();c.moveTo(2,93);c.lineTo(26,4);c.lineTo(137,4);c.lineTo(112,93);c.closePath();c.clip()
  halo(64,47,92,col,.86)
  const [px,py,s]=portraits[id-61],size=s*(1+.036*age)
  unit(id,64-px*size,48+py*size,size,e.t,0,0,age*.71,1,0,1,0,id===72?{phase:awake?2:0}:null)
  end()
  ln(col,2,112,93,137,4)
  gem(124,49,5,col,1.8)
  c.textAlign='left';c.textBaseline='middle'
  c.fillStyle=col;c.font='bold 16px sans-serif'
  c.fillText(awake?'보스 각성  ·  '+forms[id-61][1]:chronicle.bossCaption(id),148,29,190)
  c.fillStyle=cream;c.font='900 27px "Noto Serif CJK KR",serif'
  c.fillText(awake?forms[id-61][0]:info(id)[0],137,63,192)
  end()
 }
 // The thorn collar and the king's ward break away from the intact
 // character. Use the same emblem at the confrontation in the chronicle.
 function binding(id,t,release=0){
  if(release>=1)return
  const king=id===72,col=king?'#ce84ff':'#ff375d'
  const r=153+2*sin(t*4),breakaway=1-(1-release)**2
  for(const side of [-1,1]){
   begin(side*breakaway*128,release*release*78,side*breakaway*.4,side,1)
   c.globalAlpha*=1-release
   for(let j=0;j<9;j++){
    const angle=(j-4)*.34
    begin(r*cos(angle),r*sin(angle),angle)
    poly('#350d20',-4,-28,4,-28,7,28,-6,28)
    ln(col,2,2,-29,-3,0,3,29)
    ln('#ffdebd',1,-4,-26,-8,0,-5,26)
    if(king){
     poly('#63297c',-5,-14,22,-11,39+10*cos(j*PI),0,22,11,-5,14)
     gem(13,0,9,col,1.55)
    }else{
     path('M-5 -10Q13 -9 27 -23Q22 -5 0 7Z','#972039',col,1.7)
     gem(-2,0,5,'#ff7992',1.55)
    }
    end()
   }
   end()
  }
 }
 function finale(f){
  const {age:t,e,duration}=f,id=e.id,col=forms[id-61][2],z=mobile.projection
  const reveal=sat(t/.22),crack=sat((t-.43)/.16),split=sat((t-.52)/.71)
  const fade=sat((duration-t)/.24),zoom=1-(1-reveal)**3
  begin()
  c.globalAlpha*=fade
  c.fillStyle='rgba(5,4,15,'+.81*zoom+')';c.fillRect(0,0,960,540)
  for(const side of [0,1]){
   const y=side?540:0,d=(side?-1:1)*32*zoom
   c.fillStyle='#060510';c.fillRect(0,y,960,d)
   ln('#b6955d',1,0,y+d,960,y+d)
  }
  const scale=min(1.56,z)
  begin(480,248,0,scale,scale/z)
  c.globalAlpha*=zoom
  halo(0,0,264,col,.32)
  begin()
  c.globalAlpha*=.81*(1-split)
  seal(id,t*1.65,176+88*split,col)
  end()
  const freed=stepEase(split)
  const size=(id===72?2.17:3.02)*(1+.05*t-.15*freed)
  begin()
  c.globalAlpha*=1-.85*freed
  unit(id,0,(id===72?156:123)-32*freed,size,e.t+min(t,.45),e.step,0,min(t,.42),1,0,1,0,id===72?{phase:split<.3?2:0}:null)
  end()
  binding(id,t,split)
  if(split>0)halo(0,-12,216,cream,.34*sin(split*PI))
  if(crack>0&&split<1){
   begin(0,0,-.32)
   c.globalAlpha*=1-split
   halo(0,0,147,cream,.48)
   const w=crack*410,b=13*(1-split)
   poly(col,-w,0,0,-b,w,0,0,b)
   poly(white,-w,0,0,-b*.48,w,0,0,b*.48)
   star(0,0,62*(1-split),cream,.28)
   end()
   begin()
   c.globalAlpha*=1-split**3
   debris(56,split,238,col)
   end()
  }
  const title=stepEase((t-.8)/.35)
  if(title){
   begin(0,24-18*title)
   c.globalAlpha*=title
   c.textBaseline='middle';c.textAlign='center'
   c.shadowColor='#040312';c.shadowBlur=9
   c.font='bold 20px sans-serif';c.fillStyle=gold
   c.fillText(id===72?'왕관 균열':'수호자 해방',0,-38,111)
   for(const side of [-1,1]){
    ln(gold,1,side*67,-38,side*(67+111*title),-38)
    gem(side*61,-38,4,gold)
   }
   c.font='900 47px "Noto Serif CJK KR",serif';c.fillStyle=cream
   c.fillText(info(id)[0],0,18,495)
   end()
  }
  end()
  c.textAlign='center';c.fillStyle='#ecd9b9';c.font='bold 15px sans-serif'
  begin(480,529,0,1,1/z);c.fillText('전장을 눌러 건너뛰기',0,0);end()
  end()
 }
 function overlay(){
  if(!scene)return
  if(scene.done)finale(scene)
  else if(scene.e.hp>0){
   if(lighting.enabled){
    const {e,age}=scene,[dx,dy]=portraits[e.id-61],col=forms[e.id-61][2]
    const size=e.id===72?noxFrame(e).y*enemyScale(e):enemyScale(e)/mobile.projection
    const pulse=sin(PI*sat(age/1.25))
    lighting.pool(e.x+e.face*dx*size,e.y-dy*size,33,18,col,.74*pulse)
   }
   panel(scene)
  }
 }
 return {reset,enter,advance,fall,finish,finishing,skip,focus,ground,overlay,seal,binding}
})()
