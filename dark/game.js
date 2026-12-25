const board=$('map'),bc=board.getContext('2d')
let tickDebt=0,serial=0,bursts=[],pads=[],cursor=null,anchor=null,castHero=null
let fieldTime=0,stage,bg,route,dist,total,foes,allies,shots,fields,coins,hp,state,clock,queue,spawned,choice,focus,mark,tempo=1,timer,clears={}
try{clears=JSON.parse(localStorage.getItem('dark-defense-stars')||'{}')}catch{}
function stages(){
 $('stagePick').innerHTML=waves.map(w=>'<option value="'+w.wave+'">'+String(w.wave).padStart(2,'0')+'　'+w.map+(w.boss?' · 보스':'')+'　'+'★'.repeat(clears[w.wave]||0)+'</option>').join('')
}
function setup(n,endless=false){
 if(endless&&!clears[60])return
 if(endless)n=60
 sound.stop()
 tickDebt=0;serial=0;bursts=[];pads=[];cursor=anchor=castHero=null
 stage=waves[n-1];$('stagePick').value=n;bg=buildLand(stage);fieldTime=0
 route=stage.route;dist=[0];for(let i=1;i<route.length;i++)dist.push(dist[i-1]+hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]))
 total=dist.at(-1);foes=[];allies=[];shots=[];fields=[];coins=stage.startGold;hp=10;state='ready';clock=spawned=0;queue=[];choice=79;focus=mark=null
 initRun(endless)
 message('');shop();hud()
}
function rawPos(d){
 d=min(total,max(0,d));let j=1;while(dist[j]<d)j++
 let f=(d-dist[j-1])/(dist[j]-dist[j-1])
 return route[j-1].map((v,k)=>v+(route[j][k]-v)*f)
}
function pos(d){let p=rawPos(d),u=rawPos(d-15),v=rawPos(d+15);return p.map((x,k)=>(x*2+u[k]+v[k])/4)}
function gap(a,b){return hypot(a.x-b.x,a.y-b.y)}
function message(s,stay=false){$('msg').textContent=s;clearTimeout(timer);if(!stay&&s)timer=setTimeout(()=>$('msg').textContent='',2200)}
function hud(){
 if(choice===-2)$('confirmPad').disabled=!anchor||coins<padCost
 battleInfo();$('cash').textContent=coins+' G';$('hp').textContent='♥ '+hp+' / 10';$('progress').textContent='출현 '+spawned+' / '+queue.length
 $('go').textContent=({ready:'전투 시작',live:'일시정지',pause:'계속',won:stage.wave<60?'다음 판':'무한 모드',lost:'재도전'})[state]
}
let shopTab=0
function shop(){
 if(choice>=79)shopTab=choice>=89?1:0
 if(focus?.id>=79)shopTab=focus.id>=89?1:0
 let el=$('shop')
 el.innerHTML='<div class="shopTabs"></div><div class="grid catalog"></div><div class="buy"></div><h3>영웅 출격　'+allies.filter(u=>u.id<79).length+' / 2</h3><div class="grid team"></div>'
 for(let tab=0;tab<2;tab++){
  el.querySelector('.shopTabs').append(button((tab?'마법':'기계식')+' 장치 10종',()=>{clearMode();shopTab=tab;choice=79+10*tab;focus=null;shop()},tab===shopTab?'sel':''))
 }
 let start=79+10*shopTab
 for(let id of [...Array.from({length:10},(_,j)=>j+start),73,74,75,76,77,78]){
  let ally=allies.find(u=>u.id==id),hero=id<79
  let b=button('',()=>{clearMode();if(hero&&ally){focus=ally;choice=0}else{choice=id;focus=null}shop()},choice==id||focus?.id==id?'sel':'')
  b.dataset.id=id
  let label=document.createElement('span')
  b.title=info(id)[0]+' · '+info(id)[3]
  label.innerHTML=info(id)[0]+'<small>'+(hero?(ally?'출격 중':'200 G'):towers[id-79][1]+' G')+'</small>'
  b.append(pic(id),label);el.querySelector(hero?'.team':'.catalog').append(b)
 }
 let item=focus?.id??choice
 if(item>=79)el.querySelector('.buy').textContent=statText(item-79,focus?.lvl||1)
 let description=$('hint')
 if(focus){
 let u=focus,hero=u.id<79
 description.textContent=hero?info(u.id)[0]+' · '+info(u.id)[3]+'　자동 또는 수동을 선택하세요.':info(u.id)[0]+' · 레벨 '+u.lvl+'　'+info(u.id)[3]
 let line=document.createElement('div');line.className='flex'
 if(hero)line.append(button('위치 이동',()=>{clearMode();choice=-1;description.textContent='새로 이동할 길 위의 위치를 누르세요.'}))
 else{
 el.append(priorities(u))
 let cost=upgradeCost[u.lvl]
 if(cost)el.querySelector('.buy').textContent+='　→　다음 레벨 피해 '+powerAt(u.id-79,u.lvl+1)
 else el.querySelector('.buy').textContent+='　·　최고 레벨'
 if(cost)line.append(button('강화 '+cost+' G',()=>{if(complete()||u.lvl>=5||!allies.includes(u))return;if(coins<cost)return message('골드가 부족합니다');coins-=cost;u.lvl++;sound.cue('up',u.x,.72,.86+u.lvl*.045);u.value+=cost;u.burst=.62;effect(u,tcols[u.id-79],58);shop();hud()}))
 line.append(button('판매 '+Math.floor(u.value*.7)+' G',()=>{if(complete()||!allies.includes(u))return;coins+=Math.floor(u.value*.7);sound.cue('coins',u.x);allies.splice(allies.indexOf(u),1);focus=null;choice=79;shop();hud()}))
 }
 el.append(line)
 }else{
 let s=stage.newEnemy
 el.insertAdjacentHTML('beforeend','<h3>'+s.name+'　·　'+s.role+'</h3><p>'+s.tip+'</p>'+(stage.boss?'<h3>'+stage.boss.name+'</h3><p>'+stage.boss.tip+'</p>':''))
 description.textContent=choice>=79?info(choice)[0]+'　·　'+info(choice)[3]+'　십자 기단을 누르면 설치됩니다.':'영웅을 배치할 길을 누르세요. 사거리 안에서 적을 만나면 기술을 자동으로 사용합니다.'
 }
 refreshOrders()
}
function nearest(list,z){return list.reduce((a,b)=>!a||gap(b,z)<gap(a,z)?b:a,null)}
function deploy(x,y){
 if(['won','lost'].includes(state))return
 let z={x,y},u=nearest(allies,z)
 if(choice===-2)return padSelect(z)
 if(castHero)return castAt(z)
 if(!choice||choice>=79&&!sockets().some(p=>nearBy(p,z,22))){
  let found=nearest(foes.filter(e=>e.hp>0&&abs(x-e.x)<(e.boss?36:22)&&y<=e.y+12&&y>e.y-(e.boss?88:51)),z)
  if(found&&(!u||gap(z,u)>22)){
   if(untargetable(found))return message('은신 중에는 직접 조준할 수 없습니다.')
   mark=mark===found?null:found;return
  }
 }
 if(u&&gap(u,z)<27&&choice!=-1){choice=0;focus=u;shop();return}
 if(!choice){let e=nearest(foes,z);if(e&&gap(e,z)<40&&!untargetable(e)){mark=e==mark?null:e;return}choice=79;focus=null;shop();return}
 if(choice>=79){
 let target=nearest(sockets(),z)
 if(gap(target,z)>43){let e=nearest(foes,z);if(e&&gap(e,z)<42&&!untargetable(e)){mark=e==mark?null:e;return}return message('십자 기단을 눌러 설치하세요')}
 z=target;if(allies.some(a=>gap(a,z)<25))return message('이미 사용 중인 기단입니다')
 }else{
 let best=Infinity,spot;for(let d=0;d<total;d+=5){let [x,y]=pos(d),delta=gap({x,y},z);if(delta<best){spot={x,y};best=delta}}
 if(best>56)return message('길 위에 배치하세요')
 z=spot
 if(choice==-1){if(focus.move>0)return message(Math.ceil(focus.move)+'초 뒤 이동 가능');sound.cue('rush',x,.49);focus.dest=z;focus.move=8;choice=0;shop();return}
 if(allies.some(a=>a.id===choice))return message('이미 출격한 영웅입니다.')
 if(allies.filter(u=>u.id<79).length>=2)return message('영웅은 최대 두 명까지 출격합니다')
 }
 let cost=choice<79?200:towers[choice-79][1]
 if(coins<cost)return message('골드가 부족합니다')
 coins-=cost
 let a={...z,id:choice,xp:0,rank:0,ult:0,cd:0,skill:0,move:0,auto:true,ink:0,aim:choice===88?1:0,stun:0,face:-1,ang:-.35,lvl:1,value:cost,anim:1.2,step:0,t:0}
 sound.cue(choice<79?'join':'build',a.x);allies.push(a);effect(a,gold,46);if(choice<79)choice=79;shop();hud()
}
board.onclick=e=>{let r=board.getBoundingClientRect();deploy((e.clientX-r.left)*960/r.width,(e.clientY-r.top)*540/r.height)}
$('go').onclick=()=>{
 if(state=='ready'&&!allies.length)return message('먼저 방어장치나 영웅을 배치하세요')
 if(state==='lost')return setup(stage.wave,run.endless)
 if(state==='won')return stage.wave===60?setup(60,true):setup(stage.wave+1)
 if(state==='ready'&&run.gift===-1)return openCouncil('gift',true)
 if(state==='live')sound.stop()
 else if(state==='ready'){if(run.gear===0)coins+=45;sound.cue('start')}
 state=state=='live'?'pause':'live';message(state=='pause'?'일시정지':'',true);hud()
}
$('speed').onclick=()=>{tempo=tempo==1?2:tempo==2?3:1;$('speed').textContent=tempo+'×'}
$('restart').onclick=()=>setup(stage.wave,run.endless)
$('stagePick').onchange=e=>setup(+e.target.value)
function effect(o,col,r){shots.push({x:o.x,y:o.y,color:col,r,life:.44,span:.44})}
function tick(dt){
 clock+=dt;run.haste=max(0,run.haste-dt);run.fx=run.fx.filter(f=>clock-f.start<1.28);bursts=bursts.filter(v=>(v.life-=dt)>0)
 while(spawned<queue.length&&queue[spawned].at<=clock){beginEntry(queue[spawned++]);hud()}
 auras()
 for(let e of foes)if(e.hp>0)enemyStep(e,dt)
 for(let u of allies)allyStep(u,dt)
 for(let f of fields)f.life-=dt
 fields=fields.filter(f=>f.life>0)
 for(let s of shots){
 if(s.wait>0){s.wait-=dt;continue}
 if(s.life===s.span&&s.to&&!s.from&&(!s.kind||s.kind==='flight'))sound.fire(s.id,s.x,s.level)
 s.life-=dt
 if(s.life<=0){
  if(s.kind==='flight')contact(s)
  else if(!s.kind&&s.to)damage(s.to,s.power,s.id,s.origin)
 }}
 shots=shots.filter(s=>s.life>0);foes=foes.filter(f=>f.hp>0)
 if(run.endless&&hp>0&&spawned===queue.length&&!foes.length){newDepth();return}
 if(hp<=0||spawned==queue.length&&!foes.length){
 sound.score(0);sound.cue(hp>0?'win':'loss',480,.85)
 state=hp>0?'won':'lost';let stars=hp==10?3:hp>=6?2:1
 if(hp>0&&!run.endless){clears[stage.wave]=max(stars,clears[stage.wave]||0);try{localStorage.setItem('dark-defense-stars',JSON.stringify(clears))}catch{}stages();$('stagePick').value=stage.wave}
 shop();message(hp>0?'방어 성공　'+'★'.repeat(stars):'결정이 파괴되었습니다',true);hud()
 }
}
function paintField(){
 c=bc;c.setTransform(1.6,0,0,1.6,0,0);c.lineJoin=c.lineCap='round'
 if(!bg)return
 drawLand(bg,fieldTime,true,allies)
 if(focus){el(focus.x,focus.y,range(focus),range(focus),'#b5ccff29','#ffecaa',1.6)}
 foundationArt();drawPowerGround()
 for(let u of [...foes,...allies].sort((a,b)=>a.y-b.y)){
 let enemy=u.id<73,s=enemy?u.boss?1.18:u.elite?.82:.68:u.id<79?.77+.042*u.rank:turretSize(u)
 let t=enemy?u.t+(u.id===7?0:u.seed):u.t
 let target=enemy?min(1,u.vel/26):u.dest?1:0
 if(!enemy&&u.id<79)el(u.x,u.y,20,7,'#122543bb',hcols[u.id-73],2.6)
 if(u.egg>0){eggArt(u);continue}
 if(u.rank)drawEvolved(u)
 if(u.veil>0){begin();c.globalAlpha=.33}
 unit(u.id,u.x,u.y,s,t,u.step,target,u.anim,u.face,u.ang,u.lvl,u.hit/.16||0,enemy?u:null)
 if(u.veil>0)end()
 if(enemy)statusArt(u,fieldTime)
 if(u.ink>0){
  halo(u.x,u.y-39,45,'#45085e',.91)
  for(let k=-1;k<=1;k++)el(u.x+12*k,u.y-30+7*sin(t*4+k),7,10,'#270934c2','#a260de',1.1)
 }
 if(u.burst>0)levelBurst(u.x,u.y,1-u.burst/.62,tcols[u.id-79])
 if(u.ailments?.[10])flame(u.x-8,u.y-14,t,.64)
 if(u.ailments?.[15])halo(u.x,u.y-15,22,tcols[15],.67)
 if(enemy&&u.cast){
  showCast(u)
  const z=soul(u.id),targets=u.cast.targets
  if(targets.length===2)shock(targets[0].x,targets[0].y-18,targets[1].x,targets[1].y-18,t,z)
  for(let a of targets)el(a.x,a.y,31+4*sin(t*7),14,'#1d143977',z,2)
  if(u.id===69)el(u.x-44*u.face,u.y,52+12*cos(t*7),16,null,z,2)
 }
 if(!enemy&&u.stun>0){
  let color=magicColor(u.bound)
  begin(u.x,u.y-40);sigil(32,clock,color,5)
  for(let k=-1;k<=1;k+=2)ln(color,3,20*k,-16,-20*k,16)
  c.fillStyle=white;c.font='bold 13px sans-serif';c.fillText(Math.ceil(u.stun)+'초',-10,-23);end()
 }
 if(u.freeze>0||!enemy&&u.stun>0&&ids(u.bound,55,71)){gem(u.x,u.y-30,23,'#8edeff99',1.63);halo(u.x,u.y-32,34,'#91ffff',.58)}
 if(enemy){
 let w=u.boss?68:31,y=max(10,u.y-(u.boss?112:59))
 if(u.elite)gem(u.x-38,y,4,'#ffb246',1.5)
 if(u.armor>0){
  el(u.x,u.y-42,57,44,'#ff6ddc22','#ffd17a',1.4)
  c.fillStyle='#fff8d3';c.font='bold 15px sans-serif';c.fillText(u.armor,u.x+37,y+6)
 }
 if(u.cast)ln(soul(u.id),2.6,u.x-w/2,y+6,u.x-w/2+w*(1-u.cast.left/u.cast.duration),y+6)
 if(mark===u)el(u.x,u.y,26,10,null,'#ff3e2a',3)
 ln(dark,6,u.x-w/2,y,u.x+w/2,y);ln(u.shield>0?'#66dfff':u.boss?'#ffa534':'#fa555d',3,u.x-w/2,y,u.x-w/2+w*max(0,u.hp/u.max),y)
 }else if(u.id>78)for(let i=0;i<u.lvl;i++)gem(u.x+8*(i-(u.lvl-1)/2),u.y+6,4,gold)
 }
 for(let fx of bursts)spellArt(fx)
 for(let s of shots){
 if(s.wait>0)continue
 if(s.kind){paintShot(s);continue}
 let h=1-s.life/s.span
 if(!s.to){begin(s.x,s.y,0,1,.6);c.globalAlpha=1-h;el(0,0,s.r*h,s.r*h,null,s.color,6);halo(0,0,s.r,s.color,.6);end();continue}
 let xx=s.to.x,yy=s.to.y-17,x=s.x+h*(xx-s.x),y=s.y+h*(yy-s.y)
 if(s.id==76){shock(s.x,s.y,xx,yy,clock,s.color);continue}
 ln(s.color,4,x,y,x-(xx-s.x)*.15,y-(yy-s.y)*.15)
 el(x,y,3,3,cream,s.color,2)
 }
}
function gameFrame(dt){
 if(state==='live'&&!$('council').open)sound.score(stage.wave,foes.some(f=>f.boss&&live(f)))
 if(!$('council').open&&(state==='ready'||state==='live'))fieldTime+=dt*(state==='live'?tempo:1)
 if(state==='live'&&!$('council').open){
  tickDebt+=dt*tempo
  while(tickDebt>=.025-1e-9&&state==='live'){tick(.025);tickDebt-=.025}
 }
 if(state=='ready'){for(let u of allies){u.t+=dt;u.anim+=dt;u.burst=max(0,(u.burst||0)-dt);if(u.dest){Object.assign(u,u.dest);u.dest=null;u.move=0}}shots=shots.filter(s=>(s.life-=dt)>0)}
 updateMeters();paintField();drawReactions()
}
stages()
