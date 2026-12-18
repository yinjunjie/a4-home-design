import fs from 'node:fs'
import {build} from 'esbuild'
import {renderTimeout,launchBrowser,openModel} from './browser.mjs'
import {spaces} from './data.js'
import {compact} from './compact.mjs'
import validator from 'gltf-validator'
const read=f=>fs.readFileSync(f,'utf8')
function icons(x){
 return x.replace(/@icon\((.+?)\)/g,(_,n)=>read('node_modules/lucide-static/icons/'+n+'.svg').replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ').trim())
}
const js=await build({stdin:{contents:icons(read('app.js')),resolveDir:process.cwd()},format:"esm",bundle:true,write:false,minify:true,target:'chrome110'})
const photos={'浅木横纹.png':'data:image/png;base64,'+fs.readFileSync('浅木横纹.png').toString('base64')}
for(const [name,type] of [['A4户型.jpg','jpeg'],['A4户型图.png','png']]){
 photos[name]='data:image/'+type+';base64,'+fs.readFileSync('../素材/户型图/'+name).toString('base64')
}
const photoDir='../素材/室内实拍/'
const photoNames=new Map(fs.readdirSync(photoDir).map(name=>[name.toLowerCase(),name]))
for(const name of spaces.flatMap(space=>space.photos.map(photo=>photo+'.JPG'))){
 const file=photoNames.get(name.toLowerCase())
 if(!file)throw Error('找不到室内实拍：'+name)
 photos[name]='data:image/jpeg;base64,'+fs.readFileSync(photoDir+file).toString('base64')
}
const target='../打开全屋模型.html'
const license=['three','lucide-static'].map(x=>read('node_modules/'+x+'/LICENSE')).join('\n')
const sheets={}
function embed(name,raw){
 sheets[name+'.svg']='data:image/svg+xml;base64,'+Buffer.from(raw).toString('base64')
}
for(const path of ['A4原始户型','餐厅双冰箱立面','单盆版/立面与机电复核','单盆版/两版平面对照']){
 embed(path.split('/').pop(),read('../'+path+'.svg'))
}
embed('儿童房家具平面 · 到顶书架',read('../儿童房平面/家具布置/儿童房家具平面-竖井720×310-到顶书架.svg'))
embed('主卧厕间 · 方案 A',read('../双盆版/主卧厕间-方案A平面.svg'))
embed('主卫 · 方案 B',read('../双盆版/主卫-方案B平面.svg'))
for(const [name,path] of [['双盆 A','双盆版/双盆版'],['双盆 B','双盆版/双盆B'],['单盆版','单盆版/单盆版'],['单盆互换版','单盆互换版/单盆互换版']]){
 const base='../'+path
 embed(name+'平面',read(base+'平面.svg'))
 const src=read(base+'全屋平面.svg')
 if(!src.includes('拉篮 / 封板'))throw Error('缺少侧柜选项')
 for(const side of ['窄拉篮','侧封板'])embed(name+'全屋平面 · '+side,src.replace('拉篮 / 封板',side+' 150'))
}
const bundled=icons(read('index.tpl')).replace('/*APP*/',()=> 'const photos='+JSON.stringify(photos)+';const sheets='+JSON.stringify(sheets)+';(async()=>{'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'\n})().catch(e=>{window.onerror(e.message);console.error(e)})')+'\n<!--\n'+license+'\n-->'
const stage='output/build/'
fs.mkdirSync(stage,{recursive:true})
const tmp=stage+'model.bundle'
fs.writeFileSync(tmp,await compact(bundled))
const browser=await launchBrowser()
try{
 const page=await browser.newPage({viewport:{width:1500,height:950},offline:true})
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
 await openModel(page,tmp)
 await page.waitForFunction(()=>!!window.a4,null,{timeout:renderTimeout(12000)})
 await page.screenshot({path:stage+'全屋预览.png'})
 const names=['A4精装现状.glb','A4双盆版.glb','A4单盆版.glb','A4单盆互换版.glb','A4双盆B.glb']
 for(const [id,name] of names.entries()){
  await page.evaluate(i=>a4.choose(i),id)
  const p=page.waitForEvent('download',{timeout:120000})
  await page.evaluate(()=>a4.glb())
  await (await p).saveAs(stage+name)
  const data=fs.readFileSync(stage+name)
  const {issues}=await validator.validateBytes(data,{ignoredIssues:['UNUSED_OBJECT'],maxIssues:5})
  console.log(name,data.length,issues.numErrors,issues.numWarnings)
  if(issues.numErrors)throw Error(JSON.stringify(issues.messages))
 }
 if(errors.length)throw Error(errors.join('\n'))
 for(const name of [...names,'全屋预览.png'])fs.copyFileSync(stage+name,'../'+name)
 fs.copyFileSync(tmp,target)
}finally{await browser.close()}
