// The book owns its models and clock. Changing a recipe never touches the battle.
const fusionBook=(()=>{
 const first=$('chassis'),second=$('material'),levels=[1,2,3,4,5]
 const models=new Map(),icons=new Map()
 const mount=id=>({id,lvl:level,x:0,y:0})
 let level=4,model
 const examples=[[79,80],[89,79],[90,80],[81,82],[88,97],[85,89],[89,90],[84,93],
  [94,95],[91,90],[93,91],[97,90],[86,81],[96,87],[98,94]]
 function build(a,b){
  const u=mount(a)
  u.core=mount(b);u.design=forgeType(u,u.core)
  return u
 }
 function example(i){
  const special=masterForDesign(i)
  const [a,b]=mastered(special)?special.pair:examples[i]
  const known=models.get(i)
  if(known&&available(known.id)&&available(known.core.id))return known
  const substitute=id=>available(id)?id:groupIds(3).find(x=>available(x)&&schoolOf(x)===schoolOf(id))
  return build(substitute(a),substitute(b))
 }
 function populateSelect(el){
  for(let i=0;i<schools.length;i++){
   const g=document.createElement('optgroup');g.label=schools[i]
   for(const id of groupIds(3))if(schoolOf(id)===i&&available(id))
    g.append(new Option(info(id)[0],id))
   if(g.children.length)el.append(g)
  }
 }
 function selectPair(a,b){
  if(!available(a)||!available(b))return
  const u=build(a,b)
  models.set(u.design,u)
  choose(u.design)
 }
 first.onchange=second.onchange=()=>selectPair(+first.value,+second.value)
 $('reverse').onclick=()=>selectPair(+second.value,+first.value)
 function show(i){
  for(const list of [first,second]){list.replaceChildren();populateSelect(list)}
  const pick=example(i)
  model=build(pick.id,pick.core.id)
  const {id,core}=model
  const [name,desc,color,,,tag]=designs[i]
  first.value=id;second.value=core.id;$('reverse').disabled=id===core.id
  $('who').textContent=name
  const a=schools[schoolOf(id)],b=schools[schoolOf(core.id)]
  $('tag').textContent=a+' + '+b+'　·　Lv. '+level
  $('tag').style.color=shade(color,45)
  $('scene').setAttribute('aria-label',name+' · '+info(id)[0]+' + '+info(core.id)[0])
  $('fusionInfo').innerHTML='<b style="color:'+color+'">'+tag+'</b> '+desc
  const missing=[...new Set([id,core.id].filter(n=>!available(n)).map(n=>needs.get(n)))].sort((a,b)=>a-b)
  $('notes').innerHTML=fusionStats(model)+'<b>합체 방법<small>이웃 칸 · Lv. 1부터</small></b>'+
   '남길 장치에서 합체 '+forgeCost+' G를 누르고 빛나는 이웃 장치를 고르세요. 합체 후 두 무기를 강화할 수 있습니다.'+
   '<div class="ultNote"><b>증폭 · '+tag+'</b>적이 사거리 안에 있으면 4초마다 합체 기술을 씁니다. '+corePulses+'회 충전되면 장치를 눌러 증폭하세요. 두 무기가 5레벨이면 WAVE 3부터 결전탄을 쓸 수 있습니다.</div>'+
   '<div class="ultNote"><b>자폭 · '+finishers[i][0]+'</b>'+payload(model).detail+'</div>'+
   '<div class="ultNote">'+(!missing.length?'현재 보유한 장치로 합체 가능':'스테이지 '+missing.join(' · ')+' 보스전 승리 후 합체 가능')+'</div>'
  const m=masterForDesign(i)
  if(m){
   const line=document.createElement('div'),seen=mastered(m)
   line.className='ultNote masterNote'
   line.innerHTML='<b>'+sparkIcon+'전설 합체 · '+(seen?m.name:'미발견')+'</b>'+masterClue(m)
   if(seen){
    line.append(document.createElement('br'),'증폭 시 '+m.detail+' · 최대 5명')
    if(masterOf(model))$('tag').innerHTML=sparkIcon+m.name+'  ·  Lv. '+level
    else line.append(document.createElement('br'),button('전설 조합 보기',()=>selectPair(...m.pair)))
   }
   $('notes').prepend(line)
  }
  $('ranks').hidden=false
  $('ranks').replaceChildren(...levels.map(l=>button('Lv. '+l,()=>{
    level=l;choose(i)
  },level===l?'sel':'')))
 }
 function device(u,t,l,shot=-1){
  // Previewing components cannot register a legendary recipe or show its crown.
  const m=masterOf(u)
  if(m&&!mastered(m))u={...u,hideCrown:true}
  forgeArt(u,false,t)
  unit(u.id,0,0,.84,t,0,0,shot,1,-.15,l)
  forgeArt(u,true,t)
 }
 function icon(i){
  const key=i+(mastered(masterForDesign(i))?designs.length:0)
  if(!icons.has(key)){
   const thumb=document.createElement('canvas'),prev=c
   thumb.width=thumb.height=216
   try{
    c=thumb.getContext('2d');c.lineJoin=c.lineCap='round'
    begin(108,190,0,1.98);device(example(i),.35,4);end()
    icons.set(key,thumb.toDataURL())
   }finally{c=prev}
  }
  const wrap=document.createElement('i'),im=document.createElement('img')
  wrap.className='pic turret'
  wrap.style.background='radial-gradient(ellipse at bottom,'+shade(designs[i][2],-106)+',#0c1223 90%)'
  im.alt='';im.src=icons.get(key);wrap.append(im)
  return wrap
 }
 function draw(t,dt,mode){
  const u=model,[,,col,,,,,spell]=designs[u.design]
  halo(500,358,451,col,.16)
  for(let k=0;k<30;k++){
   const y=610-(k*103+t*24)%570
   star((k*137+12*sin(t+k))%1000,y,1.2+1.2*sin(k+t),col,t)
  }
  const p=t%(mode===1?4.6:2.75)
  const step=(a)=>p>=a&&p-dt<a
  if(mode===1&&p<1.62){
   const q=sat((p-.75)/.87),k=q*q*(3-2*q)
   const x=288+212*k,xx=712-212*k,h=449-80*sin(k*PI)
   if(k>0){shock(x,322,xx,h-127,t,col);halo(500,320,216*k,col,.69)}
   unit(u.id,x,449,3.08,t,0,0,-1,1,-.15,level)
   unit(u.core.id,xx,h,3.08*(1-.79*k),t,0,0,-1,1,PI+.15,level)
   if(!k){
    begin(500,335);ln(cream,4,-14,0,14,0);ln(cream,4,0,-14,0,14);end()
   }
   return
  }
  let shot=-1
  if(mode===2)shot=p<1.2?p/1.2:-1
  const firing=mode===2||mode===3
  const scale=firing?4.06:4.9
  const x=firing?325:500
  lighting.exhibit(x,486,t,col,()=>{
   begin(x,486,0,scale);device(u,t,level,shot);end()
  })
  begin(x,486,0,scale)
  if(mode===1){
   if(step(1.62)){sound.cue('up',480);sound.cue('build',480)}
   if(p<2.24)levelBurst(0,0,(p-1.62)/.62,col)
  }
  if(mode===2){
   for(const [gun,at] of [[u,.35],[u.core,1.13]]){
    const i=gun.id-79,v=p-at,span=max(.25,towers[i][9])
    const sx=gun===u?muzzle(i,level)*.84:30*cos(2*(t-v))
    const sy=gun===u?pivot(i,level)*.84-2:-55+10*sin(2*(t-v))
    if(step(at))sound.fire(gun.id,350,level)
    if(step(at+span))sound.hit(gun.id,740,level)
    flight(i,sx,sy,104,-49,v/span,t,level,0)
    detonation(i,104,-49,(v-span)/.56,level,t,.8)
   }
  }
  end()
  if(mode===3){
   if(p<.68)halo(325,302,60+175*p,col,.76)
   if(step(.68))sound.cue(fusionCue(u.design),480,.78,.89)
   if(p>=.68&&p<2.25){
    const h=(p-.68)/1.57
    spellArt({id:spell,type:spell===76?'strike':'',sx:325,sy:295,x:720,y:403,scale:2.48,life:1-h,span:1},true)
    begin(720,392);c.globalAlpha=1-h;sigil(62+115*h,h*2,col,6);end()
   }
  }
 }
 function outline(i){device(build(...examples[i]),.35,4)}
 return {show,icon,draw,outline}
})()
