import fs from 'node:fs'
import {chromium} from 'playwright-core'
import validator from 'gltf-validator'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const glb='../A4精装现状.glb'
let result=await validator.validateBytes(fs.readFileSync(glb),{ignoredIssues:['UNUSED_OBJECT']})
console.log('GLB',result.issues);assert.equal(result.issues.numErrors,0)
fs.mkdirSync('output/playwright',{recursive:true})
let browser=await chromium.launch({channel:process.argv[2]||'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1320,height:840},offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(pathToFileURL(path.resolve('../打开全屋模型.html')).href)
 await page.waitForFunction(()=>!!window.a4,null,{timeout:10000})
 let report=await page.evaluate(()=>{
  let {allowed,spaces}=a4
  let q=[[600,5500]],seen=new Set(),escapes=[]
  for(let k=0;k<q.length;k++){
   let [x,z]=q[k]
   if((x< -250&&z<5835)||(x<1300&&z<4800)||(x<0&&z>9400)||(x>4400&&z>9800))escapes.push([x,z])
   for(let [u,v] of [[50,0],[-50,0],[0,50],[0,-50]]){
    let a=x+u,b=z+v,id=a+','+b
    if(!seen.has(id)&&allowed(a,b)){seen.add(id);q.push([a,b])}
   }
  }
  return {escapes:escapes.length,rooms:spaces.map(({name,view:[x,z]})=>[name,allowed(x,z),seen.has(Math.round(x/50)*50+','+Math.round(z/50)*50)])}
 })
 console.log(report)
 const click=k=>page.locator('#'+k).click({timeout:4500})
 const snap=async n=>{await page.evaluate(()=>window.a4.paint());await page.screenshot({path:'output/playwright/'+n+'.jpg',quality:88})}
 await click('plan');await snap('plan')
 await click('size');await snap('dims');await click('close')
 for(let i=0;i<12;i++){
  await page.locator('#list button').nth(i).click()
  assert.equal(await page.locator('#info b').innerText(),report.rooms[i][0])
  await snap('room'+i)
 }
 await click('photo');await page.waitForFunction(()=>document.querySelector('figure img')?.naturalWidth>0);await click('close')
 await click('bird');await click('cut');await click('roof');await click('reset')
 await click('drawing');await page.locator('figure img').first().click()
 await page.locator('#zoom img').click();assert(await page.locator('#zoom.full').isVisible())
 await page.keyboard.press('Escape');await click('close')
 await page.locator('#list button').first().click()
 await click('photo');await page.locator('.match').last().click()
 await snap('match');await click('close')
 await click('walk')
 let before=await page.evaluate(()=>a4.eye.position.z)
 await page.keyboard.down('w');await page.waitForTimeout(500);await page.keyboard.up('w')
 assert.notEqual(await page.evaluate(()=>a4.eye.position.z),before)
 await click('plan')
 await click('variants')
 await page.locator('#file').setInputFiles(glb)
 await page.waitForSelector('#other',{timeout:10000})
 await snap('reload');await click('base');await click('close')
 await page.setViewportSize({width:390,height:844});await click('bird');await snap('phone');assert(await page.locator('#rooms').isHidden())
 console.log('Errors',errors);assert.equal(errors.length,0);assert.equal(report.escapes,0);assert(report.rooms.every(r=>r[1]&&r[2]))
}finally{await browser.close()}
