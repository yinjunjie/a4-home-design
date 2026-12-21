import {openingSize} from './laundry.js'
import {readFileSync} from 'node:fs'
import {launchBrowser} from './browser.mjs'
const out='../双盆版/'
const browser=await launchBrowser()
try{
 const service=process.argv.includes('--service')
 const page=await browser.newPage({offline:true,viewport:{width:1440,height:1280}})
 function photo(file,name,detail){
  return `<article><div><img alt="${name}" src="data:image/png;base64,${readFileSync(out+file+'.png').toString('base64')}"></div>
   <section><b>${name}</b><span>${detail}</span></section></article>`
 }
 await page.setContent(`<!doctype html><meta charset="utf-8"><style>
 *{box-sizing:border-box}body{background:#f8f7f2;color:#203935;margin:0;padding:40px 48px;font:18px "Noto Sans CJK SC",sans-serif}
 header,section,footer{display:flex;align-items:baseline;justify-content:space-between}header{border-bottom:2px solid #224d48;padding-bottom:18px;margin-bottom:26px}
 h1{font-size:32px;margin:0}i{font-style:normal;color:#136961;margin-right:26px}
 main{display:grid;grid-template-columns:repeat(2,1fr);column-gap:24px;row-gap:22px}
 div{overflow:hidden;background:#efeee9}img{display:block;width:100%;margin-top:0}
 section{margin-top:10px}b{font-size:20px}span{font-size:17px;color:#4b625d}
 footer{border-top:1px solid #b4c1b9;padding-top:13px;margin-top:22px;font-size:16px;color:#59706a}
 </style><header><h1><i>A4</i>双盆 B · ${service?'主卫南墙与洗烘水电柜':'主卫与主卧厕间'}</h1><span>${service?'冰箱柜后留 30 mm　/　转角单墙厚 100 mm':'主卧厕间北墙    /    半高水箱墙与双门浅柜'}</span></header>
 <main>
 ${service?`
 ${photo('双盆B主卫南墙','关门','马桶中心距西墙 390 mm，水箱距柜侧 40 mm')}
 ${photo('双盆B嵌入柜开门','开门','柜宽 360、深 300 mm，保留上柜与三层灯格')}
 ${photo('洗烘水电检修柜','下柜检修区','上方两个电源位，下方进水阀和排水口')}
 ${photo('洗烘水电柜局部俯视','转角俯视','柜侧预留 75 × 160 mm，主卧厕间净宽 1825 mm')}`:`
 ${photo('双盆B主卧厕间','主卧厕间','半墙高 1200，置物格高 240 mm')}
 ${photo('双盆B浅柜开门','浅柜打开','宽 680，深 230，柜底高 1440 mm')}
 ${photo('双盆B主卫南墙','主卫向南','嵌入柜朝主卫，马桶中心距西墙 390 mm')}
 ${photo('双盆B嵌入柜开门','主卫嵌入柜打开','下柜设双电源与上下水，中间三层开放格')}`}
 </main><footer>图示为方案模型，尺寸待复测。<span>洗烘净空（宽 × 深 × 高）　${openingSize} mm</span></footer>`)
 await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
 await page.screenshot({path:out+(service?'洗烘水电柜对照.png':'双盆版预览.png'),fullPage:true})
}finally{await browser.close()}
