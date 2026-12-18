// 同一相机、同一裁切，直接复用离线模型渲染图。
import {readFileSync} from 'node:fs'
import {launchBrowser} from './browser.mjs'
const browser=await launchBrowser()
try{
 const page=await browser.newPage({viewport:{width:1720,height:1150},offline:true})
 const img=(dir,name)=>'<img src="data:image/png;base64,'+readFileSync('../'+dir+'/'+name+'.png').toString('base64')+'">'
 function option(dir,letter,desc,note){
  return `<article>
    <h2><em>${letter}</em>${desc}</h2>
    <div>${img(dir,'主卫北墙')}</div>
    <div class="open">${img(dir,'吊柜与洗衣机开门')}</div>
    <p>${note}</p>
  </article>`
 }
 await page.setContent(`<!doctype html><meta charset="utf-8"><style>
 body{margin:0;background:#f7f6f1;color:#1d3735;padding:32px 44px;font:22px "Noto Sans CJK SC",sans-serif}
 header,footer{display:flex;justify-content:space-between;align-items:baseline}
 header{border-bottom:2px solid #284947;padding-bottom:18px}
 h1{font-size:38px;margin:0;letter-spacing:1px}span{color:#4c6764}
 main{display:grid;grid-template-columns:1fr 1fr;gap:24px}
 h2{font-size:29px;margin:18px 0}
 em{font-style:normal;color:#097467;margin-right:24px}
 div{height:536px;overflow:hidden}img{display:block;width:100%;margin-top:-11px}
 .open{height:285px;margin-top:12px}
 .open img{margin-top:-293px}
 p{margin:14px 0 20px;font-size:23px}
 footer{border-top:1px solid #8baba5;padding-top:16px;color:#47625d;font-size:20px}
 </style>
 <header><h1>主卫北墙　单盆布局对比</h1><span>面向北墙　 / 　上图为日常状态，下图为洗衣机开门 90°</span></header>
 <main>${option('单盆版','A','左洗烘　右台盆','舱门靠近左侧入口，取衣时要给进出的人留位置。')}
 ${option('单盆互换版','B','左台盆　右洗烘','舱门远离入口，取衣时需留意通往淋浴间的动线。')}</main>
 <footer>两套均保留 740 mm 宽台盆、650 mm 宽洗烘位，前沿齐平。<span>舱门按左铰、直径 470 mm 模拟，尺寸待复测。</span></footer>`)
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 await page.screenshot({path:'../局改预览/单盆AB对比.png',fullPage:true})
}finally{await browser.close()}
