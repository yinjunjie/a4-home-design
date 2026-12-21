import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'

// 缓存只用于网页。源文件、生成器或产物变化（包括缺失）时重建对应图组。
const cache='output/build/plans.json'
const bath='../双盆版/', base=bath+'双盆B-主卫原外移门'
const groups=[
 ['plan',['data.js'],['../A4原始户型.svg']],
 ['plan-b',['laundry.js','plan-shower.mjs','shower.js'],[base+'局部平面.svg']],
 ['elevation-b',['wc-storage.js','laundry.js'],[bath+'主卧厕间-北墙立面.svg']],
 ['laundry-sheet',['laundry.js'],[bath+'洗烘机位尺寸.svg']],
 ['fridge-elevation',[],['../餐厅双冰箱立面.svg']],
 ['wardrobe-sheet',['furniture.json'],[bath+'主卧床尾衣柜测算.svg']]
]
const combined=['plan-child.py','plan-child-furniture.py','plan_bath_doors.py']
const combinedInputs=[...combined,'plan_living.py','furniture.json','../A4原始户型.svg',base+'局部平面.svg']
const combinedOutputs=[
 'output/build/齐厨房南墙-儿童房家具平面-竖井720×310-到顶书架.svg',
 ...['原外移门','隐形门','内移门','巴士移门'].map(s=>'output/build/齐厨房南墙-双盆B-主卫'+s+'全屋平面.svg'),
 '../儿童房平面/家具布置/儿童房家具平面-竖井720×310-到顶书架.svg',base+'全屋平面.svg',
 bath+'双盆B全屋平面.svg',bath+'双盆B局部平面.svg',
 ...['隐形门','内移门','巴士移门'].flatMap(s=>[bath+'双盆B-主卫'+s+'局部平面.svg','output/build/双盆B-主卫'+s+'全屋平面.svg'])
]

function fingerprint(files){
 const h=createHash('sha256')
 for(const file of ['build-plans.mjs',...files])h.update(file).update(readFileSync(file))
 return h.digest('hex')
}

export async function buildPlans(webOnly){
 mkdirSync('output/build',{recursive:true})
 let saved={}
 if(webOnly&&existsSync(cache)){
  try{saved=JSON.parse(readFileSync(cache,'utf8'))}catch{console.warn('图纸缓存损坏，重新生成')}
 }
 const next={}
 async function run(key,inputs,outputs,generate){
  const files=[...inputs,...outputs]
  if(webOnly&&saved?.[key]&&outputs.every(existsSync)&&saved[key]===fingerprint(files)){
   next[key]=saved[key]
   return
  }
  console.log('生成图纸',key)
  await generate()
  next[key]=fingerprint(files)
 }
 for(const [name,deps,outputs] of groups){
  const script=name+'.mjs'
  await run(name,[script,...deps],outputs,()=>import('./'+script))
 }
 if(!webOnly)await import('./render-plans.mjs')
 await run('儿童房与全屋合图',combinedInputs,combinedOutputs,()=>{
  const env={...process.env,A4_WEB_ONLY:webOnly?'1':'0'}
  for(const file of webOnly?combined.slice(1):combined){
   execFileSync(process.env.PYTHON||'python3',[file],{stdio:'inherit',env})
  }
 })
 writeFileSync(cache,JSON.stringify(next))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await buildPlans(false)
