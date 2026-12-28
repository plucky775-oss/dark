// The gallery and the battlefield share the same effect renderer.
// Keyframes are normalized, so slow motion also slows trails and secondary sparks.
const motifs=['',
 'leaf','speed','guard','bloom','vine','rock','wheel','burrow','wings','speed',
 'shell','spike','bubble','tide','shell','mist','ink','lantern','ghost','speed',
 'fire','fire','egg','torch','magma','gear','blast','shield','gear','rock',
 'bolt','bolt','levitate','cloud','sting','hive','bell','gear','clock','clock',
 'wind','wings','wind','updraft','cut','feather','sun','sun','feather','guard',
 'ice','snow','claw','ice','ice','moon','mist','coin','shadow','void',
 'vine','shield','bubble','ink','magma','fire','bolt','clock','wind','sun','ice','void',
 'rock','tide','fire','bolt','wind','ice']
motifs[99]='sun'
guardians.forEach((g,i)=>motifs[100+i]=motifs[g.boss])
const hues={leaf:'#94f977',speed:'#ffde7a',guard:'#ffee85',bloom:'#d789fc',vine:'#a1ff65',rock:'#ffc477',
 wheel:'#ffb36b',burrow:'#d9a566',wings:'#b9cbff',shell:'#73ffaa',spike:'#ff8064',bubble:'#75edff',tide:'#42caff',
 mist:'#a4bbff',ink:'#9758f5',lantern:'#7affd4',ghost:'#75e6ff',fire:'#ff6c26',egg:'#ffb23b',torch:'#ffad32',
 magma:'#ff5319',gear:'#ffcf63',blast:'#ff873c',shield:'#95c7ff',bolt:'#c587ff',levitate:'#6cbaff',cloud:'#7d9eff',sting:'#c06aff',
 hive:'#ffba38',bell:'#f4cb5e',clock:'#ffc05e',wind:'#73ffc8',updraft:'#ff7026',cut:'#7bffa2',feather:'#fff0c0',
 sun:'#ffdf6c',ice:'#94e5ff',snow:'#c7faff',claw:'#c3dcff',moon:'#cb97ff',coin:'#ffdf59',shadow:'#d897ff',void:'#ba71fc'}
