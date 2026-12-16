import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
const source=new URL('../打开全屋模型.html',import.meta.url)
const target=new URL('../打开全屋模型（压缩版）.html',import.meta.url)
const html=fs.readFileSync(source,'utf8')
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
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({offline:true})
 for(const [max,q,planMax,planQ] of [[1920,.82,4000,.86],[1440,.78,3200,.83],[1200,.76,2800,.81],[1080,.72,2600,.8]]){
  let photos={},sum=0,plans=0
  for(const [key,src] of Object.entries(original)){
   const plan=key.startsWith('A4')
   const value=await page.evaluate(compress,{src,longest:plan?planMax:max,quality:plan?(key==='A4户型.jpg'?.90:planQ):q})
   photos[key]=value;sum+=value.length;if(plan)plans+=value.length
  }
  const output=html.slice(0,start)+JSON.stringify(photos)+html.slice(end)
  const bytes=Buffer.byteLength(output)
  console.log({max,q,planMax,planQ,bytes,plans,rooms:sum-plans})
  if(bytes<=3999000||max===1080){
   assert(bytes<Buffer.byteLength(html))
   fs.writeFileSync(target,output)
   console.log(fileURLToPath(target),Object.keys(photos).length,1-bytes/Buffer.byteLength(html))
   break
  }
 }
}finally{await browser.close()}
