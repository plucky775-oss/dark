// Sheet locations, keyed by the campaign's permanent unit numbers.
const parts={}
for(const [key,order] of Object.entries({
 troops:[3,4,5,6,8,19,20,24,25,28,29,40],beasts:[2,7,10,15,21,30,38,49,53,59,65,71],
 guards:[11,26,35,45,54,27,37,58,48,50,55,60],aerial:[9,23,33,36,43,null,46,56,32,42,14,18],
 flameSlime:[44],
 spirits:[1,12,13,16,17,22,31,34,39,41,52,57],titans:[61,62,63,64,66,67,68,69,70,72,51,47]
}))order.forEach((id,j)=>{if(id)parts[id]=[key,j]})
function cell(k,j){
 if(k==='flameSlime')return [0,0,sheets[k].naturalWidth,sheets[k].naturalHeight]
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
 if(i===72)return 4.32
 if(ids(i,1,52,22))return 5.6
 if(ids(i,9,23,36,42,43,46,49,56,67,68,70))return 4.45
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
// Cache the seahorse scales and the allied guardians' anatomy between frames.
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
function pinnedLimb(tile,start,tip,hx,hy,fx,fy,width){
 const [x,y]=start,dx=tip[0]-x,dy=tip[1]-y
 const d=hypot(dx,dy),length=hypot(fx-hx,fy-hy)
 begin(hx,hy,atan2(hx-fx,fy-hy),width*.01,length/d)
 c.rotate(atan2(dx,dy))
 if(typeof tile==='number')monsterPart(tile,-x,-y,100,100)
 else c.drawImage(tile,-x,-y,100,100)
 end()
}
function plantedShade(x,y,r,lift){
 if(lift<.95)shadow(x,y+.55,r,.43*(1-lift))
}
// The monster atlas stores an arm and leg together. The pirate has a
// second pair (32, 33) for the sword hand and boot opposite his hook and peg.
// Tile, forearm width/length, shin width/length, stance, shoulder height, step.
const walkerArt={
  3:[ 0,12,20,16,23,10,43, 8], // acorn scales
  4:[ 2,15,23,15,23,10,45, 7], // mushroom stalks
  5:[ 4,14,21,18,24,10,43, 8], // sapling
  6:[ 6,21,29,22,25,14,45, 8], // granite
  8:[ 8,18,24,18,21,11,41, 7], // digging paws
 19:[10,16,25,14,28,11,49,10], // hook and peg
 20:[12,17,23,20,24,12,46, 9], // shark fins
 24:[14,12,21,16,24,10,46,12], // ember imp
 25:[16,22,30,23,26,14,46, 8], // basalt
 28:[18,14,23,17,25,11,48, 9], // iron treads
 29:[20,13,21,15,22,10,44,10], // gear cuffs
 40:[22,13,22,17,26,11,48,10], // clockwork
 48:[24,17,22,16,24,10,48, 7], // sun robes
 50:[26,16,23,18,24,12,47,10], // lion paws
 55:[28,22,29,23,27,14,48, 9], // ice claws
 60:[30,15,23,17,27,11,49,11], // void guard
 61:[36,21,31,26,27,16,47, 8], // old roots
 66:[38,21,30,24,26,15,46, 8]  // furnace pistons
}
// Only the upright fighters share the heel-to-toe motion. The short
// boots, paws and peg still come from their own monster limb tiles.
const marchSteps={}
// The last two numbers are the heel and toe contacts measured from each
// ankle, including the claws and the curved soles on the armored feet.
for(const [id,rate,step,heel,toe] of [
 [3,1.86,18,-.2,8.8], [4,1.76,19,1.1,8.6], [19,1.6,21,-1.7,8.5],
 [20,1.82,20,.9,11.7],[24,2.07,22,-.7,9.4],[28,1.65,21,-2.2,9.9],
 [29,1.99,19,-.6,8.9],[40,1.74,21,-2.5,10.6],[48,1.55,20,3.3,9.3],
 [50,1.69,21,.8,10.6],[55,1.54,18,2.6,13.6],[60,1.62,22,1.3,10.2]
]){
 const [,,,,height,stance,shoulder]=walkerArt[id]
 const sole=.168*height
 marchSteps[id]={rate,step,reach:shoulder-13-sole,lane:stance*.45,sole,heel,toe}
}
function monsterPart(tile,x,y,width,height,portion=1){
 // A two-pixel gutter keeps neighbouring tiles out of filtered draws.
 c.drawImage(sheets.monsterLimbs,tile%11*176+2,Math.floor(tile/11)*224+2,172,220*portion,x,y,width,height)
}
// Extend the sleeve or thigh with the top of its own painting. The elbow
// and knee overlap it, leaving the claws, wrists and soles rigid.
function upperPart(tile,x,y,xx,yy,width){
 const length=hypot(xx-x,yy-y)
 begin(x,y,atan2(x-xx,yy-y))
 monsterPart(tile,-width*.5,-width*.26,width,length+width*.56,.46)
 end()
}
// A shaped coat overlaps the thigh pivots. Independent panels part when
// the knee swings forward; cloth follows the hip instead of the foot.
const raiment={
 3:['#733c22','#efb761','#74b742'],4:['#542269','#efc66d','#ff91ec'],
 8:['#553323','#c5974f','#ffe955'],19:['#59212d','#d2a06a','#ea3131'],
 20:['#243455','#d8ac53','#99beee'],24:['#562126','#c57736','#ff5525'],
 28:['#333246','#c5ab78','#d13f31'],29:['#543524','#cd9746','#8de65a'],
 40:['#89522b','#ffdd85','#87defd'],48:['#ddd5d3','#d49b3f','#ffdc5c'],
 50:['#914225','#ffcf68','#fff2a6'],60:['#301b46','#ba9193','#b460ff']
}
function tasset(i,k,h,sway){
 const [ink,edge,light]=raiment[i],royal=ids(i,4,48,60)
 begin(1,0,sway*k,k*(royal?1.14:.95),h/20)
 const fold='M0 -4 L10 -4 Q11 5 14 14 L7 20 1 13Z'
 path(fold,grad(shade(ink,31),shade(ink,-38),-3,19),'#201326',1.15)
 path('M3 -1 L7 17 12 13 10 10 7 14Z',shade(ink,14),null)
 begin()
 c.clip(new Path2D(fold));c.globalAlpha*=.79
 body(i,6,9,37,41,.3,.77)
 end()
 ln(edge,.5,1,11,7,18.5,13.3,13,10,1)
 ln(edge,.23,3.2,12,7,16,11.4,12.4)
 if(royal){
  ln(edge,.48,6,3,7,8,10,11,7,14,4,10,6,8)
  gem(7,10,1.4,light,1.37)
 }
 end()
}
function marchLeg(i,side,hx,hy,p,m,restX,restY,wind){
 const [tile,,,width,height]=walkerArt[i],spec=marchSteps[i]
 const peg=i===19&&side<0,leg=i===19&&!peg?33:tile+1
 const hip=hx+side*m*(cos(p-.16)-1.8)
 const pose=plantedLeg(p,side,hip,hy,spec)
 const mix=(from,to)=>from+m*(to-from)
 const angle=peg?atan2(hx-restX,restY-hy):.35*atan2(.41*(hx-restX)+1.5+1.4*wind,.72*height)
 const ax=mix(restX+spec.sole*sin(angle),pose.ax)
 const clear=-pose.ay-(pose.foot<0?spec.heel:spec.toe)*sin(pose.foot)-spec.sole*cos(pose.foot)
 plantedShade(ax+1,0,peg?4:width*.48,sat(clear*m/4))
 begin()
 if(side>0)c.globalAlpha*=.95
 if(peg){
  // The wooden peg pivots about its tip and never folds at the knee.
  const y=mix(restY,-.65*clear),tilt=atan2(hip-ax,y-hy)
  upperPart(leg,hip,hy-3,ax+height*.76*sin(tilt),y-height*.76*cos(tilt),width*.85)
  begin(ax,y,tilt)
  monsterPart(leg,-width*.37,-height,width,height)
  end()
 }else{
  const ay=mix(restY-spec.sole*cos(angle),pose.ay)
  const kx=mix(restX+height*.76*sin(angle),pose.kx)
  const ky=mix(restY-height*.76*cos(angle),pose.ky)
  upperPart(leg,hip,hy-3*(1-m),kx,ky,width*.85)
  const shin=mix(angle,pose.shin),foot=mix(angle,pose.foot)
  humanBoot({ax,ay,shin,foot},()=>monsterPart(leg,-width*.33,spec.sole-height,width,height))
 }
 end()
}
function marcher(i,x,y,lean,p,m,w,a,b){
 const [tile,,,width,height,stance,,step]=walkerArt[i]
 const noble=i===60,robe=i===48||i===4
 const top=y+15,ox=x-15*sin(lean)
 if(raiment[i]){
  begin(ox,top,lean)
  const skirt=noble||i===48?24:i===4?18:i===19?13:10
  path('M-9 -6L10 -6 15 '+(skirt-4)+' 4 '+skirt+' -16 '+(skirt-2)+'Z',grad(raiment[i][0],shade(raiment[i][0],-40),0,skirt),null)
  end()
 }
 for(const k of [1,-1]){
  const far=k>0,peg=i===19&&!far
  const leg=i===19&&far?33:tile+1
  const q=p+(far?0:PI),lift=max(0,sin(q))**2*m
  const hipX=ox+k*stance*.64,hipY=top+sin(lean)*stance*k*.6-1
  if(m&&marchSteps[i]){
   marchLeg(i,k,hipX,hipY,p,m,k*(stance+a*2.3),far?-1.35:0,w)
   continue
  }
  const px=k*(stance*(1-m*.32)+a*2.3)+step*stride(q)*m
  const py=-lift*(peg?4:stance>=14||robe||i===8?5:7)-(far?1.35:0)
  const kneeX=hipX*.41+px*.59+1.5+3.1*lift+w*1.4
  const angle=peg?atan2(hipX-px,py-hipY):atan2(kneeX-px,height*.72)*(.35+.62*lift)-.12*lift
  const h=height*(peg?1:1-.08*lift)
  const ankle=peg?.37:i===5||i===61?.46:.33
  plantedShade(px+1,0,peg?4:width*.48,lift)
  begin()
  if(far)c.globalAlpha*=.95
  const kneeY=py-h*.76*cos(angle)
  upperPart(leg,hipX,hipY-3,px+h*.76*sin(angle),kneeY,width*.85)
  begin(px,py,angle)
  monsterPart(leg,-width*ankle,-h,width,h)
  end()
  end()
 }
 if(raiment[i]){
  begin(ox,top,lean*.5)
  const h=i===48?23:i===60?19:i===4?17:i===19?14:10
  for(let k of [1,-1])tasset(i,k,h,.035*sin(2.4*b+k)+.09*m*sin(p+k)+.16*w)
  if(noble||robe){
   const [ink,rim,light]=raiment[i]
   begin(2,0,.08*sin(p)*m+.07*w)
   path('M-6 1L5 1 4 16 0 22 -4 16Z',grad(ink,shade(ink,-25)),rim,.55)
   begin()
   c.clip(new Path2D('M-6 1L5 1 4 16 0 22 -4 16Z'))
   body(i,0,10,43,43,.64,.66)
   end()
   ln(rim,.4,-3,6,0,10,3,6);gem(0,14,1.44,light,1.7)
   end()
  }
  end()
 }
}
function sentinel({i,t,p,m,b,w,a,col,u,near,e,guardian}){
 const huge=ids(i,6,25,55,61,66),shield=ids(i,3,28,50),caster=ids(i,4,48,60)
 const span=huge?1.32:1,sz=huge?60:i===4?58:51
 const marching=marchSteps[i]?m:0
 const shift=marching?.75+.5*sin(2*p-.23)-.36*cos(p-.16):1.15*sin(p)
 const bob=marching?.94*cos(2*p-.56):-(huge?1.55:2.2)*abs(sin(p))
 const x=shift*m-3*w+(huge?6:4)*a
 const y=-walkerArt[i][6]+.92*b*(1-.75*marching)+bob*m+3*w+1.5*a
 const lean=(marching?.012:.037)*cos(p)*m+.033*b+.04*m+.115*a-.102*w
 if(i===60||i===48||i===40){
  if(i==48)sunDial(.16*t-1.6*a,x,y-4,25,col,18)
  begin(x-3,y+2,.12+sin(t*3)*.07+m*.19)
  sprite('capes',i===60?3:0,0,0,56,50,457,52,5,485);end()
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
 if(guardian)guardianRoots(x,y,lean,p,m,a)
 else marcher(i,x,y,lean,p,m,w,a,b)
 const tool=({3:0,4:7,8:2,19:3,20:4,24:5,28:1,29:6,40:3,48:7,50:1,60:11})[i]
 function arm(k){
  if(guardian)return guardianBranch(k,p,m,b,w,a)
  const right=k===1,armed=right&&tool!=null,hook=i===19&&!right
  const [tile,width,length]=walkerArt[i]
  const part=i===19&&right?32:tile
  const sx=k*span*14,sy=6
  const pick=armed&&i===8
  const swing=-k*(marching?cos(p-.34):stride(p))*m*(pick?1.8:armed?3.2:5)
  const reach=pick?29:huge?25:armed?(shield?25:27):hook?24:21
  const hx=k*reach+swing+(right?(shield?8:12):3)*a-5*w
  let hy=(huge||hook?22:armed?16:21)+b*1.2+cos(p)*m*k*2
  hy-=(right?8:4)*w+a*(right?11:3)
  if(armed&&shield)hy-=5+4*w
  if(armed&&caster)hy-=5
  if(huge)hy-=w*6
  const aw=i===19&&right?11:width
  const gripX=hook||i===48?.61:.55,gripY=hook?.77:i===8?.67:.81
  // The weapon hand turns forward from a lowered elbow. A hanging fist
  // follows the shoulder instead, so the forearm clears the face.
  const tilt=armed?atan2(sx-hx,hy-sy-8+6*a)*(i===8?.55:.88):atan2(sx-hx,hy-sy)*.68+k*.22
  const elbow=length*(gripY-.19)
  upperPart(part,sx,sy,hx+sin(tilt)*elbow,hy-cos(tilt)*elbow,aw*.82)
  // Shields cover the fist. Other weapons sit behind the fingers.
  function forearm(){
   begin(hx,hy,tilt)
   monsterPart(part,-aw*gripX,-length*gripY,aw,length)
   end()
  }
  if(armed&&shield)forearm()
  if(armed){
   // Keep the inside point of the pick clear of the mole's snout.
   const rest=pick?.69:shield?.06:.18
   const angle=rest+m*(pick?.055:.12)*sin(p)+.042*b-.64*w+a*(shield?.23:caster?.63:1.65)
   begin(hx,hy,angle)
   const size=shield?39:tool===7||i===40?56:46
   if(a>.08&&!shield&&near){
    begin();c.globalAlpha*=a*.75
    for(let j=0;j<7;j++){c.beginPath();c.arc(0,0,size*.73-j*1.1,-3+j*.14,-1.56);paint(null,j?col:cream,1);c.globalAlpha*=.7}end()
   }
   bit('arsenal',tool,0,0,size,size,[.52,.5,.51,.41,.5,.54,.49,.44,,,,.43][tool],shield?.5:pick?.73:.8)
   if(tool===5)flame(0,-24,t,.55)
   if(tool===7||tool===11||tool===5)halo(0,-size*.62,12+w*14,col,.49+w*.5)
   end()
  }
  if(!(armed&&shield))forearm()
  if(!right&&caster){halo(hx,hy+1,9+w*8,col,.8);gem(hx,hy+1,2.5+3*w,col)}
  if(i===6||i===25||i===66)halo(hx,hy-4,14,i===6?'#fca544':'#ff540d',.24+.28*w)
 }
 begin(x,y,lean)
 arm(1)
 body(i,0,-3,sz,sz)
 arm(-1)
 if(i===8)halo(3,-19,10,gold,.5+.3*sin(t*9))
 if(i===55&&a>.01)shock(13,0,30+18*a,6,t,col)
 if(i===66)halo(6,9,17,gold,.25+w*.7)
 end()
 if(i==61&&a>.01)for(let j=0;j<4;j++){
  begin((j-1.5)*18,2,.15*sin(j*4+t),.65,(guardian?1:-1)*a*.65)
  if(guardian)bit('arsenal',8,0,0,27,42,.52,.96)
  else monsterPart(36,-12,-2,24,42)
  end()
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
// One painting per species. Pins are percentages of the trimmed leg, from
// its upper joint to the point of ground contact. Width, stance and lift
// are in the same world units as the foot paths below.
const animalLegs={
  2:[44,[48,14],[60,98],11,14,6],  7:[45,[39,15],[57,98],13,13,4],
 10:[46,[57,14],[58,98],14,17,5], 15:[47,[45,14],[48,98],19,17,3.2],
 21:[48,[52,14],[47,96],15,15,5], 30:[49,[45,14],[53,98],18,17,5],
 38:[50,[45,16],[52,96],10,13,5], 49:[51,[52,15],[69,98],12,16,9],
 51:[52,[45,16],[48,96],12, 9,4], 53:[53,[42,15],[54,98],14,15,7],
 59:[54,[39,14],[61,97],15,15,7], 62:[55,[39,14],[50,98],21,19,3],
 65:[56,[45,14],[58,98],16,17,6], 70:[57,[48,12],[58,98],18,16,6],
 71:[58,[47,13],[65,98],10,16,7]
}
function animalStride(i,p,m,w,bx,by,tilt,bulky,float,leap,guardian){
 const [part,root,sole,width,spread,high]=guardian?guardianLegs[i]:animalLegs[i]
 const paw=guardian?limbSkin(part,i===71?'#7996bc':''):part
 const turtle=i===62||i===15,rabbit=i===51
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
  if(guardian)guardianHaunch(i,hip,h-3,kneeX,kneeY,width,back,paw)
  else upperPart(part,hip,h-3,kneeX,kneeY,width*(back?1.1:.94))
  const startX=kneeX+(hip-kneeX)*.18
  pinnedLimb(paw,root,sole,startX,kneeY-4,x,y,width*(far?.91:1))
  if(i===21||i===65){
   const g=lift*.4+.45
   halo(x,y-4,6,'#ff500a',g)
   ln('#ffb849',.57,x-2,y-1,x+2.4,y-1.3)
  }
  end()
 }
}
function beast({i,t,p,m,b,w,a,col,near,e,guardian}){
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
 animalStride(i,p,m,w,bx,by,tilt,bulky,float,leap,guardian)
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
// Art, knee, pointed tip and transverse width of the walking leg.
const shellLegs={
 11:[60,[44,12],[30,99],10],26:[61,[55,13],[32,99],8],
 35:[62,[45,13],[32,99],9],45:[63,[45,11],[36,99],7],
 54:[64,[49,13],[30,99],9],63:[65,[42,13],[30,99],14]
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
 const [leg,proximal,distal,width]=shellLegs[i]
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
  upperPart(leg,hx,hy,ex,ey,wid*2.5)
  pinnedLimb(leg,proximal,distal,ex,ey,xx,yy,width*k)
  if(lift<.2)shadow(xx,yy,3.5,.42)
 }
 begin(a*4,y,.08*m*cos(p)+b*.026-.19*w+.1*a)
 body(i,0,-5,queen?66:mantis?55:50)
 if(crab||mantis||scorpion)for(let k of [-1,1]){
  let dx=k*((queen?36:29)+5*w-a*(queen?25:15)+3*sin(t*3+k))
  let dy=5+3*cos(t*3+k*1.6)-16*w-7*a
  upperPart(leg,k*(queen?16:12),5,dx,dy+4,queen?13:9)
  begin(dx,dy,k*(.34+w*.39-a*.69),k,1)
  if(mantis){monsterPart(42,-9,-5,19,27);halo(6,9,17,col,.36)}
  else{
   const size=queen?30:scorpion?19:21
   monsterPart(queen?75:scorpion?67:66,-size*.48,-size*.76,size,size*1.14)
  }
  end()
 }
 if(queen&&a>.1){halo(0,-17,30,col,a);star(0,-17,9*a,cream,t)}
 end()
}
// The cloud always carries the gargoyle. Only the high, charged glide can
// cross barriers. The gallery adds a short wind-up before the spawn clock.
function gargoyleMotion(e,u,t){
 const age=e?e.t:u*gargoylePreviewTime-.32
 const charge=e?.wing?1:(e?1:stepEase(age/.36))*stepEase((gargoyleLiftTime-age)/.55)
 const height=18+9*charge+1.4*sin(2.3*t)+.5*sin(3.8*t)
 return {charge,height}
}
function thunderGargoyle({t,m,u,e,near}){
 const {charge,height}=gargoyleMotion(e,u,t)
 const blue=magicColor(33),art=sheets.thunderGargoyle
 const drift=sin(t*1.75),pulse=.5+.5*sin(5*t)
 // The sheet has a waist-up figure and a bank of storm clouds below it.
 // The wake follows the direction of travel, not the walking animation.
 function cloud(x,y,w){
  const h=w*392/1199
  c.drawImage(art,0,920,1199,392,x-w/2,y-h/2,w,h)
 }
 if(charge>0){
  begin(0,0,0,1,.26)
  halo(0,0,34,blue,charge*(.42+.16*pulse));end()
 }
 begin(0,-height)
 if(near&&m>.01){
  for(let j=0;j<2;j++){
   const q=(t*.58+j*.5)%1
   begin();c.globalAlpha*=m*.56*sin(PI*q)
   cloud(-18-31*q,2+3*sin(5*q+j),46-14*q)
   end()
  }
 }
 cloud(-3-4*m+1.8*drift,0,84)
 // Move the whole torso with its outstretched hands as a single rigid
 // layer. The mist in front and behind overlaps the bottom of the chest.
 begin(2*m+.8*drift,.9*sin(2.3*t-.9),.035*m+.018*sin(2*t))
 const scale=76/1199
 begin(0,-53,0,scale)
 c.drawImage(art,0,0,1199,900,-599.5,0,1199,900)
 begin();c.globalCompositeOperation='lighter'
 halo(93,284,45,blue,.23+.24*pulse+.3*charge)
 halo(-372,291,131,blue,.13+.15*pulse+.23*charge)
 if(charge>0){
  // The spark hovers in the space between the raised thumb and fingers.
  c.globalAlpha*=charge
  halo(437,339,116,blue,.48+.21*pulse)
  star(437,339,16+9*pulse,'#c7faff',t)
  if(near){
   begin(437,339,0,5)
   c.globalAlpha*=.5+.31*cos(t*12)
   shock(-16,0,0,0,t,blue)
   shock(0,0,14,-12,t+.35,blue)
   end()
  }
 }
 end();end();end()
 begin();c.globalAlpha*=.89
 cloud(1-3*sin(t*1.47),6+.65*sin(t*2),37)
 end()
 if(charge>0){
  begin();c.globalCompositeOperation='lighter'
  halo(2+11*drift,5,16,blue,charge*(.27+.24*pulse))
  if(near){
   begin(11*drift,4,0,.43)
   c.globalAlpha*=charge*(.17+.52*pulse)
   shock(-29,5,24,-6,t,blue)
   end()
  }
  end()
 }
 end()
}
// The slime rides its own heat. Only its lift for nearby units expires.
function flameSlime({t,m,w,a,e,near}){
 const heat=e?stepEase((slimeUpdraftTime-e.t)/.42):sat(w+a)
 const drift=sin(t*2.9),pulse=.5+.32*sin(t*6)+.18*sin(t*11)
 const x=1.7*sin(t*2.1)+3*m+2*a
 const y=-40+3*drift-3*heat+2*w-2*a
 begin(0,0,0,1,.26)
 halo(0,0,32,'#ff5b12',.28+.18*heat-.08*drift)
 end()
 begin(x,y,.035*sin(t*2.9-.7)+.06*m-.06*w+.08*a)
 halo(0,6,37,'#ff5014',.26+.19*heat)
 body(44,0,0,62)
 begin();c.globalCompositeOperation='lighter'
 // The inner flame and the crown have different flicker rhythms.
 halo(-3,16,10+3*pulse,'#ff8b12',.25+.31*pulse)
 halo(-3,-14,14,'#ff6112',.3+.15*sin(8*t)+.24*heat)
 if(near){
  // Hot filaments break free of the painted flame as the slime glides.
  for(let j=0;j<3;j++){
   const q=(t*1.14+j/3)%1,z=t*5+j*2.1
   const h=6+9*q,lean=3*sin(z)-7*m
   begin(4-j*6-5*m*q,-13-j*2-13*q,-.35-.19*sin(z))
   c.globalAlpha*=.7*sin(PI*q)
   c.beginPath();c.moveTo(-1,0)
   c.bezierCurveTo(-4,-h*.42,4,-h*.73,lean,-h)
   c.bezierCurveTo(5,-h*.78,1,-h*.47,1,0)
   paint(grad('#ff401400','#ffae28',-h,0),null)
   end()
  }
  for(let j=0;j<6;j++){
   const q=(t*.63+j*.381)%1
   const bx=-20+j*3.6+sin(q*5+j),by=17-q*19
   el(bx,by,(.47+.23*sin(j))*sin(PI*q),.74*sin(PI*q),'#fff4ae',null)
   halo(bx,by,2,'#ff8913',.44*sin(PI*q))
  }
 }
 end()
 // Embers rise and drift behind the body as it moves.
 for(let j=0;j<(near?21:5);j++){
  const q=(t*(.52+.075*(j%5))+j*.618)%1
  const sx=sin(j*37)*(j%3?26:14)-m*q*21+3*cos(6*q+j)
  const sy=(j%3?14:-18)-q*(36+12*heat)
  if(sy>-14&&abs(sx)<24)continue
  begin(sx,sy,-.42*m+.33*sin(q*7+j))
  c.globalAlpha*=sin(PI*q)
  halo(0,0,2.9,'#ff620a',.9)
  el(0,0,.42,.85+.62*heat,cream,null)
  end()
 }
 end()
}
// The long toe of each bird faces the direction of travel. Feet tuck
// on the upstroke and reach forward when striking.
const flyingFeet={
 // tile, spacing, attachment height, width, length
  9:[68,6,12,10,18],23:[69,6,13,10,18],
 36:[73,4, 7, 6,15],43:[74,4, 8, 6,13],46:[70,7,12,12,18],
 56:[71,6,12,10,18],68:[72,8,16,13,21]
}
function flightClaws(i,side,q,m,w,a){
 const [tile,spread,y,width,height]=flyingFeet[i]
 const flex=sin(q-.68+side*.28)
 begin(side*spread,y+flex-2*w,.13*flex+.24*m-.42*a+.14*side,-1,1)
 monsterPart(tile,-width*.5,-2,width,height+3*a)
 end()
}
function fly({i,t,p,m,w,a,b,col,u,near,e,guardian}){
 let owl=i===68,ray=i===67,tiny=ids(i,36,43)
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
 for(let k of [1,-1]){
  let angle=(ray?-.57:-.48)+(tiny?.58:ray?.4:.49)*sin(q-.09*k)+.18*w-.28*a
  let size=ray?51:owl?48:tiny?37:43
  if(tiny||owl||ray||i===23)pinion(n,k,k*9,2,angle-.35-.18*cos(q),size*.77,true)
  pinion(n,k,k*11,0,angle,size)
  if(owl&&guardian)guardianTalons(k,q,m,w,a)
  else if(flyingFeet[i])flightClaws(i,k,q,m,w,a)
  if(ray&&(w+a>.07||!e||e.t%13<5))shock(k*15,-3,k*(48+5*cos(q)),-19-21*sin(q),t,col)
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
   bit('arsenal',3,0,0,42,44,.41,.83);end()
   begin(20,10,-.87+.32*b-.48*a)
   monsterPart(59,-8.7,-15,12,18)
   end()
  }
 }
 if(sun)sunDial(-t*.4,0,0,31,col,16)
 if(i===18)pinion(4,-1,-12,3,-.95+.35*sin(t*9),24)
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
function monster(i,t,p,m,w,a,u,e,guardian=false){
 let near=abs(c.getTransform().a)>1.8,col=soul(i),b=sin(t*(2.1+i%6*.22)+i*.61)
 let pose={i,t,p,m,b,w,a,col,u,near,e,guardian}
 if(i==8&&!e&&u>=0&&u<=1)e={hidden:sin(u*PI)**3}
 if(near||i>60)halo(0,-37,49,col,.2+.055*b+.23*w)
 begin()
 if(i===8&&e?.hidden){c.beginPath();c.rect(-95,-100,190,103);c.clip();c.translate(0,59*e.hidden)}
 if(i===16&&e?.t<3)c.globalAlpha*=.51
 if(i===72)nox(pose)
 else if(i===33)thunderGargoyle(pose)
 else if(i===44)flameSlime(pose)
 else if(walkerArt[i])sentinel(pose)
 else if(animalLegs[i])beast(pose)
 else if(shellLegs[i])crawler(pose)
 else if(ids(i,32,42,69,14))serpent(pose)
 else if(ids(i,13,17,64))jelly(pose)
 else if(flyingFeet[i]||i===67)fly(pose)
 else oddity(pose)
 end()
 if(i===33||i===44||!near&&!a&&!w)return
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