function magicColor(id){return isTower(id)?tcols[id-79]:id>=73?hcols[heroIndex(id)]:id>60?soul(id):hues[motifs[id]]}
function traced(x,y,xx,yy,t,col,r=2){
 let z=sin(t)*11
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(.5*(x+xx)+z,.5*(y+yy)-26,xx,yy)
 paint(null,col+'89',r*3);paint(null,white,r*.64)
}
function glimmer(r,h,t,col,k=8){
 for(let j=0;j<k;j++){
  let q=t+TAU*j/k
  star(r*cos(q),h*sin(q),1.3+.8*sin(q*5+t*4),col,q)
 }
}
function crystalFan(t,col,r,k){
 for(let j=0;j<k;j++){
  let q=j*TAU/k,d=r*(.4+.5*t),h=r*(.49+.23*sin(j*8))*sin(PI*t)**.55
  begin(cos(q)*d,sin(q)*d*.36,.48*cos(q))
  poly(col+'de',-r*.071,2,r*.006,-h,r*.094,-h*.28,r*.036,3)
  poly(white,0,-h,-r*.06,-h*.19,0,0)
  ln(col,1,0,-h,r*.1,-h*.28,r*.036,3);end()
 }
}
function sigil(r,t,col,sides=6){
 begin(0,0,0,1,.38)
 el(0,0,r,r,col+'14',col+'a6',1.5)
 el(0,0,r*.91,r*.91,null,cream,.8)
 for(let k=0;k<sides;k++){
  let a=t+TAU*k/sides,b=a+TAU*2/sides
  ln(col+'ba',.8,r*.91*cos(a),r*.91*sin(a),r*.91*cos(b),r*.91*sin(b))
  gem(r*cos(a),r*sin(a),3,col,1.9)
 }
 end()
}
function vortex(r,t,p,col){
 for(let j=0;j<6;j++){
  let y=-r*(.11+j*.12),d=r*(.33+j*.122),a=t*6+j*2.34
  begin(.18*r*sin(a*.6),y,0,1,.29)
  c.beginPath();c.arc(0,0,d,a,a+4);paint(null,col+'94',6)
  c.beginPath();c.arc(0,0,d,a+.17,a+2.9);paint(null,'#eefff7',2)
  leaf(cos(a)*d,sin(a)*d,a,col,.28)
  end()
 }
}
function spellArt(b,preview=false){
 let {id,type,scale,x,y,sx,sy}=b,p=sat(1-b.life/b.span),t=p*1.1
 let motif=motifs[id],color=magicColor(id),large=id>60
 let r=(large?76:38)*scale,fade=sat((1-p)*2.15),q=1-(1-p)**3
 if(type==='heal')color='#65ffa9'
 if(type==='guard')color='#ffdb78'
 begin(x,y-5)
 c.globalAlpha=fade
 if(hypot(x-sx,y-sy)>22&&id!==76&&motif!=='updraft'){
  if(id===71||id===35)shock(sx-x,sy-y-25,0,-20,t,color)
  else traced(sx-x,sy-y-23,0,-17,t*8,color,large?2.3:1)
 }
 if(large)sigil(r*(.14+.86*q),t*(id===68?-2:1),color,id===72?9:6)
 else el(0,0,r*q,r*q*.39,null,color+'c7',2)
 begin();c.globalCompositeOperation='lighter'
 halo(0,-17,r*.92*sin(p*PI)+3,color,.41)
 if(type==='heal'){
  for(let k=0;k<3;k++){
   let dx=sin(k*11)*24,h=-p*54-k*8
   ln(cream,2.4,dx-4,h,dx+4,h);ln('#87ffac',2.4,dx,h-4,dx,h+4)
  }
 }else if(motif==='updraft'){
  // Two rising currents wrap around the unit being lifted.
  for(let k=0;k<2;k++){
   const a=k*PI+TAU*p
   const edge=[]
   c.beginPath()
   for(let j=0;j<=24;j++){
    const v=j/24,d=r*(.6+.45*v)*q,theta=a+v*3.1
    const px=d*cos(theta),py=d*.28*sin(theta)-r*(.19+1.07*p)*v
    c.lineTo(px,py)
    edge.push(px,py+scale*2.7*sin(PI*v))
   }
   for(let j=edge.length-2;j>=0;j-=2)c.lineTo(edge[j],edge[j+1])
   paint(grad('#ffda68','#ff581533',-r*p,0),null)
   for(let j=6;j<edge.length;j+=14){
    halo(edge[j],edge[j+1],scale*4,color,.56)
    el(edge[j],edge[j+1],scale*.45,scale*.67,cream,null)
   }
  }
 }else if(motif==='levitate'){
  for(let k=0;k<6;k++){
   const a=k*PI/3+p*.65
   shock(0,0,r*q*cos(a),r*q*.34*sin(a),t+k,color)
  }
 }else if(motif==='bolt'){
  let count=id===76&&type!=='strike'?5:2
  for(let k=0;k<count;k++){
   let dx=count>2?cos(k*2.51)*q*r*.82:0,dy=count>2?sin(k*2.51)*q*r*.32:0
   let height=(1.52+.2*sin(k))*r
   begin(dx,dy,0,1.35)
   shock(14*cos(k*11),-height,0,-8,t*2+k,color)
   shock(8,-height*.65,30*sin(k*4+2),-height*.22,t+k,white)
   star(0,-8,13*(1-p)+2,color,t);end()
  }
 }else if(motif==='ice'||motif==='snow'){
  crystalFan(p,color,r,large?12:6)
  for(let k=0;k<6;k++){
   begin(0,-r*.46,t+k*PI/3)
   let s=r*.57*sin(PI*p)
   ln(white,1,0,0,0,-s);ln(color,1.6,-s*.21,-s*.85,0,-s*.63,s*.21,-s*.85);end()
  }
 }else if(['wind','mist','cloud','shadow'].includes(motif)){
  vortex(r,t,p,color)
 }else if(['fire','torch','magma','blast'].includes(motif)){
  for(let j=0;j<7;j++){
   let a=j*2.44,h=(r*.4+r*.3*sin(j*3.65))*sin(PI*p)
   let dx=cos(a)*r*q*.77,dy=sin(a)*r*q*.3
   ln(color,2,dx,dy,dx+7*sin(a+t*4),dy-h)
   halo(dx,dy-h,5,color);star(dx,dy-h,2.6,cream,t)
  }
 }else if(['tide','bubble'].includes(motif)){
  for(let j=0;j<4;j++){
   begin(0,-j*7,.064*cos(t*6+j),1,.39)
   let z=r*(.21+.2*j+.155*sin(t*6+j))
   c.beginPath();c.arc(0,0,z,t*5+j,t*5+j+4.6);paint(null,color,7)
   c.beginPath();c.arc(0,0,z+2,t*5+j+.52,t*5+j+4.9);paint(null,'#eeffff',2.2)
   glimmer(z,z,t*2,color);end()
  }
 }else if(['clock','gear','wheel','bell'].includes(motif)){
  begin(0,-r*.67,t*(id===68||id===40?-3:2)*1.45)
  let d=(.3+.42*q)*r
  el(0,0,d,d,null,color,2);el(0,0,d*.89,d*.89,null,cream,.73)
  for(let j=0;j<12;j++){c.rotate(PI/6);ln(color,motif==='gear'?4:1.8,0,-d,0,-d*(motif==='gear'?1.2:.75))}
  ln(cream,1.7,0,-d*.74,0,0,d*.35,d*.21);end()
 }else if(['sun','guard','shield','shell','moon','void'].includes(motif)){
  let d=r*(.33+.41*q)
  begin(0,-d*.74,t)
  for(let j=0;j<8;j++){
   c.rotate(PI/4)
   gem(0,-d,2+1.9*sin(PI*p),color,motif==='sun'?4:1.5)
   if(motif==='void')shock(0,-d,0,-d*.36,t+j,color)
  }
  el(0,0,d*.78,d*.78,null,color,2.1);glimmer(d,d,t,color);end()
 }else if(['spike','cut','claw','sting','speed','burrow'].includes(motif)){
  for(let j=-2;j<=2;j++){
   let x0=r*(1.6*p-.94)+sin(j*32)*7
   ln(color,2.4,x0-r*.76,j*6-12,x0,j*6-(motif==='speed'?12:35))
  }
 }
 end()
 if(motif==='ink'){
  for(let j=-1;j<=1;j+=2){
   let h=sin(p*PI)*r*1.28
   c.beginPath();c.moveTo(27*j,0);c.bezierCurveTo(65*j,-h*.43,-23*j,-h*.68,23*j,-h)
   paint(null,'#321443',8);paint(null,'#ce83ff',2)
  }
 }
 if(motif==='rock'||motif==='magma'||motif==='burrow'){
  for(let j=0;j<8;j++){
   let a=j*2.33,dx=r*cos(a)*q*.78,dy=r*sin(a)*q*.31
   begin(dx,dy-sin(p*PI)*r*(.22+.3*abs(sin(j*23))),p*4+j)
   path('M-6 4L-5 -4 2 -7 7 -2 4 6Z',grad('#eed59c','#563020',-6,6),color,1)
   poly('#fff0cd',-5,-4,2,-7,5,-3);end()
  }
 }
 if(motif==='fire'||motif==='torch'||motif==='magma'){
  begin()
  for(let j=-4;j<=4;j++){
   let xx=r*j*.147,yy=sin(j*3.6)*r*.085-5
   wildfire(xx,yy,t*2+j+8,max(.001,sin(PI*p))*r*(.019+.007*cos(9*j)))
  }
  for(let j=0;j<22;j++){
   let a=(p*1.5+j*.39)%1,xx=r*(.62*sin(j*7)+.17*sin(a*6+j)),h=-a*r*(.51+.34*sin(j*32))
   ln('#ffba58',1.5,xx,h,xx-4*sin(j+t),h-6)
  }
  end()
 }
 if(id===73&&preview){
  for(let j=-2;j<=2;j++){
   let z=sin(PI*p)**.46
   begin(j*43,0,.11*j,z*1.9,z*2.6)
   path('M-13 1L-14 -23 -8 -33 3 -41 12 -28 13 1Z',grad('#fcd283','#4c2a27',-41,0),gold,1.1)
   poly('#f6e3a0',-13,-22,-8,-33,3,-41,-3,-24)
   poly('#462032',6,-25,12,-28,13,1,7,-7)
   gem(0,-15,4,cream,1.9);end()
  }
 }
 if(['guard','shield','shell'].includes(motif)){
  begin(0,-r*.62,0,r/44)
  path('M0 -16L15 -10Q16 9 0 18Q-16 9 -15 -10Z',grad(color,'#393366',-16,16),cream,1.4)
  gem(0,0,5,cream,1.94);end()
 }
 if(motif==='lantern'||motif==='egg'){
  el(0,-24,10,14,'#ffd781',white,1.3);star(0,-23,6,color,t)
 }
 if(motif==='ghost')el(0,-42*p,14,8,null,color,2)
 if(motif==='vine'){
  for(let j=0;j<5;j++){
   let h=sin(p*PI)*r*(.23+.26*abs(cos(j))),px=cos(j*2.4)*q*r*.82
   ln('#56402a',5,px,0,px-4,-h*.51,px+2,-h)
   ln('#ccff74',1.4,px-2,0,px-6,-h*.51,px,-h)
   leaf(px,-h,sin(j*4),'#8ef465',.5)
  }
 }
 let count=large?19:8
 for(let j=0;j<count;j++){
  let a=TAU*j/count+t,dx=r*.91*q*cos(a),dy=r*.37*q*sin(a)-p*(13+j%4*8)-4
  begin(dx,dy,t*4+j)
  if(['feather','leaf','bloom','wings'].includes(motif))leaf(0,0,0,j%2?color:cream,.25+p*.18)
  else if(motif==='updraft')el(0,0,1.4,2.6,'#ffce58',null)
  else if(motif==='coin')el(0,0,2+abs(cos(j+t*6))*2,5,'#ffab27',cream,.85)
  else if(['tide','bubble','ink','hive'].includes(motif))el(0,0,1.4+j%4,1.4+j%4,color+'77',white,.82)
  else if(j%3===0)star(0,0,large?3.6:2.6,color,t)
  else gem(0,0,large?2.4:1.7,color,1.73)
  end()
 }
 end()
}

