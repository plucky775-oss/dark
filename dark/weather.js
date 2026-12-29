// Hand-placed landmarks and moving effects, in the original 960 x 540 world.
// These points are independent of the combat simulation and never change a route.
const places=[
 ['첫잎 개울과 풀꽃','grove','0 858 446 139;0 934 494 107;8 187 381 47;8 240 399 29','427 500 285 29;777 464 97 22',''],
 ['단풍잎과 여우 석상','leaves','1 89 139 155;1 24 191 143;1 836 533 119;1 910 503 140'],
 ['도토리와 참나무','grove','0 878 149 149;0 768 103 96;8 158 502 55;0 36 337 108'],
 ['발광 포자와 버섯','spores','7 40 233 114;10 910 489 122','824 362 62 13;574 511 66 12','782 80 47;658 91 23;103 369 49;215 62 35;726 448 37'],
 ['꽃비 내리는 황금나무','gold','2 874 489 144;2 933 395 109;8 162 467 56;2 65 185 139','108 319 57 18','126 91 84;296 57 43'],
 ['채석장에 날리는 돌가루','dust','11 932 207 100;11 16 362 113'],
 ['빛을 머금은 호박석','amber','','','56 401 74;106 174 44;817 446 67;896 341 76;706 81 27'],
 ['폐광의 등불과 안개','lamp','','','208 139 27;128 158 32;829 118 21;672 155 24'],
 ['핏빛으로 맥동하는 수정','ruby','','','77 144 100;223 44 75;783 438 72;916 363 67;360 78 42'],
 ['석문 양옆의 폭포와 횃불','fall','','77 221 37 10;876 171 41 10','480 114 88'],
 ['야자수와 소라 여울','tide','5 76 454 143;5 147 496 98;5 927 138 146','501 265 301 186;660 470 130 44;334 221 93 90','138 97 43'],
 ['노을빛 파도','dusk','9 40 263 65;9 813 502 79','492 252 267 155;424 135 176 55;796 457 102 51'],
 ['바닷길을 비추는 등대','beacon','9 64 482 71;9 860 537 65','453 283 330 174;297 119 152 64','862 41 46'],
 ['벚꽃이 흐르는 물길','blossom','4 61 130 152;4 889 526 159;9 90 374 78','475 275 327 179;344 432 164 58'],
 ['빛 내리는 산호 왕좌','reef','9 127 508 105;9 918 421 134;9 50 399 92','474 304 336 173','491 92 76;116 138 27;829 171 29'],
 ['망령의 배와 물안개','mist','11 66 187 100;11 914 515 88','501 305 334 167','806 151 23;690 180 22;784 225 30'],
 ['먹빛 수면과 달빛','moon','','466 276 317 159;708 211 105 90','859 33 53'],
 ['해저에서 솟는 기포','deep','9 19 445 82','516 312 256 183','302 86 43;815 390 58'],
 ['고래뼈에 밀려오는 파도','bones','','733 463 199 56;850 357 104 58'],
 ['침몰선과 도깨비불','wreck','','428 298 305 182','80 156 60;654 233 35;735 203 45;801 391 50'],
 ['불티가 흐르는 산비탈','fire','7 42 409 115','','110 94 63;852 447 77;154 153 51'],
 ['현무암 사이 용암','basalt','','','934 211 49;174 521 54;751 498 73;37 400 39'],
 ['불새의 알과 빛나는 깃털','nest','','','124 104 79;211 94 63;314 41 91;39 327 64'],
 ['모닥불과 불 밝힌 마을','torch','','','111 123 46;212 84 32;627 58 56;781 100 36;789 472 53'],
 ['분화구의 용암 폭포','lava','','','97 259 73;721 55 82;847 109 91;267 475 82;746 416 88;171 95 82'],
 ['수차와 수로의 물보라','locks','','495 319 291 159;533 175 211 81'],
 ['굴뚝의 연기와 창가 불빛','smoke','','','183 72 41;692 111 23;172 162 31;720 168 32'],
 ['주철 성벽의 경계등','steel','','','193 191 32;893 97 26;663 65 33'],
 ['쏟아지는 수문과 흰 증기','sluice','0 917 183 102','169 293 73 130;303 452 126 39'],
 ['왕실 대장간의 쇳물','forge','','','560 92 85;356 103 31;914 244 71;58 194 51'],
 ['마력 기둥과 풀잎','static','0 136 102 108;8 189 460 43;8 56 491 66','','107 242 58;762 31 30'],
 ['나루터에 비치는 뇌광','surge','','546 273 252 171;667 129 134 63','61 102 37;233 76 27;864 366 47'],
 ['먹구름과 번개','tempest'],
 ['빗방울이 맺히는 회랑','rain','','488 286 331 187'],
 ['벼락이 모이는 자수정','altar','','','106 107 61;885 113 50;684 498 56;42 405 39'],
 ['꽃잎과 맞물린 톱니','rose','4 47 125 119;8 116 441 86;8 883 489 62'],
 ['종소리의 금빛 파문','chime','8 166 491 60;8 761 98 55','','195 112 40;286 78 31'],
 ['공방의 황동 태엽','gear','','','121 210 31;185 449 57;837 81 49'],
 ['별을 관측하는 천구','orbit','','','158 112 58;840 419 44'],
 ['자정을 가리키는 시계','clock','','','225 89 57;925 249 37'],
 ['구름 위 회전 풍차','mill','0 880 161 98;8 458 493 50;8 61 374 43'],
 ['대나무와 계곡물','bamboo','6 63 260 181;6 85 432 173;6 932 121 131;6 38 515 139','757 465 77 29'],
 ['벚꽃과 꿀벌','honey','4 113 183 151;4 204 110 119;8 820 152 47','', '143 162 53'],
 ['비단 연과 홍등','kite','0 940 361 86;8 424 454 48'],
 ['청룡과 구름 폭포','dragon','11 54 320 114;11 905 517 94','','727 82 31;807 120 32'],
 ['새벽빛에 흩날리는 깃털','dawn','4 54 156 159;4 95 474 118;8 151 495 49','','779 145 59'],
 ['무지개 아래 쏟아지는 빛','rainbow','8 95 465 67;8 892 479 69','','758 120 96'],
 ['은빛 나무와 성당의 불꽃','abbey','4 53 134 161;8 135 499 81','','844 164 65'],
 ['천마 석상과 구름 그림자','stable','0 51 167 101;8 239 494 44;8 822 473 58'],
 ['태양의 날개와 광륜','sun','','','487 53 92;480 143 88;784 166 41;177 165 40'],
 ['고요히 눈 내리는 숲길','snow','3 842 151 144;3 932 215 148;3 78 448 147;3 179 479 103;3 264 541 86','','265 80 54;883 347 39'],
 ['빙판 밑의 물결','fjord','3 130 134 97;3 917 350 134','470 266 288 127','112 110 32;850 393 37'],
 ['송곳니 빙하의 눈보라','blizzard','3 33 350 92'],
 ['얼음 결정의 푸른 섬광','crystal','','','119 103 65;252 151 53;875 111 65;836 451 50;668 110 50'],
 ['수면에 비친 오로라','aurora','3 118 134 119;3 895 444 100;3 932 479 158','475 315 280 134','158 122 54;248 137 33'],
 ['일식의 불타는 테두리','eclipse','','','239 133 68;658 480 53;902 359 57'],
 ['검은 장미의 영혼불','thorn','7 36 238 141;7 934 487 152','','148 209 36;282 130 43;686 153 33;869 393 37'],
 ['잊힌 보석과 화롯불','treasure','','','112 142 35;812 407 39;696 122 24'],
 ['공허를 떠도는 수정','void','','','137 168 91;703 101 85;793 420 92'],
 ['꺼진 왕관과 별의 소용돌이','crown','','','453 37 102;267 98 44;676 74 44']
]
const anchors=s=>!s?[]:s.split(';').map(v=>v.split(' ').map(Number))
function populate(map){
 const [title,theme,trees,water,lights]=places[map.n-1]
 const rng=stream(499*map.n)
 let motes=Array.from({length:138},()=>[rng()*960,rng()*540,rng(),rng()*TAU])
 return Object.assign(map,{title,theme,trees:anchors(trees),water:anchors(water),lights:anchors(lights),motes})
}
function ripples(x,y,rx,ry,t,k,tint='#dbfcff'){
 begin(x,y)
 const n=min(110,Math.floor(rx*ry/430)+10)
 for(let j=0;j<n;j++){
  let phase=j*24.17+k,q=j*.723,flow=t*(.46+.24*sin(phase)) +phase
  let a=cos(phase)*Math.sqrt((j+.3)/n),b=sin(phase)*Math.sqrt((j+.3)/n)
  let xx=rx*a+8*sin(flow),yy=ry*b+3.6*sin(flow*.81)
  let brightness=.5+.5*sin(t*2.67+yy*.105+1.1*sin(q+t)+xx*.076)
  let l=(3+brightness*8)*(1+.35*cos(phase))
  c.globalAlpha=.09+brightness**4*.49
  c.beginPath();c.moveTo(xx-l,yy)
  c.bezierCurveTo(xx-l*.3,yy-2.4,xx+l*.28,yy+2,xx+l,yy-1.3*sin(flow))
  paint(null,tint,.56+brightness*.8)
  if(brightness>.86&&j%4===0)star(xx,yy,3.6*(brightness-.86)/.14,tint,0)
  if(j%9===0){
   let p=(t*.39+j*.29)%1
   c.globalAlpha=.43*sin(p*PI)
   el(xx,yy,p*18,p*4.7,null,tint,.85)
   el(xx,yy,p*11,p*3,null,tint,.46)
  }
 }
 end()
}
function cascade(x,y,dx,dy,width,t,tint='#b9f3ff'){
 begin(x,y)
 for(let k=0;k<25;k++){
  let p=(t*(1.2+(k%7)*.13)+k*.31)%1,off=(k*.674%1-.5)*width
  let a=off+p*dx,b=p*p*dy
  c.globalAlpha=sin(p*PI)*.65
  ln(tint,.7+k%3*.57,a,b,a+dx*.09,b+dy*.19*p)
  c.globalAlpha=.25*(1-p)
  el(off+dx+sin(k)*p*12,dy-p*10*sin(k),1+p*4,1+p*1.8,tint,null)
 }
 end()
}
function wildfire(x,y,t,s,col='#ff670e'){
 begin(x,y,0,s)
 c.globalCompositeOperation='lighter'
 halo(0,-8,43+4*sin(7*t),col,.45)
 for(let i=0;i<5;i++){
  let z=t*4.57+i*8.23
  let px=6*sin(i*11.7),dx=sin(z)*3+2.2*cos(z*1.84)
  let h=(17+7*sin(z*1.36))*(1-.065*abs(px))
  begin(px,0)
  let g=c.createLinearGradient(0,0,0,-h)
  g.addColorStop(0,'#fff7cb');g.addColorStop(.3,col);g.addColorStop(1,col+'08')
  c.beginPath();c.moveTo(-4,1)
  c.bezierCurveTo(-7,-h*.48,dx+1,-.61*h,dx+3,-h)
  c.bezierCurveTo(dx+1,-.54*h,8,-h*.43,3,0)
  paint(g,null);end()
  let p=(t*1.05+i*.37)%1
  el(px+5*sin(z*.4),-11-p*24,1-p,(1-p)*1.7,cream,null)
 }
 end()
}
function drift(map,t,flavor){
 const snow=flavor==='snow',ash=flavor==='ash',falling=snow||flavor==='petals'||flavor==='leaves',bubble=flavor==='bubbles'
 const count=Math.floor((snow?135:falling?44:ash?65:40)*(lighting.enabled?1:.5))
 let breeze=map.theme==='blizzard'?80:map.j===8?40:14
 begin()
 for(let i=0;i<count;i++){
  let [x,y,r,q]=map.motes[i]
  let speed=(ash?30:snow?29:falling?24:13)*(.56+1.32*r)
  let yy=(y+(falling?1:-1)*speed*t)%600
  yy=(yy+600)%600-26
  let xx=(x+60+t*breeze*(.7+r)+sin(q+t*(1.3+r))*11)%1050-45
  c.globalAlpha=.25+.61*(.5+.5*sin(t*(1+r)+q))
  if(snow){el(xx,yy,.6+1.4*r,.75+1.5*r,'#e4fdff',null)}
  else if(falling){
   let color=flavor==='petals'?['#ffbad2','#fff5da','#ff9fb6'][i%3]:map.theme==='leaves'||map.j==11?['#ff8046','#ec4356','#ffbc4f'][i%3]:map.theme==='gold'?'#ffcc58':i%2?'#b6d451':'#70be56'
   begin(xx,yy,q+t*1.68);el(0,0,1.1+1.3*abs(sin(q+2*t)),2.1+r*2.8,color,null);end()
  }else if(bubble){
   el(xx,yy,1+3*r,1+3*r,null,'#dbfdff',.79)
   el(xx-r,yy-r,1,.58,white,null)
  }else{
   let col=ash?'#ff753c':map.accent
   halo(xx,yy,r*5+2,col,.8)
   el(xx,yy,.68+.7*r,.8+(ash?2:.8)*r,ash?cream:white,null)
  }
 }
 end()
}
function fog(x,y,t,w,color='#cad6f4',a=.19){
 begin(x+sin(t*.37+x)*36,y+cos(t*.53+y)*5,0,1,.28)
 for(let j=0;j<6;j++)halo(w*(j/5-.5),sin(2*j+t*.5)*23,w*(.32+.08*sin(j+t)),color,a*.66)
 end()
}
function gear(x,y,s,t){
 begin(x,y,t);fieldPiece('garrison',4,0,0,s);end()
}
function skyWheel(x,y,r,t,col){
 begin(x,y,.4*t)
 c.globalAlpha=.7
 for(let j=0;j<18;j++){
  c.rotate(PI/9);ln(col,.8,r*.87,0,r,0)
  if(j%3==0)star(r,0,2.4,col,t)
 }
 el(0,0,r,r,null,col,.8);el(0,0,r*.9,r*.9,null,col,.53)
 end()
}
function sunbeam(x,y,ang,t,len=540,col='#fff3ac'){
 begin(x,y,ang+.042*sin(t*.42))
 c.globalCompositeOperation='lighter'
 c.globalAlpha=.52+.14*sin(t*1.03)
 for(let k=0;k<6;k++){
  let v=24*k+8*sin(t*.4+k),w=6+10*(1+sin(k*3+t*.37))
  let g=c.createLinearGradient(0,0,0,len);g.addColorStop(0,col+'67');g.addColorStop(1,col+'00')
  for(let d of [0,5,13]){
   begin();c.globalAlpha*=d===0?.55:d===5?.3:.15
   poly(g,v-d,-20,v+w+d,-20,v+w*2.6+45+2*d,len,v+38-2*d,len);end()
  }
 }
 end()
}
function squall(t,heavy){
 begin()
 for(let k=0;k<(heavy?190:74);k++){
  let p=(t*(.83+(k%7)*.05)+.763*k)%1
  let x=(k*231.9%1130)-p*168,y=p*620-42
  ln('#adceff5a',.6+(k%2)*.24,x,y,x-3.5,y+14)
  if(heavy&&k%4===0)el(117+(k*63.18)%712,153+(k*27.5)%315,10*p,3*p,null,'#dbfdff77',.65)
 }
 end()
}
function lightning(x,y,xx,yy,t,phase){
 let u=(t+phase)%5.7
 if(u>.62||reducedMotion())return
 begin()
 c.globalAlpha=(1-u/.62)**2*(.61+.39*cos(u*21))
 lighting.thunder(xx,yy,c.globalAlpha)
 let prevX=x,prevY=y
 for(let j=1;j<=15;j++){
  let h=j/15,nx=x+(xx-x)*h+sin(j*132.53+Math.floor(u*7))*sin(h*PI)*17,ny=y+(yy-y)*h
  ln('#739af599',6,prevX,prevY,nx,ny);ln('#efffff',1.72,prevX,prevY,nx,ny)
  if(j===7||j===10)shock(nx,ny,nx+47*sin(j*6),ny+33,t,'#91adff')
  prevX=nx;prevY=ny
 }
 halo(xx,yy,82,'#779efb',.74)
 end()
}
function trees(map,t){
 for(let [type,x,y,s] of map.trees){
  const gust=sin(t*1.62+x*.007+map.n)+.44*sin(3.27*t+x*.014+y*.01)
  shadow(x,y-1,s*.36,.36)
  begin(x,y,(type===6?.053:type===9?.015:.033)*gust)
  fieldPiece('canopy',type,0,0,s,s,.5,.94)
  if(type!==8&&type!==9){
   for(let j=0;j<6;j++){
    let z=t*1.56+j*1.15+gust,p=(t*.16+j*.176)%1
    let xx=(j%2?-1:1)*s*(.14+.18*sin(j))+p*19,yy=-s*(.81-.29*sin(j))+p*p*s*.53
    c.save();c.globalAlpha=sin(PI*p)
    begin(xx,yy,z)
    let colors=['#b2d958','#f54a1e','#ffc521','#effbff','#ffc4ce','#84b339','#91cd52','#a563d2','#ffffff','#fff2d9','#adc9ff','#7e9d55']
    el(0,0,1+.66*sin(z),2.45,colors[type],null);end();end()
   }
  }
  end()
 }
}
function surfaceWeather(map,t){
 const {n,j,theme,accent}=map,wind=t*.58
 if(ids(n,11,12,14,15,18,26,52))shoal(n,t)
 if(n===19)beach(t)
 for(let [x,y,w,h] of map.water)ripples(x,y,w,h,t,n,n===12?'#ffefb9':n===14?'#fff5fd':'#c4feff')
 for(let [x,y,s] of map.lights){
  let h=t*2.66+y*.06
  let tint=j===11&&n!==58&&n!==56?'#da68ff':n===9?'#ff3c25':n===7||n===8||n===51||n===52||n===58?'#ffb036':n===4?'#bc5aff':n===35?'#be72ff':accent
  begin();c.globalCompositeOperation='lighter'
  halo(x,y,s*(1+.12*sin(h)),tint,.35+.19*sin(h)+.08*cos(4*h))
  star(x,y,(2+.09*s)*(.5+.43*sin(h)),tint,wind)
  end()
 }
 trees(map,t)
 if(ids(n,1,2,3,5,36,43,46,49))butterflies(map,t)
 if(n===6||n===7)quarryDust(map,t)
 if(n===46)feathers(t)
 if(n===57)for(let [x,y,r] of map.lights)wildfire(x,y,t+x,.56,'#d859fe')
 if(n===59)for(let [x,y,s] of [[69,273,68],[734,84,58],[855,384,74],[681,474,43]]){
  shadow(x,y+18,s*.3,.4);begin(x,y-12+9*sin(t*1.7+x),.17*sin(t+x));fieldPiece('garrison',6,0,0,s);end()
 }
 if(ids(n,1,3,5,15,18,31,43,47,50))sunbeam(n===5?107:n===31?129:462,-21,n===5||n===31?-.5:.47,t,470,n===18||n===15?'#77ecff':'#ffe7ab')
 if(n===1){
  cascade(143,431,4,27,22,t);cascade(176,435,8,19,35,t+.3)
 }
 if(n===4){
  cascade(913,293,-16,54,24,t);cascade(564,461,-9,41,32,t+.39)
 }
 if(n===5) cascade(104,267,9,47,22,t+.17)
 if(n===10){
  cascade(79,94,10,72,32,t);cascade(917,71,-18,95,20,t)
  wildfire(219,166,t,.85);wildfire(756,166,t+.48,.83)
 }
 if(n===8||n===44||n===51){
  for(let k=0;k<4;k++){
   let x=[95,179,783,870][k],h=40+26*(.5+.5*sin(k*7.65+n))
   begin(x,-3,.145*sin(1.87*t+k*.32))
   ln('#4d2a1d',1,0,0,0,h);halo(0,h,27,gold,.56)
   fieldPiece('garrison',5,0,h,30,39,.5,.19);end()
  }
 }
 if(n===11) {cascade(280,114,1,36,23,t);cascade(334,97,-3,28,20,t)}
 if(n===13){
  let a=sin(t*.63)*.29-.24
  begin(862,41,a);let g=c.createLinearGradient(0,0,-593,0)
  g.addColorStop(0,'#fffccbd6');g.addColorStop(1,'#fffcc600')
  poly(g,0,-2,-648,-37,-648,44,0,3);end()
 }
 if(n===12||n===14||n===17||n===20){
  begin(0,0,0,1,.8)
  for(let k=0;k<23;k++){
   let x=482+156*sin(k*32.8+sin(t*1.2)*.1),y=222+8*k
   let phase=sin(t*2.6-k*.33)
   ln(n===12?'#fff7c298':'#c6ffff63',.65,x+phase*11,y,x+26+15*phase,y)
  }
  end()
 }
 if(j===4||n===30||n===56){
  for(let [x,y,r] of map.lights)wildfire(x,y,t+y*.075,r/47)
  if(n===25){
   for(let [x,y,b] of [[91,208,65],[825,28,94],[742,12,55],[264,448,77]])cascade(x,y,-24,b,40,t,'#ffcb54')
  }
 }
 if(n===26){
  for(let p of [[232,136,24,75],[279,120,28,59],[320,93,33,51],[834,100,-8,56],[649,60,0,37]])cascade(...p,16,t)
  gear(272,70,106,-.31*t)
 }
 if(n===30){
  cascade(553,89,-11,43,26,t,'#ffe580')
  cascade(898,257,10,83,26,t+.4,'#ffe580')
 }
 if(n===27){
  for(let [x,y] of [[47,338],[876,288],[21,57],[447,12]]){
   for(let k=0;k<6;k++){
    let p=(t*.26+k*.167)%1
    halo(x+62*p-11*sin(t+p*6),y-159*p,18+p*47,'#b5a9a4',.5*(1-p))
   }
  }
 }
 if(n===29){cascade(196,109,63,114,93,t);fog(220,218,t,202,'#efffff',.38)}
 if(n===28){for(let [x,y] of [[203,206],[934,140],[34,313]])wildfire(x,y,t+x,.44)}
 if(n===31||n===32||n===33||n===35){
  lightning(n===31?430:n===35?368:605,-18,n===31?113:n===35?94:246, n===31?231:118,t,1.41)
  lightning(596,0,827,n===32?280:140,t,4.32)
 }
 if(n===34||n===33)squall(t,n===34)
 if(n===36||n===38||n===40){
  let x=n===36?766:n===38?825:126,y=n===36?79:n===38?442:416
  gear(x,y,87,t*.44);gear(x-63,y-11,57,-.67*t)
 }
 if(n===37){
  for(let j=0;j<3;j++){
   let q=(t*.42+j/3)%1
   begin(199,122,.19,1,.64);c.globalAlpha=.56*(1-q);el(0,0,18+110*q,18+110*q,null,'#ffdf83',1.15);end()
  }
 }
 if(n===39||n===40||n===50){
  let x=n===39?605:n===40?223:477,y=n===39?247:n===40?95:68
  skyWheel(x,y,n===39?78:59,t,gold)
  if(n===40)clockHand(x,y,50,t,-1)
 }
 if(n===41){
  // The rotating bronze sails share the axle with the outer white truss.
  let spin=t*.74+.19*sin(t*.92)
  begin(194,73,-.08,1,.94)
  el(0,0,102,102,null,'#704424b3',3.7)
  el(0,0,103,103,null,'#ffdb8cbe',1.1)
  gear(0,0,74,-spin*1.25)
  begin(0,0,spin);fieldPiece('garrison',11,0,0,183);end();end()
  cascade(122,368,-4,45,21,t)
  begin(759,25,spin*1.37);fieldPiece('garrison',11,0,0,57);end()
 }
 if(n===42) cascade(754,338,-9,49,31,t)
 if(n===43)for(let k=0;k<8;k++){let x=124+68*cos(t*1.8+k*7),y=135+47*sin(t*2+k*6)
  el(x,y,2.6,1.9,'#ffb426','#4c2b1d',.8);el(x+1,y-3,1,1.55+.55*sin(28*t),'#fff4d1',null)}
 if(n===45||n===43){
  cascade(n===45?772:760,435,-11,n===45?78:43,38,t)
  cascade(n===45?898:269,n===45?267:402,0,n===45?87:63,33,t)
 }
 if(n===48||n===50){
  for(let x of n===48?[794,863]:[184,772])wildfire(x,n===48?171:155,t+x,.66)
 }
 if(n===55){
  cascade(228,159,0,43,51,t)
  begin()
  c.globalCompositeOperation='lighter'
  for(let k=0;k<95;k++){
   let x=268+5.47*k,y=61+18*sin(t*.68+k*.11)+9*sin(k*.06-t*.96)
   let g=c.createLinearGradient(0,0,0,y+57)
   g.addColorStop(0,'#3693ff06');g.addColorStop(.58,'#70f7d448');g.addColorStop(1,'#be77ff00')
   ln(g,6.8,x+16*sin(t),0,x,y+57)
  }end()
 }
 if(n===56){skyWheel(418,41,41,t,'#ff7632');halo(418,41,73,'#ff4318',.2)}
 if(n===58||n===60){
  for(let p of n===58?[[271,89],[596,87],[923,222],[872,180]]:[[392,193],[573,192],[431,188],[530,187]])wildfire(...p,t+p[0],.83)
 }
 if(n===59||n===60){
  for(let k of [-1,1]){
   begin(k<0?59:852,k<0?138:53,-.31,1,.46)
   for(let a=0;a<32;a++){let r=4+a*1.6,z=t*.61+a*.61
    star(r*cos(z),r*sin(z),1+.74*cos(t+a),'#b695ff',z)
   }end()
  }
 }
 if(ids(n,8,16,17,20,33,41,42,44,45,46,47,49,55,57,59,60)){
  let color=n===57||n===59||n===60?'#9863c1':j===8||j===9?'#fffaff':'#b2c9e1'
  for(let z=0;z<4;z++)fog(145+247*z,z%2?423:126,t+z,302,color,.16)
 }
 let flavor=j===10?'snow':j===4||n===30||n===56?'ash':ids(n,14,36,43,46,48,57)?'petals':ids(n,1,2,3,5,41,42,44,45)?'leaves':ids(n,11,13,15,18,20)?'bubbles':'fireflies'
 drift(map,t,flavor)
}
function drawLand(map,t,routeVisible,units){
 c.drawImage(map.back,0,0,960,540)
 const battle=units===allies
 lighting.atmosphere(map,t)
 lighting.water(map,t,battle)
 surfaceWeather(map,t)
 if(battle)bossArt.focus(map)
 if(routeVisible)roadPulse(map,t,units)
}

