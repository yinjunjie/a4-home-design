import fs from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {spaces} from './data.js'
import {compact} from './compact.mjs'
import validator from 'gltf-validator'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const read=f=>fs.readFileSync(f,'utf8')
function icons(x){
 return x.replace(/@icon\((.+?)\)/g,(_,n)=>read('node_modules/lucide-static/icons/'+n+'.svg').replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ').trim())
}
const js=await build({stdin:{contents:icons(read('app.js')),resolveDir:process.cwd()},format:"esm",bundle:true,write:false,minify:true,target:'chrome110'})
const photos={'浅木横纹.png':'data:image/png;base64,'+fs.readFileSync('浅木横纹.png').toString('base64')}
for(let f of ['A4户型.jpg','A4户型图.png',...spaces.flatMap(s=>s.photos.map(n=>n+'.JPG'))]){
 photos[f]='data:image/'+(/png$/i.test(f)?'png':'jpeg')+';base64,'+fs.readFileSync('../../'+fs.readdirSync('../..').find(name=>name.toLowerCase()===f.toLowerCase())).toString('base64')
}
const target='../打开全屋模型.html'
const license=['three','lucide-static'].map(x=>read('node_modules/'+x+'/LICENSE')).join('\n')
const bundled=icons(read('index.html')).replace('/*APP*/',()=> 'const photos='+JSON.stringify(photos)+';(async()=>{'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'\n})().catch(e=>{window.onerror(e.message);console.error(e)})')+'\n<!--\n'+license+'\n-->'
const stage='output/build/'
fs.mkdirSync(stage,{recursive:true})
fs.writeFileSync(stage+'model.html',await compact(bundled))
console.log('Packed',Object.keys(photos).length,'images')
let browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 let page=await browser.newPage({viewport:{width:1500,height:950}})
 page.on('pageerror',e=>console.error(e))
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await page.goto(pathToFileURL(path.resolve(stage+'model.html')).href)
 await page.waitForFunction(()=>!!window.a4,null,{timeout:12000})
 await page.screenshot({path:stage+'全屋预览.png'})
 const names=['A4精装现状.glb','A4双冰箱-窄拉篮.glb','A4双冰箱-开放格.glb','A4双冰箱-窄拉篮-整墙原木.glb','A4双冰箱-开放格-整墙原木.glb']
 for(const [id,name] of names.entries()){
  await page.evaluate(i=>{a4.setTone(i>2?1:0);a4.choose(i>2?i-2:i)},id)
  const p=page.waitForEvent('download')
  await page.evaluate(()=>a4.glb())
  await (await p).saveAs(stage+name)
  const data=fs.readFileSync(stage+name)
  const {issues}=await validator.validateBytes(data,{ignoredIssues:['UNUSED_OBJECT'],maxIssues:5})
  console.log(name,data.length,issues.numErrors,issues.numWarnings)
  if(issues.numErrors)throw Error(JSON.stringify(issues.messages))
 }
 for(const name of [...names,'全屋预览.png'])fs.copyFileSync(stage+name,'../'+name)
 fs.copyFileSync(stage+'model.html',target)
}finally{await browser.close()}

