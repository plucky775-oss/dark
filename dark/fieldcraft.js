// Two different weapons must actually connect. A second tower of the same
// kind only refreshes its own mark. All timers use the simulation clock.
const crossfire=[
 {ids:[89,90],name:'열충격',text:'보호막을 깎고 주변 최대 4명에게 파편 피해',colors:[75,78]},
 {ids:[89,81],name:'플라스마',text:'불길을 따라 최대 3명에게 번개와 짧은 기절',colors:[75,76]},
 {ids:[82,92],name:'단층 관통',text:'정예와 보스에게 두 배의 추가 피해',colors:[73,74]}
]
const linkWeapons=new Set(crossfire.flatMap(x=>x.ids))
const commands=[
 {name:'낙뢰',hint:'적 무리를 누르세요 · 최대 6명 타격, 보스 시전 차단',r:108,col:'#cbadff',icon:6},
 {name:'빙하',hint:'길을 누르세요 · 6초간 적 이동 속도 감소',r:122,col:'#83edff',icon:10},
 {name:'과충전',hint:'장치를 누르세요 · 주변 봉쇄 해제, 7초간 연사 속도 +40%',r:144,col:'#ffcb72',icon:5}
]
const chargeSeconds=32
function newOrders(){
 return {energy:1,armed:-1,casts:[0,0,0],links:[0,0,0],buds:0,breaks:0,fx:[],lastLink:-2}
}
function linkHit(e,id,level){
 if(!live(e)||!linkWeapons.has(id))return
 const marks=e.marks??={}
 marks[id]={at:clock,level}
 for(const [j,link] of crossfire.entries()){
  const [a,b]=link.ids,other=id===a?b:id===b?a:0
  if(!other||!marks[other]||clock-marks[other].at>4||clock<marks['cd'+j])continue
  const tier=min(level,marks[other].level)
  delete marks[id];delete marks[other];marks['cd'+j]=clock+3
  const ops=run.ops
  ops.links[j]++;run.combo++
  if(clock-ops.lastLink>=.65){
   ops.lastLink=clock
   spectacle(link.name,e,...link.colors,96)
   sound.cue('k'+link.colors[1],e.x,.52,1.15)
  }
  const power=.65*(22+8*tier)*(1+stage.wave*.018)
  const group=j===2?[e]:[e,...friends(e,96).slice(0,j===0?4:2)]
  if(j===0)e.shield=max(0,e.shield-power*1.5)
  for(const f of group){
   if(j===1){debuff(f,'stun',.42);emit(76,e,f,.62,'strike')}
   const scale=j===0?(e===f?1.2:.55):j===1?.85:(e.boss||e.elite?3:1.5)
   damage(f,power*scale,0,null,{combo:true,direct:false})
  }
  break
 }
}
// Ormok plants two successive buds. Time spent rooted does not advance
// his normal summon cycle. No extra monsters or permanent HP are added.
const groveDuration=12
function awakenGrove(e){
 if(stage.wave!==5||run.endless||e.id!==61||state!=='live')return
 const x=min(792,max(168,e.x)),y=min(412,max(150,e.y-12))
 const towers=towerList().sort((a,b)=>gap(e,a)-gap(e,b))
 e.grove={start:clock,floor:e.hp*.55,nodes:[-1,1].map((dir,i)=>({
  x:x+dir*117,y:y+dir*74,at:clock+i*5.5,unit:towers[i],cut:false
 }))}
 e.vel=0
 message('꽃봉오리를 눌러 장치 봉쇄를 막으세요!')
}
function finishGrove(e,broken){
 const g=e.grove
 e.grove=null
 for(const n of g.nodes)if(!n.cut&&n.unit)lock(e,n.unit,1.6)
 if(broken){e.stun=max(e.stun,1.8);run.ops.breaks++}
 spectacle(broken?'결계 파괴!':'가시 덩굴',e,73,77,144)
 sound.cue(broken?'k73':'rush',e.x,.76)
}
function cutBud(p,r){
 if(state!=='live')return false
 const e=foes.find(f=>live(f)&&f.grove)
 if(!e)return false
 const n=e.grove.nodes.find(n=>!n.cut&&clock>=n.at&&nearBy(n,p,r))
 if(!n)return false
 n.cut=true;run.ops.buds++
 effect(n,'#afff78',75);sound.cue('k77',n.x,.62)
 if(e.grove.nodes.every(n=>n.cut))finishGrove(e,true)
 else spectacle('뿌리 절단',n,73,77,72)
 return true
}
function orderStep(dt){
 const ops=run.ops
 ops.energy=min(2,ops.energy+dt/chargeSeconds)
 if(ops.fx.length)ops.fx=ops.fx.filter(f=>clock<f.end)
}
function executeOrder(p){
 const ops=run.ops,i=ops.armed,cmd=commands[i]
 if(state!=='live'||!cmd||ops.energy<1||!Number.isFinite(p.x+p.y)||p.x<0||p.x>960||p.y<0||p.y>540)return false
 const inside=f=>nearBy(p,f,cmd.r)
 const targets=foes.filter(f=>live(f)&&inside(f)).sort((a,b)=>Number(!!b.boss)-Number(!!a.boss)||ordered(a,b)).slice(0,6)
 const units=towerList().filter(inside)
 if(i===0&&!targets.length||i===2&&!units.length||i===1&&groundAt(p).distance>cmd.r){
  message(['범위 안에 적이 없습니다.','길 가까이를 선택하세요.','범위 안에 장치가 없습니다.'][i]+' 지휘는 소모되지 않았습니다.')
  return false
 }
 ops.energy--;ops.casts[i]++;ops.armed=-1;cursor=null
 const fx={i,x:p.x,y:p.y,start:clock,end:clock+[1.05,6,7][i],targets:[]}
 ops.fx.push(fx)
 if(i===0){
  for(const e of targets){
   fx.targets.push({x:e.x,y:e.y-(e.boss?36*bossSize(e):18)})
   if(e.boss&&e.omen)counterBlow(e,true)
   if(e.boss&&e.cast){
    if(!cancelCharge(e)){e.cast=null;e.stun=max(e.stun,1.25);e.anim=1}
    ops.breaks++;spectacle('시전 차단!',e,76,78,88)
   }
   damage(e,32+stage.wave*2+run.round*6,0,null,{combo:true,direct:false})
   if(run.bossSlain)return true
  }
 }else if(i===2){
  for(const u of units){
   u.stun=u.ink=0;u.overdrive=fx.end;fx.targets.push({x:u.x,y:u.y})
  }
 }
 sound.cue(['k76','k78','k75'][i],p.x,.82)
 message(cmd.name+' 발동')
 return true
}
function iceFactor(e){
 return run.ops.fx.some(f=>f.i===1&&nearBy(f,e,commands[1].r))?(e.boss?.78:.52):1
}
