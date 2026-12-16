import fs from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {spaces} from './data.js'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const read=f=>fs.readFileSync(f,'utf8')
function icons(x){
 return x.replace(/@icon\((.+?)\)/g,(_,n)=>read('node_modules/lucide-static/icons/'+n+'.svg').replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ').trim())
}
const js=await build({stdin:{contents:icons(read('app.js')),resolveDir:process.cwd()},bundle:true,write:false,minify:true,target:'chrome110'})
const photos={}
for(let f of ['A4户型.jpg','A4户型图.png',...spaces.flatMap(s=>s.photos.map(n=>n+'.JPG'))]){
 photos[f]='data:image/'+(/png$/i.test(f)?'png':'jpeg')+';base64,'+fs.readFileSync('../../'+fs.readdirSync('../..').find(name=>name.toLowerCase()===f.toLowerCase())).toString('base64')
}
const target='../打开全屋模型.html'
const license=['three','lucide-static'].map(x=>read('node_modules/'+x+'/LICENSE')).join('\n')
fs.writeFileSync(target,icons(read('index.html')).replace('/*APP*/',()=> 'const photos='+JSON.stringify(photos)+';'+js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
fs.appendFileSync(target,'\n<!--\n'+license+'\n-->')
console.log('Packed',Object.keys(photos).length,'images')
let browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 let page=await browser.newPage({viewport:{width:1500,height:950}})
 page.on('pageerror',e=>console.error(e))
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await page.goto(pathToFileURL(path.resolve(target)).href)
 await page.waitForFunction(()=>!!window.a4,null,{timeout:12000})
 await page.screenshot({path:'../全屋预览.png'})
 const p=page.waitForEvent('download')
 await page.evaluate(()=>a4.glb())
 await (await p).saveAs('../A4精装现状.glb')
 console.log('Saved GLB',fs.statSync('../A4精装现状.glb').size)
}finally{await browser.close()}
