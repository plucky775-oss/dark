// Optional fixed-board comparison. Serve the game locally and pass its URL.
// This exercises the real simulation, including target selection, status
// effects, movement, summons and leaks. No manual ultimates or purchases.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:880},locale:'ko-KR'})
    await page.addInitScript(()=>{
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
    })
    await page.goto(new URL('#play',process.argv[2]||'http://localhost:8000/').href)
    await page.waitForSelector('#loading',{state:'hidden',timeout:45000})
    const rows=await page.evaluate(()=>{
      clears=Object.fromEntries(waves.map(w=>[w.wave,3]))
      switchView(true)
      // Mute presentation work while stepping the same 25 ms game clock.
      for(const api of [sound,combatArt,ultimateArt]){
        for(const name of Object.keys(api))api[name]=()=>{}
      }
      shop=hud=message=effect=emit=presentResult=()=>{}
      function battle(endless,level,hammer=0,counter=false){
        let seed=603
        Math.random=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
        training.levels.fill(level); training.hammer=hammer
        setup(60,endless,60)
        run.gear=5; run.gift=1; run.perks=[0,1,4,8]
        const round=endless?30:5
        run.round=round; run.events=[]; run.hunts=[]; run.rifts=[]; queue=[]; run.incomingBoss=null
        makeAssault(round,0)
        // Prefer cells covering the most samples across all four entrances.
        const samples=lanes.flatMap(l=>Array.from({length:30},(_,i)=>pos(l.length*(i+.5)/30,l.index)))
        const score=v=>samples.filter(([x,y])=>hypot(x-v.x,y-v.y)<190).length
        function place(cells,n,types){
          const order=cells.map(v=>[v,score(v)]).sort((a,b)=>b[1]-a[1])
          if(order.length<n)throw Error('not enough cells')
          order.slice(0,n).forEach(([v],i)=>{
            const id=types[i%types.length]
            allies.push({id,x:v.x,y:v.y,cell:v.key,cd:0,skill:0,ang:-.35,anim:2,stun:0,
              ink:0,move:0,t:0,auto:true,xp:55,rank:isHero(id)?2:0,ult:0,face:-1,aim:0,
              step:0,value:600,lvl:isHero(id)?1:5})
          })
        }
        place(buildCells,endless?30:18,[79,80,82,91,90,81,87,92,83,86])
        place(roadCells,4,[78,75,74,99])
        state='live'
        let boss
        while(clock<240&&state==='live'&&run.round===round){
          tick(.025)
          boss??=foes.find(e=>e.boss)
          if(boss&&counter&&goldWindow(boss))counterBlow(boss)
          if(boss?.gone||hp<=0)break
        }
        if(!boss||(!boss.gone&&hp>0))throw Error('unresolved encounter')
        return {round,level,hammer,counter,hp,age:+boss.age.toFixed(1),
          path:+(100*boss.d/lanes[boss.lane].length).toFixed(1)}
      }
      return [battle(false,5),battle(false,5,0,true),battle(false,15),battle(false,15,0,true),
        battle(true,5),battle(true,15),battle(true,30),battle(true,30,4)]
    })
    console.table(rows)
    const [idle,active,mid,focused,early,advanced,master,forged]=rows
    assert.ok(active.hp>0 && active.path<idle.path)
    assert.ok(focused.hp>0 && focused.age<mid.age)
    assert.ok(early.path>advanced.path && advanced.hp>0)
    assert.ok(master.hp>0 && master.age<advanced.age)
    assert.ok(forged.hp>0 && forged.age<master.age)
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
