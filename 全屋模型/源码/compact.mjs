import assert from 'node:assert/strict'
import {launchBrowser} from './browser.mjs'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'

const digest=value=>createHash('sha256').update(value).digest('hex')

// 仅缓存本地已压缩的素材，打包时总是读取本次源图。压缩算法或参数变化会失效。
export async function compact(html,useCache=false){
const marker='const photos=',start=html.indexOf(marker)+marker.length,end=html.indexOf('};',start)+1
assert(start>=marker.length&&end>start,'未找到内嵌图片')
const original=JSON.parse(html.slice(start,end))
const compress=async ({src,longest,quality})=>{
 const img=new Image();img.src=src;await img.decode()
 const factor=Math.min(1,longest/Math.max(img.width,img.height))
 const c=document.createElement('canvas')
 c.width=Math.round(img.width*factor);c.height=Math.round(img.height*factor)
 const ctx=c.getContext('2d')
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,0,0,c.width,c.height)
 const encoded=c.toDataURL('image/webp',quality)
 if(!encoded.startsWith('data:image/webp;'))throw Error('WebP unavailable')
 const check=new Image();check.src=encoded;await check.decode()
 if(check.width!==c.width||check.height!==c.height)throw Error('图片大小校验失败')
 return encoded.length<src.length?encoded:src
}
const cache='output/build/photos.json'
let previous={},browser,page
if(useCache&&existsSync(cache)){
 try{previous=JSON.parse(readFileSync(cache,'utf8'))}catch{console.warn('素材缓存损坏，重新压缩')}
}
const next={}
let hits=0
try{
 for(const [max,q,planMax,planQ] of [[1920,.82,4000,.86],[1440,.78,3200,.83],[1200,.76,2800,.81],[1080,.72,2600,.8]]){
  let photos={},sum=0,plans=0
  for(const [key,src] of Object.entries(original)){
   const plan=key.startsWith('A4'), sample=key==='浅木横纹.png'
   const settings={longest:sample?1440:plan?planMax:max,quality:sample?.94:plan?(key==='A4侯工户型图.jpg'?.90:planQ):q}
   const id=digest(compress.toString()+JSON.stringify(settings)+src)
   let value=previous?.[id]?.data
   if(typeof value==='string'&&digest(value)===previous[id].hash)hits++
   else{
    if(!page){
     browser=await launchBrowser()
     page=await browser.newPage({offline:true})
    }
    value=await page.evaluate(compress,{src,...settings})
   }
   next[id]={data:value,hash:digest(value)}
   photos[key]=value;sum+=value.length;if(plan)plans+=value.length
  }
  const output=html.slice(0,start)+JSON.stringify(photos)+html.slice(end)
  const bytes=Buffer.byteLength(output)
  console.log({max,q,planMax,planQ,bytes,plans,rooms:sum-plans,hits})
  if(bytes<=5500000||max===1080){
   assert(bytes<Buffer.byteLength(html))
   mkdirSync('output/build',{recursive:true})
   writeFileSync(cache,JSON.stringify(next))
   return output
  }
 }
}finally{await browser?.close()}
}
