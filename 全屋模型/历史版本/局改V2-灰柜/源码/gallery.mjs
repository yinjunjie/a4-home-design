import {chromium} from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const out='../局改预览/'
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1100,height:900},offline:true})
 await p.goto(pathToFileURL(path.resolve('../打开全屋模型.html')).href)
 await p.waitForFunction(()=>!!window.a4)
 await p.addStyleTag({content:'main > :not(canvas){visibility:hidden}'})
 const cards=[]
 for(let [id,view,actions,name,detail] of [
  [0,1,[],'01 原柜位置','厨房门旁 · 两组 600 mm 柜体'],
  [1,1,[],'02 移位后','原位置腾出约 0.72 ㎡'],
  [1,0,['P1','P0'],'02 窄拉篮','宽 150 mm · 上下分段抽出'],
  [2,0,[],'03 开放格','木饰面与暖色照明 · 5 层'],
  [1,4,[],'衣帽间西侧','穿衣镜嵌平 · 镜中为对面衣柜'],
  [1,5,[],'衣帽间东侧','深 600 mm · 长短衣分区'],
  [1,0,['A1','B2'],'冰箱开门','冷藏与冷冻门独立演示']
 ]){
  await p.evaluate(([id,view,actions])=>{
   a4.choose(id);a4.viewDetail(view)
   a4.eye.clearViewOffset()
   if(view===0&&id){a4.eye.position.z=4.46;a4.eye.rotation.y=-Math.PI/2-.27;a4.eye.fov=56}
   if(view===4||view===5)a4.eye.fov=104
   a4.eye.updateProjectionMatrix()
   for(let a of a4.motion.actions)if(actions.includes(a.id))a.target=1
   a4.motion.advance(1);a4.paint()
  },[id,view,actions])
  const data=await p.locator('#stage').screenshot({path:out+name+'.png'})
  cards.push('<article><img src="data:image/png;base64,'+data.toString('base64')+'"><h2>'+name+'</h2><p>'+detail+'</p></article>')
 }
 await p.setViewportSize({width:1460,height:1050})
 await p.setContent('<!doctype html><style>*{box-sizing:border-box}body{background:#f6f5f0;color:#203f36;margin:0;padding:34px 52px;font:18px Microsoft YaHei}header{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}main{display:grid;grid-template-columns:repeat(3,1fr);gap:27px 22px}h1{font-size:32px;margin:0}small{font-size:17px;color:#587167}img{width:100%;border-radius:12px;display:block}h2{font-size:21px;margin:11px 0 4px}p{margin:0;color:#657169;font-size:17px}</style><header><h1>A4　双冰箱移位与衣帽间</h1><small>方案示意　/　通道暂估 1170 mm　/　尺寸待复测</small></header><main>'+[0,2,4,1,3,5].map(i=>cards[i]).join('')+'</main>')
 await p.screenshot({path:out+'局改对比.png',fullPage:true})
}finally{await browser.close()}
