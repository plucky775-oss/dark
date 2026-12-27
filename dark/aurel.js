// Aurel's equipment atlas has irregular, individually anchored pieces.
// Source rectangles and attachment pivots use absolute 1536 × 1024 coordinates.
const solarKit={
 cuirass:[55,8,331,623,220,93],
 crest:[488,564,413,404,708,829],
 cloak:[417,5,550,637,914,72],
 guard:[63,629,326,390,210,743],
 greave:[977,164,204,603,1040,704],
 bracer:[1181,294,156,444,1266,681],
 lance:[1352,3,182,1016,1445,563]
}
function solarPart(name,x,y,width,height){
 const [sx,sy,w,h,cx,cy]=solarKit[name]
 const kx=width/w,ky=height?height/h:kx
 begin(x,y,0,kx,ky)
 c.translate(-cx,-cy)
 // Two tips of the helmet sit in the otherwise empty corners of the cloak.
 if(name==='cloak'||name==='crest'){
  c.beginPath()
  const cape=name==='cloak'
  if(cape){c.moveTo(417,5);c.lineTo(967,5)}
  for(let [x,y] of [[967,548],[841,554],[816,588],[585,600],[570,562],[541,565],[491,642],[417,642]])c.lineTo(x,y)
  if(!cape){c.lineTo(417,969);c.lineTo(967,969)}
  c.closePath();c.clip()
 }
 c.drawImage(sheets.sunKnight,sx,sy,w,h,sx,sy,w,h)
 end()
}
function solarCorona(t,cast,close){
 // Dark disk and fine rays reflect the eclipse in the painted portrait.
 const r=12.65+cast*1.15
 halo(0,0,24+cast*10,'#ff851c',.70)
 const disk=c.createRadialGradient(0,0,2,0,0,r)
 disk.addColorStop(0,'#170f26');disk.addColorStop(.8,'#310f25')
 disk.addColorStop(.945,'#7c3210');disk.addColorStop(1,'#ffc748')
 el(0,0,r,r,disk,'#fff4be',close?.49:.92)
 if(close)el(0,0,r+.45,r+.45,null,'#ffb23d9e',.29)
 const count=close?48:16
 for(let j=0;j<count;j++){
  const major=j%(count/4)===0
  const h=r+(major?9.3:1.4+3.1*(.5+.5*sin(j*71.7+t*1.4)))+cast*3
  begin(0,0,TAU*j/count)
  const w=major?.38:close?.14:.24
  poly(major?'#fff7c5':'#ffe58dbc',-w,-r,0,-h,w,-r)
  if(major&&j!==count/2)star(0,-r-4.2,1.38+.22*sin(t*3),gold,0)
  end()
 }
}
// A sleeve or thigh behind the overlapping plate armor. The gold binding
// follows the axis of the bone rather than the screen vertical.
function sunMail(sx,sy,ex,ey,w){
 const d=hypot(ex-sx,ey-sy)
 begin(sx,sy,atan2(sx-ex,ey-sy))
 const g=c.createLinearGradient(-w*.5,0,w*.5,0)
 for(const [v,col] of [[0,'#301629'],[.21,'#754053'],[.54,'#381631'],[.76,'#4f2344'],[1,'#281728']])g.addColorStop(v,col)
 ln('#392033',w+.7,0,0,0,d)
 ln(g,w,0,0,0,d)
 for(let j=0;j<3;j++){
  const y=d*.26+j*d*.19
  ln('#ac6b27',.72,-w*.47,y,0,y+.9,w*.47,y)
  ln('#ffe3a2',.21,-w*.44,y-.22,0,y+.58,w*.44,y-.22)
 }
 end()
}
function drawAurel(t,p,move,wind,thrust,fast,u=-1){
 const stepIn=accentBeat(u,.14,.375,.65),brace=accentBeat(u,.42,.555,.93)
 const gait=humanGait(6,p,move,fast)
 const near=abs(c.getTransform().a)>1.85
 if(!near)c.imageSmoothingQuality='medium'
 const breath=sin(2.55*t),step=gait.swing
 const x=thrust*5.2-wind*3.5+gait.shift+3.4*stepIn-1.8*brace
 const bob=gait.bob+wind*2.4+thrust*1.2+2.2*brace
 const y=-72+bob+.56*breath*(1-.72*move)
 const lean=gait.lean+.11*thrust-.056*wind+.012*sin(2.55*t-.45)
 const headY=-10.24+.14*breath
 if(near)rune(6,t,thrust,true)
 halo(x,-49,54,'#ffbd55',.21+.028*breath)
 angelWings(6,x-3,y+8,t,move,wind,thrust)
 // The lining shelters the back leg and follows the heavier outer fold.
 begin(x+6,y+1,-.54+.042*sin(2.55*t-1.55)+.24*move+.11*thrust,.72,1)
 solarPart('cloak',0,0,55,60)
 end()
 begin(x-4,y+.1,-.135+.31*move+.047*sin(t*2.55-1)+.16*thrust)
 solarPart('cloak',0,0,61,69)
 end()
 function leg(side){
  const hy=-45+bob
  const pose=humanLeg(gait,side,x*.55+side*5.4,hy,side*(11.1+3*thrust),wind)
  sunMail(pose.hx,hy,pose.kx,pose.ky,9.2)
  humanBoot(pose,()=>solarPart('greave',0,0,13.2,33.6))
 }
 leg(1);leg(-1)
 begin(x,y,lean)
 begin(-.45,headY-2)
 solarCorona(t,thrust,near)
 end()
 // The far hand stays locked to the shaft. The near arm counterbalances.
 const angle=.129+.021*sin(t*2.55-.32)+move*.163-.405*wind+1.251*thrust+.14*brace
 const handX=24.3+humanSteps[6].farArm*step-9.2*wind+13.2*thrust-4*brace
 const handY=15.1-.5*breath-1.6*move+.65*step-.55*step*step-5.2*wind-11.25*thrust
 function elbow(sx,sy,fx,fy,dir){
  const vx=fx-sx,vy=fy-sy,d=max(1,hypot(vx,vy))
  const bend=Math.sqrt(max(0,13.9**2-d*d/4))*dir
  return [(sx+fx)/2-vy/d*bend,(sy+fy)/2+vx/d*bend]
 }
 function forearm(ex,ey,fx,fy){
  const reach=hypot(ex-fx,ey-fy)
  begin(fx,fy,atan2(ex-fx,fy-ey))
  solarPart('bracer',0,0,9.25,reach*1.4)
  end()
 }
 const shoulder=1.6*gait.turn
 const [ex,ey]=elbow(12-shoulder,3,handX,handY,1)
 sunMail(12-shoulder,3,ex,ey,7.5)
 begin(13-shoulder,1,-.04-.11*thrust,-.91,.91)
 solarPart('guard',0,0,19,19.65)
 end()
 // A dark mail coif closes the gap between the bevor and the collar.
 path('M-4 -10L4 -10 4.3 -2.3 1 .2 -5 -2Z',grad('#1c0f1b','#733827',-9,0),'#4a260e',.65)
 solarPart('cuirass',0,0,28.3,50.5)
 // The helmet rests on the raised collar, independent of torso tilt.
 begin(.58,headY,-lean*.67+.041*thrust+.019*breath)
 solarPart('crest',0,0,24.55,23.75)
 if(near){
  star(3.41,-4.12,.88+.45*breath+.85*wind,cream,t*.3)
  halo(1.2,-.48,2.6,'#ff8a17',.4+.29*thrust)
 }
 end()
 const leftX=-17+humanSteps[6].nearArm*step-8.3*thrust+9.5*wind
 const leftY=28.4-2.4*step*step-.5*step-10.1*wind-5.65*thrust
 const [lx,ly]=elbow(-13+shoulder,3,leftX,leftY,1)
 sunMail(-13+shoulder,3,lx,ly,8.3)
 forearm(lx,ly,leftX,leftY)
 begin(-13.2+shoulder,.1,-.02+.067*step+.11*wind-.08*thrust)
 solarPart('guard',0,0,21.3,21.7)
 end()
 const shine=max(0,sin(2.55*t+.8))**7
 halo(4.1,6.24,6+thrust*8,'#ffba33',.26+.28*thrust)
 star(4.1,6.24,.62+1.08*shine+1.5*wind,cream,t*.34)
 // A straight lance with a rotating wrist, a separate grip and a fixed tip.
 begin(handX,handY,angle)
 halo(0,-26.5,12+8*thrust,'#ffb419',.32+.36*wind)
 solarPart('lance',0,0,17.5,96)
 star(0,-26.36,1.14+.57*breath+1.6*thrust,cream,.15*t)
 if(thrust>.02){
  halo(0,-52,11*thrust,'#ff9b13',.62)
  star(0,-52,4.8*thrust,cream,.7*t)
 }
 end()
 forearm(ex,ey,handX,handY)
 end()
 motes(6,t,thrust,near)
 angelRing(6,x-lean*headY,y+headY-22.5,t,wind,thrust)
}
