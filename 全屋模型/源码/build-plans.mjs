import {plans} from './drawing-paths.mjs'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'

// 缓存只用于网页。源文件、生成器或产物变化（包括缺失）时重建对应图组。
const cache='output/build/plans.json'
function fingerprint(files){
 const h=createHash('sha256')
 for(const file of ['build-plans.mjs','drawing-paths.mjs',...files])h.update(file).update(readFileSync(file))
 return h.digest('hex')
}

export async function buildPlans(webOnly){
 mkdirSync('output/build',{recursive:true})
 let saved={}
 if(webOnly&&existsSync(cache)){
  try{saved=JSON.parse(readFileSync(cache,'utf8'))}catch{console.warn('图纸缓存损坏，重新生成')}
 }
 const files=['plan.mjs','data.js','wall-structure.mjs',plans+'A4原始户型.svg']
 if(!webOnly||!saved.plan||!existsSync(files.at(-1))||saved.plan!==fingerprint(files)){
  await import('./plan.mjs')
 }
 if(!webOnly){
  await import('./render-plans.mjs')
  const python=process.env.PYTHON||(process.platform==='win32'?'python':'python3')
  for(const file of ['plan-child-bare.py','plan-child-cross-bed.py','plan-child-wardrobe.py','plan-child-compare.py','plan-child-c.py'])execFileSync(python,[file],{stdio:'inherit'})
 }
 writeFileSync(cache,JSON.stringify({plan:fingerprint(files)}))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await buildPlans(false)
