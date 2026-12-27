// Campaign IDs 79..98. Name, build cost, base damage, period (s), range (tiles),
// effect, accent color, rotating attachment, wing, projectile travel time.
const towers=[
 ['연사 쇠뇌',100,8,.35,3.6,'같은 적을 4회 연속 맞히면 4번째 화살은 피해가 두 배입니다. 3레벨부터 맞은 적을 2초간 둔화합니다.','#80f59a',0,11,.17],
 ['박격포',140,42,2,4.6,'폭발 중심의 장갑을 깨서 3초간 모든 피해를 18% 늘립니다. 3레벨부터 폭발 반경이 넓어집니다.','#ff8835',1,1,.56],
 ['전격탑',150,18,.9,3.2,'번개가 가까운 적 3명까지 이어집니다. 3레벨은 5명, 5레벨은 피해 감소 없이 전이됩니다.','#cc79ff',2,2,.15],
 ['관통포',180,70,2.4,5.5,'장갑을 뚫는 광선을 발사합니다. 3레벨부터 일직선상에 있는 두 번째 적도 맞힙니다. 5레벨은 보스 피해가 35% 증가합니다.','#47e8ff',3,10,.16],
 ['태엽 기관포',135,6,.69,3.5,'한 적에게 세 발을 연사합니다. 마지막 탄환은 보호막에 두 배 피해를 줍니다. 5레벨부터 네 발을 발사합니다.','#ffca60',4,9,.14],
 ['홍련 산탄포',115,10,1.1,2.9,'세 발을 넓게 쏘며 불붙은 적에게 피해가 50% 늘어납니다. 3레벨부터 다섯 발을 쏘며 여러 적에게 나누어 맞힙니다.','#ff6855',1,0,.19],
 ['유성 로켓포',190,24,1.85,4.8,'유도탄 두 발이 폭발하며 주변 적도 타격합니다. 4레벨부터 세 발을 발사합니다.','#ff9a60',5,9,.49],
 ['회전 톱날',145,22,1.25,4,'톱날이 적 3명을 차례로 베고 귀환합니다. 4레벨부터 4명까지 튕깁니다.','#5ffbd1',0,4,.23],
 ['사슬 작살',155,32,1.5,3.8,'작살이 일반 적을 뒤로 당기고 보스의 이동을 늦춥니다. 강화할수록 끌어당기는 거리가 늘어납니다.','#52e7e7',6,4,.24],
 ['황혼 저격포',200,78,2.75,6.4,'체력이 가장 많은 적을 정밀 조준합니다. 체력이 30% 이하인 대상에게 피해가 두 배입니다.','#da9cff',10,7,.13],
 ['용염포',165,20,1.18,3.6,'주변을 2초간 태웁니다. 0.5초마다 피해를 주며 화상이 3번까지 중첩됩니다.','#ff6534',7,0,.29],
 ['프로스트 스파이어',130,19,1.25,3.8,'이동 속도를 45% 낮추고 세 번 맞히면 얼립니다. 젖은 적은 즉시 얼며 5레벨에는 냉기가 퍼집니다.','#95eeff',3,10,.27],
 ['해일 제단',140,21,1.34,3.9,'파도가 목표 주변을 덮쳐 4초간 적을 적십니다. 젖은 적이 받는 피해는 20% 증가합니다.','#32ecff',6,4,.39],
 ['지진 토템',175,38,2,3.4,'바위 주먹이 내려꽂혀 범위 피해를 주고 적을 잠시 기절시킵니다.','#ffb347',4,9,.46],
 ['질풍 칼날',145,18,1.03,4.1,'관통하는 바람을 쏩니다. 세 번째 돌풍은 일반 적을 밀어내고 보스를 느리게 합니다.','#63ffb5',0,11,.26],
 ['맹독 연금탑',125,12,1.13,3.7,'3초간 중독시켜 체력을 깎고 회복을 절반으로 낮춥니다.','#b3ff40',8,2,.41],
 ['태양 신전',195,51,2.1,4.7,'집광한 빛으로 목표를 태웁니다. 같은 적에게 연속 명중할 때마다 피해가 최대 60% 증가합니다.','#ffde70',9,6,.42],
 ['월광 하프',160,18,1.32,4.2,'마법 현을 튕겨 세 적에게 음파를 쏩니다. 세 번째 화음은 0.6초간 기절시킵니다. 5레벨부터 5명을 공격합니다.','#dabfff',3,10,.34],
 ['중력 성소',210,29,2.55,4,'공허의 구체가 주변 일반 적을 탄착점 쪽으로 끌어모으고 범위 안의 적을 둔화합니다.','#bf74ff',10,8,.43],
 ['성운 관측소',230,57,2.85,5,'운석이 떨어진 곳에 표식을 새겨 4초간 받는 피해를 18% 늘립니다. 4레벨부터 작은 운석이 한 번 더 떨어집니다.','#ff79ad',11,6,.65]
]
const tcols=towers.map(v=>v[6]),boost=[0,1,1.4,1.9,2.6,3.5],upgradeCost=[0,60,90,130,180]
const powerAt=(i,l)=>Math.round(towers[i][2]*boost[l]*10)/10
const pivot=(i,l)=>-(38+l*2.45)-(i>=11||i===2?7:0)
const turretSize=u=>min(.84,(u.y-2)/99)
const aimed=i=>i<11&&!ids(i,2,7)
const muzzle=(i,l)=>[31,26,16,35,30,26,24,12,33,36,24,13,16,14,15,12,14,12,12,10][i]*(.84+.04*l)
const animDuration=i=>min(.96,towers[i][3]*.94)
const burstCount=(i,l)=>i===4?(l===5?4:3):i===5?(l>=3?5:3):i===6?(l>=4?3:2):i===19&&l>=4?2:1
// The unit book always describes the unmodified weapon. The shop, placement
// preview and deployed units use the same range as combat targeting.
const baseReach=u=>max(towers[u.id-79][4],u.core?towers[u.core.id-79][4]:0)
const statNumber=n=>Number(n.toFixed(2))
const rangeTiles=u=>statNumber(range(u)/48)+'칸'
const rangeText=u=>'사거리 '+rangeTiles(u)
function attackText(i,l,u=null,host=u){
 const n=burstCount(i,l),power=u?shownShotPower(u):powerAt(i,l)
 const extra=n<2?'':i===19?' + '+statNumber(power*followUpScale(i)):' × '+n
 const seconds=u?shotInterval(i)/overdriveRate(host):towers[i][3]
 return '피해 '+statNumber(power)+extra+' · '+statNumber(seconds)+'초 간격'
}
function statText(i,l,u=null){
 return attackText(i,l,u)+' · '+(u?rangeText(u):'사거리 '+towers[i][4]+'칸')
}
function fusionStats(u,battle=false){
 // The weapons have independent levels and cooldowns, but use one targeting circle.
 const rows=[u,u.core].map(gun=>{
  const attack=attackText(gun.id-79,gun.lvl,battle?gun:null,u)
  return '<div class="gunRow"><span>'+info(gun.id)[0]+' Lv.'+gun.lvl+'</span><span>'+attack+'</span></div>'
 })
 const reach=battle?rangeText(u):'사거리 '+baseReach(u)+'칸'
 return '<div class="gunStats">'+rows.join('')+'<div class="gunRow shared"><span>공통 '+reach+'</span><span>합체 기술 피해 '+pulsePower(u)+' · '+pulseInterval+'초 간격</span></div></div>'
}
// All parts have rigid pivots. The halo, turret, wheels and side housings
// have independent motion, while the pedestal stays planted.
function forgePart(key,j,x,y,w,h=w,ax=.5,ay=.5){
 const cut=key==='arcana'?[0,349,707,1086]:key==='finials'?[0,356,716,1086]:[0,362,724,1086]
 const row=j>>2
 c.drawImage(sheets[key],362*(j%4)+2,cut[row]+1,358,cut[row+1]-cut[row]-2,x-w*ax,y-h*ay,w,h)
}
function emitter(i,x,y,w,rot=0){
 begin(x,y,rot)
 forgePart(i<10?'engines':'arcana',i%10,0,0,w)
 end()
}
function tower(id,t,ang,level,u){
 const i=id-79,l=level,col=tcols[i],side=towers[i][7],magic=i>=10||i===2,near=abs(c.getTransform().a)>1.9
 const lift=pivot(i,l),b=sin(t*2.47+i)
 const wind=u>=0&&u<.3?sin(PI*u/.3):0
 const f=sat((u-.3)/.7)
 // Recoil peaks just after the shot, then the breech eases into battery.
 const kick=reducedMotion()?0:(f<.105?stepEase(f/.105):(1-f)**3/.895**3)*(i===1||i===3||i===9?.92:.69)
 const count=burstCount(i,l),pulse=f>0?sin(PI*f)*(.65+.35*cos(f*count*TAU)):0
 const charge=wind+.68*pulse
 const s=(.84+.04*l),base=48+2.8*l,rot=atan2(sin(ang),abs(cos(ang))),facing=cos(ang)<0?-1:1
 const h=lift+(aimed(i)?0:(1.6+.2*l)*b-4*wind+5*kick)
 const haloY=lift+5
 halo(0,haloY,44,col,.14+.035*l+.18*charge)
 if(l>=4){
  begin(0,haloY,t*(magic?.34:-.21)+.3*charge)
  c.globalAlpha*=.61
  forgePart(magic?'arcana':'engines',i%2===0?10:11,0,0,l==5?69:60)
  end()
  el(0,haloY,26,26,'#120b223e',null)
  if(near||l===5)sunDial(t*.29,0,haloY,l==5?36:31,col,magic?12:8)
 }
 if(l===5)for(let k of [-1,1]){
  const a=-.27+.069*sin(t*2.86-.5)+.19*wind-.22*kick
  pinion(towers[i][8],k,k*17,lift+13,a,43)
  if(near)pinion(towers[i][8],k,k*17,lift+18,a-.28,31,true)
 }
 if(l>=3){
  for(let k of [-1,1]){
   begin(k*22,-11,.13*k,k,1)
   forgePart('finials',side,0,0,side===1||side===5?29:33,l===3?41:51,.5,.9)
   end()
  }
 }
 // Fixed socket connects the gun to the keep, including at steep elevation.
 if(aimed(i)){
  begin(0,lift+7,t*.22)
  forgePart('engines',i===3?11:10,0,0,27+2*l)
  end()
 }
 const bh=base*.91
 forgePart(i<10?'bastions':'sanctums',i%10,0,0,base,bh,.5,.85)
 if(l>=2)for(let k of [-1,1]){
  begin(k*(base*.39),-4,k*.16,k,1)
  forgePart('finials',side,0,0,side===1||side===5?26:34,32+2*l,.5,.9)
  end()
 }
 if(l>=3){
  for(let k of [-1,1]){
   let xx=(25+1.3*l)*k,yy=-23+b*1.3
   if(magic){
    begin(xx,yy-4,0)
    halo(0,0,10,col,.74)
    emitter(i,0,0,14+l,ids(i,12,14,18,19)?k*t:0)
    end()
   }else{
    begin(xx,yy,rot*.5,facing,1)
    emitter(i,-kick*4,0,i==7?16:21,i==7?t*4:0)
    end()
   }
  }
 }
 if(near&&l>=2){
  const n=l*3
  begin()
  c.globalCompositeOperation='lighter'
  for(let k=0;k<n;k++){
   let v=(t*(.29+.04*(k%3))+k*.618)%1
   c.globalAlpha=sin(v*PI)*.85
   star((23+l*3)*sin(k*19+v*1.5),-3-v*(60+l*4),(.85+v)*sin(PI*v),col,k+t)
  }
  end()
 }
 // The rotating platform is mirrored around its vertical axis to keep the
 // gun upright across leftward turns. Elevation and recoil share one axis.
 if(aimed(i)){
  const rear=ids(i,1,3,9)?12:7
  let raise=i===1?-.35:0
  let theta=rot+raise+wind*.09-kick*(i===1?.32:i===10?.23:.105)
  begin(0,h,0,facing,1);begin(-kick*rear*.4,0,theta)
  let w=[65,55,0,72,60,55,52,0,66,78,51][i]*s
  let dx=(ids(i,3,8,9)?6:i===10?2:3)-kick*rear*.65
  if(i===0){
   ln('#edfbde',.66,dx+5,-w*.36,dx-9-wind*11,0,dx+5,w*.36)
  }
  emitter(i,dx,i===10?-1:0,w)
  if(ids(i,4,1,3,5,6,8)){
   begin(dx-12,2,t*.74+f*TAU*(i===4?3:1))
   forgePart('engines',i===3||i===8?11:10,0,0,i===4?18:13)
   end()
  }
  if(i===4){
   for(let j=0;j<6;j++){
    let q=j*PI/3+f*TAU*2+t*1.3
    el(dx+.44*w+2.5*cos(q),6.3*sin(q),1.4,2.1,'#442521',gold,.55)
   }
  }
  if(i===8&&wind>.01)for(let j=0;j<5;j++)el(-7+j*5.1,7+sin(j*.8)*wind*3,3,1.6,null,steel,.68)
  if(i===9)star(dx-6,-9,1.4+3*wind,col,t)
  let tip=dx+w*(i===10?.4:.45)
  if(i===10){halo(tip,-1,10+10*wind,col,.75);flame(tip,2,t,.22+.23*wind,col)}
  if(charge>0||kick>0){
   begin(tip,0,0)
   c.globalCompositeOperation='lighter'
   halo(0,0,10+15*charge,col,.55+.32*charge)
   star(0,0,4*wind+7*kick+3*pulse,col,t*5)
   if(kick>0)poly(cream,0,-2*kick,21*kick,0,0,2*kick)
   end()
  }
  end();end()
 }else{
  let speed=({2:.33,7:2.75,12:-.55,14:1.78,16:.21,18:-.48,19:.24})[i]
  let a=speed!=null?t*speed+f*TAU*(i===7||i===14?2:1)*Math.sign(speed):.06*b+.16*wind-.23*kick+.14*rot
  let width=({2:44,7:42,11:46,12:43,13:45,14:46,15:46,16:49,17:47,18:46,19:48})[i]*s
  let xx=i===13?6*kick-3*wind:0
  let yy=h+(i===13?12*kick-5*wind:0)
  if(i===11)for(let k of [-1,1]){begin(k*14,yy+6,-k*.31);forgePart('finials',3,0,-6*wind,18,29);end()}
  emitter(i,xx,yy,width,a)
  if(i===2)for(let k of [-1,1])shock(k*18,yy+10,k*10,yy-9,t+k,col)
  if(i===15)for(let j=0;j<4;j++){
   let z=(t*1.5+j*.25)%1
   el(sin(j*17+t)*13,yy-9-19*z,1.9*(1-z),1.9*(1-z),col,null)
  }
  if(i===17)for(let j=0;j<5;j++){let xx=-4+j*2.45;ln('#fff9d6',.45,xx,yy-9,xx+2*pulse*sin(j+t*35),yy,xx,yy+9)}
  if(i===18||i===19)for(let j=0;j<4;j++){let z=j*PI*.5+t*1.9;star(25*cos(z),yy+12*sin(z),1.7+wind,col,t)}
  halo(xx,yy,14+9*charge,col,.28+charge*.48)
  star(xx,yy,1.3+charge*5,col,t*3)
 }
 if(l===5||charge>.05){
  begin();c.globalCompositeOperation='lighter'
  star(0,-base*.31,1.3+.5*b+1.4*charge,col,t)
  end()
 }
}
function trail(x,y,tx,ty,w,col){
 begin();c.globalCompositeOperation='lighter'
 const g=c.createLinearGradient(x,y,tx,ty)
 g.addColorStop(0,col+'00');g.addColorStop(1,col+'dd')
 ln(g,w,x,y,tx,ty);ln(cream,w*.21,tx*.69+x*.31,ty*.69+y*.31,tx,ty)
 end()
}
function arcLine(x,y,tx,ty,n,t,col){
 let pts=[]
 for(let z=0;z<=16;z++){
  let f=z/16,q=f*PI
  pts.push(x+f*(tx-x)+n*sin(q)*sin(z*25.71+t*51),y+f*(ty-y)+n*sin(q)*cos(z*64.4-t*48))
 }
 ln(col+'44',6,...pts);ln(col,2.5,...pts);ln(white,.82,...pts)
}
// Projectiles are evaluated by flight progress in both the gallery and campaign.
function flight(i,x,y,tx,ty,h,t,l,lane=0){
 if(h<0||h>1)return
 let col=tcols[i],dx=tx-x,dy=ty-y,d=hypot(dx,dy),a=atan2(dy,dx)
 let power=.83+.07*l,arc=i==1?min(71,d*.51):i===6?20+lane*7:i===15?19:0
 let spread=(i==5?(lane-2)*6:i==17?(lane-1)*10:i==4?2*sin(lane*2):0)
 let px=x+dx*h,py=y+dy*h-arc*sin(h*PI)+spread*sin(h*PI)
 let tangent=atan2(dy+PI*(spread-arc)*cos(h*PI),dx)
 begin()
 if(i===2){
  arcLine(x,y,tx,ty,6.5,t,col);arcLine(x,y,tx,ty,4,t*1.3,'#8090ff')
  halo(tx,ty,17,col)
 }else if(ids(i,3,9,16)){
  begin(x,y,a)
  c.globalAlpha*=sin(PI*h)**.33
  let w=(i==3?3:i==9?1:4.2)*power
  for(let k=3;k>0;k--)ln(col+'35',w*(k*1.6),0,0,d+(i==3?16:0),0)
  ln(col,w*1.45,0,0,d,0);ln(white,.59*w,0,0,d,0)
  if(i==3||i==16)for(let j=0;j<4;j++)el(d*((h+j*.25)%1),0,1.8,6+sin(t*17+j),null,cream,.5)
  if(i==9){el(d,0,8,8,null,col,.8);ln(cream,.55,d,-11,d,11)}
  star(d,0,w*2.4,cream,t);end()
 }else if(i===10){
  begin(x,y,a)
  let len=d*sat(h*2.2)
  c.globalCompositeOperation='lighter'
  for(let j=0;j<18;j++){
   let q=j/18,rr=(2.6+q*10)*power
   let xx=q*len,yy=sin(q*10-t*21)*rr*.29
   halo(xx,yy,rr*1.5,j<6?gold:'#ff390e',.54*(1-q*.36))
   if(j%3===0){begin(xx,yy,1.56+sin(t*14+j)*.38);flame(0,0,t+j,.17+q*.32,'#ff5808');end()}
   if(j%2==0)star(xx,yy,rr*.12,'#ff6d14',t*3)
  }
  end()
 }else if(i===13||i===19){
  let p=h*h,ox=tx+(i===19?34:0)*(1-p),oy=ty-(i===19?57:51)*(1-p)
  begin(tx,ty,0,1,.34)
  sunDial(-t,0,0,18-h*8,col,8)
  end()
  trail(ox+(i===19?15:0),oy-30,ox,oy,11,col)
  halo(ox,oy,19,col,.72)
  emitter(i,ox,oy,i===13?30:22,i===13?PI*.55:t*7)
  if(i===19)for(let k=0;k<4;k++)star(ox+7*cos(t*6+k*1.6),oy+6*sin(t*6+k*1.6),1.7,col,t)
 }else{
  if(i===8) {
   begin(x,y,a)
   for(let q=0;q<d*h;q+=4.5)el(q,0,2.7,(q%9===0?1.3:.69),null,steel,.76)
   end()
  }
  if(arc&&!reducedMotion()){
   // Trace the shell's actual parabola instead of extending the tangent.
   for(let k=1;k<=6;k++){
    const p=max(0,h-.045*k),q=min(h,p+.045)
    ln(col+'88',power*(7-k)*.75,x+dx*p,y+dy*p-arc*sin(p*PI),x+dx*q,y+dy*q-arc*sin(q*PI))
    if(!p)break
   }
  }
  begin(px,py,tangent,power)
  if(i!==8&&!arc)trail(-min(d*h+6,ids(i,4,5)?15:32),0,0,0,ids(i,4,5)?2:6,col)
  halo(0,0,ids(i,4,5)?6:11,col,.77)
  if(i===0||i===8||i===11){
   if(i===11){
    for(let j=-1;j<=1;j++)gem(-j*3,j*3,3,col,1.2)
    path('M-16 0L-4 -3 8 0 -4 3Z','#cef7ff',col,.8)
   }else{
    ln(cream,1.25,-15,0,3,0)
    path(i===8?'M8 0L-4 -5 -1 -1 -9 -3 -6 0 -9 3 -1 1 -4 5Z':'M7 0L-1 -2 -4 0 -1 2Z',white,col,.82)
    if(i===0)poly(col,-16,-3,-9,0,-16,3,-14,0)
   }
  }else if(i===1){
   el(0,0,4.7,4.7,grad('#fff7bb','#9f3217',-5,3),gold,.93)
   begin(-3,0,-PI/2);flame(0,0,t,.39);end()
  }else if(i===6){
   begin(-6,0,-PI/2);flame(0,0,t,.51);end()
   path('M-8 -4L-2 -2 5 -2 10 0 5 2 -2 2 -8 4Z',steel,'#242645',.7)
   poly('#ff442c',4,-2.4,11,0,4,2.4)
  }else if(i===7||i===12||i===18){
   emitter(i,0,0,i===7?20:17,t*11)
   if(i===12||i===18)el(0,0,10,10,null,col,1)
  }else if(i===14){
   for(let j=0;j<3;j++){begin(-5*j,0);path('M-6 -13Q13 0 -6 13Q5 0 -6 -13Z',j?col:white,null);end()}
  }else if(i===15){
   el(0,0,5,5,grad(white,'#55af16',-5,4),col,.8)
   for(let j=1;j<6;j++)el(-j*3,3*sin(j+t*12),2/j+.4,2/j+.4,col,null)
  }else if(i===17){
   for(let j=0;j<3;j++){begin(-5*j,0);path('M-3 -9Q7 0 -3 9',null,j?col:cream,1.36);end()}
   star(0,0,3.2,col,t*5)
  }else{ln(cream,i===5?1.9:1.4,-8,0,1,0);star(1,0,1.9,col,t)}
  end()
 }
 end()
}
function detonation(i,x,y,f,l,t,size=1){
 if(f<0||f>=1)return
 let col=tcols[i],area=ids(i,1,6,10,12,13,15,18,19),rr=(area?31:15)*(1+.055*l)*size
 let r=rr*(1-(1-f)**3)
 begin(x,y);c.globalAlpha=1-f
 if(i==18){el(0,0,18*(1-f),18*(1-f),'#0b011c',col,1.5);r=rr*(1-f)}
 if(i===15||i===10||i===1)for(let k=0;k<6;k++)halo(.42*r*cos(k*1.06),.32*r*sin(k*1.06)-8*f,10+3*k,col,.61)
 if(i===13){
  begin(0,4,0,1,.53)
  for(let k=0;k<8;k++){
   begin(0,0,k*PI/4);ln(col,1.4,0,0,-3,r*.45,2,r*.76,0,r);end()
  }end()
 }
 begin()
 c.globalCompositeOperation='lighter'
 halo(0,0,rr*(1-f)+1,col,.84);star(0,0,(area?10:6)*(1-f),col,t)
 if(area||i===17||i===11){
  begin(0,0,0,1,area?.48:1)
  for(let j=1;j<=2;j++)el(0,0,r*j*.5,r*j*.5,null,col,2.6*(1-f))
  end()
 }
 for(let j=0;j<(area?14:8);j++){
  let u=TAU*j/(area?14:8)+.1*t,s=r*(.64+.42*sin(j*7))
  begin(s*cos(u),s*sin(u)*.74+(area?7:4)*f*f,u)
  if(i===11||i===12)gem(0,0,2.1,col,1.6)
  else if(i===2||i===3)shock(0,0,6,0,t+j,col)
  else if(i===15)el(0,0,2,2,null,col,1)
  else{ln(col,1.4,0,0,4,0);star(3,0,1.6,col,t)}
  end()
 }
 end();end()
}
// Canonical showcase timeline. The same weapons, projectile and hit effects
// are used on the battlefield, where actual enemies supply target coordinates.
function demonstration(i,l,t,motion,elapsed,distance=104,step=0){
 const cycle=2.12,v=elapsed%cycle,d=motion===3?v:-1
 let theta=motion===2?-.24+.31*sin(3.2*t):-.15
 let h=pivot(i,l),count=burstCount(i,l)
 let fireAt=.36,delay=i==4?.089:i==6?.13:i==19?.26:0
 let src=muzzle(i,l),sx=src*cos(theta),sy=h+src*sin(theta)
 let tx=distance,ty=h+distance*sin(theta)
 if(i==1){sx-=3;sy-=8}
 tower(i+79,t,theta,l,d<0?-1:d/1.2)
 if(d<0)return
 if(d<fireAt&&ids(i,3,9,16)){
  c.save();c.globalAlpha=d/fireAt;ln(tcols[i],.4,sx,sy,tx,ty);el(tx,ty,9,9,null,tcols[i],.55);end()
 }
 let bounces=i==2||i==7,pieces=bounces?3:i==17?3:count
 for(let k=0;k<pieces;k++){
  let dt=d-fireAt-k*(bounces?.17:delay),dur=bounces?.2:max(.22,towers[i][9]*1.3)
  if(dt>=0&&dt<step&&(k===0||delay))sound.fire(i+79,320,l)
  if(dt>=dur&&dt-dur<step)sound.hit(i+79,660,l)
  let xx=tx+(bounces?[0,5,-7][k]:i===19?-k*14:0),yy=ty+(bounces?[0,18,31][k]:i==17?(k-1)*18:i==6?(k-1)*10:i===5?(k-2)*4:0)
  let mx=bounces&&k?tx+(k===2?5:0):sx,my=bounces&&k?ty+(k===2?18:0):sy
  flight(i,mx,my,xx,yy,dt/dur,t,l,k)
  detonation(i,xx,yy,(dt-dur)/.51,l,t,.84)
  if(i==7&&k==2)flight(i,xx,yy,sx,sy,(dt-dur)/.36,t,l)
 }
}
function levelBurst(x,y,h,col){
 begin(x,y)
 c.globalCompositeOperation='lighter';c.globalAlpha=(1-h)*.9
 begin(0,-h*52,0,1,.27);sunDial(h*2,0,0,31+6*h,col,12);end()
 for(let j=0;j<13;j++){
  let xx=31*sin(7*j),yy=-h*(32+56*(j%5)/4)
  trail(xx,yy+14,xx,yy,1.5,col)
  star(xx,yy,2.6,col,h*4)
 }
 end()
}
