const {sin,cos,abs,PI,atan2,hypot,max,min,pow,exp}=Math,TAU=2*PI
const dark='#111027',gold='#ffbe50',cream='#fff3c1',white='#fff',slate='#394363',steel='#becfea'
let c
function begin(x=0,y=0,a=0,s=1,v=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,v)}
function end(){c.restore()}
function paint(f,b=dark,w=1.7){if(b&&w){c.lineWidth=w;c.strokeStyle=b;c.stroke()}if(f){c.fillStyle=f;c.fill()}}
function el(x,y,r,h,f,b=dark,w=1.7){c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);paint(f,b,w)}
function path(d,f,b=dark,w=1.8){const p=new Path2D(d);if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}if(f){c.fillStyle=f;c.fill(p)}}
function poly(f,...p){c.beginPath();for(let k=0;k<p.length;k+=2)c.lineTo(p[k],p[k+1]);c.closePath();paint(f,null)}
function ln(f,w,...p){c.beginPath();for(let k=0;k<p.length;k+=2)c.lineTo(p[k],p[k+1]);paint(null,f,w)}
function limb(f,w,...p){ln(dark,w+2,...p);ln(f,w,...p)}
function shade(col,d){let n=parseInt(col.slice(1),16);return '#'+[16,8,0].map(i=>min(255,max(0,(n>>i&255)+d)).toString(16).padStart(2,'0')).join('')}
function grad(a,b,y=-20,z=20){let g=c.createLinearGradient(-4,y,6,z);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function halo(x,y,r,col,a=.7){if(!(r>0))return;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.save();c.globalAlpha*=a;el(x,y,r,r,g,null);end()}
function gem(x,y,s,col,h=1){begin(x,y,0,s,s*h);path('M0 -1L.72 0 0 1 -.72 0Z',col,dark,.19);poly(white,0,-1,0,0,-.72,0);poly('#39105f66',0,1,0,0,.72,0);end()}
function armor(x,y,s,col,edge=gold){begin(x,y,0,s);path('M-11 4L-8 -6 0 -10 8 -7 12 3 1 8Z',grad(shade(col,48),col,-10,6));path('M-11 4L0 6 12 3 3 11Z',edge);poly('#ffffff68',-9,0,-7,-6,0,-9,5,-6,-4,-5);end()}
function eyes(x,y,col,blink,s=1){begin(x,y,0,s,s*blink)
 for(let k of [-1,1]){begin(0,0,0,k,1);path('M2 0L14 -5Q12 6 5 4Z',col,dark,2.4);el(8,.2,2,2,cream,null);end()}end()}
function flame(x,y,t,s=1,col='#ff720e'){begin(x,y,.09*sin(7*t),s,s*(1+.09*sin(t*15)));halo(0,-9,24,col);path('M-7 1Q-11 -7 -4 -15L-3 -10Q3 -15 0 -26Q9 -20 5 -11L9 -15Q12 0 3 4Z',col,null);path('M-3 3Q-7 -1 2 -14Q2 -6 6 -5L4 3Z','#ffe556',null);el(1,0,2.5,4,cream,null);end()}
function leaf(x,y,a,col,s=1){begin(x,y,a,s);path('M0 0Q-12 -10 3 -22Q14 -4 0 0',col);poly('#ffffff68',0,0,3,-22,-4,-7);end()}
function shadow(x,y,r,a){c.save();c.globalAlpha*=a;el(x,y,r,r*.25,'#0c092a',null);el(x,y,r*.66,r*.14,dark,null);end()}
function sword(x,y,a,t,col,type,s){begin(x,y,a,s)
 limb('#6c3f35',4,0,7,0,-16)
 if(type==2)for(let i=0;i<6;i++)flame(-3,-13-i*6,t+i*.3,.53+sin(t*8+i)*.13)
 path('M-5 -12L-6 -41 0 -54 6 -41 5 -12Z',grad(cream,col,-54,-15),gold,2.5)
 poly('#ffffffcc',0,-54,0,-14,-5,-20,-5,-41);poly(col,0,-45,3,-37,2,-16,0,-13)
 path('M-13 -18L-5 -14 0 -16 6 -14 13 -18 10 -10 0 -8 -10 -10Z',gold);gem(0,-12,5,col)
 end()}
const hcols=['#f1a939','#3ee3ff','#ff5422','#c05bff','#74f4a2','#79dfff','#ffde72']
// The liberated guardians keep their original articulated bodies and creature calls.
const guardians=[
 {boss:67,color:'#d39aff',shot:81,cue:'k76'},
 {boss:68,color:'#ffcc71',shot:96,cue:'join'},
 {boss:69,color:'#79ffd6',shot:93,cue:'k77'},
 {boss:70,color:'#ffe487',shot:95,cue:'up'},
 {boss:71,color:'#8ee5ff',shot:90,cue:'k78'},
 {boss:61,color:'#bcf576',shot:92,cue:'k73'}
]
const guardianOf=id=>guardians[id-100]
hcols.push(...guardians.map(g=>g.color))
const humanHero=id=>id>=73&&id<=78||id===99
const isHero=id=>humanHero(id)||!!guardianOf(id)
const isTower=id=>id>=79&&id<=98
const heroIndex=id=>id>=99?id-93:id-73
// All combat art is anchored to the feet. Collision, path length and weapon
// ranges remain in map coordinates. The gallery has its own portrait framing.
const bossMagnification=1.30
const bossSize=e=>e.boss?bossMagnification*(e.ascended?1.13:1):1
const bossArtScale=e=>1.18*bossSize(e)
const aimHeight=e=>e.boss?35*bossSize(e):e.giant?30:19
function insideEnemy(e,p){
 const scale=bossSize(e)
 if(e.id===72){
  const frame=noxFrame(e)
  return abs(p.x-e.x)<36*scale*frame.x&&p.y<=e.y+12*scale*frame.y&&p.y>e.y-145*scale*frame.y
 }
 return abs(p.x-e.x)<(e.boss?36*scale:22)&&p.y<=e.y+12*scale&&p.y>e.y-(e.boss?88*scale:51)
}
// In contact, the foot travels back at the speed of the ground.
// The swing half uses a cycloidal recovery with matching endpoint velocities.
function stride(q){
 const phase=(q/PI%2+2)%2
 return phase>1?3-2*phase:-1+2*phase-2*sin(phase*TAU)/PI
}
const cols=('77cf16 f56a23 c37a3c 9e43cb 885526 8391b8 f7a334 8b573b e31552 b39d94 ff642b ffa30a 22beff fa64bf 18b7aa 16d6ac 9b32c9 147593 ebd8ab 4185c7 f24717 6c466a f98a18 c44b22 7c3840 b67538 423b53 81849a 73a82c 6f647c 9e38ff 2287ff 7944ad 585088 922cde f5b72d bf4332 ad763b db8e27 aa7337 25bb74 0fba88 34d693 ee530c 80c325 f8bc39 f6b836 fff1b4 fffbdf e99232 e9faff 4ac6fb 5a95e1 569ffa cceaff 49417a 592886 733673 593478 42385e 915632 917968 ea375f 166079 b32627 c1471e 5c2899 c28835 19ad87 f2b532 a9e7fc 43345f').split(' ').map(x=>'#'+x)
const ids=(i,...a)=>a.includes(i)
// Arms accelerate through release and settle more slowly than the wind-up.
// The release apex (~.42) tracks the hero projectile's .31s delay at 1.3×.
// Draw, release, finish of the follow-through, return to guard.
// Keep the impact in the same simulation tick even on the quicker rigs.
const attackBeats=[
 [.25,.43,.52,.89], [.21,.43,.53,.98], [.26,.44,.56,1],
 [.20,.39,.43,.80], [.24,.41,.50,.88], [.265,.42,.49,.92],
 [.245,.43,.55,.97], [.18,.39,.46,.83], [.24,.42,.50,.95],
 [.20,.40,.47,.88], [.26,.44,.56,.98], [.23,.43,.52,.96], [.27,.45,.59,1]
]
function stepEase(x){
 x=min(1,max(0,x))
 return x*x*(3-2*x)
}
function attackPose(id,u){
 if(u<0||u>=1)return [0,0]
 const [draw,apex,hold,finish]=attackBeats[heroIndex(id)]
 const wind=u<draw?stepEase(u/draw):1-stepEase((u-draw)/(apex-draw))
 const strike=u<apex?stepEase((u-draw)/(apex-draw)):1-stepEase((u-hold)/(finish-hold))
 return [wind,strike]
}
function accentBeat(u,start,peak,finish){
 return u<peak?stepEase((u-start)/(peak-start)):1-stepEase((u-peak)/(finish-peak))
}
function unit(id,x,y,size,t,p,m,attack=-1,face=1,ang=0,level=1,hit=0,stateData=null,shadowAlpha=.58){
 let u=attack,wind=u>=0&&u<.4?sin(PI*u/.4):0,a=u>=.28&&u<=1?pow(sin(PI*pow((u-.28)/.72,.58)),2):0
 const action=isHero(id)&&u>=0&&u<1&&!reducedMotion()
 if(action)[wind,a]=attackPose(id,u)
 begin(x,y,0,size)
 if(shadowAlpha)shadow(0,1,id>=73?24:30,shadowAlpha)
 const impact=stateData&&(id<=72||isHero(id))&&combatArt.react(stateData,hit)
 if(isTower(id))tower(id,t,ang,level,u)
 else {
  c.scale(face,1)
  const g=guardianOf(id)
  if(g){
   const idx=heroIndex(id),[wx,wy,hx,hy]=guardianPose(g.boss,t,p,m,wind,a)
   halo(0,-33,48,g.color,.38)
   el(0,-2,23,6,null,g.color,1.8)
   // Airborne guardians bank into their dive. Heavy guardians pivot at
   // the feet, with the antlers or paws leading the return to guard.
   const dive=action?accentBeat(u,.29,.48,.82):0
   const lift=action?accentBeat(u,0,.23,.44):0
   const bank=[.18,-.10,.13,.14,-.09,.085][id-100]
   begin(id<=102?4*dive:0,id<=102?6*dive-5*lift:0,bank*(dive-.65*lift),.78)
   angelWings(idx,wx,wy,t,m,wind,a)
   monster(g.boss,t,p,m,wind,a,u,null,true)
   angelRing(idx,hx,hy,t,wind,a)
   end()
   gem(0,-4,5,g.color,1.35)
  }
  else if(id===99)drawAurel(t,p,m,wind,a,!!stateData?.dest,action?u:-1)
  else if(id>=73)hero(id,t,p,m,wind,a,!!stateData?.dest,action?u:-1)
  else monster(id,t,p,m,wind,a,u,stateData)
  if(action)heroArt.release(id,u)
 }
 if(hit>0)halo(0,-31,39,impact||'#ff7642',hit*(reducedMotion()?.22:.56))
 end()
}
