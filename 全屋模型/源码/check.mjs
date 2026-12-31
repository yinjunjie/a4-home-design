import fs from 'node:fs'
import {renderTimeout,launchBrowser,openModel} from './browser.mjs'
import validator from 'gltf-validator'
import assert from 'node:assert/strict'
const glb='../独立模型/A4精装现状.glb'
let result=await validator.validateBytes(fs.readFileSync(glb),{ignoredIssues:['UNUSED_OBJECT']})
console.log('GLB',result.issues);assert.equal(result.issues.numErrors,0)
fs.mkdirSync('output/playwright',{recursive:true})
let browser=await launchBrowser(process.argv[2])
try{
 const page=await browser.newPage({viewport:{width:1320,height:840},offline:true,deviceScaleFactor:Number(process.env.A4_TEST_DPR||1)})
 page.setDefaultTimeout(renderTimeout(30000))
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await openModel(page,process.argv[3]||'../打开全屋模型.html')
 await page.waitForFunction(()=>!!window.a4,null,{timeout:renderTimeout(10000)})
 if(process.argv[3]){
  const images=await page.evaluate(async()=>{
   const dims=[]
   for(const [name,src] of Object.entries(photos)){
    const image=new Image();image.src=src;await image.decode()
    dims.push([name,image.width,image.height])
   }
   return dims
  })
  assert.equal(images.filter(([name])=>name!=='浅木横纹.png').length,18)
  assert.deepEqual(images.filter(([name])=>name==='浅木横纹.png'),[['浅木横纹.png',1440,810]])
  console.log('Images decoded',images.length,images.slice(0,2))
  await page.locator('#drawing').click()
  await page.locator('figure img').first().click()
  await page.locator('#zoom img').click()
  await page.locator('#zoom').evaluate(d=>{d.scrollTop=280;d.scrollLeft=80})
  await page.screenshot({path:'output/playwright/compact-plan.png',clip:{x:100,y:110,width:890,height:620}})
  await page.keyboard.press('Escape')
  await page.locator('#close').click()
 }
 await page.evaluate(()=>a4.choose(0))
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
 const click=k=>page.locator('#'+k).click({timeout:renderTimeout(4500)})
 const snap=async n=>{await page.evaluate(()=>window.a4.paint());await page.screenshot({path:'output/playwright/'+n+'.jpg',quality:88})}
 await page.addStyleTag({content:'main.capturing > :not(canvas){visibility:hidden}'})
 await click('plan');await snap('plan')
 assert.deepEqual(await page.evaluate(()=>[a4.allowed(4810,6060),a4.allowed(4160,6750),a4.spaces.flatMap(r=>r.photos).length]),[true,false,16])
 for(let name of ['餐厅向客厅视角','餐厅向正南视角','客厅向北视角','主卧向餐厅视角']){
  await click('bird');await click('photo')
  await page.locator('.match[data-name="'+name+'"]').first().click()
  await page.waitForFunction(n=>{let im=document.querySelector('figure img');return im?.alt===n&&im.naturalWidth>0},name,{timeout:renderTimeout(5000)})
  assert(await page.evaluate(()=>a4.allowed(a4.eye.position.x*1000,a4.eye.position.z*1000)))
  await click('close')
  await snap(name)
  await page.evaluate(()=>{document.querySelector('main').classList.add('capturing');a4.paint()})
  await page.locator('#stage').screenshot({path:'output/playwright/view-'+name+'.png'})
  await page.evaluate(()=>document.querySelector('main').classList.remove('capturing'))
 }
 await click('plan')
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
 await page.locator('summary').click()
 await page.locator('#file').setInputFiles(glb)
 await page.waitForSelector('#other',{timeout:renderTimeout(10000)})
 await snap('reload');await click('base');await click('close')
 await page.setViewportSize({width:390,height:844});await click('bird');await snap('phone');assert(await page.locator('#rooms').isHidden())
 console.log('Errors',errors);assert.equal(errors.length,0);assert.equal(report.escapes,0);assert(report.rooms.every(r=>r[1]&&r[2]))
}finally{await browser.close()}
