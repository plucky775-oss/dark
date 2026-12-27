// Nox's three 1254 px sheets. Rectangles and joint pivots are in source pixels.
// Separate sockets keep the skull, armor and sword rigid during a strike.
const noxKit={
 helm:    ['noxRegalia',0,0,612,620,405,515],
 cuirass: ['noxRegalia',788,0,356,624,963,112],
 guard:   ['noxRegalia',10,649,588,596,315,981],
 cloak:   ['noxRegalia',630,646,620,604,1199,705],
 blade:   ['noxRelics',17,0,388,1254,218,1050],
 skirt:   ['noxRelics',420,18,774,606,810,71],
 wing:    ['noxRelics',406,626,847,628,429,1181],
 thigh:   ['noxLimbs',185,0,281,622,322,48],
 boot:    ['noxLimbs',774,0,362,620,862,488],
 sleeve:  ['noxLimbs',196,636,255,617,324,690],
 bracer:  ['noxLimbs',807,632,248,622,923,763],
 fist:    ['noxLimbs',470,800,312,312,644,950]
}
function noxPart(name,width,height){
 const [sheet,x,y,w,h,px,py]=noxKit[name]
 c.drawImage(sheets[sheet],x,y,w,h,(x-px)*width/w,(y-py)*height/h,width,height)
}
// The six lights stolen by the king sit in the broken rim of an eclipse.
// Keep their orbit behind the figure, leaving the eyes and jaw uncovered.
function noxEclipse(t,phase,wind,near){
 const rim=phase===2?'#ff283b':'#ce3766'
 const r=35.8+1.2*wind
 halo(0,0,r*1.47,rim,.55+wind*.2)
 const eclipse=c.createRadialGradient(0,0,0,0,0,r)
 eclipse.addColorStop(0,'#160c19bc')
 eclipse.addColorStop(.83,'#15091e95')
 eclipse.addColorStop(1,'#580b20d6')
 el(0,0,r,r,eclipse,'#430c23',1.1)
 el(0,0,r+.6,r+.6,null,rim,.46)
 begin(0,0,PI/6+.115*sin(.73*t))
 for(let k=0;k<6;k++){
  c.rotate(PI/3)
  const color=phase===2?'#ff2d38':hcols[k]
  c.beginPath();c.arc(0,0,r-1,-1.45,-.64);paint(null,'#d69885',.38)
  if(near){
   for(let j=1;j<8;j++){
    begin(0,0,j*PI/24)
    ln('#db7869',.26,0,-r,0,-r-(j%4===0?1.85:.68));end()
   }
  }
  halo(0,-r,6,color,.66)
  gem(0,-r,2.52,'#b19078',1.85)
  gem(0,-r,1.69+.36*wind,color,1.88)
 }
 end()
}
// The awakened form unfurls a pair of serrated wings behind the shoulders.
function noxWings(t,age){
 const open=reducedMotion()?1:stepEase(age/.68)
 const beat=reducedMotion()?0:sin(t*2.1-.45)
 halo(0,-82,81,'#c51a49',.39)
 for(const side of [-1,1]){
  begin(5*side,-62,side*(.085+.78*(1-open)+.065*beat),side,1)
  noxPart('wing',85,55)
  end()
 }
}
// On the high road the normal scale would draw the crown above the map.
// Use one foot-anchored transform for armor, effects, health bar and taps.
function noxFrame(e){
 const projection=mobile.projection
 const x=fieldArtScale(projection),y=x/(projection>1.01?projection:1)
 const height=169*bossSize(e)
 const fit=min(1,max(.15,(e.y-10)/(height*y)))
 return {x:x*fit,y:y*fit,bar:height*y*fit}
}
// Standing height is eight heads, excluding the crown. In the painting the
// skull spans y=215..515. Chin, hip line and knees are 7, 4 and 2 heads up.
const noxHead=14
function noxLink(name,x,y,xx,yy,width,span){
 begin(x,y,atan2(x-xx,yy-y))
 noxPart(name,width,hypot(xx-x,yy-y)/span)
 end()
}
function noxLeg(side,hipX,hipY,p,m,w,a){
 const q=(p/TAU+(side===1?0:.5))%1
 const swing=sat((q-.6)/.4)
 const lift=sin(PI*swing)**2
 const roll=m*(-.18*(1-stepEase(q/.12))+.49*stepEase((q-.38)/.22)
            +.15*lift-.67*stepEase((swing-.16)/.66))
 const pivot=roll<0?-3.1:12.3,sole=6.46
 const track=68*(.3-q+stepEase(swing))+side*2.6
 const ax=side*(13+2.3*a)*(1-m)+track*m+pivot*(1-cos(roll))+sole*sin(roll)
 const ay=-sole*cos(roll)-pivot*sin(roll)-6.6*m*lift
 const dx=ax-hipX,dy=ay-hipY,d=hypot(dx,dy)
 const flex=(56.9**2-d*d)*.25
 const bend=2.6+w+(Math.sqrt(5+.5*(flex+hypot(flex,8)))-2.6)*m
 const kx=hipX+dx*.54+dy/d*bend,ky=hipY+dy*.54-dx/d*bend
 plantedShade(ax+3,0,8,lift*m)
 noxLink('thigh',hipX,hipY,kx,ky,15,.83)
 // The greave ends over the instep so a raised heel doesn't tilt the shin.
 begin(ax,ay,atan2(kx-ax,ay-ky)-.034)
 c.beginPath();c.rect(-10,-32,23,31.5);c.clip()
 noxPart('boot',22.8,33.6)
 end()
 begin(ax,ay,roll)
 c.beginPath();c.rect(-10,-3.6,27,11);c.clip()
 noxPart('boot',19.6,33.6)
 end()
}
function nox({t,p,m,b,w,a,near,e}){
 const phase=e?.phase||0
 // Field phase uses 22-unit steps. Match the king's longer stride to travel.
 if(e?.boss)p*=22/34
 const swing=m*cos(p-.19)
 const x=.49*m*sin(p)-3.7*w+6*a
 const y=-6.5*noxHead+.72*b+1.31*cos(2*p-.85)*m+2.2*w+2.6*a
 const lean=.015*b+.046*m+.013*swing-.066*w+.15*a
 const pulse=.5+.5*sin(4.7*t)
 const ember=phase===2?'#ff2639':'#ac48ff'
 begin(x,y+4)
 noxEclipse(t,phase,w,near)
 end()
 begin(x-8,y-2,-.05+.039*sin(t*2.46-.41)+.16*m+.14*a)
 noxPart('cloak',66,85)
 end()
 for(const side of [1,-1]){
  noxLeg(side,x-32*sin(lean)+side*(5.8+1.6*swing),y+32,p,m,w,a)
 }
 begin(x,y,lean)
 function arm(side){
  const armed=side>0
  const sx=armed?11:-13,sy=1
  const hx=armed?31+9*a-2*w-2.6*swing:-21+6*swing-6*w-4*a
  const hy=armed?24+.7*b-2.4*w-3*a:36+.9*b-8*w-2*a-1.7*swing*swing
  const ex=armed?12+6*a-3*w-2*swing:-21+3*swing-2*w
  const ey=armed?21-2*a:19.4-3*w
  noxLink('sleeve',sx,sy,ex,ey,11.2,.8)
  if(armed){
   const angle=.55+.035*b+.08*m*sin(p)-.53*w+1.42*a
   const wrist=angle*.58-.21
   noxLink('bracer',ex,ey,hx-4.3*cos(wrist),hy-4.3*sin(wrist),11.8,.67)
   begin(hx,hy,angle)
   if(near&&a>.1){
    begin()
    c.globalAlpha*=a*.68
    for(let j=0;j<5;j++){
     c.beginPath();c.arc(0,0,58-j*1.2,-2.86,-1.57)
     paint(null,j?'#d30039':'#ffdad2',j?1.25:.4);c.globalAlpha*=.68
    }
    end()
   }
   noxPart('blade',21.5,68.5)
   halo(0,-11,6+w*6,ember,.29+.49*w)
   if(w>.01)ln('#ff4446',.24+w*.55,0,-19,0,-54)
   end()
   begin(hx,hy,wrist)
   noxPart('fist',12.8,12)
   end()
  }else{
   begin(hx,hy,atan2(ex-hx,hy-ey))
   const length=hypot(hx-ex,hy-ey)/.57
   monsterPart(40,-6.9,-.68*length,14.1,length)
   halo(0,-4,7+4*w,ember,.29+.24*pulse+.32*w)
   if(near){
    for(let j=0;j<4;j++){
     const f=(t*.68+.25*j)%1
     halo(4*sin(j*9)-2*f,6+11*f,1.8*(1-f),ember,.92)
    }
   }
   end()
  }
  begin(sx,sy-.5,(armed?-.06:.025)+side*(.054*swing-.12*w+.075*a),-side,1)
  noxPart('guard',armed?20:22.8,armed?20.3:23)
  end()
 }
 arm(1)
 begin(-.65,1.8)
 noxPart('cuirass',32,45)
 halo(5.9,5.8,6.5,ember,.25+.24*pulse+.34*w)
 end()
 begin(-.6,28.6,-.32*lean+.049*m*sin(p))
 noxPart('skirt',35,25)
 end()
 arm(-1)
 begin(1.4,-.5*noxHead,-.44*lean+.015*sin(t*2.6)-.075*w+.069*a,noxHead/300)
 noxPart('helm',612,620)
 begin()
 c.globalCompositeOperation='lighter'
 for(const [ex,ey] of [[72,-190],[143,-173]]){
  halo(ex,ey,44+27*w,'#ff1420',.65+.22*pulse)
  el(ex,ey,9,3.4,'#fff2d8',null)
 }
 if(w>.01||phase===2){
  c.globalAlpha*=.4+.5*w
  ln('#ff2434',5,72,-190,-12-142*w,-206-29*w)
 }
 end()
 end()
 end()
}
