// Presentation time is independent of spawn, path, damage and cooldown clocks.
// At 3× a hit still has a readable recoil and a full recovery.
const combatArt=(()=>{
 let time=0,reactions=new WeakMap(),strikes=[],falls=[],labels=[],banner=null
 function reset(){
  time=0;reactions=new WeakMap();strikes=[];falls=[];labels=[];banner=null
  $('battleCue').hidden=true
 }
 function advance(dt){
  time+=dt
  for(const pool of [strikes,falls,labels]){
   let count=0
   for(const f of pool)if(time-f.at<f.life)pool[count++]=f
   pool.length=count
  }
  if(banner){
   const p=time-banner.at
   if(p>=banner.life){$('battleCue').hidden=true;banner=null}
   else{
    const k=sat(p/.18),fade=sat((banner.life-p)/.35)
    $('battleCue').style.opacity=min(k,fade)
    $('battleCue').style.setProperty('--rise',(reducedMotion()?0:-12*(1-k)**2-5*(1-fade))+'px')
   }
  }
 }
 function announce(note,title,enemy){
  const id=enemy?.id
  const el=$('battleCue')
  banner={at:time,life:id?2.1:1.52}
  el.classList.toggle('nemesis',!!id)
  // For entrances near the top edge, use the clear flank of the battlefield.
  el.dataset.flank=enemy&&enemy.y<(id===72?450:330)?(enemy.x<480?'right':'left'):''
  el.querySelector('small').textContent=note
  el.querySelector('b').textContent=title
  el.querySelector('.crest').replaceChildren(...(id?[pic(id)]:[]))
  el.hidden=false;el.style.opacity=0
 }
 function startWave(){
  announce(run.endless?'무한 모드  /  결정의 기억':chapterName(chapterOf(stage.wave))+'  /  '+battleMap.map,
   run.endless?'공세 '+run.round:'WAVE '+waveOf(stage.wave)+'  /  5')
 }
 function boss(e){
  bossArt.enter(e)
  announce(e.ascended?'보스 각성  ·  2단계':chronicle.bossCaption(e.id),e.ascended?forms[e.id-61][0]:info(e.id)[0],e)
 }
 // Group a rapid volley into one readout per target. Stagger nearby
 // captions, leaving space above health bars and away from the board edges.
 function caption(e,amount,special,tint){
  const previous=labels.find(f=>f.unit===e&&f.special===special)
  if(previous){
   previous.amount+=amount
   return
  }
  if(!special&&labels.length>=6)return
  const top=e.y-(e.id===72?noxFrame(e).bar:e.boss?112*bossSize(e):59)
  const side=e.x>480?-1:1
  const step=mobile.enabled?41:34
  const base=max(step,top-19)
  const space=mobile.enabled?110:88
  const x=min(960-space,max(space,e.x))
  // Reserve the entire drift path of a label, not just its initial location.
  // A tall boss can touch the top edge, so allow both flanks as alternatives.
  const places=[[x,base],[x,base-step],[x+side*space,base],[x-side*space,base]]
  const clear=([px,py])=>px>=space*.7&&px<=960-space*.7&&py>=step&&
   !labels.some(f=>abs(f.x-px)<space&&abs(f.y-py)<step)
  let slot=places.find(clear)
  if(!slot&&special){
   slot=places[0]
   labels=labels.filter(f=>abs(f.x-x)>=space||abs(f.y-base)>=step)
  }
  if(!slot)return
  if(labels.length>=8)labels.shift()
  labels.push({at:time,life:special?.75:.51,unit:e,x:slot[0],y:slot[1],special,tint,amount})
 }
 function strike(e,id,from,amount,kind=''){
  const armor=kind==='block'||kind==='break',broken=kind==='break',crit=kind==='crit'
  const heavy=crit||broken||amount>=40||isHero(id)
  const col=armor?'#8deaff':crit?'#ffbc4a':isHero(id)?hcols[heroIndex(id)]:isTower(id)?tcols[id-79]:gold
  const dir=from?atan2(e.y-aimHeight(e)-(from.y-26),e.x-from.x):e.face===1?PI:0
  const last=reactions.get(e)
  if(heavy)sound.accent(e.x,broken,crit)
  if(broken||crit||amount>=1&&(heavy||e.boss||e.elite||e===mark))
   caption(e,amount,broken?'방어 파괴':crit?'치명타':'',broken||crit?col:cream)
  // A burst of rapid attacks should let the previous pose recover. A
  // guard break can always interrupt a block, even on the same frame.
  const age=last?time-last.at:Infinity
  if(age<.075&&!crit&&!broken&&(!heavy||last.heavy))return
  const size=broken?1.46:crit?1.36:heavy?1.16:.78
  const f={at:time,life:broken?.39:heavy?.3:.21,id,x:e.x,y:e.y-aimHeight(e),dir,col,size,heavy,armor,broken,crit,seed:e.seq}
  if(!last||age>=last.life*.68||broken||crit&&!last.crit||heavy&&!last.heavy)reactions.set(e,f)
  if(strikes.length>=20)strikes.shift()
  strikes.push(f)
 }
 function brace(e,all=false){
  if(reducedMotion())return
  // A hero braces locally against the shock of a cast. Nibel's skill
  // disruption reaches every hero. Never add damage or stun here.
  for(const u of allies){
   if(!isHero(u.id)||!all&&!nearBy(u,e,148))continue
   const dir=atan2(u.y-e.y,u.x-e.x)
   const f={at:time,life:.36,brace:true,size:.88,x:u.x,y:u.y-35/mobile.projection,
    dir,col:forms[e.id-61][2],seed:e.seq}
   reactions.set(u,f)
   if(strikes.length>=20)strikes.shift()
   strikes.push(f)
  }
 }
 function react(e,hit){
  const f=reactions.get(e)
  if(!f||time-f.at>f.life){
   if(hit&&!reducedMotion())c.translate(-hit*1.6*e.face,0)
   return
  }
  if(reducedMotion())return
  // Pressure arrives along the projectile's path. Plant the feet, lean
  // away, then settle once through neutral. Bosses carry more inertia.
  const p=(time-f.at)/f.life
  const pulse=(p<.18?1-(1-p/.18)**3:cos((p-.18)*5)*(1-p)**2/.82**2)
  const mass=e.boss?.25:e.elite?.7:1
  const force=pulse*f.size*mass*(f.armor&&!f.broken?.32:1)
  const press=accentBeat(p,0,.12,.37)
  const rebound=accentBeat(p,.15,.38,.86)
  c.rotate(cos(f.dir)*force*(f.brace?.095:.155))
  c.translate(0,sin(f.dir)*force*2)
  // Compress at contact, then spring back through neutral at the feet.
  const squash=(press-.36*rebound)*mass*(f.broken?.13:f.brace?.055:f.heavy?.085:.04)
  c.scale?.(1+squash*.65,1-squash)
  return f.col
 }
 function fall(e){
  if(e.boss){
   banner=null;$('battleCue').hidden=true
   bossArt.fall(e)
   if(!run.endless)return
  }
  if(e.treasure||e.egg||reducedMotion())return
  const f=reactions.get(e)
  if(falls.length>=7)falls.shift()
  falls.push({e,at:time,life:e.boss?.78:.39,dir:f?cos(f.dir):-e.face,col:f?.col||gold})
 }
 function remnants(){
  if(reducedMotion())return
  for(const {e,at,life,dir,col} of falls){
   const p=(time-at)/life,r=e.boss?2:1,z=mobile.projection
   const frame=e.id===72?noxFrame(e):null
   const art=fieldArtScale(z)
   begin(e.x,e.y,0,frame?.x??art,frame?.y??art/z)
   // The defeated rig tips from the feet, disappearing behind a rising
   // curtain of embers. It has already left the targeting list.
   if(e.boss){
    begin(0,-36,0,1,.36)
    c.globalAlpha=1-p
    const r=110*(1-(1-p)**3)
    el(0,0,r,r,null,gold,5*(1-p))
    el(0,0,r*.86,r*.86,null,cream,2)
    for(let k=0;k<14;k++){
     begin(0,0,k*TAU/14)
     poly('#ffdf8499',r*.45,-3,r*(1.1+.2*sin(k*3)),0,r*.45,3)
     end()
    }
    end()
   }
   if(p<.68){
    begin(0,0,dir*.52*p)
    const y=-(p**2)*185*r
    c.beginPath();c.rect(-240,-360,480,360+y);c.clip()
    c.globalAlpha=(1-p/.68)**.72
    unit(e.id,0,0,enemyScale(e),e.t+(e.id===7?0:e.seed),e.step,0,e.anim,e.face,0,1,0,e)
    end()
   }
   begin(0,-22*r,0,r)
   c.globalAlpha=1-p*p
   halo(0,0,27+9*p,col,.38*(1-p))
   for(let k=0;k<8;k++){
    const a=k*2.4+e.seed,v=13+4*(k%4)
    const x=cos(a)*v*(.48+p)+dir*12*p,y=sin(a)*12-64*p+31*p*p
    begin(x,y,a+p*4)
    const h=(k%3+2)*(1-p*.7)
    poly(k%2?cream:col,-h*.52,0,0,-h*1.7,h*.52,0,0,h)
    end()
   }
   end();end()
  }
 }
 function sparks(f){
  const p=(time-f.at)/f.life,reach=1-(1-p)**3
  begin(f.x,f.y,f.dir,f.size,f.size/mobile.projection)
  c.globalAlpha*=1-p
  if(f.brace){
   begin(-15-7*reach,0,0,.65,1)
   path('M7 -28Q-22 0 7 28Q-12 0 7 -28',f.col,null)
   star(-7,0,8*(1-p),cream,.4)
   end();end();return
  }
  if(f.armor){
   begin(0,0,PI/6)
   for(let k=0;k<6;k++){
    begin(0,0,k*PI/3+(f.broken?.36*reach:0))
    const x=18+(f.broken?22+8*sin(7*k):6)*reach
    if(f.broken){
     begin(x,0,reach*(k-2))
     poly('#82d8ffac',-6,-5,5,-9,2,11,-5,4)
     ln(white,1,-6,-5,5,-9,2,11)
     end()
    }
    poly('#80dfff77',x,-9,x-6,0,x,9)
    ln(white,1.6,x,-9,x,9)
    end()
   }
   end()
  }
  halo(0,0,19*(1-p)+4,f.col,.4)
  c.globalCompositeOperation='lighter'
  if(p<.38)star(0,0,12*(1-p/.38),f.col,.43)
  if(!f.armor&&f.heavy){
   if(ids(f.id,75,76,102)||f.crit){
    for(const side of f.id===76||f.crit?[-1,1]:[1]){
     begin(0,0,side*.89)
     const r=9+26*reach
     poly(f.col,-r,0,2,-3,r,0,2,3)
     ln(white,1.4,-r*.82,0,r,0);end()
    }
   }else if(ids(f.id,78,104,90)){
    for(let j=0;j<5;j++){
     begin(0,0,j*TAU/5)
     const d=24*reach
     poly(f.col,-4,d,0,d-10,4,d,0,d+9)
     ln(cream,.9,0,d-6,0,d+9);end()
    }
   }else if(ids(f.id,73,74,99,103,105)){
    begin(0,0,0,.48,1)
    el(0,0,26*reach,26*reach,null,f.col,3*(1-p));end()
   }
  }
  // A narrow exit fan and a shorter reverse spray follow the strike.
  for(let k=0;k<(f.heavy?10:5);k++){
   const a=sin(k*7+f.seed)*.93+(k%3===1?PI:0)
   const d=(k%3===1?15:26)+9*sin(k*11)
   const x=reach*d,y=sin(a)*9*p*p
   begin(0,y,a)
   const length=1+(1-p)*12
   poly(f.col,x-length,0,x,-1.6,x+length*.6,0,x,1.6)
   ln(cream,1.1,x-length*.43,0,x+length*.32,0)
   end()
  }
  end()
 }
 function overlay(){
  const still=reducedMotion()
  if(!still)for(const f of strikes)sparks(f)
  for(const f of labels){
   const p=(time-f.at)/f.life
   const pop=still?1:1+.12*sin(PI*sat(p*4))
   const scale=pop*(mobile.enabled?1.26:1)
   const note=f.special==='방어 파괴'?f.special:(f.special?f.special+' ':'')+Math.round(f.amount)
   begin(f.x,f.y-(still?0:10*(1-(1-p)**2)),0,scale,scale/mobile.projection)
   c.globalAlpha=sat((1-p)*3.5)
   c.font='900 '+(f.special?18:16)+'px sans-serif';c.textAlign='center';c.textBaseline='middle'
   c.strokeStyle='#140f20';c.lineWidth=4;c.strokeText(note,0,0)
   c.fillStyle=f.tint;c.fillText(note,0,0)
   end()
  }
 }
 return {reset,advance,startWave,boss,strike,brace,react,fall,remnants,overlay}
})()
