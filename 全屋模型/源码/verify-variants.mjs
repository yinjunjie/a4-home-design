import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
fs.mkdirSync('output/playwright',{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:1480,height:960},offline:true})
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.setDefaultTimeout(7000)
 await p.goto(pathToFileURL(path.resolve('../打开全屋模型.html')).href)
 await p.waitForFunction(()=>!!window.a4)
 const click=s=>p.locator(s).click()
 const snap=async n=>{await p.evaluate(()=>a4.paint());await p.screenshot({path:'output/playwright/'+n+'.jpg',quality:91})}
 const move=async codes=>{
  for(const k of codes)await click('[data-move="'+k+'"]')
  await p.waitForFunction(()=>a4.motion.actions.every(a=>a.progress===a.target))
 }
 const focus=n=>click('[data-focus="'+n+'"]')
 const scheme=n=>click('[data-plan="'+n+'"]')
 await click('#trial')
 for(let i=0;i<3;i++){
  await scheme(i)
  const report=await p.evaluate(()=>{
   let {allowed,spaces}=a4,q=[[600,5500]],seen=new Set()
   for(let k=0;k<q.length;k++){
    let [x,z]=q[k]
    for(let [u,v] of [[50,0],[-50,0],[0,50],[0,-50]]){
     let a=x+u,b=z+v,key=a+','+b
     if(!seen.has(key)&&allowed(a,b)){seen.add(key);q.push([a,b])}
    }
   }
   return [a4.active,allowed(3700,2850),allowed(7550,5270),allowed(5900,5380),allowed(6630,5240),a4.motion.actions.length,spaces.every(({view:[x,z]})=>seen.has(Math.round(x/50)*50+','+Math.round(z/50)*50))]
  })
  console.log('layout',report)
  assert.deepEqual(report,[i,i!==0,i===0,i===0,true,i===1?6:4,true])
  await focus(0);await snap('face'+i)
  await move(['A1','B2'])
  assert.deepEqual(await p.evaluate(()=>a4.motion.actions.slice(0,4).map(a=>a.progress)),[1,0,0,1])
  assert.equal(await p.evaluate(()=>a4.active?a4.allowed(5000,4567):a4.allowed(3082,3600)),false)
  await snap('ajar'+i)
  await click('#shut');await move([])
  if(i===1){
   await move(['P1','P0'])
   assert.equal(await p.evaluate(()=>a4.allowed(5130,5840)),false)
   await snap('pull')
   await move(['B1'])
   assert.deepEqual(await p.evaluate(()=>a4.motion.actions.map(a=>a.progress)),[0,0,1,0,0,0])
   await move(['P1','P0'])
   assert.deepEqual(await p.evaluate(()=>a4.motion.actions.map(a=>a.progress)),[0,0,0,0,1,1])
   await focus(3);await snap('detail')
   await click('#shut');await move([])
   for(let j of [2,4,5]){await focus(j);await snap('closet'+j)}
  }
  await focus(1);await snap('freed'+i)
  await click('#close');await click('#plan');await click('#size')
  assert.equal((await p.locator('#contents').innerText()).includes('1170'),i>0)
  await click('#close');await click('#trial')
 }
 await p.setViewportSize({width:390,height:844})
 await scheme(1);await click('#trial');await move(['P1']);await snap('mobile-review')
 console.log(errors);assert.deepEqual(errors,[])
} finally{await browser.close()}
