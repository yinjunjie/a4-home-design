import fs from 'node:fs'
import {build} from 'esbuild'
import {renderTimeout,launchBrowser,openModel} from './browser.mjs'
import {spaces} from './data.js'
import {compact} from './compact.mjs'
import validator from 'gltf-validator'
import {buildPlans} from './build-plans.mjs'
import {checkScopes,quickCheck,previewAreas} from './quick-check.mjs'

const modes=['--full','--export','--check','--preview']
const args=process.argv.slice(2)
const mode=modes.includes(args[0])?args.shift():'--quick'
const scopes=[...new Set(args)]
if(['--full','--export'].includes(mode)&&args.length)throw Error('此模式不接受区域参数')
checkScopes(scopes,mode==='--preview')
const stage='output/build/',tmp=stage+'model.bundle',target='../打开全屋模型.html'
const full=mode==='--full',exportModels=full||mode==='--export'
const buildWeb=!['--export','--check'].includes(mode)
const start=performance.now()
function log(message){
 console.log('['+((performance.now()-start)/1000).toFixed(1)+'s] '+message)
}

async function bundle(){
 const read=f=>fs.readFileSync(f,'utf8')
 function icons(x){
  return x.replace(/@icon\((.+?)\)/g,(_,n)=>read('node_modules/lucide-static/icons/'+n+'.svg').replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ').trim())
 }
 const js=await build({stdin:{contents:icons(read('app.js')),resolveDir:process.cwd()},format:"esm",bundle:true,write:false,minify:true,target:'chrome110'})
 const photos={'浅木横纹.png':'data:image/png;base64,'+fs.readFileSync('浅木横纹.png').toString('base64')}
 for(const [name,type] of [['A4侯工户型图.jpg','jpeg'],['A4开发商户型图.png','png']]){
  photos[name]='data:image/'+type+';base64,'+fs.readFileSync('../素材/户型图/'+name).toString('base64')
 }
 const photoDir='../素材/室内实拍/'
 const photoNames=new Map(fs.readdirSync(photoDir).map(name=>[name.toLowerCase(),name]))
 for(const name of spaces.flatMap(space=>space.photos.map(photo=>photo+'.JPG'))){
  const file=photoNames.get(name.toLowerCase())
  if(!file)throw Error('找不到室内实拍：'+name)
  photos[name]='data:image/jpeg;base64,'+fs.readFileSync(photoDir+file).toString('base64')
 }
 const license=['three','lucide-static'].map(x=>read('node_modules/'+x+'/LICENSE')).join('\n')
 const sheets={}
 function embed(name,raw){
  sheets[name+'.svg']='data:image/svg+xml;base64,'+Buffer.from(raw).toString('base64')
 }
 for(const path of ['A4原始户型','餐厅双冰箱立面']){
  embed(path.split('/').pop(),read('../'+path+'.svg'))
 }
 const eastDir='../儿童房平面/主卫与衣帽间/保留窄间/'
 embed('儿童房 B · 改门移冰箱',read(eastDir+'B-改门移冰箱.svg'))
 embed('儿童房 B · 冰箱朝北',read(eastDir+'B-改门移冰箱朝北.svg'))
 for(const [title,file] of [['全屋布置','东窗书桌'],['东窗书桌','东窗书桌局部平面'],['主卧厕间','主卧厕间放大平面']])
  embed('儿童房 B · '+title,read(eastDir+'B-'+file+'.svg'))
 embed('儿童房家具平面 · 书架布局',read('../儿童房平面/家具布置/儿童房家具平面-竖井720×310-到顶书架.svg'))
 embed('洗烘机位尺寸',read('../双盆版/洗烘机位尺寸.svg'))
 embed('主卧厕间 · 北墙立面',read('../双盆版/主卧厕间-北墙立面.svg'))
 embed('两卧衣柜尺寸与立面',read('../双盆版/主卧床尾衣柜测算.svg'))
 embed('主卫 · 方案 B',read('../双盆版/主卫-方案B平面.svg'))
 {
  const name='双盆 B',path='双盆版/双盆B'
  const base='../'+path
  for(const kind of ['','隐形门','内移门','巴士移门','幽灵门','谷仓门']){
   const suffix='-主卫'+(kind||'原外移门')
   embed(name+kind+'平面',read(base+suffix+'局部平面.svg'))
   const src=read((kind?'output/build/双盆B':base)+suffix+'全屋平面.svg')
   if(!src.includes('窄拉篮 250'))throw Error('缺少窄拉篮标注')
   embed(name+kind+'全屋平面 · 窄拉篮',src)
  }
 }
 const bundled=icons(read('index.tpl')).replace('/*APP*/',()=> 'const photos='+JSON.stringify(photos)+';const sheets='+JSON.stringify(sheets)+';(async()=>{'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'\n})().catch(e=>{window.onerror(e.message);console.error(e)})')+'\n<!--\n'+license+'\n-->'
 fs.writeFileSync(tmp,await compact(bundled,!full))
}

async function exportGLB(page){
 await page.screenshot({path:stage+'全屋预览.png'})
 const names=['A4精装现状.glb','A4双盆B.glb','A4双盆B-儿童房门C.glb','A4双盆B-主卫隐形门.glb','A4双盆B-主卫内移门.glb','A4双盆B-主卫巴士移门.glb','A4双盆B-主卫原外移门.glb','A4双盆B-主卫幽灵门.glb','A4双盆B-主卫谷仓门.glb','A4儿童房B.glb','A4儿童房B-改门移冰箱.glb','A4儿童房B-改门移冰箱朝北.glb']
 for(const [id,name] of names.entries()){
  await page.evaluate(i=>{
   if(i>=9){a4.choose(2);a4.setEastLayout(i-9);return}
   a4.choose(i===0?0:1)
   if(i>=2){
    a4.setChildStyle(i===2?'C':'wood')
    a4.setBathStyle(['inside','swing','inside','bus','original','ghost','barn'][i-2])
    a4.doors.targets[2]=i===2?0:1
    a4.doors.advance(2)
   }
  },id)
  const p=page.waitForEvent('download',{timeout:120000})
  await page.evaluate(()=>a4.glb())
  await (await p).saveAs(stage+name)
  const data=fs.readFileSync(stage+name)
  const {issues}=await validator.validateBytes(data,{ignoredIssues:['UNUSED_OBJECT'],maxIssues:5})
  console.log(name,data.length,issues.numErrors,issues.numWarnings)
  if(issues.numErrors)throw Error(JSON.stringify(issues.messages))
 }
 return [...names,'全屋预览.png']
}

async function run(){
 fs.mkdirSync(stage,{recursive:true})
 if(buildWeb){
  log(full?'完整构建':'快速更新')
  await buildPlans(!full)
  log('打包离线网页')
  await bundle()
 }
 log(exportModels?'导出独立模型及全屋预览':'验证离线网页')
 const browser=await launchBrowser()
 try{
  const viewport=exportModels?{width:1500,height:950}:mode==='--preview'?{width:1080,height:840}:{width:800,height:540}
  const page=await browser.newPage({viewport,offline:true,deviceScaleFactor:exportModels||mode==='--preview'?1:0.5})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
  await openModel(page,buildWeb?tmp:target)
  await page.waitForFunction(()=>!!window.a4,null,{timeout:renderTimeout(12000)})
  const files=exportModels?await exportGLB(page):[]
  if(!exportModels)await quickCheck(page,scopes)
  if(mode==='--preview')await previewAreas(page,scopes)
  if(errors.length)throw Error(errors.join('\n'))
  for(const name of files)fs.copyFileSync(stage+name,'../'+name)
  // 验证成功后才替换唯一入口。失败时旧网页仍可用。
  if(buildWeb){
   if(fs.existsSync(target)&&fs.readFileSync(tmp).equals(fs.readFileSync(target)))log('网页内容未变')
   else fs.renameSync(tmp,target)
  }
 }finally{await browser.close()}
}
await run()
log('完成')
