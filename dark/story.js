// The prologue uses the same painted locations, rigs and blue crystal as the field.
const chronicle=(()=>{
 const pages=[
  ['황금나무 정원','새벽을 품은 돌',
   '해가 뜨기 전, 첫잎의 숲에서는 나뭇잎이 먼저 빛났다.',
   '열두 땅의 심장인 황금 결정이 여섯 빛을 내보내는 시간이었다. 흙과 물, 불과 번개, 바람과 서리가 그 빛으로 깨어났다.',5],
  ['일식 성채','해가 돌아오지 않은 날',
   '일식이 끝나도 숲은 어두웠다. 공허왕 녹스가 여섯 빛을 훔쳐 왕관에 가둔 것이다.',
   '그때, 숲에서 푸른빛이 한 번 깜빡였다. 녹스가 고개를 돌렸다. “아직 저 돌이 살아 있구나.”',60],
  ['첫잎의 숲','우리를 지키던 이들',
   '“심장을 부숴라. 다시는 아침이 오지 못하게.”',
   '녹스의 저주에 걸린 수호자들이 붉은 문을 열었다. 맨 앞에 선 건 아이들의 그네를 지탱해 주던 고목왕 오르목이었다.',2],
  ['불의 영웅 이그나','마지막 불씨',
   '“지휘관님, 저 푸른 크리스탈이 황금 결정의 심장이에요. 저게 깨지면 빛을 되찾아도 돌려놓을 곳이 없어요.”',
   '“저는 길 위에서 오르목을 막을게요. 장치를 세워 크리스탈을 지켜 주세요. 그 애들이 다시 저 나무에 오를 수 있게.”',1]
 ]
 const endings=[
  '저주가 풀린 오르목이 가지에 걸린 그네를 조심스레 내려놓았다. “왕관의 빛을 따라가게. 산 너머로 갔어.”',
  '토르가가 무릎을 꿇자 천년 석문이 열렸다. 바위틈으로 흘러든 바닷물이 심장의 박자에 맞춰 푸르게 반짝였다.',
  '루벨은 산호 왕좌 밑에서 뱃종 하나를 건넸다. “안개 속에서 길을 잃거든 이걸 울려요. 선장이 기억할 거예요.”',
  '뱃종 소리를 들은 모르카가 키를 돌렸다. 안개가 걷히고 검은 재가 날리는 바닷길이 드러났다.',
  '바르칸의 뿔에서 녹은 쇠가 흘러내렸다. 굳은 쇳조각에 강철 도시의 왕실 문장이 찍혀 있었다.',
  '브론은 왕관을 벼리던 망치를 내려놓았다. “내 손으로 빛을 가뒀으니 여는 법도 알지. 벼락을 찾아가게.”',
  '볼타가 구름을 갈랐다. 번갯불 속에서 황동 수도의 시계가 홀로 거꾸로 돌고 있었다.',
  '티크가 바늘을 바로잡았다. 멈춰 있던 새벽 한 조각이 톱니에서 풀려나 하늘길을 비췄다.',
  '실피르가 고개를 숙여 등 위로 일행을 태웠다. 구름 너머 태양 궁전의 닫힌 문이 보였다.',
  '라온의 갈기에 불이 돌아왔다. “그날 마지막 햇살을 니벨에게 맡겼다. 아직 녹지 않았을 게야.”',
  '니벨의 뿔 끝에서 얼음이 갈라졌다. 그 안에 갇혀 있던 햇살이 일식 성채로 가는 길을 열었다.',
  '왕관이 부서지자 여섯 빛이 푸른 심장으로 돌아왔다. 황금 결정이 다시 뛰었다. 첫잎의 숲에서 아이들이 그네를 차올렸다. 오르목의 가지 끝에 새잎이 돋았다.'
 ]
 const dialog=$('story'),art=$('storyArt').getContext('2d'),key='dark-defense-prologue-v1'
 const colors=['#ffc56a','#6cf7ff','#ff7338','#e0a0ff','#7fffaf','#a3baff']
 let page=0,age=0,land=null,replay=false
 function location(index){
  if(index<0||index>=pages.length)return
  page=index;age=0
  const [place,title,line1,line2,n]=pages[index]
  land=buildLand(waves[n-1])
  $('storyLocation').textContent=place
  $('storyTitle').textContent=title
  $('storyLines').replaceChildren(...[line1,line2].map(line=>{
   const p=document.createElement('p');p.textContent=line;return p
  }))
  $('prevStory').disabled=index===0
  $('nextStory').textContent=index===pages.length-1?(replay?'돌아가기':'전투 준비'):'다음　›'
  $('storySteps').innerHTML=pages.map((_,i)=>'<i'+(i===index?' class="now"':'')+'></i>').join('')
  $('storySteps').setAttribute('aria-label',(index+1)+' / '+pages.length)
  dialog.scrollTop=0
  frame(0)
 }
 function open(again){
  if(dialog.open)return
  replay=again
  sound.stop()
  $('skipStory').textContent=again?'닫기　×':'건너뛰기  »'
  dialog.showModal()
  location(0)
 }
 function close(){
  try{localStorage.setItem(key,'1')}catch{}
  land=null;dialog.close()
 }
 function next(){
  if(page===pages.length-1)return close()
  location(page+1)
  sound.cue(page===1?'shield':'up',480,.28,.82)
 }
 $('readStory').onclick=()=>open(true)
 $('skipStory').onclick=close
 $('nextStory').onclick=next
 $('prevStory').onclick=()=>location(page-1)
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onkeydown=e=>{
  if(e.repeat)return
  if(e.key==='ArrowRight'){e.preventDefault();next()}
  if(e.key==='ArrowLeft'){e.preventDefault();location(page-1)}
 }
 function intro(){
  const hash=window.location.hash
  if(hash==='#story')return open(false)
  if(hash==='#play'||run.continuing||stage.wave!==1)return
  try{if(localStorage.getItem(key)==='1')return}catch{}
  open(false)
 }
 function result(won){
  const line=$('epilogue')
  line.hidden=!won||run.endless||!stage.boss
  line.textContent=line.hidden?'':endings[chapterOf(stage.wave)-1]
 }
 function heart(x,y,s,t){
  begin(x,y,0,s)
  shadow(0,12,50,.69)
  fieldPiece('garrison',0,0,0,78,55)
  const f=sin(2.6*t)
  halo(0,-31,54,'#24d9ff',.57+.14*f)
  fieldPiece('garrison',1,0,-32+f*3,68,76)
  star(4,-53+3*f,3+f,'#83ffff',t)
  end()
 }
 function dawn(t){
  begin(480,408)
  halo(0,-140,348,'#eb9736',.72)
  sigil(230,t*.17,'#ffcd63',12)
  fieldPiece('garrison',0,0,0,350,207)
  begin(0,-151+9*sin(1.5*t))
  for(let i=0;i<22;i++){
   begin(0,0,i*TAU/22+t*.075)
   ln('#ffc25585',2,0,105,0,130+(i%2)*47)
   gem(0,142,4.5,cream,1.6);end()
  }
  halo(0,0,141,'#fef9a0',.9)
  const points=[[0,-134],[-67,-13],[-55,46],[0,118],[55,46],[67,-13]]
  const shades=['#fffbc1','#ff9d2a','#af531f','#ffb227','#ffe980','#ffc348']
  for(let i=0;i<6;i++){
   const a=points[i],b=points[(i+1)%6]
   const facet=c.createLinearGradient(a[0],a[1],b[0],b[1])
   facet.addColorStop(0,shades[i]);facet.addColorStop(.62,shades[(i+1)%6]);facet.addColorStop(1,shades[i])
   poly(facet,...a,...b,-10,1)
   poly('#fff2b144',...a,...b,12,-30)
   ln(cream,2,...a,...b,-10,1)
  }
  poly('#ffe78e',0,-134,-10,1,0,118,22,0)
  poly('#fffce2',0,-134,22,0,38,-24)
  begin()
  c.globalCompositeOperation='lighter'
  for(let i=0;i<30;i++){
   const y=(i*59+t*18)%178-96,x=(1-abs(y)/120)*41*cos(i*91)
   star(x,y,1.5+1.45*sin(i+t*2),gold,i)
  }
  end()
  star(-10,1,26+7*sin(3*t),cream,t*.25)
  star(0,-134,14,gold,t)
  for(let i=0;i<6;i++){
   const a=i*TAU/6+t*.16,x=213*cos(a),y=161*sin(a)
   halo(x,y,57,colors[i],.92)
   begin(x,y,-.06*sin(a));gem(0,0,21,colors[i],1.34);end()
   star(x-4,y-8,6,cream,t)
  }
  end();end()
 }
 function frame(dt){
  if(!land)return
  if(dt&&reducedMotion())return
  age+=dt
  const t=reducedMotion()?0:age
  const prev=c
  c=art;c.setTransform(1.5,0,0,1.5,0,0);c.lineJoin=c.lineCap='round'
  drawLand(land,t,false,[])
  c.fillStyle=['#1a0d1660','#1c082a65','#210d23a0','#09173361'][page]
  c.fillRect(0,0,960,540)
  if(page===0)dawn(t)
  if(page===1){
   halo(481,241,308,'#e755ff',.8)
   begin(480,246);el(0,0,194,194,'#0c0823','#dfafff',4)
   for(let i=0;i<12;i++){
    const a=i*TAU/12+t*.065
    star(194*cos(a),194*sin(a),4+sin(a+t),colors[i%6],a)
   }
   end()
   unit(72,480,468,4.98,t,t*3,0,-1,-1)
  }
  if(page===2){
   fieldPiece('garrison',2,657,269,336,425)
   halo(657,296,201,'#ef132e',.63)
   for(const [id,x,y,s] of [[1,727,411,1.7],[3,774,431,2.3],[2,678,453,2.05],[4,284,407,2.56],[61,463,461,4.7]])
    unit(id,x,y,s,t,t*cadence(id),id===61?.25:.58,-1,-1)
  }
  if(page===3){
   halo(361,319,223,'#ff9c41',.44)
   heart(617,416,3.56,t)
   unit(75,350,459,4.22,t,t*2,0,-1,-1)
  }
  const edge=c.createRadialGradient(480,270,150,480,270,548)
  edge.addColorStop(0,'#05081500');edge.addColorStop(1,'#050815ca')
  c.fillStyle=edge;c.fillRect(0,0,960,540)
  for(let i=0;i<42;i++){
   const x=(i*2137%947)+12*sin(t+i),y=527-((i*i+124*i)*43+t*(13+i%7))%519
   star(x,y,1.9+sin(t+i),page===1?'#e79bff':cream,t*.86+i)
  }
  c=prev
 }
 return {intro,frame,result}
})()
