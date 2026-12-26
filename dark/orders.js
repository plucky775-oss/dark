// Desktop orders come from the menu. Keep just the active targeting action on the field.
$('cancelOrder').onclick=()=>{clearMode();shop();updateOrders()}
const commandButtons=commands.map((cmd,i)=>{
 const b=button('',()=>{
  if(state!=='live'||run.ops.energy<1)return
  const armed=run.ops.armed===i?-1:i
  clearMode();run.ops.armed=armed
  message('');shop();updateOrders()
 })
 b.style.setProperty('--ink',cmd.col)
 b.title=cmd.hint
 b.setAttribute('aria-describedby','commandHelp')
 b.innerHTML=crest(cmd.icon,cmd.col)+'<span>'+cmd.name+'</span>'
 $('commandKeys').append(b)
 return b
})
function updateOrders(){
 const {energy,armed}=run.ops,slots=Math.floor(energy)
 const status=state==='ready'?'전투 중 기술을 고른 뒤 전장을 누르세요':state==='pause'?'전투를 재개하면 지휘할 수 있습니다':complete()?'전투 종료':
  armed>=0?commands[armed].hint+' · 다시 눌러 취소':
  slots===2?'충전 완료 · 기술을 고르고 전장을 누르세요':slots?'기술 선택 후 전장을 누르세요':'지휘력 충전 중'
 if($('commandHelp').textContent!==status)$('commandHelp').textContent=status
 const label='지휘 '+slots+' / 2'
 if($('energyCount').textContent!==label)$('energyCount').textContent=label
 $('energyFill').style.transform='scaleX('+(energy/2)+')'
 for(const [i,b] of commandButtons.entries()){
  const muted=state!=='live'||slots<1
  if(b.disabled!==muted)b.disabled=muted
  if(b.getAttribute('aria-pressed')!==String(i===armed))b.setAttribute('aria-pressed',i===armed)
 }
 $('commands').classList.toggle('armed',armed>=0)
 const cancel=$('cancelOrder')
 if(cancel.hidden!==(armed<0))cancel.hidden=armed<0
 if(armed>=0){
  const label=commands[armed].name+' 취소 ×'
  if(cancel.textContent!==label)cancel.textContent=label
 }
}
function grovePrompt(e){
 const g=e.grove,next=g.nodes.find(n=>!n.cut)
 if(next&&clock<next.at)return '다음 꽃봉오리 '+Math.ceil(next.at-clock)+'초'
 return '꽃봉오리 터치 '+g.nodes.filter(n=>n.cut).length+'/2 · '+Math.ceil(g.start+groveDuration-clock)+'초'
}
function showPairGuide(el,item){
 if(isHero(item))return
 const owned=new Set(towerList().flatMap(u=>[u.id,u.core?.id]))
 const options=crossfire.filter(x=>x.ids.every(id=>available(id)))
 const ready=x=>x.ids.every(id=>owned.has(id))
 const priority=x=>Number(x.ids.includes(item))*5+Number(ready(x))*2+Number(x.ids.some(id=>owned.has(id)))
 const link=options.sort((a,b)=>priority(b)-priority(a))[0]
 if(!link||(!link.ids.includes(item)&&(focus||!ready(link)&&allies.length)))return
 const guide=document.createElement('div'),price=link.ids.reduce((sum,id)=>sum+priceOf(id),0)
 guide.className='pairGuide'+(ready(link)?' paired':'')
 const names=link.ids.map(id=>info(id)[0]).join(' + ')
 guide.innerHTML='<strong>'+link.name+'</strong> '+names+'<small>'+(ready(link)?'연계 준비':price+' G')+' · '+link.text+'</small>'
 guide.title='4초 안에 같은 적을 맞히면 발동합니다. 사거리를 겹쳐 배치하세요.'
 el.querySelector('.buy').after(guide)
 for(const id of link.ids)el.querySelector('[data-id="'+id+'"]')?.classList.add('partner')
}
function drawOrderZone(i,x,y,t,alpha,preview=false){
 const {col,r}=commands[i]
 begin(x,y);c.globalAlpha*=alpha
 el(0,0,r,r,col+(preview?'30':'15'),col,1.8)
 begin(0,0,reducedMotion()?0:t*.38)
 c.setLineDash([6,6]);el(0,0,r-6,r-6,null,'#ffffffae',1.3);c.setLineDash([])
 for(let k=0;k<8;k++){
  begin(0,0,TAU*k/8)
  gem(0,-r,5,col,1.4)
  if(i===1&&!preview){
   const y=-r+14+10*sin(k+t*2)
   begin(0,y);path('M-6 0L0 -12 6 0 0 9Z',col+'6f',white,.8);end()
   gem(0,y,4,col,1.8)
  }
  end()
 }
 end()
 if(preview){
  el(0,0,11,11,null,white,1.5)
  ln(white,2,-18,0,18,0);ln(white,2,0,-18,0,18)
 }
 end()
}
function drawOrders(){
 const ops=run.ops,t=reducedMotion()?0:clock
 for(const f of ops.fx){
  const {i,x,y}=f,age=clock-f.start,col=commands[i].col
  const a=sat((f.end-clock)*2.6)
  drawOrderZone(i,x,y,t,a)
  begin();c.globalAlpha*=a
  if(i===0){
   const yy=reducedMotion()?y-76:-6
   for(let p of f.targets){
    shock(x,y-48,p.x,p.y,t,col);star(p.x,p.y,12,col,t)
   }
   halo(x,y-24,88,col,.44)
   ln('#b57bff75',8,x-19,yy,x+12,y-92,x-12,y-84,x,y)
   for(let j=-1;j<=1;j++)shock(x+j*16,yy,x,y,t+j,col)
   star(x,y-3,25,col,t)
  }
  if(i===2)for(const p of f.targets){
   el(p.x,p.y,30,11,null,col,2.5)
   for(let k=-1;k<=1;k++){
    const h=p.y-18-((t*42+40+k*17)%40),xx=p.x+k*21
    ln(col,2.5,xx-4,h,xx,h-6,xx+4,h)
   }
  }
  if(age<.65&&!reducedMotion()){
   c.globalAlpha*=1-age/.65;el(x,y,commands[i].r*age/.65,commands[i].r*age/.65,null,white,3)
  }
  end()
 }
 const king=foes.find(f=>f.grove&&live(f))
 if(king)drawGrove(king,t)
 if(ops.armed>=0&&state==='live'){
  if(cursor)drawOrderZone(ops.armed,cursor.x,cursor.y,t,1,true)
  else if(ops.armed===2)for(const u of towerList())el(u.x,u.y,29,12,null,commands[2].col,2.5)
  else if(ops.armed===0){
   for(const e of foes)if(live(e)&&!untargetable(e))el(e.x,e.y,e.boss?35*bossSize(e):16,e.boss?16*bossSize(e):7,null,commands[0].col,1.8)
  }
 }
}
function drawGrove(e,t){
 const g=e.grove,remain=sat((g.start+groveDuration-clock)/groveDuration)
 const pulse=sin(t*4),col=remain<.25?'#ff9876':'#c3ff90'
 begin(e.x,e.y-42*bossSize(e),0,bossSize(e))
 el(0,0,51,62,'#6bc63b2a',col,2)
 for(let j=0;j<12;j++){
  begin(0,0,j*TAU/12+t*.2)
  gem(0,-55,5,col,1.8);end()
 }
 end()
 for(const n of g.nodes){
  if(n.cut||clock<n.at)continue
  const pts=[]
  for(let k=0;k<=24;k++){
   let s=k/24,v=sin(PI*s)
   pts.push(e.x+(n.x-e.x)*s+v*9*sin(10*s+t*2),e.y-16+(n.y-e.y+16)*s+v*14*cos(8*s+t*2))
  }
  limb('#315326',7,...pts);ln(col,1.8,...pts)
  if(n.unit&&allies.includes(n.unit)){
   begin();c.setLineDash([5,7])
   ln('#ffbf82',2,n.x,n.y,n.unit.x,n.unit.y)
   el(n.unit.x,n.unit.y,26,12,null,'#ffbc71',2);end()
  }
  begin(n.x,n.y)
  halo(0,0,68,col,.82)
  el(0,0,38,38,'#101e25e6','#112418',4)
  c.beginPath();c.arc(0,0,38,-PI/2,TAU*remain-PI/2);paint(null,col,4)
  for(let j=0;j<8;j++){
   begin(0,0,j*TAU/8+t*.35,1+.044*pulse)
   path('M0 -32Q18 -13 0 -4Q-18 -13 0 -32Z',j%2?'#418846':'#206351','#d5ff9d',1.4)
   ln('#bdec6c',1.5,0,-28,0,-12);end()
  }
  gem(0,0,16,'#ff6560',1.12);star(2,-4,6,col,t)
  c.font='bold 17px sans-serif';c.textAlign='center';c.strokeStyle='#081320';c.lineWidth=6;c.fillStyle=cream
  c.strokeText('터치',0,57);c.fillText('터치',0,57)
  end()
 }
}
// Highlight only the stretches of road that can be hit by both devices.
// Sampling is performed when the placement changes, never in the render loop.
function linkPreview(p){
 if(!linkWeapons.has(p.id))return null
 const r=range(p)
 let best=null
 for(const link of crossfire){
  if(!link.ids.includes(p.id))continue
  const other=link.ids.find(id=>id!==p.id)
  const units=towerList().filter(u=>u.id===other||u.core?.id===other)
  if(!units.length)continue
  const paths=[]
  let count=0
  for(const road of lanes){
   let segment
   for(let d=0;d<road.length;d+=8){
    const [x,y]=pos(d,road.index),q={x,y}
    if(!nearBy(p,q,r)||!units.some(u=>nearBy(u,q,range(u)))){segment=null;continue}
    if(!segment){segment=[];paths.push(segment)}
    segment.push(x,y);count++
   }
  }
  if(!best||count>best.count)best={name:link.name,paths,count}
 }
 return best
}
function drawLinkPreview(){
 const link=anchor?.link
 if(!link)return
 for(const line of link.paths){
  if(line.length<4)continue
  ln('#08223ccd',10,...line);ln('#87faff',4,...line)
  for(let i=0;i<line.length;i+=12)gem(line[i],line[i+1],5,cream)
 }
}
