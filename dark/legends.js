// The six elemental heroes use articulated armor rigs. The portrait and equipment atlases have 512px cells.
// Pivots are specified in each asset's pixel space so its shape stays rigid.
function sprite(key,i,x,y,w,h=w,cx=256,cy=256,left=0,right=512){
 const im=sheets[key]
 if(!im?.naturalWidth)return
 const sx=i%3*512+left,sy=(i/3|0)*512
 c.drawImage(im,sx,sy,right-left,512,x+(left-cx)*w/512,y-cy*h/512,(right-left)*w/512,h)
}
function star(x,y,r,col,t){
 begin(x,y,t);halo(0,0,r*2.2,col,.8);poly(white,0,-r,.18*r,-.2*r,r,0,.18*r,.2*r,0,r,-.18*r,.2*r,-r,0,-.18*r,-.2*r);end()
}
function shock(x,y,xx,yy,t,col){
 let pts=[]
 for(let k=0;k<=10;k++){
  let n=k/10,d=sin(n*PI)
  pts.push(x+(xx-x)*n+d*3*sin(k*21+t*29),y+(yy-y)*n+d*4*cos(k*16+t*34))
 }
 ln(col,1.25,...pts);ln('#fff6ff',.36,...pts)
}
function rune(i,t,a,near){
 const col=hcols[i]
 if(!near)return
 begin(0,0,0,1,.236)
 c.globalCompositeOperation='lighter'
 c.globalAlpha=.38+.12*sin(3*t)+a*.35
 for(let r of [34,37,44])el(0,0,r,r,null,col,.35)
 for(let k=0;k<24;k++){
  begin(0,0,t*.1+k*PI/12)
  if(k%3==0){path('M0 -46L-2 -40 0 -35 2 -40Z',null,col,.5);gem(0,-40,1.4,cream)}
  else ln(col,.52,-1,-39,0,-42,1,-40)
  end()
 }
 end()
}
function motes(i,t,attack,near){
 let col=hcols[i]
 c.save();c.globalCompositeOperation='lighter'
 for(let k=0;k<(near?28:6);k++){
  let f=(k*.413+t*(.28+.05*(k%4)))%1,q=k*19.43+t*.32
  let x=(34+9*sin(k)+attack*8)*cos(q)+4*sin(k+f*6),y=-5-78*f
  c.globalAlpha=sin(f*PI)*.76
  if(i===1)el(x,y,1.3,1.3,null,col,.26)
  else if(i===4){begin(x,y,k+t*2);path('M0 -2Q2 0 0 2Q-2 0 0 -2','#92ffb2',null);end()}
  else if(i===0){begin(x,y,q);gem(0,0,1.6,col);end()}
  else if(i===5){for(let j=0;j<3;j++)ln('#cff9ff',.28,x-1.35*cos(j*PI/3),y-1.35*sin(j*PI/3),x+1.35*cos(j*PI/3),y+1.35*sin(j*PI/3))}
  else {halo(x,y,2.6,col);el(x,y,.38,.88,cream,null)}
 }
 end()
}
// Two independently swinging sections follow the head with different lag.
function locks(i,t,move,a){
 const row=[1,2,4].indexOf(i)
 if(row<0||!sheets.locks.naturalWidth)return
 let top=[25,433,831][row],bottom=[426,829,1254][row]
 for(let j=0;j<2;j++){
  let length=(i==2?49:45)-7*j
  begin(-3,i==2?-4:0,(i==2?-.4:-.81)+.22*j+.114*sin(3*t-j*.9)+move*.2+a*.17)
  c.drawImage(sheets.locks,0,top,1254,bottom-top,-length*.961,-length*.107,length,length*.335)
  end()
 }
}
// Tapered, joint-aligned upper armor between two pivots; the metal inset
// uses a short segment of the matching gauntlet as a continuous inset.
function plate(i,x,y,xx,yy,w,tone){
 const d=hypot(xx-x,yy-y)
 begin(x,y,atan2(x-xx,yy-y))
 let g=c.createLinearGradient(-w*.5,0,w*.5,0)
 g.addColorStop(0,shade(tone,-38));g.addColorStop(.6,shade(tone,35));g.addColorStop(1,shade(tone,-24))
 ln(g,w,0,0,0,d)
 let ax=[395,381,392,395,378,393][i],sx=512*(i%3)+ax,sy=(i/3|0)*512
 c.drawImage(sheets.boots,sx-67,sy+102,134,224,-w*.55,-w*.14,w*1.1,d+w*.45)
 ln(i==5?steel:'#c68f5a',.52,-w*.46,d-w*.36,0,d-w*.2,w*.44,d-w*.37)
 end()
}
// The scapula is the origin for the upper wing. The smaller flight feathers
// follow the leading edge after a delay, like a folding fan. Each row specifies
// the primary feather atlas, span, resting elevation and shoulder cadence.
const angelPlumes=[
 [6,56,.10,1.94],[10,52,.085,2.36],[6,55,.04,2.72],
 [10,54,.02,2.61],[6,53,.08,2.47],[10,55,.035,2.12],
 [6,61,.13,1.86],[10,43,.37,2.70],[6,46,.36,2.29],
 [10,49,.06,2.33],[6,51,.09,1.95],[10,48,.08,2.20],[6,54,.05,1.89]
]
function angelWings(idx,x,y,t,m,wind,cast){
 if(!sheets.plumes?.naturalWidth)return
 const [tile,span,rest,hz]=angelPlumes[idx]
 const field=abs(c.getTransform().a)<2
 const phase=t*hz+idx*.74
 const col=hcols[idx]
 const base=sin(phase)*.084+.052*m*cos(t*5.1)-.17*wind+.145*cast
 const s=(field?.84:1)*(1+cast*.085-wind*.06)
 begin(x,y,0,s)
 for(let side of [1,-1]){
  const far=side>0
  const scale=span*(far?.87:1)
  const angle=rest+base+(far?.045:-.09)
  begin(0,0)
  if(far)c.globalAlpha*=.91
  const root=side*(idx>=7?5:7)
  if(!field)halo(root+side*scale*.62,3-scale*.27,scale*.66,col,.2+cast*.17)
  // The lower fan and the primaries share the same shoulder pivot.
  pinion(tile,side,root,6,angle-.69+.09*sin(phase-.86)-.15*wind,scale*.79)
  pinion(tile,side,root,3,angle,scale)
  if(!field||cast>.15){
   const theta=angle+.53
   const tx=root+side*scale*.92*cos(theta),ty=3-scale*.91*sin(theta)
   const shine=max(0,sin(phase*1.1+side*.7))**6
   halo(tx,ty,12,col,.29+cast*.44)
   if(shine>.15||cast>.15)star(tx,ty,(1.9*shine+2.6*cast),cream,t*.3)
  }
  end()
 }
 end()
}
// Always a horizontal ring above the head. It stays separate from the gold
// diamond used to signal a charged ultimate. The tilted rim catches starlight.
function angelRing(idx,x,top,t,wind,cast){
 const col=hcols[idx],field=abs(c.getTransform().a)<2
 const phase=t*2.33+.71*idx
 const radius=(idx>=7?13.4:idx===6?14:11.5)*(1+.13*cast)
 begin(x,top+.8*sin(phase)-.6*wind-1.2*cast,.03*sin(phase*.58))
 begin(0,0,0,1,.57);halo(0,0,radius*1.88,col,.44+cast*.19);end()
 const rise=radius*(.197+.03*sin(phase*.67))
 el(0,.25,radius,rise,null,'#653512',field?3.65:2.56)
 el(0,0,radius,rise,null,'#ffbf45',field?2.87:2.02)
 el(0,-.25,radius-.18,rise-.22,null,'#fffece',field?1.56:1.1)
 if(!field){
  el(0,.2,radius+1.65,rise+.92,null,'#ffe292bd',.27)
  for(let k of [-1,1]){
   const q=phase*.66+(k<0?PI:0)
   const px=(radius+1.3)*cos(q),py=(rise+.85)*sin(q)
   star(px,py,k===1?2.32:1.27,'#ffda79',.17)
  }
 }
 star(-radius*.81,-rise*.59,field?3:2.13+.42*sin(phase),cream,.12)
 end()
}
// The liberated guardians retain their original limbs. Only their enemy
// forms equip the campaign monster atlas.
function guardianRoots(x,y,lean,p,m,a){
 const root=limbSkin(4,'')
 for(const k of [1,-1]){
  const q=p+(k>0?0:PI),lift=max(0,sin(q))**2*m
  const hx=x-15*sin(lean)+k*17*.64,hy=y+15+sin(lean)*17*k*.6-1
  const px=k*(17*(1-m*.24)+a*2.3)+9*stride(q)*m
  const py=-lift*6-(k>0?1.35:0)
  plantedShade(px+1,0,12,lift)
  begin()
  if(k>0)c.globalAlpha*=.96
  pinnedLimb(root,[47,11],[47,95],hx,hy-5,px,py,38)
  pinnedLimb(root,[48,10],[48,95],hx-k*2,hy-8,px+9*k,py+1,21*k)
  end()
 }
}
function guardianBranch(k,p,m,b,w,a){
 const span=1.32,sx=k*span*14
 const hx=k*19*span-k*stride(p)*m*6+(k>0?1:.3)*a*12-5*w-k*3
 const hy=17+b*1.2+cos(p)*m*k*2-(k>0?8:4)*w-a*(k>0?11:3)+2-w*6
 const ex=(sx+hx)/2+k*5-4*a,ey=(1+hy)/2+5
 plate(0,sx,1,ex,ey,8*span,'#423046')
 plate(0,ex,ey,hx,hy,6.6*span,'#433143')
 begin(hx,hy,-k*.22+w*.36-a*.55)
 bit('arsenal',8,0,0,36,39,.52,.64)
 end()
}
const guardianLegs={
 70:[1,[42,12],[62,96],26,16,6],71:[3,[42,10],[63,96],18,16,7]
}
function guardianHaunch(i,x,y,kneeX,kneeY,width,back,paw){
 const art=paintedPart('muscle'+i,112,156,()=>{
  c.scale(1.12,1.56)
  const ink=i===71?'#7996bc':'#715150'
  const outline=new Path2D('M16 8Q68 -13 87 21Q96 36 79 63L73 91Q49 107 26 89L9 50Q4 25 16 8')
  c.clip(outline)
  c.fillStyle=grad(ink,'#281625',3,96)
  c.fill(outline)
  c.drawImage(paw,-32,-2,164,161)
 })
 const w=width*(back?.79:.66)
 begin(x,y,atan2(x-kneeX,kneeY-y))
 c.drawImage(art,-w/2,-w*.35,w,hypot(x-kneeX,y-kneeY)+w*.72)
 end()
}
function guardianTalons(side,q,m,w,a){
 const ink='#af7542',shell='#edbf72',x=side*9
 const flex=sin(q-.68+side*.22)*1.1
 const footX=x-2.6*m+flex+4*a
 const footY=27+flex*.45+4*a-2.3*w-1.3*m
 const thighX=x-1.5,thighY=footY-6
 const r=2.1,d=hypot(x-thighX,10-thighY)
 begin(x,10,atan2(x-thighX,thighY-10))
 const g=c.createLinearGradient(-r,0,r,0)
 g.addColorStop(0,shade(ink,-26));g.addColorStop(.37,shade(ink,23));g.addColorStop(1,shade(ink,-48))
 ln('#130f24',r*1.86,0,0,0,d)
 ln(g,r*1.66,0,0,0,d)
 end()
 begin(thighX,thighY,atan2(thighX-footX,footY-thighY))
 path('M-2 -1 Q0 -2 2 0L1 6 -1 6Z',grad(shell,ink,0,6),'#251928',.55)
 for(let j=1;j<5;j++)ln(shell,.36,-1.42+j*.12,j-.5,0,j,1.43-j*.11,j-.55)
 end()
 begin(footX,footY,-.23+.2*side-.32*a+flex*.07)
 for(let j=-1;j<=1;j++){
  begin(j*1.2,0,-j*(.36+.22*a))
  path('M-1 -1 Q1.8 -1 1.5 1.6 L.6 2.9 -1 2Z',grad(shell,ink,-1,2),'#231323',.52)
  path('M-.9 2L1.4 1.7Q2.5 3.7 .2 5.3Q1 3.6 -.9 2Z',grad(cream,'#796479',1,5),'#201526',.42)
  end()
 }
 end()
}
// Guardian heroes keep their species' own wings, horns and body motion.
// Additional ivory feathers are rooted behind the creature, never its boss.
function guardianPose(i,t,p,m,w,a){
 const b=sin(t*(2.1+i%6*.22)+i*.61)
 if(i===67||i===68){
  const ray=i===67,q=t*(ray?4.2:4.5)+.45*m
  const y=-46+(ray?5:4)*sin(q-.9)+2.8*b-8*w+11*a
  const x=sin(t*2.4)*1.5+12*a-4*w
  return [x,y-4,x+(ray?6:3),y-(ray?39:47)]
 }
 if(i===69){
  const x=9+10*a-5*w,y=-53+4*b-9*w+2*a
  return [x-7,y+4,x+3,y-36]
 }
 if(i===61){
  const x=1.15*sin(p)*m-3*w+6*a,y=-47+.92*b-1.55*abs(sin(p))*m+3*w+1.5*a
  return [x,y,x+6,y-39]
 }
 const lion=i===70
 const y=(lion?-31:-34)-m*(lion?1.55:2.7)*abs(sin(p-.52))+.86*b+w*3-a*3
 const x=-8-w*3+a*6
 return [x+8,y-5,x+(lion?22:24)+6*a,y-(lion?58:47)+2*b+4*w-3*a]
}
// One cycle starts with the far heel landing. Rates are steps per second.
// Heel, toe and sole are offsets from each painted boot's ankle pivot.
const humanSteps=[
 {rate:1.58,step:25,reach:36.5,lane:4,axis:0.052,heel:-1.5,toe:9.4,sole:3.9,nearArm:6.4,farArm:-2.4}, // Baron
 {rate:1.79,step:29,reach:43,lane:3,axis:0.027,heel:-1.7,toe:7.5,sole:4.6,nearArm:8.1,farArm:-2.1}, // Sera
 {rate:1.74,step:30,reach:43,lane:3,axis:0.024,heel:-1.9,toe:8.4,sole:4.6,nearArm:4.5,farArm:-6.8}, // Igna
 {rate:1.94,step:31,reach:43,lane:3,axis:0.047,heel:-1.4,toe:8.5,sole:4.7,nearArm:8.6,farArm:-6.5}, // Ren
 {rate:1.84,step:30,reach:43,lane:3,axis:0,heel:-1.9,toe:8.1,sole:4.7,nearArm:3.6,farArm:3.6},  // Arin
 {rate:1.68,step:29,reach:43,lane:3.6,axis:0.017,heel:-2.4,toe:9.9,sole:4.8,nearArm:4.2,farArm:0},    // Seolhwi
 {rate:1.69,step:29,reach:43,lane:2.6,axis:0.049,heel:-0.2,toe:8.6,sole:3.3,nearArm:7.5,farArm:-1.9}  // Aurel
]
const humanFieldStride=i=>i===0?46:50
// Original pose keys at 5% of a stride. Timing informed by Fukuchi et al.
// (PeerJ 2018, doi:10.7717/peerj.4640). Hold the rear leg straight through
// opposite heel strike for a clear silhouette, then fold it for the pass.
// Knees are in degrees of flexion, boots in degrees toe-down.
const walkKeys={
 knee:[3,9,15,16,12,7,3,0,0,0,0,12,30,47,59,61,53,39,21,6,3],
 boot:[-17,-7,-1,0,0,0,0,.8,2,5,11,20,36,50,48,37,23,8,-5,-15,-17],
 // World travel relative to one footprint. Stays zero until toe-off.
 recover:[0,0,0,0,0,0,0,0,0,0,0,0,0,.003,.075,.222,.39,.594,.797,.951,1]
}
const dashKeys={
 knee:[6,14,22,24,20,13,6,2,0,0,0,23,53,74,80,72,55,34,17,8,6],
 boot:[-12,-3,0,0,0,0,1,5,12,22,34,48,55,52,43,32,17,5,-4,-10,-12],
 recover:[0,0,0,0,0,0,0,0,0,0,.008,.047,.116,.21,.33,.48,.65,.8,.917,.98,1]
}
// Monotone cubic slopes prevent knee hyperextension at straight poses.
// The two end keys match the next footfall in both position and velocity.
function gaitCurve(values,q){
 const f=q*20,j=Math.floor(f),t=f-j
 const a=values[j],b=values[j+1],delta=b-a
 if(delta===0)return a
 const slope=d=>d*delta>0?2*d*delta/(d+delta):0
 const prev=j?values[j-1]:a,after=j<19?values[j+2]:b
 return a+stepEase(t)*delta+t*(1-t)*((1-t)*slope(a-prev)-t*slope(after-b))
}
// Constrain the stance foot to the floor at the heel, sole and then toe.
// Solve the knee from the angle between the two links, independent of how
// far apart the hips are drawn. A zero bend is exactly collinear.
function plantedLeg(p,side,hx,hy,spec,fast=false){
 const q=(p/TAU+(side===1?0:.5))%1
 const keys=fast?dashKeys:walkKeys
 const {step,heel,toe,sole,lane,reach}=spec
 const roll=gaitCurve(keys.boot,q)*PI/180
 const pivot=roll<0?heel:toe
 const track=2*step*((fast?.235:.255)-q+gaitCurve(keys.recover,q))
 const ax=side*lane+track+pivot*(1-cos(roll))+sole*sin(roll)
 const floor=-pivot*sin(roll)-sole*cos(roll)
 const half=gaitCurve(keys.knee,q)*PI/360
 const swing=sat((q-(fast?.45:.6))/(fast?.55:.4))
 const dx=ax-hx
 // Give the recovering heel room to rise behind the knee. Keep a small
 // toe clearance as the shin comes forward and brakes before landing.
 const extension=reach*cos(half)
 const arc=sin(PI*swing)**2
 const natural=floor-hy-Math.sqrt(max(0,extension*extension-dx*dx))
 const lift=arc*(fast?4.2:2.25)*(reach/43)*(1+.42*cos(PI*swing))
 const ay=floor-max(lift,natural*stepEase(swing/.22)*stepEase((1-swing)/.27))
 const dy=ay-hy,bend=.5*Math.tan(half)
 const kx=hx+.5*dx+dy*bend,ky=hy+.5*dy-dx*bend
 return {hx,kx,ky,ax,ay,shin:atan2(kx-ax,ay-ky),foot:roll}
}
function humanGait(i,p,move,fast){
 const heavy=i===0||i===6
 // Pelvis turns toward the leading thigh. The shoulders and hands follow
 // the opposite leg with a slight delay, keeping the head over the support.
 const load=cos(2*p-.56),turn=move*cos(p-.16)
 return {
  i,p,move,fast,turn,
  bob:move*(fast?1.85+1.7*load:(heavy?.96:1.24)*load),
  lean:move*((fast?.105:.037)+.009*sin(2*p-.5))+.01*turn,
  shift:move*((fast?2.8:1.1)+.65*sin(2*p-.23))-.48*turn,
  swing:move*cos(p-.34)*(fast?1.13:1)
 }
}
function humanLeg(gait,side,hx,hy,restX,wind){
 const {i,p,move,fast,turn}=gait
 const solar=i===6,restY=solar?-3.5:-4
 const restKnee=solar?.55*restX+.45*hx+1+wind*2.55:.54*restX+.46*hx+2.2+wind*2
 const restHeight=solar?.53*hy+.47*restY:.51*hy+.49*restY
 const restAngle=atan2(restKnee-restX,restY-restHeight)*(solar?.8:.67)
 const rest={hx,kx:restKnee,ky:restHeight,ax:restX,ay:restY,shin:restAngle,foot:restAngle}
 if(!move)return rest
 const spec=humanSteps[i]
 const pelvis=hx-side*(i===0?3.7:3)-gait.shift*.64+side*1.35*turn
 const pose=plantedLeg(p,side,pelvis,hy,fast?{...spec,step:humanFieldStride(i)}:spec,fast)
 // Align the painted knee joint rather than the center of the atlas cell.
 pose.shin-=spec.axis
 if(move<1)for(const k in pose)pose[k]=rest[k]+move*(pose[k]-rest[k])
 return pose
}
// The overlapping cuff hides the ankle joint. Keep both pieces rigid and
// draw the original uncut greave when the hero is standing or attacking.
function humanBoot({ax,ay,shin,foot},draw){
 begin(ax,ay,shin)
 if(shin===foot){draw();end();return}
 c.beginPath();c.rect(-16,-36,32,35.6);c.clip();draw()
 end()
 begin(ax,ay,foot)
 c.beginPath();c.rect(-16,-2.7,32,10);c.clip();draw()
 end()
}
// Seolhwi's painted gorget includes an opaque lining. Seat the neck
// inside its silver rim, with the nape and throat following the head.
function seolhwiNeck(y,tilt){
 const dx=-5*sin(tilt),top=y+4.1
 const skin=c.createLinearGradient(-3.6,-7,2.3,-8.3)
 skin.addColorStop(0,'#785267')
 skin.addColorStop(.38,'#af7474')
 skin.addColorStop(.8,'#edb8a5')
 skin.addColorStop(1,'#ffe2d0')
 begin()
 c.beginPath()
 c.moveTo(-3.16+dx,top)
 c.bezierCurveTo(-2.9+dx,-8.45,-2.43,-7.39,-3.13,-6.37)
 c.quadraticCurveTo(-1.8,-5.61,.93,-5.25)
 c.lineTo(1.26,-4.53)
 c.lineTo(2.46,-5.34)
 c.bezierCurveTo(1.92,-6.94,1.74+dx,-8.5,2.12+dx,top)
 c.closePath()
 paint(skin,'#653948',.2)
 c.clip()
 // Cool shadow under the jaw and reflected light from the silver rim.
 const shadow=c.createLinearGradient(-.5,y+5.5,-1.36,y+7.75)
 shadow.addColorStop(0,'#4d273cdb')
 shadow.addColorStop(1,'#79394100')
 c.fillStyle=shadow;c.fillRect(-5,top,10,8)
 path('M-2.73 -9.4 Q-1.61 -6.8 .43 -5.14 Q-2.04 -6.55 -2.73 -9.4','#ffccb34d',null)
 path('M1.65 -8.18 Q1.77 -6.18 2.33 -5.43 L1.84 -5.4Z','#ffe3cd9c',null)
 ln('#d2d7f096',.18,-2.98,-6.42,-1.55,-5.91,.93,-5.35)
 end()
}
function hero(id,t,p,move,wind,a,fast,u=-1){
 const i=id-73,col=hcols[heroIndex(id)],heavy=i==0,knight=i==5
 const near=c.getTransform().a**2>3.5
 const cloth=['#572415','#3c52a3','#561027','#461477','#0a5942','#233774'][i]
 const gait=humanGait(i,p,move,fast)
 // Hips lead the weapon, shoulders follow, then the elbow absorbs the recoil.
 const drive=accentBeat(u,.18,.375,.74),settle=accentBeat(u,.47,.66,.97)
 const cut=accentBeat(u,.34,.525,.84),loose=accentBeat(u,.37,.465,.76)
 const breath=sin(t*3+i*.62)
 const bob=.78*breath*(1-.72*move)+gait.bob+wind*(heavy?4:2.1)+a*1.5+
  [2.6*drive,-4*a,4.3*cut,2.3*drive,-1.5*drive,2.2*drive][i]-settle
 const tilt=gait.lean+[.18,.055,.16,.13,.018,.115][i]*a-.092*wind+.044*drive-.057*settle
 const wide=heavy?1.3:knight?1.1:1
 const shoulder=heavy?-64:-73,hip=heavy?-39:-46
 // Transfer weight over the front leg. The planted feet keep their anchors.
 const dx=gait.shift+[7,3,6,6,2,8][i]*a-wind*(knight?5:3)+2.2*drive-2.1*settle
 rune(i,t,a,near)
 halo(0,-48,52,col,.19+.04*breath)
 angelWings(i,dx-3,shoulder+bob+7,t,move,wind,a)
 // Cape suspension point and independent flowing streamers.
 begin(dx-3,shoulder+bob,-.19+move*.29+.052*sin(3.1*t-.54)+.17*a)
 let capeWidth=heavy?58:i==3?66:68
 const cape=i
 sprite('capes',cape,0,0,capeWidth,capeWidth,466,52,cape%3===1?0:6,cape%3===1?470:512)
 end()
 function leg(k){
  const hy=hip+bob
  const pose=humanLeg(gait,k,dx*.65+k*6*wide,hy,(heavy?14:11)*k+k*a*2.7,wind)
  const scale=heavy?1.35:knight?1.13:1
  const tone=i==1||i==4?'#d7daed':i==5?'#434571':'#31233d'
  plate(i,pose.hx,hy,pose.kx,pose.ky,8.2*scale,tone)
  const w=heavy?31:knight?28:25
  humanBoot(pose,()=>sprite('boots',i,0,0,w,heavy?29:33,122,410,4,[302,297,307,314,301,315][i]))
 }
 leg(1);leg(-1)
 begin(dx,shoulder+bob,tilt)
 const headY=[-9.6,-9.1,-8.95,-8.7,-9.1,-13.05][i]
 begin(0,headY,-tilt*.74+.028*breath)
 locks(i,t,move,a)
 end()
 // Hand targets in shoulder-local space.
 const {swing,turn}=gait,f=sin(t*3.1)
 let left,right
 if(heavy){
  left=[-17+6*a-11*drive,24-7*wind]
  right=[19+11*a-9*wind-4*settle,20-12*a-6*wind+4*settle]
 }else if(i===1){
  left=[-17+16*drive,24-11*wind-10*drive]
  right=[24+10*a-9*wind,13-14*wind-6*a+5*settle]
 }else if(i===2){
  left=[1+14*a-9*wind-4*settle,25-27*wind-14*a+9*cut]
  right=[19-12*drive,24+2*f-10*wind]
 }else if(i===3){
  left=[-14+19*cut,23-12*wind-21*cut]
  right=[21+10*a-10*wind,15-8*wind-10*a+12*cut]
 }else if(i===4){
  left=[15-18*wind,12-8*wind-5*a]
  right=[33+3*wind+3*a,10-10*wind-8*a]
 }else{
  left=[16*a-12*wind-3*settle,22-8*wind-10*a]
 }
 // Move the lead hand with the far leg, then solve the other hand from
 // the same spear shaft. The archer keeps her fingertips on the string.
 const arc=swing*swing
 left[0]+=swing*humanSteps[i].nearArm
 left[1]-=arc*(i===4||knight?.6:1.65)+.65*swing
 const spear=.99-.45*wind+.44*a+.06*f*(1-a)-.12*settle
 if(knight){
  const grip=19+4*wind-3*a
  right=[left[0]+grip*sin(spear),left[1]-grip*cos(spear)]
 }else{
  right[0]+=swing*humanSteps[i].farArm
  right[1]-=arc*(i===2||i===3?1.35:.6)+(i===4?.65:-.45)*swing
 }
 left[1]+=breath;right[1]+=knight?breath:breath*(i===4?2*move-1:-1)
 // Keep the fingertips on the string in bow space up to the release.
 const bow=.1+.04*f-.075*wind-.14*a
 const nock=-15-23*accentBeat(u,0,.34,.42)+3*loose
 if(i===4&&u>=0){
  const pull=stepEase(u/.15)*(1-stepEase((u-.36)/.055))
  const reach=nock*pull-39*(1-pull)
  left[0]+=(right[0]+reach*cos(bow)-left[0]) * max(pull,loose)-6*loose
  left[1]+=(right[1]+reach*sin(bow)-left[1]) * max(pull,loose)
 }
 function arm(k,hand,upper,lower){
  let sx=k*((heavy?17:knight?13:11)-1.65*turn),sy=4+.36*k*turn
  let [x,y]=hand,ex=(x+sx)/2,ey=(y+sy)*.5
  let span=max(1,hypot(x-sx,y-sy))
  let side=k>0&&i==0?-1:1
  let offset=Math.sqrt(max(0,13.7**2-(span*.5)**2))
  if(k>0&&i==4)offset*=.44
  if(k>0&&i==1)offset*=.66
  ex-=(y-sy)/span*side*offset
  ey+=(x-sx)/span*side*offset
  
  let reach=hypot(x-ex,y-ey),w=heavy?10:knight?7.2:5.7
  if(upper){
   plate(i,sx,sy,ex,ey,w,i===1||i===4?'#d8cece':cloth)
  }
  if(lower){
   begin(x,y,atan2(ex-x,y-ey))
   let width=heavy?28:knight?24:20
   sprite('boots',i,0,0,width,max(18,reach*1.43),[395,381,392,395,378,393][i],411,[304,300,309,316,304,317][i],506)
   end()
  }
 }
 function blade(x,y,angle,size,key,reverse=false){
  begin(x,y,angle)
  let tip=size*.69
  const slash=reverse?cut:accentBeat(u,.265,.423,.64)
  if(slash>.06){
   c.save()
   if(reverse)c.scale(-1,1)
   if(lighting.high&&!reducedMotion()){
    // Accumulate the blade's sweep around its grip, never across the body.
    for(let j=1;j<=5;j++){
     begin(0,0,-.085*j*slash)
     c.globalAlpha*=slash*.24*(1-j/6)
     sprite('relics',key,0,0,size*.81,size,256,370)
     end()
    }
   }
   c.globalAlpha*=slash*.86
   c.globalCompositeOperation='lighter'
   for(let j=0;j<9;j++){
    let start=-PI/2-(key==2?1.43:1.09),finish=-PI/2
    c.beginPath()
    c.arc(0,0,tip-1.5*j,start+.11*j,finish)
    c.strokeStyle=j==0?cream:col;c.lineWidth=j==0?.48:1.6;c.stroke()
    c.globalAlpha*=.82
   }
   end()
  }
  if(key==2){
   c.save();c.globalCompositeOperation='lighter'
   for(let k=0;k<12;k++){
    let d=(k*.113+t*1.27)%1
    let px=sin(d*12+3*k)*3.7
    halo(px,-tip*(.32+.7*d),7,'#ff5306',.44)
    ln('#ffae35',.58,px,-tip*(.32+.7*d),px-1.2,-tip*(.37+.7*d))
   }end()
  }else{
   halo(0,-tip*.56,14,col,.75)
   shock(-1,-5,1,-tip,t,col)
  }
  sprite('relics',key,0,0,size*.81,size,256,370)
  star(0,-tip*.99,1.6+sin(t*6),col,t*.4);end()
 }
 arm(1,right,true,false)
 if(i==3)blade(...right,1.32+f*.1-1.49*wind+.74*a+.36*cut,40,3)
 if(i==4){
  begin(...right,bow)
  c.save()
  c.clip(new Path2D('M-25 -39 L-9 -38 L-5 -30 L6 -23 L6 25 L-7 30 L-10 38 L-26 38 L-28 28 L-16 16 L-15 -26 L-23 -30 Z'))
  sprite('relics',4,0,0,85,80,318,239)
  end()
  ln('#ffefaa',.36,-13,-28,nock,0,-13,24)
  if(u<0||u<.42||u>.84){ln('#d3ffe5',.62,nock,0,nock+51,0);gem(nock+51,0,2,col)}
  star(1,-19,2.4,col,t);end()
 }
 if(i==1){
  let x=right[0]+3,y=right[1]-16+1.9*sin(t*3.8)
  if(u>=0)for(let k=0;k<3;k++){
   const q=k*TAU/3+u*8,r=20+7*wind-14*a
   begin(x,y,q,.93,.56)
   c.globalAlpha*=max(a,wind)
   path('M0 -'+r+' Q'+r+' -'+r+' '+r+' 0 Q'+(r-4)+' -'+(r-3)+' 0 -'+r,col,null)
   el(0,-r,2,2,cream,null);end()
  }
  halo(x,y,23,col,.66)
  begin(x,y,t*.76,.99,.33);el(0,0,16,16,null,'#b4f3ff',.4);end()
  sprite('relics',1,x,y,29,29,256,237)
  star(x-4,y-6,3,col,t*.2)
 }
 arm(1,right,false,true)
 arm(-1,left,true,false)
 // The neck is attached at the gorget and follows the shoulder rotation.
 const faceY=headY+.23*breath,faceTilt=-tilt*.74+.028*breath
 if(!knight){
  const neck=i===3?'#352049':i===0?'#883c23':'#bb745e'
  path('M-3 -8L2 -8 1.6 -4 4 1 -4 1 -2 -4Z',grad('#4c2c41',neck,-8,0),'#2d1626',.48)
 }
 let bodyW=[54,41,44,41,41,47][i]
 sprite('suits',i,0,0,bodyW,heavy?44:47,256,85)
 if(knight)seolhwiNeck(faceY,faceTilt)
 begin(0,faceY,faceTilt)
 let head=[21.4,16.4,16.8,17.6,16.7,17.1][i]
 sprite('faces',i,0,0,head,head,[268,284,273,263,290,280][i],252)
 // Jewelry glints, periodic and offset from the idle breathing cycle.
 const shine=max(0,sin(t*2.4+i))**9
 if(shine>.01)star([-.6,-2,-2,-3,-3,.7][i],[-3,-4,-2,-5,-2,-4][i],shine*1.21,cream,t*.4)
 end()
 if(i==2)blade(...left,1.02+.035*f-1.57*wind+.91*a+.52*cut,81,2)
 if(i==3)blade(...left,-1.8-.24*f-.65*wind-3.38*cut,40,3,true)
 if(i==5){
  begin(...left,spear)
  sprite('relics',5,0,0,94,103,256,314)
  halo(0,-48,15,'#47afff',.38);star(0,-62,3,col,t*.4);end()
 }
 arm(-1,left,false,true)
 if(i===0){
  begin(...right,.13+.04*f-.35*wind-.26*a+.18*settle,1-.24*wind+.07*drive,1)
  halo(0,0,29,'#ffa02c',.35)
  sprite('relics',0,2,0,58,56,256,256)
  star(2,-16,3,cream,t);end()
 }
 end()
 motes(i,t,a,near)
 angelRing(i,dx-tilt*headY,shoulder+bob+headY-(heavy?17.2:15),t,wind,a)
}
