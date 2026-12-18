import {readFileSync} from 'node:fs'
import {launchBrowser} from './browser.mjs'
const single=process.argv.includes('--single')
const out=single?'../单盆版/':'../双盆版/'
const browser=await launchBrowser()
try{
 const page=await browser.newPage({offline:true,viewport:{width:1440,height:1120}})
 function photo(file,name,detail){
  return `<article><div><img alt="${name}" src="data:image/png;base64,${readFileSync(out+file+'.png').toString('base64')}"></div>
   <section><b>${name}</b><span>${detail}</span></section></article>`
 }
 await page.setContent(`<!doctype html><meta charset="utf-8"><style>
 *{box-sizing:border-box}body{background:#f8f7f2;color:#203935;margin:0;padding:40px 48px;font:18px "Noto Sans CJK SC",sans-serif}
 header,section,footer{display:flex;align-items:baseline;justify-content:space-between}header{border-bottom:2px solid #224d48;padding-bottom:18px;margin-bottom:26px}
 h1{font-size:32px;margin:0}i{font-style:normal;color:#136961;margin-right:26px}
 main{display:grid;grid-template-columns:repeat(2,1fr);column-gap:24px;row-gap:22px}
 div{height:385px;overflow:hidden;background:#efeee9}img{display:block;width:100%;margin-top:0}
 section{margin-top:10px}b{font-size:20px}span{font-size:17px;color:#4b625d}
 footer{border-top:1px solid #b4c1b9;padding-top:13px;margin-top:22px;font-size:16px;color:#59706a}
 </style><header><h1><i>A4</i>${single?'单盆版':'双盆 A'} · 主卫与主卧厕间</h1><span>${single?'北墙单盆与洗烘　/　南侧原门洞封实':'齐平隔墙　/　原衣帽间门向内开启'}</span></header>
 <main>${single?`
 ${photo('主卫北墙','主卫向北','洗烘与上柜齐平，右侧保留单盆')}
 ${photo('主卫南墙','主卫向南','原门封实，餐厅入口净宽 650 mm')}
 ${photo('俯视','局部俯视','主卫马桶与洗烘相距约 720 mm')}
 ${photo('主卧厕间','主卧独立厕间','小盆靠原墙，右侧半墙上方设毛巾架')}`:`
 ${photo('主卧看门','主卧看向厕间','右侧铰链，开启约 90°')}
 ${photo('关门','主卧关门视角','原门洞暂按 780 mm')}
 ${photo('主卧厕间','主卧厕间','嵌入柜朝厕间，小盆右移 330 mm')}
 ${photo('主卫洗烘','主卫向南','上柜齐平到顶，洗烘与竖管北边对齐')}
 `} </main><footer>图示为方案模型，尺寸待复测。<span>洗烘预留　650 × 650 × 1756 mm</span></footer>`)
 await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
 await page.screenshot({path:out+(single?'单盆版':'双盆版')+'预览.png',fullPage:true})
 if(!single){
  await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
   <style>
    *{box-sizing:border-box}body{margin:0;background:#f8f7f2;color:#203935;padding:36px 46px;font:18px "Noto Sans CJK SC",sans-serif}
    header,footer,section{display:flex;justify-content:space-between;align-items:baseline}
    header{border-bottom:2px solid #224d48;padding-bottom:18px;margin-bottom:24px}h1{margin:0;font-size:32px}
    main{display:grid;grid-template-columns:repeat(2,1fr);gap:24px}img{display:block;width:100%}
    section{margin-top:10px}b{font-size:21px;color:#07695e}span{color:#506863}
    footer{border-top:1px solid #b4c1b9;padding-top:15px;margin-top:23px;font-size:17px}
   </style>
   <header><h1>双盆 A / B　嵌入柜朝向对比</h1><span>上排　主卧厕间向北　　　下排　主卫向南</span></header>
   <main>
    ${photo('主卧厕间','A　柜口朝主卧厕间','小盆和镜子右移 330 mm')}
    ${photo('双盆B主卧厕间','B　保留厕间小盆原位','柜背与厕间墙面齐平')}
    ${photo('主卫洗烘','A　主卫马桶保留原位','中心距西墙 490 mm')}
    ${photo('双盆B主卫南墙','B　柜口朝主卫','马桶左移 50 mm，中心距西墙 440 mm')}
   </main>
   <footer>嵌入柜预留宽 × 深　　A　280 × 260 mm　　 B　290 × 300 mm<span>模型推算尺寸，施工前需复测。</span></footer></html>`)
  await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
  await page.screenshot({path:out+'双盆AB对比.png',fullPage:true})
 }
}finally{await browser.close()}
