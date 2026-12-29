// Hero ultimates share a stage in the gallery and on the battlefield. The
// drawings are anchored at the point of impact, in a 300 x 230 local space.
const ultimateArt=(()=>{
 const casts=[]
 const out=p=>1-(1-sat(p))**3
 const ramp=(a,b,p)=>sat((p-a)/(b-a))
 const frost='#92f6ff',sun='#ffcb55',mint='#64ffc8',violet='#ce89ff'
 function firefly(x,y,r,color){
  halo(x,y,r*3,color,.86)
  el(x,y,r*.5,r*.5,white,null)
 }
 function ray(x,y,xx,yy,w,col){
  ln(col+'45',w*2.6,x,y,xx,yy)
  ln(col,w,x,y,xx,yy)
  ln(white,w*.27,x,y,xx,yy)
 }
 function arc(x,y,xx,yy,phase,col,w=3){
  const pts=[],d=max(1,hypot(xx-x,yy-y))
  for(let j=0;j<=15;j++){
   const u=j/15,s=sin(PI*u)*(sin(j*17.8+phase)+.6*cos(j*4.15+phase))*min(14,d*.14)
   pts.push(x+(xx-x)*u+(yy-y)/d*s,y+(yy-y)*u-(xx-x)/d*s)
  }
  ln(col+'4a',w*4,...pts);ln(col,w*1.9,...pts);ln(white,w*.55,...pts)
 }
 function ring(x,y,r,col,w=2){
  el(x,y,r,r,null,col+'50',w*3);el(x,y,r,r,null,col,w)
  el(x,y,r*.94,r*.94,null,cream,.84)
 }
 function facet(x,y,angle,h,w,col,rock=false){
  begin(x,y,angle,w/10,h/90)
  const edge=rock?'#5a3729':col
  poly(edge,-11,-6,-9,-66,0,-94,10,-70,11,-12,1,3)
  poly(rock?'#342330':'#165692',0,-94,10,-70,11,-12,0,0)
  poly(rock?'#99603c':'#3aace6',0,-94,-10,-66,0,-55)
  poly(rock?'#533439':'#c6ffff',-10,-66,0,-55,-1,0,-11,-6)
  ln(col,1.6,-11,-6,-10,-66,0,-94,10,-70,11,-12)
  ln(cream,1.2,-10,-66,0,-55,9,-70)
  if(rock)ln(sun,2,-6,-38,2,-45,-2,-27,6,-31,1,-7)
  end()
 }
 function wings(t,col){
  for(const s of [-1,1]){
   begin(0,-74,s*.09*sin(t*4),s,1)
   for(let i=5;i>=0;i--){
    begin(11+i*2,3+i*.9,i*.136-.15,1-i*.087)
    path('M0 9 Q21 -39 60 -43 Q95 -46 144 -85 Q115 -35 76 -20 L98 -22 Q58 13 0 9Z',grad(cream,col,-65,5),col,1.5)
    path('M4 8Q35 -25 77 -28L49 -11Q78 -14 98 -22Q46 6 4 8Z','#55214e75',null)
    path('M4 4Q32 -31 64 -35Q99 -39 133 -73',null,white,1.5)
    end()
   }
   end()
  }
 }
 function quake(p){
  const lift=out(p*3.8)
  for(let j=0;j<13;j++){
   const d=lift*(109+31*sin(j*4.8))
   begin(0,0,0,1,.34);c.rotate(j*2.4)
   const crack=[0,0,d*.25,4,d*.45,-10,d*.65,-4,d*.72,6,d,0]
   ln('#2e131a',12,...crack);ln('#ff7837',6,...crack);ln(cream,2,...crack)
   end()
  }
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const k=out(p*5-j*.28)
   facet(s*(52+j*23),6+j*4,s*(.18+.11*j),k*(79+26*sin(j*4)),16,sun,true)
  }
  begin(0,-32-185*(1-out(p*7))-.13*max(0,p-.65)*100,.19*(1-lift),1.04)
  ln('#371d27',17,0,-140,0,-13);ln('#ca7841',10,0,-140,0,-13)
  for(let j=0;j<8;j++)ln(gold,3,-7,-63-j*9,7,-68-j*9)
  gem(0,-144,13,sun,1.5)
  path('M-55 -29L-34 -22L-22 -25L0 -40L22 -25L34 -22L55 -29L65 -17V16L55 28L25 21H-25L-55 28L-65 16V-17Z',grad('#ad6446','#352438',-24,23),sun,3)
  for(const s of [-1,1]){
   begin(0,0,0,s,1)
   poly(sun,41,-24,55,-29,63,-16,63,16,55,28,41,24)
   ln(cream,2,55,-26,55,24);ln(sun,3,18,-12,32,-6,32,9,22,13)
   end()
  }
  gem(0,-3,24,sun,1.4);gem(0,-4,13,'#ff630b',1.35);star(0,-5,14,sun,p)
  end()
 }
 function tide(p){
  const surge=out(p*3)
  for(const s of [-1,1]){
   begin(s*(42-38*surge),0,0,s,1)
   for(let j=0;j<3;j++){
    const z=p*4+j
    begin(0,6*j,-.08*sin(z),1-.08*j,(.65+.36*surge-.16*j)*(1+.07*sin(z)))
    path('M-28 4Q41 -4 58 -80C78 -180 0 -186 -6 -128Q30 -168 36 -122Q9 -128 5 -96Q42 -125 38 -79Q39 -45 13 -32Q99 -47 93 -127Q157 -53 152 -11Q107 31 -28 4Z',grad('#72fbff','#0658bc',-151,14),'#54eaff',2)
    path('M149 -5Q111 -70 94 -112Q68 -171 16 -164Q-8 -160 -6 -128Q7 -148 23 -137Q17 -131 12 -124Q42 -138 48 -104Q50 -77 40 -60Q69 -84 56 -121Q109 -62 87 -37Q110 -46 106 -67Z',grad('#faffff','#35d6fb',-142,-63),null)
    path('M135 -10Q109 -19 97 -42Q89 -13 26 -5M20 -152Q74 -167 76 -84',null,'#d5ffff',2)
    end()
   }
   for(let j=0;j<12;j++){
    const h=(p*1.65+j*.287)%1
    el(10+106*abs(sin(j*6.8))+23*h,-19-(81+j*8)*4*h*(1-h),2+j%3,3+j%4,'#54d8ff9b',white,.8)
   }
   end()
  }
  begin(0,-15-32*(1-surge))
  ray(0,0,0,-163,7,'#3ce6ff')
  for(const s of [-1,1]){begin(0,0,0,s,1);path('M0 -72Q35 -99 26 -132L19 -125L32 -158L43 -128L36 -132Q47 -88 0 -62Z',grad(white,sun,-158,-62),cream,1.5);end()}
  gem(0,-160,10,cream,2.6);gem(0,-78,14,frost,1.6);star(0,-80,14,frost,p*4);end()
 }
 function lotus(p){
  const open=out(p*3)
  for(let row=0;row<3;row++)for(let j=-3;j<=3;j++){
   const a=j*(.13+.32*open)+.07*sin(p*8+j)
   const h=(.84+.13*cos(j*2+row))*(1.25-row*.32)*(.65+.35*open)
   begin(0,-12+row*9,a,h)
   path('M0 4C-23 -15 -43 -58 -22 -99Q-20 -68 -13 -74Q10 -114 -5 -162C47 -113 4 -83 27 -65L37 -87Q41 -15 0 4Z',grad(row===2?'#ffad14':'#ff3a19','#9d054e',-122,-12),'#ff7e18',2)
   path('M0 0Q-30 -46 -18 -81Q-17 -42 -8 -51Q7 -74 5 -115Q23 -67 10 -53Q25 -57 24 -67Q27 -30 0 0Z',grad('#ff951b','#fffda0',-93,-12),null)
   path('M0 0Q-14 -32 3 -65Q18 -37 0 0Z',cream,null)
   end()
  }
  halo(0,-28,73,'#ff7324',.9);star(0,-35,33,'#fff276',p*.3)
 }
 function spear(p){
  const h=out(p*5)
  for(let i=0;i<5;i++)arc(100*sin(i*5),-240,cos(i*5)*105*h,7+sin(i)*22,i*34+p*8,violet,2.6)
  begin(0,-165*(1-h),.34)
  ray(0,-281,0,-86,10,'#a560ff')
  for(const s of [-1,1]){
   begin(0,0,0,s,1)
   path('M0 0L0 -136L12 -119L38 -149L27 -109L12 -98L24 -68L11 -79L15 -50Z',grad('#7431ea',white,-124,-8),cream,2)
   poly('#6622da',3,-99,19,-74,8,-82,13,-49,2,-18)
   ln(sun,2,3,-106,23,-119,36,-144)
   end()
  }
  gem(0,-109,13,violet,2);star(0,-109,24,violet,p)
  end()
 }
 function tempest(p){
  for(let j=0;j<10;j++){
   const d=16+13*j,s=p*8+j*.57
   begin(18*sin(s*.43),-j*15,0,1,.29)
   c.beginPath();c.arc(0,0,d,s,s+4.4);paint(null,'#129980ad',18)
   c.beginPath();c.arc(0,0,d,s,s+4.1);paint(null,mint,5)
   c.beginPath();c.arc(0,0,d,s+.2,s+3.1);paint(null,white,2.4)
   end()
   leaf(d*cos(s),-j*15+d*.26*sin(s),s,mint,.8)
  }
  wings(p,mint)
  gem(0,-83,21,mint,1.7);star(0,-82,27,mint,p)
 }
 function winter(p){
  for(let j=-4;j<=4;j++)facet(j*26,17-abs(j)*3,j*.17,(72+24*cos(j*4))*out(p*6-abs(j)*.38),17,frost)
  begin(0,-113,p*.68,.56+.48*out(p*4))
  ring(0,0,78,frost,1.4)
  for(let j=0;j<6;j++){
   c.rotate(PI/3)
   path('M0 0L-6 -29L-26 -51L-24 -59L-5 -45L-6 -64L0 -90L6 -64L5 -45L24 -59L26 -51L6 -29Z',grad('#f5ffff','#219eea',-85,0),white,1.4)
   ln('#359adc',1.6,0,-70,0,-32)
   ln(frost,3,-11,-17,0,-9,11,-17)
   gem(0,-78,5,white,1.7)
  }
  gem(0,0,18,frost,1.3);star(0,0,19,frost,p)
  end()
 }
 function dawn(p){
  const t=out(p*4)
  begin(0,-115,p*.65)
  for(let k=0;k<24;k++){c.rotate(TAU/24);poly(k%2?sun:'#fff2aa',-4,-41,0,k%2?-70:-93,4,-41)}
  ring(0,0,50,sun);el(0,0,41,41,'#ff9842',cream,2)
  end()
  wings(p,sun)
  begin(0,-114*(1-t))
  path('M0 1L-16 -43L-11 -104L-26 -125H26L11 -104L16 -43Z',grad(white,sun,-112,0),cream,2)
  poly('#ff9633',0,0,0,-119,11,-103,16,-43)
  ray(0,-170,0,-120,8,sun)
  path('M-51 -142L0 -128L51 -142L32 -119L0 -110L-32 -119Z',gold,white,2)
  gem(0,-123,15,'#f85132',1.3);star(0,-120,17,sun,p)
  end()
 }
 function rift(p){
  for(let j=0;j<3;j++){
   const a=(-.76+.42*j),k=out((p-j*.035)*6)
   if(!k)continue
   begin(0,-48,a)
   const y=-300*(1-k)
   path('M0 69L-7 5L-26 -32L-11 -48L-40 -122L-12 -107L0 -260L24 -86L11 -93L24 -23L10 -28Z',grad('#392c86','#190c3d',-183,39),violet,3)
   arc(0,-240,0,y+58,p*9+j,'#bc6bff',5)
   arc(0,-98,72*(j-1),21,p*14+j,frost,1.8)
   ln(white,2,0,-232,0,y+57)
   star(0,44,18,violet,p*4);end()
  }
 }
 function gear(x,y,r,t){
  begin(x,y,t,r/50)
  for(let j=0;j<16;j++){c.rotate(PI/8);poly('#dc8635',-6,-41,-4,-54,4,-54,6,-41)}
  el(0,0,44,44,'#55356a',sun,5)
  for(let j=0;j<6;j++){c.rotate(PI/3);ln(sun,5,0,0,0,-42)}
  gem(0,0,14,sun);end()
 }
 function rewind(p){
  gear(82,-133,52,p*4);gear(-87,-51,51,p*4);gear(76,-31,26,p*5)
  begin(0,-87,-.13)
  el(0,0,92,92,'#241636f5','#c07431',6)
  ring(0,0,92,sun,2);ring(0,0,63,sun,1)
  c.fillStyle=cream;c.textAlign='center';c.textBaseline='middle';c.font='bold 14px Georgia,serif'
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
  for(let k=0;k<60;k++){
   if(k%5===0)c.fillText(roman[k/5],0,-74)
   ln(sun,1,0,-85,0,-81);c.rotate(PI/30)
  }
  for(const [a,s] of [[1.3-p*2.4,.68],[2.4-p*12,1]]){
   begin(0,0,a,s)
   path('M0 -64L-6 -39L-2 -45V18L0 24L2 18V-45L6 -39Z',sun,cream,1)
   star(0,-59,9,sun,p);end()
  }
  gem(0,0,11,'#f67829');end()
 }
 function corridor(p){
  for(let j=0;j<6;j++){
   const k=(j*.1667+p*1.2)%1,r=15+82*k
   begin(92-181*k,-93+26*k,.24,.58,1)
   c.globalAlpha*=sin(k*PI)
   ring(0,0,r,mint,2)
   for(let i=0;i<6;i++){
    begin(0,0,p*5+i*PI/3)
    path('M0 0Q21 -22 8 -61Q6 -33 -4 -19Z',mint,null)
    gem(0,-r,5,cream,1.8);end()
   }
   end()
  }
  for(let j=0;j<14;j++){
   const f=(p*1.8+j*.274)%1,y=-72+80*cos(12*j),x=131-294*f
   begin(x,y,-.26,1,.7)
   poly(mint+'99',0,0,150,-1,34,7)
   ln(white,1.3,0,0,80,1)
   leaf(0,0,6*f,mint,.82)
   end()
  }
 }
 function fangs(p){
  const k=out(p*4)
  begin(0,-92)
  for(const s of [-1,1]){
   begin(0,0,0,s,1)
   for(let j=0;j<8;j++){
    begin(0,0,-1.25+j*.38,.9+.1*sin(j*4))
    path('M29 -18Q86 -47 117 3L91 -5L106 8Q82 1 36 34Z',grad(sun,'#ad351a',-18,30),sun,1.2)
    end()
   }
   path('M0 -78L36 -65L66 -68L55 -38L72 -17L60 -21L61 11L33 6L29 35L0 20Z',grad('#df752d','#502342',-54,20),sun,1.8)
   path('M8 -14Q19 -33 48 -36L32 -18L43 -18Q24 -4 8 -14',cream,sun,2)
   ray(18,-17,64,-30,2,sun)
   begin(0,34*(1-k))
   path('M14 14L46 10Q44 54 10 81Q27 46 14 14Z',grad(white,sun,14,80),cream,2)
   end();end()
  }
  gem(0,-48,9,sun,1.5)
  poly('#38152b',-16,5,16,5,0,19)
  end()
  for(let j=-1;j<=1;j++){
   begin(j*19,-127,1.03,.8+k*.2)
   poly(cream,-23,-3,61,-6,177,0,42,6)
   star(42,0,13,sun,p);end()
  }
 }
 function crown(p){
  for(let i=0;i<9;i++)facet(130*sin(i*2.4),21*cos(i*2.4),.55*sin(i*2.4),52+21*sin(i*2.4),16,frost)
  begin(0,-42-38*(1-out(p*3)))
  path('M-84 7L-112 -104L-61 -59L-46 -124L-20 -73L0 -155L20 -73L46 -124L61 -59L112 -104L84 7Q0 34 -84 7Z',grad('#86efff','#2b458f',-100,10),white,3)
  for(let j=-2;j<=2;j++){
   const x=j*44,y=j===0?-154:abs(j)===1?-122:-103
   begin(x,0,j*.103)
   poly('#dcffff',0,y,-13,-54,0,6,13,-54)
   poly('#67acff',0,y,0,6,13,-54)
   gem(0,y,7,frost,1.6);star(0,y,10,frost,p)
   end()
  }
  path('M-92 -17Q0 7 92 -17L86 8Q0 37 -86 8Z','#2862aa',cream,2)
  for(let j=-3;j<=3;j++)gem(j*24,8-1.33*j*j,6,frost)
  gem(0,-21,23,'#5df6ff',1.6);star(-7,-32,22,frost,p);end()
 }
 function bloom(p){
  const k=out(p*3)
  for(const s of [-1,1]){
   begin(0,0,0,s,1)
   path('M0 7Q40 -12 113 9L70 -11L116 -27Q49 -13 24 -46Q9 -67 28 -102L10 -97L0 -130Z',grad('#7aa840','#4a2729',-110,0),'#c2f674',2)
   path('M8 0Q32 -17 48 -13M18 -12Q-4 -55 10 -94',null,sun,2)
   for(let j=0;j<5;j++){
    begin(7,-49-j*15,.24-j*.25,k*(1-j*.11))
    path('M0 9Q33 10 50 -63L64 -113L44 -84L29 -116L34 -67Q18 -26 0 -6Z','#534029','#afe872',2)
    for(let a=0;a<12;a++){
     const angle=j+a*2.4,y=a*4
     const x=46+(36+.36*y)*cos(angle),yy=-93+25*sin(angle)+y*.55
     leaf(x,yy,angle+sin(p*4+j)*.28,a%3?'#6cde59':'#fcff8e',.98)
    }
    end()
   }
   end()
  }
  gem(0,-54,15,mint,1.74);star(0,-54,16,cream,p)
 }
 const scenes={73:quake,74:tide,75:lotus,76:spear,77:tempest,78:winter,99:dawn,
  100:rift,101:rewind,102:corridor,103:fangs,104:crown,105:bloom}
 function impact(id,x,y,size,age,still){
  const p=sat(age),t=still?.44:p,col=hcols[heroIndex(id)]
  const scale=size*(still?1:.25+.8*out(p*4)-.05*ramp(.3,.5,p))
  begin(x,y,0,scale)
  c.globalAlpha*=sat((1-p)*3)*sat(p*16)
  halo(0,-71,174,col,.46)
  for(let j=0;j<2;j++){
   const h=sat(t*1.55-.19*j)
   if(h<=0||h===1)continue
   begin(0,0,0,1,.27)
   c.globalAlpha*=1-h
   ring(0,0,196*out(h),col,4-j)
   end()
  }
  sigil(137,t*1.4,col,8)
  scenes[id](t)
  if(!still){
   begin()
   c.globalCompositeOperation='lighter'
   const flash=sin(PI*sat(p*3))
   halo(0,-37,133,col,flash*.66)
   if(p<.42){
    // Short impact streaks overtake the slower ballistic fragments.
    const r=out(p/.42)
    for(let j=0;j<18;j++){
     begin(0,-41,j*2.4)
     const d=r*(102+68*sin(j)**2)
     poly(j%2?col:cream,d,0,d-53*flash,-1.6*flash,d-93*flash,0,d-53*flash,1.6*flash)
     end()
    }
   }
   for(let j=0;j<40;j++){
    const u=sat((p-(j%5)*.035)*1.14),a=j*2.4
    if(!u||u===1)continue
    const d=(62+99*sin(j*2.6)**2)*out(u*1.1)
    const height=(65+125*cos(j*6)**2)*4*u*(1-u)
    const px=d*cos(a),py=d*.39*sin(a)-height
    begin(px,py,a+u*5)
    c.globalAlpha*=sin(u*PI)**.5
    if(j%4===0)star(0,0,6,col,t*4)
    else poly(j%3?col:cream,-2,0,0,-5,2,0,0,5)
    end()
   }
   end()
  }
  end()
 }
 // A quick character cut-in sits across the field from the impact.
 function title(f,still){
  const {x,id,age,bottom,slot}=f,idx=heroIndex(id),col=hcols[idx]
  const scale=mobile.enabled?min(1.45,750/board.clientWidth):1
  const h=scale/mobile.projection
  const side=x>480?1:-1
  const slide=still?0:side*94*(out(age*5)-1)
  const px=side===1?15:945-300*scale
  begin(px+slide,bottom?534-(slot+1)*96*h:8+slot*96*h,0,scale,h)
  c.globalAlpha*=sat(age*11)*sat((1.5-age)*3)
  const g=c.createLinearGradient(0,0,310,0)
  g.addColorStop(0,shade(col,-105));g.addColorStop(.45,'#0b1024fa');g.addColorStop(1,'#10112122')
  poly(g,0,78,17,9,303,9,280,78)
  ln(col,1.6,0,78,19,9,285,9)
  ln(gold,1,7,82,201,82,223,78,273,78)
  ln(col,3,8,78,100,78,119,9)
  begin()
  c.beginPath();c.moveTo(6,76);c.lineTo(25,11);c.lineTo(116,11);c.lineTo(98,76);c.closePath();c.clip()
  halo(59,53,79,col)
  const monster=guardianOf(id)
  unit(id,56,monster?93:id===73?166:176,monster?1.12:1.62,still?.3:age,0,0,still?-1:age*.79,1,0,3)
  end()
  c.textBaseline='middle';c.textAlign='left';c.font='bold 16px sans-serif';c.fillStyle=col
  c.fillText(heroes[idx][0]+'  /  궁극기',125,29)
  c.font='900 25px sans-serif';c.fillStyle=cream;c.strokeStyle='#120c22';c.lineWidth=4
  c.strokeText(ultimates[idx][0],118,57,178);c.fillText(ultimates[idx][0],118,57,178)
  end()
 }
 function cast(u,center,targets){
  // Snapshot once. Kills, revives and movement must never retarget the artwork.
  const capture=({x,y})=>({x,y})
  const points=targets.map(capture)
  if(u.id===77)points.push(...towerList().map(capture))
  if(casts.length===2)casts.shift()
  // Reserve the cut-in location for its full lifetime, even when a wave
  // banner or the other hero's title disappears midway through the cast.
  const bottom=center.y<270||!$('battleCue').hidden
  const slot=casts.some(f=>f.age<1.5&&f.bottom===bottom&&!f.slot)?1:0
  casts.push({id:u.id,source:capture(u),...capture(center),points,bottom,slot,age:0})
 }
 function advance(dt){
  for(const f of casts)f.age+=dt
  while(casts.length&&casts[0].age>=1.9)casts.shift()
 }
 function ground(){
  if(!casts.length)return
  const f=casts.at(-1),still=reducedMotion(),col=hcols[heroIndex(f.id)]
  begin()
  c.globalAlpha*=min(sat(f.age*9),sat((1.75-f.age)*1.55))
  c.fillStyle=still?'#08081924':'#08081958';c.fillRect(0,0,960,540)
  lighting.impact(f.x,f.y,col,sin(PI*sat(f.age/1.4)))
  const a=still?0:f.age
  sigilAt(f.source,47,a,col)
  end()
  // Project the large motif behind the units. Keep the actual contacts
  // at the original target positions, including hits close to a map edge.
  for(const [i,f] of casts.entries()){
   const {x,y,source,id,age,points}=f,col=hcols[heroIndex(id)]
   const scale=mobile.enabled?1.09:1
   const baseline=max(y,212*scale/mobile.projection)
   const cx=max(128*scale,min(960-128*scale,x))
   begin()
   if(i!==casts.length-1)c.globalAlpha*=.67
   begin()
   c.globalAlpha*=sat((1.2-age)*2)
   for(const z of points){
    el(z.x,z.y,23,9,col+'45',col,1.5)
    if(!still&&age<.52)ln(col,2,z.x,z.y,z.x,z.y-48*(1-age/.52))
   }
   end()
   if(age<.62){
    begin()
    c.globalAlpha*=sat(1-age/.62)
    if(id===76){
     let from=source
     for(const z of points){
      arc(from.x,from.y-32,z.x,z.y-22,still?0:age*8,col)
      from=z
     }
    }else ray(source.x,source.y-38,x,y-17,3,col)
    end()
   }
   if(y<baseline||x!==cx){
    begin();c.globalAlpha*=sat((1.8-age)*2)
    ray(x,y-12,cx,baseline,3,col);firefly(x,y-12,9,col);end()
   }
   begin(cx,baseline,0,1,1/mobile.projection)
   impact(id,0,0,scale,age/1.9,still)
   end();end()
  }
 }
 function sigilAt(z,r,t,col){
  begin(z.x,z.y);sigil(r,t,col);end()
 }
 function overlay(){
  for(const f of casts)if(f.age<1.5)title(f,reducedMotion())
 }
 function gallery(id,p,dt){
  const still=reducedMotion(),idx=heroIndex(id),col=hcols[idx]
  const start=.48,age=(p-start)/2.54
  if(p>=.24&&p-dt<.24)sound.invocation(id,690)
  const charge=still?0:sin(PI*sat(p/.56)),flare=sat(p*3)*sat((3.3-p)*1.45)
  const x=305-15*charge+(still?0:sin(PI*sat((p-.45)/.49))*26)
  const size=id===99?3.82:id>=100?4.65:4.13
  begin()
  c.fillStyle='rgba(9,5,25,'+(.48*flare)+')';c.fillRect(0,0,1000,667)
  const pulse=still?0:sin(PI*ramp(.62,1.39,p))**2
  begin(500,332,0,1+.055*pulse)
  c.translate(-500,-332)
  halo(x,323,240,col,flare*.55)
  if(flare){
   begin();c.globalAlpha*=flare
   sigilAt({x,y:514},156,still?0:p*.87,col)
   if(!still&&p<.94){
    for(let j=0;j<22;j++){
     const a=j*2.4+p,d=158-98*charge
     firefly(x+cos(a)*d,300+sin(a)*d,2+j%4,col)
    }
   }
   end()
  }
  lighting.exhibit(x,516,time,col,()=>unit(id,x,516,size,time,0,0,still?-1:p*.75,1,-.35,3,0,null,lighting.enabled?.12:.58))
  if(!still&&p>.44&&p<.95){
   const k=ramp(.44,.95,p)
   begin(0,0);c.globalAlpha*=sin(k*PI)
   for(let j=-1;j<=1;j++){
    const x=387+280*out(k)
    traced(x-135*sin(k*PI),324+j*23,x,333+57*k,j*2+k,col,4)
    firefly(x,333+57*k,6,col)
   }
   end()
  }
  if(age>0&&age<1)impact(id,688,467,1.55,age,still)
  end()
  if(p>=.24&&p<2.65)galleryLine(id,2)
  const g=c.createLinearGradient(435,0,1000,0)
  g.addColorStop(0,'#09081700');g.addColorStop(1,'#0c1026f7')
  c.fillStyle=g;c.fillRect(435,16,565,96)
  ln(col,1.4,642,111,978,111);gem(631,111,5,col)
  c.textAlign='right';c.font='bold 21px sans-serif';c.fillStyle=col
  c.fillText(heroes[idx][0]+'   /   궁극기',950,47)
  c.font='900 40px sans-serif';c.fillStyle=cream;c.fillText(ultimates[idx][0],950,94)
  end()
 }
 return {cast,advance,ground,overlay,gallery,reset(){casts.length=0}}
})()
