// 读取已验证的单文件模型，三个门款使用同一组餐厅及俯视机位。
import {mkdirSync} from 'node:fs'
import {launchBrowser,openModel} from './browser.mjs'

const browser=await launchBrowser()
try{
 const view=await browser.newPage({offline:true,viewport:{width:896,height:1036}})
 await openModel(view)
 await view.waitForFunction(()=>!!window.a4)
 await view.evaluate(()=>a4.setRoomPlan('empty'))
 await view.locator('#variants').click()
 const rows=[]
 for(const [style,title,caption] of [
  ['hidden','隐形门','墙板齐平 · 双面指槽'],
  ['wood','普通门','主卧同款木饰面 · 黑色执手'],
  ['ghost','幽灵门','餐厅侧藏轨 · 向南滑动']
 ]){
  const images=await view.evaluate(style=>{
   a4.setChildStyle(style)
   a4.viewDetail(39)
   const cam=a4.eye
   cam.clearViewOffset()
   cam.position.set(3.89,1.14,3.61)
   cam.lookAt(5.365,1.14,3.21)
   cam.fov=85
   cam.updateProjectionMatrix()
   function shot(open){
    a4.doors.targets[2]=open
    a4.doors.advance(2)
    a4.paint()
    return document.querySelector('#stage').toDataURL()
   }
   const pair=[shot(0),shot(1)]
   a4.viewDetail(53)
   a4.ortho.clearViewOffset()
   a4.ortho.zoom=(a4.ortho.top-a4.ortho.bottom)/3.36
   a4.ortho.updateProjectionMatrix()
   return [...pair,shot(1)]
  },style)
  rows.push({title,caption,images})
 }
 const sheet=await browser.newPage({offline:true,viewport:{width:1480,height:1800}})
 await sheet.setContent(`<!doctype html><meta charset="utf-8">
 <style>
 *{box-sizing:border-box}body{margin:0;background:#faf9f5;color:#233732;font:20px "Microsoft YaHei",sans-serif}
 main{padding:40px 56px 32px}header,footer{display:flex;align-items:center;justify-content:space-between}
 header{border-bottom:3px solid #205744;padding-bottom:24px}h1{margin:0;font-size:39px}
 header span,footer{color:#566964}section{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
 h2{font-size:30px;margin:22px 0 6px;color:#205744}p{margin:0 0 16px;color:#50655e}
 figure{margin:0 0 12px;position:relative}img{display:block;width:100%;height:456px;object-fit:cover}
 figure:last-child img{height:320px;object-fit:cover}figcaption{position:absolute;left:12px;top:12px;
 font-size:17px;color:white;border-radius:5px;background:#203d35de;padding:5px 11px}
 footer{border-top:1px solid #a7b4ab;margin-top:10px;padding-top:18px;font-size:18px}
 </style><main><header><h1>主卫改儿童房　/　儿童房门对比</h1><span>原布局　·　门洞 800 × 2200 mm</span></header>
 <section>${rows.map(({title,caption,images})=>`<article><h2>${title}</h2><p>${caption}</p>
 ${images.map((src,i)=>`<figure><img src="${src}"><figcaption>${['关门','全开','全开俯视'][i]}</figcaption></figure>`).join('')}</article>`).join('')}</section>
 <footer><span>隐形门和普通门均北铰内开 90°，门扇宽 730 mm。幽灵门宽 860 mm，滑动 810 mm。</span><span>模型试排，五金尺寸待复核</span></footer></main>`)
 await sheet.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 mkdirSync('../局改预览',{recursive:true})
 await sheet.locator('main').screenshot({path:'../局改预览/儿童房门对比.png'})
}finally{await browser.close()}
