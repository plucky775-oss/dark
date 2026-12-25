// The seven heroes share six articulated armor rigs. The portrait and equipment atlases have 512px cells.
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
function hero(id,t,p,move,wind,a,blink){
 const sun=id===99,i=sun?5:id-73,col=hcols[heroIndex(id)],heavy=i==0,knight=i==5
 const near=c.getTransform().a**2>3.5
 const cloth=sun?'#673793':['#572415','#3c52a3','#561027','#461477','#0a5942','#233774'][i]
 const breath=sin(t*3+i*.62),bob=.78*breath-2.1*abs(sin(p))*move+wind*2.1+a*1.5
 const tilt=.055*move+.11*a-.07*wind
 const wide=heavy?1.3:knight?1.1:1
 const shoulder=heavy?-64:-73,hip=heavy?-39:-46
 const dx=(a*6-wind*2)+1.4*move*sin(p)
 if(sun){
  begin(dx,shoulder+bob)
  halo(0,-12,48,gold,.55)
  begin(0,-14,t*.22)
  el(0,0,19,19,null,gold,1.5);el(0,0,21,21,null,cream,.72)
  for(let j=0;j<16;j++){
   c.rotate(PI/8)
   poly(cream,-1,-21,0,-(j%2?26:33)-a*8,1,-21)
  }
  end()
  for(let side of [-1,1]){
   begin(side*5,3,side*(.09*breath-.38*a),side,1)
   for(let j=0;j<7;j++){
    begin(1,1+j*.88,.195*j+.06*sin(2*t-.42*j),1-j*.052)
    path('M0 2 Q18 -8 39 -35 Q36 -5 0 6Z',grad('#fffef1','#d99b45',-25,5),'#a96a1b',.8)
    ln(cream,1,1,3,22,-10,35,-26)
    end()
   }
   end()
  }
  end()
 }else rune(i,t,a,near)
 halo(0,-48,52,col,.19+.04*breath)
 // Cape suspension point and independent flowing streamers.
 begin(dx-3,shoulder+bob,-.19+move*.29+.052*sin(3.1*t-.54)+.17*a)
 let capeWidth=heavy?58:i==3?66:68
 const cape=sun?3:i
 sprite('capes',cape,0,0,capeWidth,capeWidth,466,52,cape%3===1?0:6,cape%3===1?470:512)
 end()
 function leg(k){
  let q=p+(k==1?0:PI),s=sin(q),lift=max(0,s)*move
  let ankleX=(heavy?14:11)*k*(1-.65*move)+14*stride(q)*move+k*a*2.7
  let ankleY=-4-10*lift
  let hx=dx*.65+k*6*wide,hy=hip+bob
  let bend=2.2+lift*5+wind*2
  let kneeX=ankleX*.54+hx*.46+bend,kneeY=hy*.51+ankleY*.49
  let angle=atan2(kneeX-ankleX,ankleY-kneeY)
  let scale=heavy?1.35:knight?1.13:1
  let tone=i==1||i==4?'#d7daed':i==5?'#434571':'#31233d'
  plate(i,hx,hy,kneeX,kneeY,8.2*scale,tone)
  begin(ankleX,ankleY,angle*.67-.09*lift)
  let w=heavy?31:knight?28:25
  sprite('boots',i,0,0,w,heavy?29:33,122,410,4,[302,297,307,314,301,315][i])
  end()
 }
 leg(1);leg(-1)
 begin(dx,shoulder+bob,tilt)
 const headY=[-9.6,-9.1,-8.95,-8.7,-9.1,-9.1][i]
 begin(0,headY,-tilt*.74+.028*breath)
 locks(i,t,move,a)
 end()
 // Hand targets in shoulder-local space.
 let swing=5*move*stride(p),f=sin(t*3.1)
 let left=[[-17+6*a,24-7*wind],[ -17+6*a,24-8*wind],[1+17*a-7*wind,25-17*wind-8*a],[-14-3*wind+11*a,23-15*wind-7*a],[15-18*wind,12-8*wind-5*a],[0+16*a-8*wind,22-8*wind-10*a]][i]
 let right=[[19+9*a,20-7*wind],[24+6*a,13-8*wind-5*a],[19+5*a,24+2*f],[21+8*a,15-3*wind-9*a],[33+4*wind+5*a,10-6*wind],[19+12*a-5*wind,15-8*wind-10*a]][i]
 left[0]+=swing;right[0]-=swing*.63
 if(i==5){
  let angle=.99-.31*wind+.55*a+.06*f
  right=[left[0]+19*sin(angle),left[1]-19*cos(angle)]
 }
 left[1]+=breath;right[1]+=knight?breath:-breath
 function arm(k,hand,upper,lower){
  let sx=k*(heavy?17:knight?13:11),sy=4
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
 function blade(x,y,angle,size,key){
  begin(x,y,angle)
  let tip=size*.69
  if(a>.06){
   c.save()
   c.globalAlpha*=a*.75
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
 if(i==3)blade(...right,1.32+f*.1-.83*wind+.26*a,40,3)
 if(i==4){
  begin(...right,.1+.04*f-.1*wind)
  c.save()
  c.clip(new Path2D('M-25 -39 L-9 -38 L-5 -30 L6 -23 L6 25 L-7 30 L-10 38 L-26 38 L-28 28 L-16 16 L-15 -26 L-23 -30 Z'))
  sprite('relics',4,0,0,85,80,318,239)
  end()
  let nock=-15-21*wind
  ln('#ffefaa',.36,-13,-28,nock,0,-13,24)
  if(a<.5){ln('#d3ffe5',.62,nock,0,nock+51,0);gem(nock+51,0,2,col)}
  star(1,-19,2.4,col,t);end()
 }
 if(i==1){
  let x=right[0]+3,y=right[1]-16+1.9*sin(t*3.8)
  halo(x,y,23,col,.66)
  begin(x,y,t*.76,.99,.33);el(0,0,16,16,null,'#b4f3ff',.4);end()
  sprite('relics',1,x,y,29,29,256,237)
  star(x-4,y-6,3,col,t*.2)
 }
 arm(1,right,false,true)
 arm(-1,left,true,false)
 // The neck is attached at the gorget and follows the shoulder rotation.
 let neck=i===3?'#352049':i===0?'#883c23':'#bb745e'
 path('M-3 -8L2 -8 1.6 -4 4 1 -4 1 -2 -4Z',grad('#4c2c41',neck,-8,0),'#2d1626',.48)
 let bodyW=[54,41,44,41,41,47][i]
 sprite('suits',i,0,0,bodyW,heavy?44:47,256,85)
 if(sun){
  path('M-14 0Q-7 6 2 8Q9 6 13 0L9 10 1 16 -7 10Z',grad('#ffedb1','#844218',1,15),'#743705',.47)
  for(const k of [-1,1]){
   begin(1,8,0,k,1)
   ln(cream,.54,2,1,6,-1,10,-5)
   ln(gold,.54,3,3,8,0,11,-4)
   end()
  }
  halo(1,9,10,gold,.55);gem(1,9,3.5,gold,1.3)
 }
 begin(0,headY+.23*breath,-tilt*.74+.028*breath)
 let head=[21.4,16.4,16.8,17.6,16.7,17.1][i]
 if(sun){
  // Helmet follows the neck independently of the wing pivots.
  begin(0,0,0,.081)
  c.translate(-294,-169)
  c.clip(new Path2D('M324 274L262 233 232 216 246 197 237 169 211 181 150 120 155 108 133 56 146 60 147 13 211 85 232 133 249 101 270 112 312 52 332 111 345 87 365 135 389 74 418 23 419 100 424 110 404 155 388 173 376 198 372 186 355 245Z'))
  c.drawImage(sheets.aurel,0,0,627,627)
  end()
  star(3,-2,1.3+.4*breath,gold,t)
 }else sprite('faces',i,0,0,head,head,[268,284,273,263,290,280][i],252)
 // Jewelry glints, periodic and offset from the idle breathing cycle.
 const shine=max(0,sin(t*2.4+i))**9
 if(shine>.01)star([-.6,-2,-2,-3,-3,.7][i],[-3,-4,-2,-5,-2,-4][i],shine*1.21,cream,t*.4)
 end()
 if(i==2)blade(...left,1.02+.035*f-1.24*wind+1.17*a,81,2)
 if(i==3)blade(...left,-1.8-.24*f+.84*wind-.65*a,40,3)
 if(i==5){
  let angle=.99-.31*wind+.55*a+.06*f
  begin(...left,angle)
  if(sun){
   limb('#b66712',3,0,29,0,-57)
   ln(cream,.7,1,29,1,-54)
   for(let k=-29;k<29;k+=4)ln(gold,.69,-1.5,k+2,1.5,k)
   gem(0,29,3.4,gold,1.8)
   el(0,-48,12,12,null,gold,2)
   path('M0 -78L5 -50 15 -48 4 -44 0 -30 -4 -44 -15 -48 -5 -50Z',cream,gold,1.8)
   for(let k of [-1,1]){
    begin(0,-48,0,k,1)
    path('M0 17L6 9Q14 4 12 -8Q17 0 9 12L3 12Z',gold,'#743705',.42)
    ln('#fffdf1',.52,0,-27,2,-5,9,0,3,6,0,10)
    end()
   }
   gem(0,-48,5,'#ff7800',1.6);star(0,-49,4.5,cream,t)
  }else sprite('relics',5,0,0,94,103,256,314)
  halo(0,-48,15,sun?gold:'#47afff',.38);star(0,-62,3,col,t*.4);end()
 }
 arm(-1,left,false,true)
 if(i===0){
  begin(...right,.13+.04*f-.18*a)
  halo(0,0,29,'#ffa02c',.35)
  sprite('relics',0,2,0,58,56,256,256)
  star(2,-16,3,cream,t);end()
 }
 end()
 if(!sun)motes(i,t,a,near)
}
