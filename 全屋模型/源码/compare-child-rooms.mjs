// 对同一机位的真实模型截图，供离线入口旁快速对照。
import {mkdirSync} from 'node:fs'
import {launchBrowser,openModel} from './browser.mjs'

const browser=await launchBrowser()
try{
 const view=await browser.newPage({offline:true,viewport:{width:960,height:1050}})
 await openModel(view)
 await view.waitForFunction(()=>!!window.a4)
 const items=await view.evaluate(()=>{
  a4.viewDetail(54)
  const cam=a4.ortho
  cam.setViewOffset(960,1050,0,-62,960,1050)
  cam.position.set(2.75,24.65,14.21)
  cam.lookAt(6.75,.65,4.21)
  cam.zoom=(cam.top-cam.bottom)/5.55
  cam.updateProjectionMatrix()
  return ['original','cross'].map(key=>{
   a4.setRoomPlan(key)
   const check=key==='original'?'主卫改儿童房 · 床台':'东窗书架 · 背板'
   if(!a4.home.getObjectByName(check))throw Error('缺少 '+check)
   a4.doors.targets[0]=a4.doors.targets[2]=1
   a4.doors.advance(2)
   a4.paint()
   return document.querySelector('#stage').toDataURL()
  })
 })
 const sheet=await browser.newPage({viewport:{width:2020,height:1500}})
 await sheet.setContent(`<!doctype html><meta charset="utf-8"><style>
 body{margin:0;background:#fff;color:#213a3b;font-family:"Microsoft YaHei",sans-serif}
 main{padding:34px 36px 38px}h1,h2,p{margin:0}h1{font-size:46px}h2{font-size:43px;color:#11685e}article:first-child h2{color:#3e555a}footer{font-size:28px;padding-top:20px;color:#455f63}
 header{display:flex;align-items:center;justify-content:space-between;padding-bottom:21px;border-bottom:4px solid #23605a}
 section{display:flex;gap:28px}article{width:960px;padding-top:22px}
 p,span{font-size:29px;color:#50666c}p{padding:10px 0 20px}img{display:block;width:960px}
 </style><main><header><h1>儿童房布局对比</h1><span>同一视角与比例　·　尺寸单位 mm</span></header>
 <section><article><h2>竖床衣柜</h2><p>西北入口　·　东窗书桌 1150 × 550　·　到顶衣柜</p><img src="${items[0]}"><footer>床头朝南　　儿童房南段宽 1405　　厕间宽 895</footer></article>
 <article><h2>横床方案 C</h2><p>西南入口　·　西墙书桌 1400 × 500　·　东窗下矮书架</p><img src="${items[1]}"><footer>床头朝东　　儿童房南段宽 1405　　厕间宽 895</footer></article></section></main>`)
 await sheet.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 mkdirSync('../局改预览',{recursive:true})
 await sheet.locator('main').screenshot({path:'../局改预览/儿童房横床与竖床对比.png'})
}finally{await browser.close()}
