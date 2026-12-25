// Sheet locations, keyed by the campaign's permanent unit numbers.
const parts={}
for(const [key,order] of Object.entries({
 troops:[3,4,5,6,8,19,20,24,25,28,29,40],beasts:[2,7,10,15,21,30,38,49,53,59,65,71],
 guards:[11,26,35,45,54,27,37,58,48,50,55,60],aerial:[9,23,33,36,43,44,46,56,32,42,14,18],
 spirits:[1,12,13,16,17,22,31,34,39,41,52,57],titans:[61,62,63,64,66,67,68,69,70,72,51,47]
}))order.forEach((id,j)=>parts[id]=[key,j])
function cell(k,j){
 let row=j>>2,col=j%4,x=362*col,y=362*row,w=362,h=362
 if(k=='beasts'){y=[19,350,673][row];h=322}
 if(k=='arsenal'){y=[0,342,705][row];h=[342,363,379][row];if(j===0){x+=18;w=362}if(j===1){x+=30;w=327}}
 if(k=='guards'){
  let box=[0,[358,351,355,362][col],[684,701,701,694][col],1086]
  y=box[row];h=box[row+1]-y
 }
 if(k=='spirits'&&col==3){y=[0,362,709][row];h=[362,347,377][row]}
 if(k=='aerial'&&col==2){y=[0,362,715][row];h=[362,353,371][row]}
 return [x+1,y+1,w-2,h-2]
}
function bit(k,j,x,y,w,h=w,ox=.5,oy=.5){
 c.drawImage(sheets[k],...cell(k,j),x-ox*w,y-oy*h,w,h)
}
const body=(id,...args)=>bit(...parts[id],...args)
function cadence(i){
 if(ids(i,15,22,62))return 3.45
 if(i>60)return i==65?5.4:i==63?6.3:4.45
 if(ids(i,2,7,26,38,45,51))return 11.5
 if(ids(i,6,25,28,50,55))return 5.4
 return waves[i-1].newEnemy.role==='질주'?10:7
}
function monsterScale(i){
 if(ids(i,1,52,22))return 5.6
 if(ids(i,9,23,33,36,42,43,44,46,49,56,67,68,70,72))return 4.45
 if(ids(i,61,62,63,64,65,66,69,71,40,48,60))return 4.85
 return 5.15
}
const soul=i=>({61:'#ffc452',62:'#78c4ff',63:'#ff4087',64:'#33fbdd',65:'#ff490e',66:'#ff9411',67:'#c27aff',68:'#ffce65',69:'#57f8b2',70:'#ffbb29',71:'#70edff',72:'#d350ff'})[i]||shade(cols[i-1],52)
const sat=x=>min(1,max(0,x))
function sunDial(t,x,y,r,col,n){
 begin(x,y,t,r)
 for(let j=0;j<n;j++){
  c.rotate(TAU/n)
  path('M0 -1.22L.036 -1 -.06 -.84 -.037 -1Z',grad(cream,col,-1.22,-.83),col,.008)
 }
 el(0,0,.99,.99,null,col,.012);el(0,0,.94,.94,null,cream,.009)
 end()
}
function clockHand(x,y,r,t,u){
 let spin=TAU*sat((u-.06)/.84)
 for(let j=0;j<2;j++){
  begin(x,y,j==1?t*.88-spin*2:1.8+.16*t-spin)
  let len=r*(j?.83:.52)
  ln('#50231c',1.55,0,1.5,0,-len);ln(cream,.6,0,1.5,0,-len)
  gem(0,-len,1.1,gold,1.5);end()
 }
 gem(x,y,1.8,'#ff5626')
}
// An articulated foot has a planted phase and a lifted, faster recovery phase.
function greave(kit,hx,hy,x,y,width,lift,knee=1){
 let kx=(hx+x)/2+(1.5+3*lift)*knee,ky=(hy+y)*.5
 plate(kit,hx,hy,kx,ky,width,'#392538')
 plate(kit,kx,ky,x,y,width*.83,'#25192c')
 begin(x,y,atan2(kx-x,y-ky)*.45-.09*lift)
 sprite('boots',kit,0,0,width*2.86,max(14,hypot(kx-x,ky-y)*1.63),122,410,4,[302,297,307,314,301,315][kit])
 end()
}
// The ankle is the pivot, so planted claws cannot skate with the torso.
function paw(n,hx,hy,xx,yy,width,lift){
 let angle=atan2(hx-xx,yy-hy)*.69-.13*lift
 let d=max(12,hypot(xx-hx,yy-hy))
 begin(xx,yy,angle)
 bit('anatomy',n,0,0,width,d+7,.50,.91)
 end()
}
function gauntlet(kit,x,y,ex,ey,w){
 begin(x,y,atan2(ex-x,y-ey))
 sprite('boots',kit,0,0,w*3.3,max(15,hypot(x-ex,y-ey)*1.44),[395,381,392,395,378,393][kit],411,[304,300,309,316,304,317][kit],505)
 end()
}
function sentinel({i,t,p,m,b,w,a,col,u,near,e}){
 const huge=ids(i,6,25,55,61,66),king=i===72,shield=ids(i,3,28,50),caster=ids(i,4,48,60,72)
 const kit=ids(i,55,28,19)?5:ids(i,4,60,72)?3:ids(i,20)?1:ids(i,5,29)?4:ids(i,24,25)?2:0
 const span=huge?1.32:king?1.18:1,sz=huge?60:king?62:i===4?58:51
 const x=1.15*sin(p)*m-3*w+(huge?6:4)*a
 const y=-48+.92*b-(huge?1.55:2.2)*abs(sin(p))*m+3*w+1.5*a
 const lean=.037*cos(p)*m+.033*b+.04*m+.115*a-.102*w
 if(king||i===60||i===48||i===40){
  if(king||i==48)sunDial(.16*t-1.6*a,x,y-4,king?32:25,col,king?12:18)
  begin(x-3,y+2,.12+sin(t*3)*.07+m*.19)
  sprite('capes',kit,0,0,56,50,457,52,5,485);end()
 }
 if(i==61||i==66){
  for(let j=-1;j<=1;j++){
   if(i==66){
    let h=(t*.9+j*1.37+2)%1
    halo(x-12+j*5-6*h,y-19-20*h,8+6*h,'#fb8860',.48*(1-h))
    if(near||w||e?.healing>0)flame(x-11+j*4,y-17,t+j,.32+.55*w+(e?.healing>0?.47:0))
   }else if(near)leaf(x+21*sin(t*1.6+j*2),y-24+4*cos(4*t+j),t+j*2,j?'#f0821d':'#d6bc50',.28)
  }
 }
 const step=huge?9:11
 for(let k of [1,-1]){
  let q=p+(k>0?0:PI),lift=max(0,sin(q))*m
  let px=k*(10*span*(1-m*.65)+a*3)+step*stride(q)*m
  if(ids(i,61,55,5,6))paw(i==55?0:i==6?5:4,x*.45+k*8,y+16,px,-2-lift*7,i==5?17:24,lift)
  else greave(kit,x*.45+k*7*span,y+17,px,-4-lift*(huge?6.4:9),8.65*span,lift)
 }
 const tool=({3:0,4:7,8:2,19:3,20:4,24:5,28:1,29:6,40:3,48:7,50:1,60:11,72:11})[i]
 function arm(k,front){
  let right=k===1,dx=k*span*14,dy=1
  let swing=-k*stride(p)*m*(right&&tool!=null?3.2:6)
  let hx=k*(right&&tool!=null?24:19)*span+swing+((right?1:.3)*a*12)-5*w
  let hy=17+b*1.2+cos(p)*m*k*2-(right?8:4)*w-a*(right?11:3)
  if(right&&shield){hx-=4*a;hy-=5+4*w}
  if(right&&caster)hy-=5
  if(huge){hy+=2;hx-=k*3;hy-=w*6}
  let ex=(dx+hx)/2+k*5-4*a,ey=(dy+hy)/2+5
  if(front===right)return
  plate(kit,dx,dy,ex,ey,8*span,'#423046')

  plate(kit,ex,ey,hx,hy,6.6*span,'#433143')
  if(huge&&i!==55){
   begin(hx,hy,-k*.22+w*.36-a*.55)
   bit('arsenal',i===61?8:9,0,0,36,39,.52,.64);end()
   if(i==6)halo(hx,hy,15,'#fca544',.42)
  }else{
   if(right&&tool!=null){
    let angle=(shield?.06:.18)+m*.12*sin(p)+.042*b-.64*w+a*(shield?.23:caster?.63:1.65)
    begin(hx,hy,angle)
    const width=shield?39:king?68:tool===7||i===40?56:46
    if(a>.08&&!shield&&near){
     begin(0,0);c.globalAlpha*=a*.75
     for(let j=0;j<7;j++){c.beginPath();c.arc(0,0,width*.73-j*1.1,-3+j*.14,-1.56);paint(null,j?col:cream,1);c.globalAlpha*=.7}end()
    }
    bit('arsenal',tool,0,0,width,width,[.52,.5,.53,.49,.53,.54,.49,.44,,,,.43][tool],shield?.5:.8)
    if(tool===5)flame(0,-24,t,.55)
    if(tool===7||tool===11||tool===5)halo(0,-width*.62,12+w*14,col,.49+w*.5)
    end()
   }
   if(!(right&&shield))gauntlet(kit,hx,hy,ex,ey,7.5*span)
   if(!right&&caster){halo(hx,hy+1,9+w*8,col,.8);gem(hx,hy+1,2.5+3*w,col)}
  }
 }
 begin(x,y,lean)
 arm(1,false)
 body(i,0,-3,sz,sz)
 arm(-1,true)
 if(i===8)halo(3,-19,10,gold,.5+.3*sin(t*9))
 if(i===55&&a>.01)shock(13,0,30+18*a,6,t,col)
 if(i===66)halo(6,9,17,gold,.25+w*.7)
 end()
 if(king){
  for(let k=0;k<6;k++){
   let q=k*TAU/6+.7*t+a*.95,xx=x+(39+5*a)*cos(q),yy=y-2+33*sin(q)
   let clr=e&&e.hp/e.max<.35?'#ff404b':hcols[k]
   halo(xx,yy,9,clr,.8);gem(xx,yy,3+w*1.2,clr,1.52)
  }
 }
 if(i==61&&a>.01)for(let j=0;j<4;j++){
  begin((j-1.5)*18,2,.15*sin(j*4+t),.65,a*.65)
  bit('arsenal',8,0,0,27,42,.52,.96);end()
 }
}
// Flapping rotates around a shoulder socket. A second, delayed stroke belongs to
// the smaller feathers (or the hindwings of insects), not the entire body.
function pinion(n,k,x,y,angle,size,layer=false){
 begin(x,y,-k*angle,-k,1)
 if(layer)c.globalAlpha*=.76
 bit('plumes',n,0,0,size,size,.887,.815)
 end()
}
function beast({i,t,p,m,b,w,a,col,near,e}){
 let lion=i==70,bunny=i==51,fort=i==62,ox=i==65,horse=i==49
 let j=lion?7:bunny?8:fort?3:parts[i][1]
 let bulky=ids(i,10,15,30,62,65,70),strideX=bulky?10:12,kit=[0,0,0,4,2,0,0,5,5,3,2,5][j]
 let float=horse?(e?sat((.52-e.hp/e.max)*22):.65+.33*sin(t*2)):0
 let leap=bunny?max(0,sin(p))**.85*m*15+16*a:0
 let rock=m*(bulky?1.55:2.7)*abs(sin(p-.52)),bx=-8-w*3+a*6
 let by=(fort?-32:bunny?-20:bulky?-28:-27)-rock+.86*b+w*3-a*3-leap-10*float
 let gait=bulky?.057:.105,tilt=gait*cos(p)*m-.08*w+.12*a
 const curl=i===7?(e?sat(e.t*4)*sat(4*(4-e.t)):m):0
 if(curl>.001){
  begin();c.globalAlpha*=curl
  begin(0,-25-2*abs(sin(p))*m,p)
  bit('hides',j,0,0,55,74)
  end();end()
  if(curl>=1)return
  c.globalAlpha*=1-curl
 }
 if(lion){
  sunDial(t*.24,bx+23,by-15,34+2*b,col,20)
  halo(bx+25,by-15,51,col,e&&e.t%12<4?.8:.45)
 }
 if(horse)pinion(10,1,bx+1,by-4,-.57+.45*sin(5*t),36)
 if(fort){
  // The banner tracks the actual armor window.
  let flag=e?sat(min(e.t%12,6-e.t%12)*5):sat(.8+.24*b+w-a)
  begin(bx+1,by-17-18*flag)
  ln('#57392b',1.5,0,0,0,29)
  let h=2*sin(5*t)
  path('M0 0Q-8 -3 -18 '+h+'L-13 5 -18 10Q-8 7 0 10Z','#982439','#fde293',.65)
  gem(-7,4,3,gold);end()
 }
 for(let layer of [1,-1]){
  if(layer===-1&&bunny)continue
  for(let k of [-1,1]){
   let q=p+PI*(layer<0)+(k<0?(bulky?1.54:2.65):0)
   let lift=max(0,sin(q))*m
   let hip=bx+8+k*(bulky?17:14)+layer*4
   let xx=hip+strideX*stride(q)*m+k*2+float*(8*k+sin(p)*3)
   let yy=-3-lift*(bulky?6:9)-leap*.87-float*(12+3*k)
   if(ox&&k>0&&layer<0){xx+=sin(t*20)*w*7;yy-=w*4}
   if(bunny){xx=k*10+sin(p)*leap*.46;yy=-3-leap*(.84+k*.1);hip=bx+6+k*5}
   begin();if(layer>0&&!bunny)c.globalAlpha*=.88
   let leg=lion?1:bunny?0:fort?5:[1,1,2,5,2,2,1,3,0,2,2,3][j]
   let knee=hip+(xx-hip)*.28-k*lift*3
   plate(kit,hip,by-1,knee,by+8,bulky?11:7,'#44273a')
   paw(leg,knee,by+5,xx,yy+1,fort?25:bulky?22:horse?19:17,lift)
   end()
  }
 }
 begin(bx,by,tilt*.66)
 if(!bunny&&!fort){
  begin(4,0,.044*sin(t*3.85-.42)-tilt*.54)
  bit('hides',j,0,0,bulky?73:65,bulky?56:48);end()
 }
 if(horse)pinion(10,-1,8,-5,-.29+.47*sin(5*t-.66),49)
 if(i===21)flame(-27,-5,t,.53)
 if(i===30)for(let z=0;z<4;z++){
  let f=(t*1.16+z*.25)%1;halo(-7-f*12,-16-f*22,6+8*f,'#e8f6ff',.8*(1-f))
 }
 if(i===38){
  begin(-2,-15,.44*sin(t*5)+a)
  for(let k of [-1,1])el(k*4,-4,4,4,null,gold,1.45)
  ln(gold,2,0,-3,0,7);end()
 }
 if(i===71||i===53){
  let ice=i===71?'#90e7ff':'#cce4ff'
  for(let z=0;z<(near?9:3);z++){
   let f=(t*.59+z*.23)%1
   star(6-40*f,-13-22*sin(f*PI)+6*sin(z*8),1.9*sin(f*PI),ice,f*2)
  }
 }
 let nx=fort?8:bunny?9:lion?23:26,ny=fort?-11:bunny?-7:lion?-17:i===15||i===7?-8:-14
 let sz=fort?74:lion?61:bunny?49:i===71?62:bulky?54:52
 begin(nx+6*a,ny+2.2*b+(ox?9:4)*w-3*a,(fort?.025:.075)*sin(p+.5)*m+.04*b+(ox?.38:.18)*w-.14*a)
 body(i,0,0,sz)
 if(ox&&w>.05)flame(15,6,t,w*.46)
 if(i===71&&a>.05)for(let z=-1;z<=1;z++)shock(8,-11,23+a*12,z*12,t+z,col)
 end();end()
}
function crawler({i,t,p,m,b,w,a,col,near}){
 const queen=i===63,scorpion=i===35,mantis=i===45,crab=queen||i===11
 let n=mantis?2:i===54||crab?3:4,r=queen?30:mantis?17:23
 let y=(queen?-36:mantis?-45:-31)+b*1.17-abs(sin(p*1.5))*m*2.6+w*3
 let kit=queen?2:mantis?4:scorpion?3:i===54?5:0
 if(scorpion){
  let x=-4,yy=y
  for(let k=0;k<12;k++){
   let ang=k*.36-3.43+.18*cos(t*3-k*.32)+.44*a-.18*w
   x+=6.3*cos(ang);yy+=6.3*sin(ang)
   begin(x,yy,ang);bit('anatomy',10,0,0,15-k*.51);end()
  }
  begin(x,yy,a*.9-.42);path('M-4 -2Q6 -6 7 15L1 6 -5 5Z',grad('#f5bdff','#7413e5'),gold,.48);end()
 }
 for(let j=n-1;j>=0;j--)for(let k of [-1,1]){
  let q=p+PI*(j+(k<0))+.48*j,lift=max(0,sin(q))*m
  let xx=k*(12+j*7)+stride(q)*m*7,yy=-1.3-8*lift
  let hx=k*r*.55,hy=y+5,ex=k*(r+1+j*4)+stride(q-.5)*m*4,ey=y+5+5*(n-j)-6*lift
  plate(kit,hx,hy,ex,ey,5.5,'#43243a')
  if(!mantis){
   const dx=xx-ex,dy=yy-ey
   begin(ex,ey,atan2(-dx*k,dy)+.31,k,1)
   bit('anatomy',crab?7:6,0,0,crab?24:21,hypot(dx,dy)*1.15,.38,.115)
   end();continue
  }
  begin(ex,ey,atan2(ex-xx,yy-ey))
  let d=hypot(xx-ex,yy-ey)
  path('M-3 0L0 '+d+' 3 0Z',grad(col,dark,0,d),dark,.83)
  ln(cream,.63,-2,0,0,d*.87);gem(0,0,3,col);end()
 }
 begin(a*4,y,.08*m*cos(p)+b*.026-.19*w+.1*a)
 body(i,0,-5,queen?66:mantis?55:50)
 if(crab||mantis||scorpion)for(let k of [-1,1]){
  let dx=k*((queen?36:29)+5*w-a*(queen?25:15)+3*sin(t*3+k))
  let dy=5+3*cos(t*3+k*1.6)-16*w-7*a
  plate(kit,12*k,3,dx,dy+5,7,'#5c3148')
  begin(dx,dy,k*(.34+w*.39-a*.69),k,1)
  if(mantis){bit('arsenal',3,0,0,43,43,.52,.85);halo(0,-14,18,col,.46)}
  else bit('arsenal',10,0,0,queen?36:25,queen?39:29,.44,.61)
  end()
 }
 if(queen&&a>.1){halo(0,-17,30,col,a);star(0,-17,9*a,cream,t)}
 end()
}
function fly({i,t,p,m,w,a,b,col,u,near,e}){
 let owl=i===68,ray=i===67,tiny=ids(i,36,43),kite=i===44
 let n=owl?9:ray?8:parts[i][1]
 let f=[9,7.7,5.2,29,36,3.85,6.4,7.3,4.2,4.5][n],q=t*f+.45*m
 let height=tiny?1.7:owl?4:ray?5:3.46
 let y=-46+height*sin(q-.9)+2.8*b-8*w+11*a
 if(ray&&e)y+=sat(min(e.t%13-5,13-e.t%13)*2)*11
 let x=sin(t*2.4)*(tiny?5:1.5)+12*a-4*w
 begin(x,y,-.13*w+.33*a+.046*sin(q*.45))
 if(owl)sunDial(t*.15,0,-3,35,gold,12)
 if(ray){
  let xx=0,yy=6
  for(let k=0;k<11;k++){
   let nx=-k*4.55,ny=10+.95*k+sin(k*.57-4*t)*k*.92
   ln('#7933c6',3-k*.23,xx,yy,nx,ny);ln('#f5baff',.64,xx,yy,nx,ny);xx=nx;yy=ny
  }
 }
 if(kite)for(let k of [-1,1]){ln('#d8b97a',.6,12*k,8,37*k,-15+7*sin(q));gauntlet(0,16*k,7,8*k,3,6)}
 for(let k of [1,-1]){
  let angle=(kite?-.4:ray?-.57:-.48)+(kite?.17:tiny?.58:ray?.4:.49)*sin(q-.09*k)+.18*w-.28*a
  let size=ray?51:owl?48:kite?46:tiny?37:43
  if(tiny||owl||ray||i===23)pinion(n,k,k*9,2,angle-.35-.18*cos(q),size*.77,true)
  pinion(n,k,k*11,kite?-12:0,angle,size)
  if(ids(i,9,23,46,56,68,33)){
   let leg=k*7-3*m+sin(q-.7)*2,h=owl?21:16
   ln('#9c6444',3,k*6,8,leg,h)
   for(let z=-1;z<=1;z++)ln(cream,1.1,leg,h,leg+3*z,h+4,leg+3*z+2,h+4.4)
  }
  if(ray||i===33)if(w+a>.07||ray&&(!e||e.t%13<5))shock(k*15,-3,k*(48+5*cos(q)),-19-21*sin(q),t,col)
 }
 if(i===23)for(let j=-2;j<=2;j++)flame(-10+j*3,16,t+.16*j,.49)
 begin(0,0,-.044*sin(q-.56))
 body(i,0,0,owl?59:ray?65:tiny?42:50)
 if(owl)clockHand(6,6.2,11,t,u)
 if(i===36)halo(-12,12,10+5*a,gold,.5+.4*sin(t*6))
 end();end()
}
function serpent({i,t,p,m,w,a,b,col,near}){
 let dragon=i===69,fin=i===42,horse=i===14
 let x=9+10*a-5*w,y=(dragon?-53:-47)+4*b-9*w-(horse?17:-2)*a
 let count=dragon?24:19
 // Spine positions are sampled from the same travelling wave for scales and fins.
 for(let j=count;j>=0;j--){
  let h=j/count,q=t*(dragon?3:4.1)-h*6+p*.24
  let xx=x-10-36*h+sin(q)*(6+13*h),yy=y+7+h*30+sin(h*PI)*9+cos(q)*4
  let r=(dragon?11:8)*(1-.91*h)
  if(horse){
   el(xx,yy,r,r,grad('#ffe3af','#ba346f',yy-r,yy+r),gold,.38)
   if(j%3==0)gem(xx,yy-r,r*.58,col,1.55)
  }else{
   begin(xx,yy,-.59-.38*cos(q));bit('anatomy',i==32?9:8,0,0,r*2.1+2,r*2.02+2);end()
  }
 }
 if(fin)for(let k of [-1,1])pinion(11,k,x-9+k*6,y+3,-.56+.36*sin(t*7),37)
 begin(x,y,.058*b+.09*m*cos(p)-w*.16+.23*a)
 body(i,0,0,dragon?66:53)
 if(i===32)shock(-24,9,18+a*19,5,t,col)
 if(dragon||horse)for(let z=0;z<4;z++){
  let h=(t*.9+z*.25)%1
  begin(-22-h*14,15+h*19,h*.32,1,.22);c.globalAlpha*=sin(h*PI)*(.51+.39*a)
  el(0,0,18+13*h,18+13*h,null,col,1.6);end()
 }
 end()
}
function jelly({i,t,p,m,w,a,b,col,near}){
 let ship=i===64,oct=i===17,n=ship?8:oct?6:9
 let y=-47+4*b-8*w+4*a,x=5*a-3*w
 for(let j=0;j<n;j++){
  let k=j/(n-1)*2-1
  if(ship){
   let side=k<0?-1:1,outer=abs(k)
   begin(x+k*19,y+9,side*(.7*outer-.44+.27*sin(t*3.2-outer*4+k)+.59*a-.26*w),side,1)
   bit('anatomy',11,0,0,24+11*outer,36-6*outer,.18,.25)
   end()
   continue
  }
  let xx=x+k*10,yy=y+4
  for(let z=0;z<15;z++){
   let v=z/15,len=ship?3.48:2.57
   let angle=k*(.45+v*v*2.14+w*.32)+.41*sin(t*3-v*6+j*1.15)-m*.22+a*(k>0?1:-1)*.76
   let nx=xx+len*sin(angle),ny=yy+len*cos(angle)
   let d=(ship?9.2:oct?5.7:2.6)*(1-v*.92)
   ln(shade(col,-131),d+.87,xx,yy,nx,ny);ln(shade(col,-59),d,xx,yy,nx,ny)
   ln(col,d*.22,xx-d*.21,yy,nx-d*.21,ny)
   if(near&&z%2==1&&i!=13)el(xx,yy,d*.21,d*.19,null,'#dff4ec',.54)
   xx=nx;yy=ny
  }
 }
 begin(x,y,.1*b+.13*a-.08*w)
 body(i,0,0,ship?72:57)
 if(ship)halo(12,-3,9,col,.4+.4*cos(t*5))
 end()
}
function oddity({i,t,p,m,w,a,u,b,col,near}){
 let slime=ids(i,1,52),box=i===58,clock=i===37,bomb=i===27,sun=i===47,slug=i===22
 let jump=slime||box?max(0,sin(p))**.85*m:0
 let x=(slime?2.8:1.7)*sin(p)*m+7*a-3*w
 let y=slime?(i==1?-26:-27)-14*jump-12*a+1.5*b+w*4:slug?-25-abs(sin(p))*m:box?-29-jump*7:-44+4*b+7*a-6*w
 if(slime||slug)for(let z=0;z<5;z++){
  let h=(t*.88+z*.2)%1
  el(-3-h*37,2*cos(5*z),11*(1-h),2.4*(1-h),col+'8a',null)
 }
 if(slime){
  for(let k of [-1,1])el(x+k*14,y+20,11-4*jump,5,grad(col,shade(col,-90),y+15,y+24),null)
 }
 begin(x,y,slime?.14*sin(p)*m+.05*b-.26*w+.26*a:slug?.03*sin(p):.05*b+.08*cos(p)*m-.18*w+.18*a)
 if(i===16||i===57||i===41){
  for(let z=0;z<6;z++){
   let f=(t*.85+z*.1667)%1,xx=(i===41?0:-27)*f+sin(t*5+z)*11
   halo(xx,9+25*f,(1-f)*17+1,col,.52*(1-f))
  }
  if(i===16){
   begin(20,10,.35+.17*b+1.3*a-.56*w)
   bit('arsenal',3,0,0,42,44,.49,.83);end()
  }
 }
 if(sun)sunDial(-t*.4,0,0,31,col,16)
 if(i===12||i===18)pinion(4,-1,-12,3,-.95+.35*sin(t*9),24)
 if(box){
  let hinge=.045+.07*(1+sin(t*4))+.44*w-.04*a
  for(let k of [0,1]){
   begin(-25,1,k?-hinge:0);c.translate(25,-1)
   c.beginPath();c.rect(-40,k?-42:0,80,42);c.clip()
   body(i,0,0,59);end()
  }
 }else{
  let size=slime?65:slug?65:sun?59:i===12?53+7*w:57
  body(i,0,0,size)
 }
 if(clock)clockHand(0,5,15,t,u)
 if(bomb){flame(-12,-24,t,.37+w*.38);star(-12,-24,2+1.5*sin(13*t),gold,t)}
 if(i===39){
  let r=27*cos(t*22)
  ln('#ffde8b',1.5,-r,-21,r,-21)
  halo(4,4,10+9*w,gold,.55+.38*b)
  if(a>.05){ln(gold,2,4,4,48*a,13);star(48*a,13,3,cream,t)}
 }
 if(i===18)star(16,-14,3+1.4*sin(t*5)+4*w,col,t)
 if(i===31||i===34)for(let k of [-1,1]){
  let h=t*5+k*3;shock(6*k,5,cos(h)*29*k+a*21,15+15*sin(h),t+k,col)
 }
 if(i===41||i===13||i===57||i===47||i===52)for(let z=0;z<4;z++){
  let q=3.6*t+z*PI*.5
  star(30*cos(q),10+11*sin(q),1.6+a*1.7,col,t)
 }
 end()
}
function monster(i,t,p,m,w,a,u,e){
 let near=abs(c.getTransform().a)>1.8,col=soul(i),b=sin(t*(2.1+i%6*.22)+i*.61)
 let pose={i,t,p,m,b,w,a,col,u,near,e}
 if(i==8&&!e&&u>=0&&u<=1)e={hidden:sin(u*PI)**3}
 if(near||i>60)halo(0,-37,49,col,.2+.055*b+.23*w)
 begin()
 if(i===8&&e?.hidden){c.beginPath();c.rect(-95,-100,190,103);c.clip();c.translate(0,59*e.hidden)}
 if(i===16&&e?.t<3)c.globalAlpha*=.51
 if(parts[i][0]==='troops'||ids(i,48,50,55,60,61,66,72))sentinel(pose)
 else if(parts[i][0]==='beasts'||ids(i,51,62,70))beast(pose)
 else if(ids(i,11,26,35,45,54,63))crawler(pose)
 else if(ids(i,32,42,69,14))serpent(pose)
 else if(ids(i,13,17,64))jelly(pose)
 else if(ids(i,9,23,33,36,43,44,46,56,67,68))fly(pose)
 else oddity(pose)
 end()
 if(!near&&!a&&!w)return
 begin()
 c.globalCompositeOperation='lighter'
 if(near){
  let n=i>60?19:10
  for(let z=0;z<n;z++){
   let f=(t*(.28+.026*(z%7))+z*.379)%1
   let x=(23+z%8*2)*cos(z*27+f*1.7)-m*15*f,y=-3-f*74
   c.globalAlpha=sin(f*PI)*.82
   if(ids(i,2,5,61,69))leaf(x,y,t*2+z,col,.15)
   else if(ids(i,13,14,17,18,64))el(x,y,1.7,1.7,null,col,.36)
   else star(x,y,(1.1+.62*sin(t*6+z))*sin(PI*f),col,t+z)
  }
 }
 if(w>.02){c.globalAlpha=.36*w;halo(14,-36,39,col)}
 if(u>.41&&u<1){
  let r=(u-.41)/.59
  c.globalAlpha=1-r
  if(ids(i,1,6,25,30,38,51,52,55,61,62,63,64,65,66,69,70,72)){
   begin(4,0,0,1,.235);el(0,0,16+51*r,16+51*r,null,col,2.4*(1-r));end()
  }
  for(let j=0;j<9;j++){
   let q=j*2.4,xx=23+(36+18*cos(q))*r,yy=-31+36*sin(q)*r+10*r*r
   star(xx,yy,.95+.65*(1-r),col,q+t)
  }
 }
 end()
}