function statusArt(e,t){
 let i=e.id,z=magicColor(i),r=e.boss?45:20,h=e.boss?40:19
 begin(e.x,e.y,0,bossSize(e))
 if(e.rankType==='captain'){
  el(0,1,25,8,'#ffae3329','#ffbd58',1.6)
  begin(0,-66+1.5*sin(t*4))
  poly('#ffbe4d',-11,-6,-5,-1,0,-10,5,-1,11,-6,8,4,-8,4)
  ln('#fff3b0',2,-7,5,7,5)
  star(0,-2,3,'#fffce8',t)
  end()
 }else if(e.rankType==='runner'){
  for(let j=0;j<3;j++){
   let x=-(11+7*sin(j+t*12))*e.face,y=-j*7-6
   ln('#ffbd48c9',1.8,x,y,x-e.face*(22-j*4),y+1)
  }
 }
 if(e.wet>0){
  el(0,0,r*1.1,r*.35,'#36baff44','#b7ffff',1)
  glimmer(r,r*.35,t*2,'#80ecff',4)
 }
 if(e.fire>0||e.ailments?.[10]||e.haste>0&&i===21){
  const n=e.ailments?.[10]?.stacks||1
  flame(-r*.62,-4,t,.67+.1*n)
  flame(r*.49,-7,t+.3,.39+.14*n)
  if(n===3)flame(1,-2,t+.66,.74)
  for(let j=0;j<4;j++){
   const q=(t*1.35+e.seed+j*.265)%1
   el((j%2?1:-1)*r*.55+sin(t*8+j)*6,-9-q*(h+22),1.65*(1-q),2.5*(1-q),'#ffe170',null)
  }
 }
 if(e.chill>0||e.freeze>0){
  const frozen=e.freeze>0
  el(0,1,r*1.16,r*.33,'#b4f7ff69','#82ecff',1.3)
  for(let k=-2;k<=2;k++){
   const x=r*.44*k,y=3-abs(k)*2,H=(frozen?2.35:.63)*h*(1-.15*abs(k))*(1+.09*sin(k*5))
   const tip=x*1.3
   poly(frozen?'#9bdeff8c':'#83dfffbc',x-6,y,tip-5,y-H*.69,tip,y-H,x+6,y-H*.58,x+8,y)
   ln('#cdfbff',1.4,x-6,y,tip-5,y-H*.69,tip,y-H,x+6,y-H*.58)
  }
  if(frozen){
   el(0,-h,r*1.05,1.21*h,'#70c8ff36','#afedffbd',1.6)
   star(-r*.64,-h*1.86,5,'#b9fdff',t)
  }
 }
 if(e.cracked>0){
  begin(r*.91,-h*1.8)
  path('M-6 -5L0 -7L6 -5V1L0 7L-6 1Z','#802c15','#ffcf72',1.4)
  ln('#fff6ab',1.9,1,-7,-2,0,2,0,-2,6)
  end()
 }
 if(e.shield>0||e.armored>0||e.sun||i===62&&e.on||i===72&&!e.phase||i===54&&e.first||e.rest>0){
  let col=e.shield>0?'#51deff':e.sun?'#ffd374':z
  el(0,-h,r*1.12,r*1.18,col+'29',col,1.32)
  glimmer(r,r*.84,t,col,5)
 }
 if(e.flying&&i!==33&&i!==44){
  for(let k of [-1,1]){
   begin(k*(r+2),-8,-k*.42,k*.8,.83)
   for(let j=0;j<3;j++)ln('#edfcffcb',1.6,0,j*4,9-2*j,j*4-3)
   end()
  }
 }
 if(e.haste>0||e.breeze>0||e.rush){
  for(let j=0;j<3;j++)ln(z+'a6',1.65,-13*e.face,-j*7-9,-e.face*(25+14*sin(j+t*8)),-j*7-7)
 }
 if(e.taunt>0||i===27){
  const p=1-(i===27?e.age/8:e.taunt/3)
  begin(0,-42)
  c.beginPath();c.arc(0,0,8,-PI/2,TAU*sat(p)-PI/2);paint(null,z,2.1)
  star(0,0,4+sin(11*t),z,t);end()
 }
 if(e.healing>0){
  for(let j=0;j<5;j++){
   let p=(t+j/5)%1,x=39*cos(j*7+t),y=-77*p
   ln('#77ff94',3,x-4,y,x+4,y);ln(white,2,x,y-4,x,y+4)
  }
 }
 if(e.stun>0)glimmer(r,r*.3,5*t,gold,5)
 if(i===70&&e.on){
  let [x,y]=pos(e.d+6,e.lane)
  begin(0,-31,atan2(y-e.y,x-e.x))
  for(let n=0;n<3;n++){c.beginPath();c.arc(0,0,54+n*3,-PI*.43,PI*.43);paint(null,n===1?'#fff9ae':'#f09b41',1.6)}
  end()
 }
 if(i===72)for(let j=-1;j<=1;j++)gem(j*13,-156,4.9,['#ba9bfa','#d858fe','#fc5444'][e.phase],1.45)
 if(i===67&&e.on)shock(-48,-43,47,-43,t,z)
 end()
}
function showCast(u){
 let {targets,left,duration,charge}=u.cast,z=magicColor(u.id),t=1-left/duration
 begin(u.x,u.y,0,bossSize(u))
 sigil(51+9*sin(PI*t),clock,z,7)
 halo(0,-37,40+23*t,z,.28+t*.31)
 if(u.id===68){
  begin(0,-79,-t*6)
  el(0,0,31,31,'#422d22bb',gold,2);clockHand(0,0,30,-t*15,-1);end()
 }
 end()
 if(charge||u.id===69){
  let length=charge?192:-144
  for(let k=0;k<9;k++){
   let d=u.d+length*k/8,[x,y]=pos(d,u.lane),[xx,yy]=pos(d+7,u.lane)
   begin(x,y,atan2(yy-y,xx-x));c.globalAlpha=.62+.36*sin(10*t-k*.61)
   ln('#190c23',6,-6,-7,4,0,-6,7);ln(charge?'#ff653e':'#77ffb1',3,-6,-7,4,0,-6,7)
   end()
  }
 }
 for(let a of targets){
  begin(a.x,a.y);sigil(33+6*sin(t*7),t*3,z,5)
  el(0,-23,28,28,'#120e2244',z,1.7);end()
  traced(u.x,u.y-47*bossSize(u),a.x,a.y-16,clock,z,1)
 }
}
function drawPowerGround(){
 for(let f of fields){
  let {x,y}=f
  if(f.id===73){
   let [xx,yy]=pos(f.d+3,f.lane)
   begin(x,y,atan2(yy-y,xx-x)+PI/2,1,.74)
   el(0,0,40,14,'#1a0d1cbf','#dd9f4e',2)
   for(let k=-2;k<=2;k++){
    let h=29-3*abs(k)
    begin(k*13,-1)
    path('M-7 0L-8 -18 -3 -26 6 -22 7 -2Z',grad('#ebcc8d','#493027',-26,0),'#2c1a21',1.6)
    ln(gold,1.3,-5,0,-5,-17,0,-22,5,-18);gem(0,-12,3.4,cream,1.4);end()
   }
   end()
  }else{
   let fire=f.id===75
   begin();c.globalAlpha=sat(f.life*3)
   for(let k=-6;k<=6;k++){
    let [ax,ay]=pos(f.d+k*(fire?12:10),f.lane)
    if(fire){
     halo(ax,ay-8,24,'#ff5815',.33);flame(ax,ay,clock+k,.73+.39*sin(clock*6+k))
    }else{
     el(ax,ay,15,10,'#78e5ff7c','#baffffc7',1)
     star(ax,ay,2+sin(clock+k),'#96e8ff',clock)
    }
   }
   end()
  }
 }
 for(let e of foes)for(let f of e.lines){
  if(f.hp<=0)continue
  begin();c.globalAlpha=.59
  traced(e.x,e.y-12,f.x,f.y-11,clock,magicColor(e.id),1)
  end()
 }
}
function eggArt(e){
 begin(e.x,e.y)
 flame(-9,2,clock,.61);flame(10,3,clock*.94,.48)
 el(0,-13,11,15,grad('#fffcd4','#e5680d',-28,0),gold,1.8)
 ln('#9b3313',2,-8,-16,-3,-11,1,-16,6,-10,9,-15)
 c.beginPath();c.arc(0,-13,18,-PI/2,TAU*sat(e.egg/3)-PI/2);paint(null,cream,2)
 end()
}
function foundationArt(){
 for(const p of towerList())fieldPiece('garrison',0,p.x,p.y,59,54)
 if(anchor){
  const {id,x,y,problem}=anchor,r=range(anchor)
  const col=problem?'#ff7460':'#78ffcf'
  begin(x,y)
  el(0,0,r,r,col+'22','#051524aa',4)
  c.setLineDash([11,5]);c.lineDashOffset=-fieldTime*15
  el(0,0,r,r,null,col,2.4);c.setLineDash([])
  el(0,0,29,21,col+'38',col,2.2)
  if(problem){ln(col,4,-9,-9,9,9);ln(col,4,9,-9,-9,9)}
  else{
   glimmer(30,21,fieldTime,col)
   c.globalAlpha=.66
   unit(id,0,0,isHero(id)?.77:turretSize(anchor),fieldTime,0,0,-1,-1,-.35)
  }
  end()
 }
 if(castHero&&cursor){
  let {point,distance}=groundAt(cursor)
  let r=({73:26,75:72,77:120})[castHero.id]||96
  let col=distance<=62&&nearBy(point,castHero,range(castHero)+2)?magicColor(castHero.id):'#ee5454'
  el(point.x,point.y,r,r,col+'27',col,2)
  traced(castHero.x,castHero.y-20,point.x,point.y,fieldTime,col)
 }
}
