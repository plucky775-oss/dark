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
// Distinct surfaces for bark, boiled leather, tempered metal and fur. The
// painted contour is shaded once, never read back during an animation frame.
const creatureArt=new Map()
function paintedPart(name,w,h,draw){
 let piece=creatureArt.get(name)
 if(!piece){
  const prev=c
  piece=document.createElement('canvas')
  piece.width=w;piece.height=h
  try{
   c=piece.getContext('2d');c.lineCap=c.lineJoin='round'
   c.imageSmoothingQuality='high'
   draw()
  }finally{c=prev}
  creatureArt.set(name,piece)
 }
 return piece
}
// A palette changes the lower limb's material while keeping the relief of
// the original scales and fur. All coordinates on this surface are 0..100.
function glazePart(ink){
 // Keep the painted highlights and the original transparent silhouette.
 const canvas=c.canvas
 const data=c.getImageData(0,0,canvas.width,canvas.height),d=data.data
 const rgb=parseInt(ink.slice(1),16)
 const mid=[rgb>>16,rgb>>8&255,rgb&255]
 for(let j=0;j<d.length;j+=4)if(d[j+3]){
  const l=(d[j]*.29+d[j+1]*.58+d[j+2]*.13)/118
  for(let k=0;k<3;k++){
   const v=mid[k]*min(1,l)+(255-mid[k])*max(0,(l-1)*.86)
   d[j+k]=v*.8+d[j+k]*.2
  }
 }
 c.putImageData(data,0,0)
}
function limbSkin(index,ink){
 const key='skin'+index+ink
 return paintedPart(key,272,272,()=>{
  c.scale(2.72,2.72)
  bit('anatomy',index,50,50,100)
  if(ink)glazePart(ink)
 })
}
// The two endpoints are sockets on the source painting, not its bounding
// box. The signed transverse scale also allows reflected left claws.
function pinnedLimb(img,start,tip,hx,hy,fx,fy,width){
 const [x,y]=start,dx=tip[0]-x,dy=tip[1]-y
 const d=hypot(dx,dy),length=hypot(fx-hx,fy-hy)
 begin(hx,hy,atan2(hx-fx,fy-hy),width*.01,length/d)
 c.rotate(atan2(dx,dy))
 c.drawImage(img,-x,-y,100,100)
 end()
}
function socket(x,y,xx,yy,r,ink,rim){
 const d=hypot(x-xx,y-yy)
 begin(x,y,atan2(x-xx,yy-y))
 const g=c.createLinearGradient(-r,0,r,0)
 g.addColorStop(0,shade(ink,-26));g.addColorStop(.37,shade(ink,23));g.addColorStop(1,shade(ink,-48))
 ln('#130f24',r*1.86,0,0,0,d)
 ln(g,r*1.66,0,0,0,d)
 if(rim)ln(rim,.6,-r*.69,d*.38,0,d*.53,r*.69,d*.38)
 end()
}
function plantedShade(x,y,r,lift){
 if(lift<.95)shadow(x,y+.55,r,.43*(1-lift))
}
// Relief panels sample the owner's armor. The upper overlap is concealed
// behind the belly; the lower bevel stops exactly at the sole.
function forgedGreave(i){
 return paintedPart('forge'+i,200,288,()=>{
  c.scale(2,2)
  const furnace=i===66,stone=i===6,coal=i===25
  const ink=furnace?'#65515a':stone?'#706c86':'#553f51'
  const trim=furnace?'#c88b54':stone?'#dba560':'#894646',lit=stone?'#ffa938':'#ff5e0e'
  function block(outline,source,x,y,w,h,ox,oy){
   const mask=new Path2D(outline)
   begin()
   c.fillStyle=ink;c.fill(mask);c.clip(mask)
   body(source,x,y,w,h,ox,oy)
   c.fillStyle=grad('#ffe4c02e','#150f29a8',y-15,y+39);c.fill(mask)
   end()
   c.strokeStyle='#211521';c.lineWidth=2.6;c.stroke(mask)
  }
  if(furnace){
   block('M18 4H75V99H18Z',66,43,39,191,192,.31,.74)
   for(let y=24;y<=78;y+=17){
    path('M13 '+y+'l20 5 47 -4 -1 12 -46 6 -20 -5Z',grad('#a27a5c','#31232f',y,y+14),'#241928',2)
    ln('#ffc880',1.4,15,y+2,33,y+7,78,y+2)
   }
  }else{
   block('M18 0L63 0 81 20 77 60 65 94 17 86 8 45Z',i,27,42,181,185,.47,.52)
   block('M10 21L40 10 74 18 84 44 69 67 26 62 6 46Z',i,27,32,198,187,.34,.55)
   ln(lit,2,13,50,33,65,60,66,73,79)
   ln('#fee3a1',1,14,50,33,65,43,65)
  }
  block('M13 77L32 70 75 79 80 101 93 109 98 128 92 139 25 142 6 132 5 97Z',i,37,98,199,198,furnace?.29:.48,.53)
  path('M7 124L29 131 96 125 94 137 29 143 6 135Z',grad('#503e40','#1c1523',126,143),'#191222',1.4)
  ln(trim,2.5,8,125,29,132,95,126)
  for(let j=0;j<3;j++){
   const x=33+j*21
   const y=107-j*2
   begin(x,y)
   path('M-6 4L1 -6 12 -5 18 4 18 18 1 20 -5 13Z',grad(shade(ink,23),shade(ink,-46),-6,18),'#251322',1.6)
   ln(trim,1.7,-5,5,2,-4,11,-3)
   if(furnace){ln(dark,6,5,3,6,13);ln(lit,2.6,5,3,6,13)}
   end()
  }
  // Textured ridges pick up the same patina as the upper casing.
  if(furnace){
   path('M8 62L36 51 79 60 84 83 68 96 33 98 9 86Z',grad('#986a45','#30202a',60,92),trim,2.5)
   for(let x of [13,77])el(x,76,3,3,'#ffe29f','#4c342b',1)
  }else if(coal)ln(lit,2,10,96,27,103,49,91,58,100,69,94)
  else gem(38,79,10,lit,1.4)
  c.globalCompositeOperation='source-atop'
  c.globalAlpha=furnace?.26:.31
  body(i,42,83,176,183,.39,.53)
  c.globalAlpha=.93
  if(furnace)for(let j=0;j<5;j++){
   const x=24+11*j
   ln('#491d0f',7,x,67,x,84);ln(lit,4,x,68,x,82);ln('#ffdf75',2,x,72,x,80)
  }
 })
}
// A shaped coat overlaps the thigh pivots. Independent panels part when
// the knee swings forward; cloth follows the hip instead of the foot.
const raiment={
 3:['#733c22','#efb761','#74b742'],4:['#542269','#efc66d','#ff91ec'],
 8:['#553323','#c5974f','#ffe955'],19:['#59212d','#d2a06a','#ea3131'],
 20:['#243455','#d8ac53','#99beee'],24:['#562126','#c57736','#ff5525'],
 28:['#333246','#c5ab78','#d13f31'],29:['#543524','#cd9746','#8de65a'],
 40:['#89522b','#ffdd85','#87defd'],48:['#ddd5d3','#d49b3f','#ffdc5c'],
 50:['#914225','#ffcf68','#fff2a6'],60:['#301b46','#ba9193','#b460ff'],
 72:['#291839','#b79785','#d06aff']
}
function tasset(i,k,h,sway){
 const [ink,edge,light]=raiment[i],royal=ids(i,4,48,60,72)
 begin(1,0,sway*k,k*(royal?1.14:.95),h/20)
 const fold='M0 -4 L10 -4 Q11 5 14 14 L7 20 1 13Z'
 path(fold,grad(shade(ink,31),shade(ink,-38),-3,19),'#201326',1.15)
 path('M3 -1 L7 17 12 13 10 10 7 14Z',shade(ink,14),null)
 begin()
 c.clip(new Path2D(fold));c.globalAlpha*=.79
 body(i,6,9,37,41,i===72?.44:.3,.77)
 end()
 ln(edge,.5,1,11,7,18.5,13.3,13,10,1)
 ln(edge,.23,3.2,12,7,16,11.4,12.4)
 if(royal){
  ln(edge,.48,6,3,7,8,10,11,7,14,4,10,6,8)
  gem(7,10,1.4,light,1.37)
 }
 end()
}
// The crown and hair are painted into Nox's breastplate. Split along the
// collar, keep the full shoulder silhouette, and pin the smaller helm at the neck.
function noxBust(t,lean,wind,attack){
 begin(-1,-3,0,66/120,60/120)
 c.translate(-60,-60)
 const cut='M0 27 Q23 35 37 40 L59 42 71 38 79 36 81 46 93 54 99 42 120 42'
 begin()
 c.clip(new Path2D(cut+' L120 120 0 120Z'))
 body(72,60,60,120)
 end()
 begin(74,53,-lean*.38+.018*sin(t*2.6)+.035*attack-.032*wind,.73)
 c.translate(-78,-53)
 c.clip(new Path2D('M0 0H120V53H94L92 55 74 49 60 58 56 62 33 50 0 47Z'))
 body(72,60,60,120)
 end()
 end()
}
function marcher(i,x,y,lean,span,kit,p,m,w,a,b){
 const king=i===72,root=ids(i,5,61),iron=ids(i,6,25,66),yeti=i===55
 const large=ids(i,6,25,55,61,66),noble=ids(i,60,72)
 const width=i===61?17:i===66?16:large?14:king?14:i===5?9:11
 const top=y+(king?17:15)
 const ox=x-15*sin(lean)
 const length=large?9:11
 const robe=i===48||i===4
 const strideScale=robe?.68:i===5?.78:1
 if(raiment[i]){
  begin(ox,top,lean)
  const skirt=noble?27:robe?28:14
  path('M-9 -6L10 -6 15 '+(skirt-4)+' 4 '+skirt+' -16 '+(skirt-2)+'Z',grad(raiment[i][0],shade(raiment[i][0],-40),0,skirt),null)
  end()
 }
 for(const k of [1,-1]){
  const q=p+(k>0?0:PI),lift=max(0,sin(q))**2*m
  const hipX=ox+k*width*.64,hipY=top+sin(lean)*width*k*.6-1
  const depth=k>0?1.35:0
  const px=k*(width*(1-m*(large?.24:.37))+a*2.3)+length*stride(q)*m*strideScale
  const py=-lift*(iron?5:large?6:8)*strideScale-depth
  const kneeX=hipX*.41+px*.59+1.5+3.1*lift+w*1.4
  const kneeY=hipY*.52+py*.48
  plantedShade(px+1,0,large?12:7,lift)
  begin()
  if(k>0)c.globalAlpha*=.96
  if(iron){
   const ww=i===66?24:21
   socket(hipX,hipY-4,kneeX,kneeY,ww*.29,'#413440')
   const foot=forgedGreave(i)
   begin(px,py,-.08*lift)
   c.drawImage(foot,-ww*.45,-25,ww,25)
   if(i!==6)halo(0,-10,10,'#ff570c',.23+.18*b)
   end()
  }else if(root||yeti){
   const size=i===61?38:yeti?34:26
   const n=yeti?0:4
   const img=limbSkin(n,'')
   pinnedLimb(img,...limbPins[n],hipX,hipY-5,px,py,size)
   if(i===61){
    // Split buttress roots widen the king's stance at ground contact.
    pinnedLimb(img,[48,10],[48,95],hipX-k*2,hipY-8,px+9*k,py+1,21*k)
   }
  }else{
   const [ink,edge]=raiment[i]
   const girth=(king?1.2:span)*(robe?.88:1)
   const thighTop=hipX*.56+kneeX*.44
   socket(hipX,hipY-4,thighTop,kneeY-3,4.1*girth,ink,edge)
   begin(thighTop,kneeY-2,atan2(hipX-px,py-hipY)*.43)
   const gear=ids(i,3,8,19,29)?0:kit
   sprite('boots',gear,0,0,28*girth,21,391,254,305,495)
   end()
   const bh=(king?29:23)*(1-.13*lift)
   const bw=(king?29.5:23)*girth
   const toe=atan2(kneeX-px,py-kneeY)*(.24+.36*lift)-.12*lift
   begin(px,py,toe)
   // Fit the sole to the road, trim the fur cuff on leather outfits.
   const x0=gear%3*512+4,topCut=ids(i,8,29,19,3,20,28)?104:6
   const sw=[298,293,303,310,297,311][gear]
   const bootSkin=paintedPart('boot'+i,200,274,()=>{
    c.drawImage(sheets.boots,x0,Math.floor(gear/3)*512+topCut,sw,487-topCut,0,0,200,274)
    const tint=({3:'#855330',8:'#674035',19:'#5e3024',20:'#384773',29:'#916538',72:'#4c355b',60:'#502f6d',28:'#525568'})[i]
    if(tint)glazePart(tint)
   })
   c.drawImage(bootSkin,-bw*.24,-bh,bw*sw/512,bh)
   end()
  }
  end()
 }
 if(raiment[i]){
  begin(ox,top,lean*.5)
  const h=king?23:i===60?19:robe?25:i===19?14:10
  for(let k of [1,-1])tasset(i,k,h,.035*sin(2.4*b+k)+.09*m*sin(p+k)+.16*w)
  if(noble||robe){
   const [ink,rim,light]=raiment[i]
   begin(2,0,.08*sin(p)*m+.07*w)
   path('M-6 1L5 1 4 16 0 22 -4 16Z',grad(ink,shade(ink,-25)),rim,.55)
   begin()
   c.clip(new Path2D('M-6 1L5 1 4 16 0 22 -4 16Z'))
   body(i,0,10,43,43,king?.75:.64,.66)
   end()
   ln(rim,.4,-3,6,0,10,3,6);gem(0,14,1.44,light,1.7)
   end()
  }
  end()
 }
}
function gauntlet(kit,x,y,ex,ey,w){
 begin(x,y,atan2(ex-x,y-ey))
 sprite('boots',kit,0,0,w*3.3,max(15,hypot(x-ex,y-ey)*1.44),[395,381,392,395,378,393][kit],411,[304,300,309,316,304,317][kit],505)
 end()
}
function sentinel({i,t,p,m,b,w,a,col,u,near,e}){
 const huge=ids(i,6,25,55,61,66),king=i===72,shield=ids(i,3,28,50),caster=ids(i,4,48,60,72)
 const kit=ids(i,55,28,19)?5:ids(i,4,60,72)?3:ids(i,20)?1:ids(i,5,29)?4:ids(i,24,25)?2:0
 const span=huge?1.32:king?1.25:1,sz=huge?60:i===4?58:51
 const x=1.15*sin(p)*m-3*w+(huge?6:4)*a
 const y=(king?-56:ids(i,5,6,25,66)?-44:i===61?-47:-48)+.92*b-(huge?1.55:2.2)*abs(sin(p))*m+3*w+1.5*a
 const lean=.037*cos(p)*m+.033*b+.04*m+.115*a-.102*w
 if(king||i===60||i===48||i===40){
  if(king||i==48)sunDial(.16*t-1.6*a,x,y+(king?2:-4),king?30:25,col,king?12:18)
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
 marcher(i,x,y,lean,span,kit,p,m,w,a,b)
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
    let angle=(shield?.06:king?.45:.18)+m*.12*sin(p)+.042*b-.64*w+a*(shield?.23:caster?.63:1.65)
    begin(hx,hy,angle)
    const width=shield?39:king?64:tool===7||i===40?56:46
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
 if(king)noxBust(t,lean,w,a)
 else body(i,0,-3,sz,sz)
 arm(-1,true)
 if(i===8)halo(3,-19,10,gold,.5+.3*sin(t*9))
 if(i===55&&a>.01)shock(13,0,30+18*a,6,t,col)
 if(i===66)halo(6,9,17,gold,.25+w*.7)
 end()
 if(king){
  for(let k=0;k<6;k++){
   let q=k*TAU/6+.7*t+a*.95,xx=x+(39+5*a)*cos(q),yy=y+2+31*sin(q)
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
// Source socket and sole positions are expressed as a percentage of the
// anatomy tile. Each animal has a material, shoulder width and stride.
const limbPins=[
 [[43,12],[65,96]],[[42,12],[62,96]],[[43,10],[60,96]],
 [[42,10],[63,96]],[[47,11],[47,95]],[[47,11],[57,95]]
]
const animalLegs={
 // art, reflected light, leg width, hip spacing, walking lift
 2:[1,'#ad4f2a',16,14,6],7:[1,'#855034',17,13,4],
 10:[2,'#594739',23,17,5],15:[5,'#2e7667',26,17,3.2],
 21:[1,'#902f17',18,15,5],30:[2,'#72503a',26,17,5],
 38:[1,'#875a3a',16,13,5],49:[3,'',19,16,9],
 51:[0,'',19,9,4],53:[0,'#809ec8',20,15,7],
 59:[1,'#49245f',21,15,7],62:[5,'',28,19,3],
 65:[2,'',26,17,6],70:[1,'',26,16,6],71:[3,'#7996bc',18,16,7]
}
function haunch(i,x,y,kneeX,kneeY,width,back){
 const art=paintedPart('muscle'+i,112,156,()=>{
  c.scale(1.12,1.56)
  const [n,ink]=animalLegs[i]
  const outline=new Path2D('M16 8Q68 -13 87 21Q96 36 79 63L73 91Q49 107 26 89L9 50Q4 25 16 8')
  c.clip(outline)
  c.fillStyle=grad(ink||'#715150','#281625',3,96)
  c.fill(outline)
  c.drawImage(limbSkin(n,ink),-32,-2,164,161)
 })
 const w=width*(back?.79:.66)
 begin(x,y,atan2(x-kneeX,kneeY-y))
 c.drawImage(art,-w/2,-w*.35,w,hypot(x-kneeX,y-kneeY)+w*.72)
 end()
}
function animalStride(i,p,m,w,bx,by,tilt,bulky,float,leap){
 const [part,ink,width,spread,high]=animalLegs[i]
 const [socket,sole]=limbPins[part]
 const paw=limbSkin(part,ink),turtle=i===62||i===15,rabbit=i===51
 const distance=ids(i,62,70)?11:12
 // Distant feet are higher in the picture and shaded. The forward and
 // rear pairs carry different weights and fold in opposite directions.
 for(let far of [1,0])for(let side of [-1,1]){
  const back=side<0
  const phase=p+PI*far+(back?(turtle?1.72:bulky?2.20:2.88):0)
  const lift=max(0,sin(phase))**2*m
  const sx=side*spread+(far?4.4:-3.2)
  const hip=bx+8+sx-(rabbit?0:3)
  const h=by+1+tilt*sx*.6
  const reach=turtle?.54:rabbit?.5:1
  let x=sx-2+distance*stride(phase)*m*reach+side*2+float*(7*side+sin(p)*3)
  let y=-high*lift-2.6*far-float*(12+3*side)
  if(i===65&&!back&&!far){x+=4*w;y-=5*w}
  if(rabbit){
   x=side*(9+leap*.25)+4*far-3;y=-leap*(.79+side*.12)-1.4*far
  }
  if(float<.2&&leap<1)plantedShade(x,0,width*.36,lift)
  begin()
  if(far)c.globalAlpha*=.89
  const fold=(back?-1:1)*(1.4+lift*3+float*4)
  const kneeX=hip+(x-hip)*.48+fold
  const kneeY=h+(y-h)*(rabbit?.55:turtle?.25:back?.37:.28)
  haunch(i,hip,h-3,kneeX,kneeY,width,back)
  const startX=kneeX+(hip-kneeX)*.18
  pinnedLimb(paw,socket,sole,startX,kneeY-4,x,y,width*(far?.91:1))
  if(i===21||i===65){
   const g=lift*.4+.45
   halo(x,y-4,6,'#ff500a',g)
   ln('#ffb849',.57,x-2,y-1,x+2.4,y-1.3)
  }
  end()
 }
}
function beast({i,t,p,m,b,w,a,col,near,e}){
 let lion=i==70,bunny=i==51,fort=i==62,ox=i==65,horse=i==49
 let j=lion?7:bunny?8:fort?3:parts[i][1]
 let bulky=ids(i,10,15,30,62,65,70)
 let float=horse?(e?sat((.52-e.hp/e.max)*22):.65+.33*sin(t*2)):0
 let leap=bunny?max(0,sin(p))**.85*m*15+16*a:0
 let rock=m*(bulky?1.55:2.7)*abs(sin(p-.52)),bx=-8-w*3+a*6
 let by=(fort?-36:bunny?-19:bulky?-31:i===71||horse?-34:-28)-rock+.86*b+w*3-a*3-leap-10*float
 let gait=bulky?.057:.105,tilt=gait*cos(p)*m-.08*w+.12*a
 const curl=i===7?(e?sat(e.t*4)*sat(4*(4-e.t)):m):0
 if(curl>.001){
  begin();c.globalAlpha*=curl
  begin(0,-25-2*abs(sin(p))*m,p)
  el(0,0,23,23,'#552f16','#d59235',.66)
  for(let k=0;k<5;k++){
   begin(0,0,k*TAU/5)
   bit('hides',j,0,-10,30,34)
   end()
  }
  body(7,1,1,38)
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
 animalStride(i,p,m,w,bx,by,tilt,bulky,float,leap)
 begin(bx,by,tilt*.66)
 if(bunny){
  begin(-1,1,.07*sin(p)*m)
  begin(-12,2,-1.1);el(0,0,6.8,7.5,grad('#f5f7ff','#7988ba',-7,8),null);end()
  el(0,0,14,11,'#e2e2f4',null)
  c.clip();body(51,8,-8,48);end()
 }else if(!fort){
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
 let nx=fort?8:bunny?12:lion?22:24,ny=fort?-11:bunny?-9:lion?-17:i===15||i===7?-8:-14
 let sz=fort?74:lion?58:bunny?43:i===71?57:bulky?51:48
 begin(nx+6*a,ny+2.2*b+(ox?9:4)*w-3*a,(fort?.025:.075)*sin(p+.5)*m+.04*b+(ox?.38:.18)*w-.14*a)
 body(i,0,0,sz)
 if(ox&&w>.05)flame(15,6,t,w*.46)
 if(i===71&&a>.05)for(let z=-1;z<=1;z++)shock(8,-11,23+a*12,z*12,t+z,col)
 end();end()
}
// A short armoured socket and an overlapping sleeve seat the claw into the shell.
function carapaceJoint(i,x,y,fx,fy,w,tone){
 const art=paintedPart('chitin'+i,172,128,()=>{
  c.scale(1.72,1.28)
  const mask=new Path2D('M3 46L11 12 31 3 76 17 94 41 88 78 59 90 19 95 8 77Z')
  c.clip(mask)
  c.fillStyle=tone||'#743455';c.fill(mask)
  body(i,58,41,190,172,.39,.65)
  if(i===63||i===11)c.drawImage(limbSkin(7,tone),-64,0,206,191)
  else c.drawImage(limbSkin(6,tone),-18,8,185,175)
  c.strokeStyle='#321b36';c.lineWidth=4;c.stroke(mask)
 })
 const d=hypot(fx-x,fy-y)
 begin(x,y,atan2(fy-y,fx-x))
 c.drawImage(art,-.17*w,-w*.57,d+w*.44,w*1.14)
 end()
}
function crawler({i,t,p,m,b,w,a,col,near}){
 const queen=i===63,scorpion=i===35,mantis=i===45,crab=queen||i===11
 let n=mantis?2:i===54||crab?3:4,r=queen?30:mantis?17:23
 let y=(queen?-40:mantis?-42:-33)+b*1.17-abs(sin(p*1.5))*m*2.6+w*3
 if(scorpion){
  let x=-4,yy=y
  for(let k=0;k<12;k++){
   let ang=k*.36-3.43+.18*cos(t*3-k*.32)+.44*a-.18*w
   x+=6.3*cos(ang);yy+=6.3*sin(ang)
   begin(x,yy,ang);bit('anatomy',10,0,0,15-k*.51);end()
  }
  begin(x,yy,a*.9-.42);path('M-4 -2Q6 -6 7 15L1 6 -5 5Z',grad('#f5bdff','#7413e5'),gold,.48);end()
 }
 // Turn every distal segment around the actual knee. The pointed end
 // of the curved painting meets the ground on both sides of the shell.
 const shellTone=({11:'#ba592d',26:'#9a6638',35:'#662d8c',45:'#558322',54:'#3774ae',63:''})[i]
 const hook=limbSkin(crab?7:6,shellTone)
 const proximal=crab?[21,23]:[27,22],distal=crab?[66,96]:[61,96]
 const shoulderY=y+2
 for(let j=n-1;j>=0;j--)for(let k of [-1,1]){
  const q=p+PI*(j+(k<0))+.58*j,lift=max(0,sin(q))**2*m
  const reach=(queen?13:mantis?9:10)+j*(queen?10:7.2)
  const xx=k*reach+stride(q)*m*(mantis?6:4.5)
  const yy=-j*.8-lift*(queen?5.5:4.7)
  const hx=k*r*.46+4*a,hy=shoulderY+4
  const ex=k*((queen?16:mantis?12:12.5)+j*(queen?8:6.5))+stride(q-.45)*m*3+a*2
  const ey=y+(mantis?15:queen?14:11)-j*2.8-3.2*lift
  const wid=mantis?3.2:queen?5:3.5
  carapaceJoint(i,hx,hy,ex,ey,wid*2.5,shellTone)
  pinnedLimb(hook,proximal,distal,ex,ey,xx,yy,(mantis?12:queen?24:17)*k)
  if(lift<.2)shadow(xx,yy,3.5,.42)
 }
 begin(a*4,y,.08*m*cos(p)+b*.026-.19*w+.1*a)
 body(i,0,-5,queen?66:mantis?55:50)
 if(crab||mantis||scorpion)for(let k of [-1,1]){
  let dx=k*((queen?36:29)+5*w-a*(queen?25:15)+3*sin(t*3+k))
  let dy=5+3*cos(t*3+k*1.6)-16*w-7*a
  carapaceJoint(i,k*(queen?16:12),5,dx,dy+5,queen?12:9,shellTone)
  begin(dx,dy,k*(.34+w*.39-a*.69),k,1)
  if(mantis){bit('arsenal',3,0,0,43,43,.52,.85);halo(0,-14,18,col,.46)}
  else{
   const claw=paintedPart('pincer'+i,248,248,()=>{
    bit('arsenal',10,124,124,248)
    if(shellTone)glazePart(shellTone)
   })
   const size=queen?33:scorpion?22:24
   c.drawImage(claw,-size*.44,-size*.64,size,size*1.06)
  }
  end()
 }
 if(queen&&a>.1){halo(0,-17,30,col,a);star(0,-17,9*a,cream,t)}
 end()
}
// Flight folds the feet underneath the breast; the claws extend to strike.
function flightClaws(i,side,q,m,w,a){
 const owl=i===68,bat=i===9,rook=i===56
 const ink=({9:'#551734',23:'#c95117',33:'#48416e',46:'#b68550',56:'#442554',68:'#af7542'})[i]
 const shell=owl?'#edbf72':i===23?'#ffab4b':rook||bat||i===33?'#a78fb2':'#efdaa9'
 const x=side*(owl?9:6.5)
 const flex=sin(q-.68+side*.22)*1.1
 const footX=x-2.6*m+flex+4*a
 const footY=(owl?27:bat?19:22)+flex*.45+4*a-2.3*w-1.3*m
 const thighX=x-1.5,thighY=footY-6
 socket(x,10,thighX,thighY,2.1,ink)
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
  if(ids(i,9,23,46,56,68,33))flightClaws(i,k,q,m,w,a)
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
  if(horse){
   const angle=6.1*h-1.3
   xx=x-10-15*h+(16-10*h)*cos(angle)+sin(q)*3
   yy=y+5+30*min(1,h*2.1)+(h>.35?sin(angle)*(h-.35)*14:0)
  }
  let r=(dragon?11:8)*(1-.91*h)
  begin(xx,yy,-.59-.38*cos(q))
  if(horse)c.drawImage(limbSkin(8,'#d16170'),-r*1.17,-r*1.17,r*2.34,r*2.34)
  else bit('anatomy',i===32?9:8,0,0,r*2.1+2,r*2.02+2)
  end()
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