// Small schools turn as a group. Tail beats lag the turns of each body.
function shoal(n,t){
 begin()
 c.globalAlpha=n===52?.15:.24
 for(let i=0;i<7;i++){
  let a=t*.31+n*4+i*.12,b=a*2+.15*i
  let x=475+208*cos(a)+23*sin(i*14),y=299+81*sin(b)+21*cos(i*7)
  let bend=sin(t*6.78-i*.8)
  begin(x,y,atan2(162*cos(b),-208*sin(a))+.06*bend,.63+.17*cos(i))
  let tone=n===14?'#a34243':'#082841'
  begin(-5,0,.44*bend);poly(tone,2,0,-8,-4,-6,0,-8,4);end()
  path('M-8 0Q0 -6 8 0Q0 6 -8 0',tone,null)
  ln('#b0efef',.7,-3,-1,2,-1.5,5,-1);end()
 }
 end()
}
function beach(t){
 // Surf climbs the diagonal shore. Its leading edge slows before ebbing.
 begin(694,428,-.41)
 for(let j=0;j<3;j++){
  let p=(t*.17+j/3)%1
  for(let i=-52;i<58;i++){
   let x=i*6,y=24+cos(p*PI)*32+6*sin(x*.036+t)+3*sin(x*.091+t*.67)
   c.globalAlpha=sin(p*PI)**1.5*(.31+.31*cos(x*.53+t))*(1-(i/58)**4)
   el(x,y,5+4*p,1.2+1.2*p,'#e0f9ff',null)
   el(x,y+3+5*sin(i*12.43),1.4,1.3,'#ffffff',null)
  }
 }
 end()
}
function butterflies(map,t){
 const colors=['#ffba4b','#92ebff','#ffdf91','#ffa3c6']
 for(let j=0;j<4;j++){
  let [u,v,r,q]=map.motes[j]
  let a=t*(.72+r*.5)+q
  let x=116+.72*u+42*sin(a)+16*sin(2.4*a),y=81+.63*v+17*cos(a*2)+6*sin(t*4+q)
  begin(x,y,.36*sin(a*3),.68+r*.54)
  let open=.19+.79*abs(sin(t*(11+r*4)+q))
  for(let side of [-1,1]){
   begin(0,0,0,open*side,1)
   path('M0 0Q2 -5 6 -5Q7 -1 3 0Q5 4 0 2Z',colors[(map.n+j)%4],'#40233a',.62)
   el(4.4,-3,1,.69,cream,null);end()
  }
  ln('#321420',.92,0,-1.9,0,2.2);end()
 }
}
function quarryDust(map,t){
 for(let j=0;j<27;j++){
  let [x,y,r,q]=map.motes[j]
  let p=(t*.22+q)%1
  begin(x+92*p,y-p*34+4*cos(q+t*3))
  halo(0,0,25+38*r,'#f8e0c3',.12*sin(p*PI));end()
 }
}
function feathers(t){
 for(let j=0;j<14;j++){
  let p=(t*.083+j*.441)%1
  begin(862-746*p+74*sin(j*8+t),107+485*p+19*sin(j+t*2),-1.3+sin(j+t*2),.64+.31*cos(j))
  c.globalAlpha=.86*sin(p*PI)
  path('M0 8Q-7 3 -5 -1L-2 0 -5 -3Q-4 -7 0 -12Q7 0 0 8','#fffce3cc',null)
  ln(cream,.84,0,-9,-1,3,1,11);end()
 }
}
