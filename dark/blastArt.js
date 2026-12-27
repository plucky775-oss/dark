// Controls move with the other unit actions when the phone changes orientation.
function blastButton(u){
 const key=button('자폭',()=>armBlast(u),'blastKey')
 key.id='armBlast'
 key.title=payload(u).name+' · 설치 10초 후 범위를 먼저 확인합니다.'
 return key
}
function showBlastPanel(el,line,u){
 const b=blastAim
 el.querySelector('.buy').textContent=(u.core?designs[u.design][0]:info(u.id)[0])+' · '+u.cell+'  /  보스 피해 50%'
 const note=document.createElement('div')
 note.className='blastNote'
 note.innerHTML='<strong>'+b.name+'</strong> · 피해 '+b.power+' · 반경 '+(b.radius/48).toFixed(1)+'칸<small>'+b.detail+'</small>'
 el.append(note)
 const title=document.createElement('div')
 title.className='flex priority blastPrompt'
 title.innerHTML='<b id="blastCount"></b><span>장치 소멸 · 환급 없음</span>'
 el.append(title)
 const confirm=button('자폭 확정',()=>commitBlast(u,b),'blastKey commitBlast')
 confirm.id='commitBlast'
 line.classList.add('confirmBar')
 line.append(button('취소',stopBuilding,'cancelBlast'),confirm)
}
function syncBlastButton(){
 if(!focus||!isTower(focus.id))return
 if(blastAim){
  const b=blastAim,node=$('blastCount')
  if(b.charged&&!overloaded(b.unit))return cancelOverload()
  const count=foes.reduce((n,e)=>n+(live(e)&&nearBy(b,e,b.radius)?1:0),0)
  const text='범위 내 '+count+'명'+(b.charged?' · '+Math.ceil(b.unit.overloadUntil-clock)+'초':'')
  if(node&&node.textContent!==text)node.textContent=text
 }else{
  if(quickTarget())syncQuickActions(focus)
  const load=$('salvo')
  if(load){
   const active=max(salvoLeft(focus),focus.core?salvoLeft(focus.core):0),wait=salvoWait(focus)
   const label=active?'결전탄 '+active+'초':wait?'대기 '+wait+'초':'결전탄 '+salvoPrice+' G'
   if(load.textContent!==label)load.textContent=label
   load.classList.toggle('charged',!!active)
   const disabled=!canSalvo(focus)
   if(load.disabled!==disabled)load.disabled=disabled
  }
  const node=$('armBlast')
  if(!node)return
  const wait=blastWait(focus)
  node.disabled=!canBlast(focus)
  const hot=overloaded(focus)
  node.classList.toggle('overloaded',hot)
  const text=repairing(focus)?'수리 '+Math.ceil(focus.repairUntil-clock)+'초':wait?'자폭 '+wait+'초':hot?'자폭 ×2':'자폭'
  if(node.textContent!==text)node.textContent=text
 }
}
function blastRing(r,ink,phase,points){
 el(0,0,r,r,null,'#160e24aa',5)
 el(0,0,r,r,null,ink,2)
 for(let k=0;k<points;k++){
  begin(0,0,phase+TAU*k/points)
  c.beginPath();c.arc(0,0,r-5,.06,TAU/points-.06);paint(null,ink,2.6)
  poly(ink,r-13,0,r-3,-4,r+2,0,r-3,4)
  end()
 }
}
function drawBlastGround(){
 const t=reducedMotion()?0:clock
 for(const b of run.blasts){
  const age=b.age-b.delay
  if(age<0||!b.duration||age>b.duration)continue
  const r=b.radius,f=b.flags,dim=sat((b.duration-age)*2)
  begin(b.x,b.y);c.globalAlpha=dim
  const toxic=f.has('toxin'),fire=f.has('fire'),ink=fire?'#ff8132':'#c0fa52'
  el(0,0,r,r,fire?'#8d28174d':'#3151124f',ink+'b9',1.5)
  c.beginPath();c.arc(0,0,r-3,-PI*.5,TAU*(1-age/b.duration)-PI*.5);paint(null,ink,3)
  for(let k=0;k<20;k++){
   const a=k*2.4+t*.13,d=r*(.22+.71*(k%7)/6),x=d*cos(a),y=d*sin(a)
   const h=(t*.9+k*.31)%1
   if(toxic&&(!fire||k%2)){
    halo(x,y,30+10*h,'#86d82e',.34)
    el(x,y-25*h,2+6*h,2+6*h,'#5b850c88','#d0ff80',1.1)
    el(x-2,y-25*h-2,1.6,1.3,cream,null)
   }else{
    halo(x,y,26,'#ff5215',.45)
    flame(x,y,t+k,.44+.28*sin(t*3+k)**2,'#ff4c18')
    ln('#ffc768',1.6,x-4,y+1,x+6,y-3,x+12,y)
   }
  }
  end()
 }
 if(!blastAim)return
 const b=blastAim,r=b.radius
 begin(b.x,b.y)
 const fade=c.createRadialGradient(0,0,5,0,0,r)
 fade.addColorStop(0,'#ff612911');fade.addColorStop(.84,'#ff382f35');fade.addColorStop(1,'#ff442879')
 el(0,0,r,r,fade,null)
 blastRing(r,'#ffb078',t*.20,12)
 el(0,0,r-11,r-11,null,'#ffecd780',1)
 end()
}
// Each weapon has its own fragment geometry. Local x points out from the epicenter.
function blastFragment(kind,ink,h,k,s){
 const bright=k%3?ink:cream
 const edge='#301d38'
 begin(0,0,0,s)
 switch(kind){
  case 'bolt':case 'sniper':case 'ray':
   ln(ink,kind==='ray'?8:3,-48,0,1,0);ln(white,1.6,kind==='sniper'?-76:-30,0,5,0)
   poly(bright,-6,-5,12,0,-6,5,-2,0)
   if(kind==='sniper')el(0,0,8,8,null,cream,1.6)
   break
  case 'gear':case 'saw':
   c.rotate(h*8)
   for(let j=0;j<8;j++){
    c.rotate(PI/4)
    if(kind==='gear')poly(bright,6,-2,13,-2,13,2,6,2)
    else poly(cream,6,-5,15,3,6,2)
   }
   el(0,0,8,8,ink,edge,1);el(0,0,3,3,edge,cream,1)
   break
  case 'shell':case 'rock':case 'pellet':
   c.rotate(h*7+k)
   if(kind==='pellet'){el(0,0,4,4,cream,ink,3);break}
   poly(edge,-9,-5,5,-9,10,1,5,10,-8,5)
   poly(bright,-8,-4,4,-8,8,0,-2,2)
   poly(shade(ink,-58),-8,-4,-2,2,4,8,-7,5)
   if(kind==='rock')ln(cream,1.4,-4,-4,1,-1,-2,1,2,5)
   break
  case 'hook':
   for(let j=1;j<5;j++)el(-8*j,0,5,j%2?1.6:3,null,bright,1.8)
   path('M-6 0L9 0Q13 14 -3 9L1 5',null,cream,3)
   break
  case 'ice':
   poly('#5dc6fa',-17,0,-4,-6,20,0,-5,6)
   poly('#fafefe',-17,0,-4,-6,20,0)
   poly('#a0ecff',-4,-6,20,0,0,0)
   break
  case 'rocket':case 'star':case 'flame':case 'sun':
   halo(0,0,19,ink,.7)
   poly(ink,-43,-4,4,-2,8,2,-13,7)
   if(kind==='star'||kind==='sun'){
    poly(cream,-21,0,-3,-3,0,-12,3,-3,15,0,3,3,0,12,-3,3)
    if(kind==='sun')el(0,0,9,9,null,bright,2)
   }else if(kind==='rocket'){gem(3,0,8,cream,1.3);ln(white,2,-38,0,0,0)}
   else flame(0,0,h+k,.8,ink)
   break
  case 'arc':
   ln(ink,6,-47,4,-24,-5,-28,4,0,0);ln(white,2,-47,4,-24,-5,-28,4,0,0)
   break
  case 'wave':case 'gust':case 'chord':
   for(let j=0;j<(kind==='chord'?3:1);j++){
    c.beginPath();c.arc(-52-j*6,0,52,-.48,.48);paint(null,j?bright:ink,kind==='wave'?8:2.5)
   }
   if(kind==='wave')for(let j=0;j<4;j++)el(-j*3,-16+j*9,4,2,white,null)
   if(kind==='gust')path('M-12 -22Q18 4 -19 33Q4 5 -12 -22',cream,null)
   break
  case 'toxin':
   el(0,0,8,8,'#5a960f',ink,2);el(-3,-3,3,2,cream,null);el(-13,5,3,3,bright,null)
   break
  case 'void':
   c.rotate(PI*.5);gem(0,0,6,cream,2.3);el(0,0,12,4,null,bright,2);break
 }
 end()
}
function drawDetonation(b){
 const reduced=reducedMotion(),t=b.age-b.delay,r=b.radius,ink=b.tone
 if(t>1.3)return
 begin(b.x,b.y)
 if(t<0){
  const q=-t/b.delay
  el(0,0,r*q+8,r*q+8,ink+'29',ink,3)
  el(0,0,24,24,'#0a081c',cream,2)
  for(let k=0;k<10;k++){
   begin(0,0,TAU*k/10+(reduced?0:q*2))
   ln(ink,2,21+r*q*.74,0,30+r*q*.85,7);end()
  }
  end();return
 }
 const h=sat(t/1.3),fade=sat((1-h)*2),reach=1-(1-sat(t/.63))**3
 c.globalAlpha=fade*(reduced?.65:1)
 if(b.charged){
  blastRing(r*(.28+.72*reach),'#ff7955',0,16)
  for(let i=0;i<8;i++){
   begin(0,0,i*PI/4)
   ln('#ff592b',5,9,0,r*.4*reach,10,r*.8*reach,-5)
   ln(cream,1.8,9,0,r*.4*reach,10,r*.8*reach,-5);end()
  }
 }
 if(b.recipe>=0){
  begin(0,0,(reduced?0:h*1.4)+b.recipe*.13)
  const ring=r*(.34+.56*reach)
  blastRing(ring,ink,0,6+b.recipe%5)
  for(let k=0;k<6;k++){
   begin(0,0,k*PI/3)
   ln(ink+'bb',1.7,ring,0,-ring*.5,ring*.866)
   gem(ring-9,0,5,b.colors[k%2],1.6);end()
  }
  end()
 }
 if(!reduced){
  c.globalCompositeOperation='lighter'
  halo(0,0,r*(.35+reach*.75),ink,.64*fade)
  halo(0,0,70*(1-h),cream,.74*fade)
 }
 // Dual-element finishes add a second silhouette to the two weapon patterns.
 if(!reduced&&b.recipe===7){
  for(let i=0;i<4;i++){
   const a=h*6+i*PI/2
   for(let j=0;j<10;j++){
    const p=a-j*.16,d=r*(.15+j*.072)*reach
    flame(d*cos(p),d*sin(p),t+i,.40+j*.042,'#ff4b19')
   }
  }
 }
 if(b.recipe===14){
  el(0,0,r*.36*fade,r*.36*fade,'#0b081f','#dfaeff',3)
  for(let k=0;k<3;k++){
   begin(0,0,k*PI/3+(reduced?0:h*3))
   el(0,0,r*.74*fade,r*.19*fade,null,'#e9bcff',2);end()
  }
 }
 const power=reduced?.78:reach
 el(0,0,5+r*power,5+r*power,null,ink,6*fade)
 el(0,0,2+r*power*.95,2+r*power*.95,null,cream,1.7*fade)
 for(const [i,m] of b.modes.entries()){
  const col=b.colors[i],kind=m[1],n=reduced?7:kind==='gear'||kind==='saw'?12:19
  for(let k=0;k<n;k++){
   const a=(k+i*.48)*TAU/n+(reduced?0:h*(b.flags.has('wind')?3:.3))+(b.recipe+1)*.11
   const d=r*(.48+.50*((k*7)%13)/12)*power
   begin(d*cos(a),d*sin(a)-(reduced?0:24*sin(PI*h)*(k%3)),a)
   blastFragment(kind,col,reduced?.2:h,k,.65+.36*((k*3)%7)/6);end()
  }
 }
 if(b.flags.has('volt')&&h<.7){
  let src={x:0,y:0}
  for(const p of b.targets){
   const x=p.x-b.x,y=p.y-b.y
   if(!reduced&&b.targets.indexOf(p)>h*44)break
   shock(src.x,src.y,x,y,reduced?0:t,'#b392ff')
   src={x,y}
  }
 }
 end()
}
function drawBlastOverlay(dt){
 if(blastAim){
  const b=blastAim
  for(const v of foes)if(live(v)&&nearBy(v,b,b.radius)){
   begin(v.x,v.y-14)
   for(let j=0;j<4;j++){c.rotate(PI/2);ln('#351120',5,6,-17,16,-17,16,-7);ln('#ffbe8a',2.5,6,-17,16,-17,16,-7)}
   end()
  }
  const scale=min(1.68,max(1,630/board.clientWidth))
  deckMark(min(960-113*scale,max(113*scale,b.x)),b.y>100?b.y-69:b.y+51,b.name+' · '+b.power,'#ffbb8a',scale)
 }
 for(const b of run.blasts){
  drawDetonation(b)
  if(b.kills>0&&b.kills<10&&b.age-b.delay<1.22&&!blastAim){
   begin(min(877,max(83,b.x)),max(35,b.y-38-(reducedMotion()?0:24*(b.age-b.delay))))
   c.textAlign='center';c.font='bold 20px sans-serif';c.lineWidth=5;c.strokeStyle='#170c24';c.fillStyle=cream
   const name=b.kills+'명 처치'
   c.strokeText(name,0,0);c.fillText(name,0,0)
   end()
  }
 }
 if(run.lastStrike){
  const banner=run.lastStrike
  banner.life-=dt
  if(banner.life<=0){run.lastStrike=null;return}
  const q=2.3-banner.life
  begin(480,67,0,min(1.6,max(1,640/board.clientWidth)))
  c.globalAlpha=sat(banner.life*3)
  const w=160
  const g=c.createLinearGradient(-w,0,w,0)
  for(const [x,col] of [[0,'#16091f00'],[.22,'#240c25f5'],[.78,'#240c25f5'],[1,'#16091f00']])g.addColorStop(x,col)
  c.fillStyle=g;c.fillRect(-w,-26,w*2,52)
  for(let s of [-1,1]){
   begin(0,0,0,s,1)
   for(const n of [-1,1])ln(gold,1,0,25*n,90,25*n,128,18*n,156,18*n)
   gem(116,0,7,gold,1.75)
   for(let k=0;k<4;k++)gem(130+k*10,8*sin(3*k+(reducedMotion()?0:4*q)),3,cream)
   end()
  }
  c.textAlign='center';c.fillStyle=cream;c.font='bold 24px sans-serif'
  c.fillText('최후의 일격!',-31,8)
  c.fillStyle=gold;c.font='bold 18px sans-serif';c.fillText(banner.burst.kills+' 처치',69,7)
  end()
 }
}
