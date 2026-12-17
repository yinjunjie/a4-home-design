import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import validator from 'gltf-validator'
import {launchBrowser,openModel} from './browser.mjs'
const file='../A4主卫局改对比.html'
for(const dir of ['../方案A','../单盆版','output'])fs.mkdirSync(dir,{recursive:true})
for(const kind of ['plan-a','plan-single','compare-single','entry-single','elevation-a'])await import('./'+kind+'.mjs')
const read=f=>fs.readFileSync(f,'utf8')
const plans=['方案A','单盆版'].map(name=>'data:image/svg+xml;base64,'+fs.readFileSync('../'+name+'/'+name+'平面.svg').toString('base64'))
const js=await build({entryPoints:['viewer-a.js'],bundle:true,write:false,minify:true,target:'chrome110'})
const template=read('viewer-a.html').replace('/*PLANS*/',()=>('window.plans='+JSON.stringify(plans)+';'))
fs.writeFileSync(file,template.replace('/*VIEWER*/',()=>js.outputFiles[0].text.replace(/[ \t]+$/gm,"").replace(/<\/script/gi,'<\\/script'))+'\n<!--'+read('node_modules/three/LICENSE')+'-->')
if(process.argv.includes('--html-only'))process.exit(0)
const browser=await launchBrowser()
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1320,height:910},offline:true})
 page.setDefaultTimeout(120000)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await openModel(page,file)
 await page.waitForFunction(()=>!!window.scheme)
 console.log('Model ready')
 for(const single of [false,true]){
 const name=single?'单盆版':'方案A'
 const out='../'+name+'/'
 await page.evaluate(id=>document.getElementById(id).click(),single?'single':'double')
 assert.equal(await page.evaluate(()=>scheme.layout.startsWith('单盆版')),single)
 await page.evaluate(()=>scheme.view(7))
 const switchState=await page.evaluate(()=>{
  const before=scheme.camera
  before.zoom=1.2;before.updateProjectionMatrix()
  const prev=scheme.home
  const other=scheme.layout.startsWith('单盆版')?'double':'single'
  document.getElementById(other).click()
  const changed=prev!==scheme.home&&scheme.camera.zoom===1.2
  document.getElementById(other==='double'?'single':'double').click()
  const restored=prev===scheme.home&&scheme.camera.zoom===1.2
  scheme.view(7)
  return changed&&restored
 })
 assert(switchState)
 await page.screenshot({path:'output/desktop-'+name+'.png'})
 await page.addStyleTag({content:'#help,#reset{visibility:hidden}'})
 const snap=async name=>{
  const png=await page.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1])
  fs.writeFileSync(out+name+'.png',Buffer.from(png,'base64'))
 }
 const views=['主卫北墙','俯视','主卧看门','主卧厕间',single?'主卫南墙':'主卫洗烘','餐厅','全屋','局部鸟瞰']
 for(const [i,name] of views.entries()){
  await page.evaluate(i=>scheme.view(i),i)
  await snap(name);console.log(name)
 }
 await page.evaluate(()=>scheme.view(2))
 const toggle=()=>page.evaluate(()=>['hinge','slider','cold'].forEach(id=>document.getElementById(id).click()))
 await toggle()
 await page.waitForFunction(()=>scheme.pos.every((v,i)=>v===+scheme.active[i]))
 await snap('关门')
 assert(Math.abs(await page.evaluate(()=>scheme.slide.position.z+0.025-scheme.start-0.700))<1e-7)
 assert(Math.abs(await page.evaluate(()=>scheme.door.rotation.y))<1e-7)
 await toggle()
 await page.waitForFunction(()=>scheme.pos.every((v,i)=>v===+scheme.active[i]))
 const opens=await page.evaluate(()=>[scheme.door.rotation.y,scheme.slide.position.z])
 assert.deepEqual(opens,[-Math.PI/2,await page.evaluate(()=>scheme.start)])
 const storage=()=>page.evaluate(()=>['upper','drum'].forEach(id=>document.getElementById(id).click()))
 await storage()
 await page.waitForFunction(()=>scheme.pos.every((v,i)=>v===+scheme.active[i]))
 assert.deepEqual(await page.evaluate(()=>[...scheme.panels,scheme.drum].map(m=>Math.round(m.rotation.y*180/Math.PI))),[90,-90,-90])
 await snap('吊柜与洗衣机开门')
 await page.evaluate(()=>scheme.view(1))
 await snap('洗衣机开门俯视')
 await storage()
 await page.waitForFunction(()=>scheme.pos.every((v,i)=>v===+scheme.active[i]))
 await page.evaluate(()=>scheme.view(2))
 const download=page.waitForEvent('download')
 console.log('Exporting GLB')
 await page.evaluate(()=>scheme.exportGLB())
 const glb='output/A4'+name+'.glb'
 await (await download).saveAs(glb)
 const bytes=fs.readFileSync(glb)
 const {issues}=await validator.validateBytes(bytes,{ignoredIssues:['UNUSED_OBJECT'],maxIssues:6})
 console.log('GLB',bytes.length,issues)
 assert.equal(issues.numErrors,0)
 const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
 assert.equal(gltf.animations[0].channels.length,2)
 assert(gltf.nodes.some(n=>n.name==='ClosetDoor_A'))
 await page.addStyleTag({content:'#help,#reset{visibility:visible}'})
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>scheme.view(1))
 await page.screenshot({path:'output/mobile-'+name+'.png'})
 await page.setViewportSize({width:1320,height:910})
 }
 await page.evaluate(()=>document.getElementById('sheet').click())
 for(const id of ['double','single']){
  const ok=await page.evaluate(async id=>{
   const c=scheme.camera.position.toArray()
   document.getElementById(id).click()
   const img=document.getElementById('plan')
   await img.decode()
   return !img.hidden&&img.naturalWidth>0&&img.src===window.plans[+(id==='single')]&&scheme.camera.position.toArray().every((v,i)=>Math.abs(v-c[i])<1e-7)
  },id)
  assert(ok)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
