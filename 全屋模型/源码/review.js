import {roomViews,childDoors} from './east-child.js'
import {compactLength,fullLength} from './island.js'
import {schemes} from './fitout.js'

// [标题、房间号、相机 X/Z、目标 X/Z、视高、俯仰、视角]
export const views=[
 ['冰箱正面',1,[2770,5290,5400,5290,1270,0,64]],
 ['原柜位置',1,[3730,5620,3420,2700,1480,-.10,64]],
 ['主卧看门',4,[6600,8350,6680,5940,1380,-.13,62]],
 ['局部俯视'],['主卫北墙',6,[6360,4326,6360,2670,1285,-.03,95]],
 ['主卫南墙',6,[6520,2630,6520,4250,1270,-.024,93]],
 ['餐厅整墙',1,[2290,4000,5390,4010,1280,-.015,66]],
]
export function review(active,motion,preview,moved=false,version='cross'){
 const cross=version==='cross',original=version==='original',eastViews=roomViews(version)
 const buttons=[0,1,2,3,6].map(i=>`<button data-focus="${i}">${views[i][0]}</button>`).join('')
 const moves=motion.actions.map(a=>`<button data-move="${a.id}">${a.label}</button>`).join('')
 const eastButtons=ids=>ids.map(i=>`<button data-focus="${i}">${eastViews[i][0]}</button>`).join('')
 const east=active===2
 return `<div id="detail"><strong>${schemes[active]}</strong>
 <p class="sub">${east&&moved===2?'主卧北门封墙，西墙开隐形门。双冰箱沿餐厅南墙朝北，东侧贴墙。按现有拉手估算，东侧 A 柜可开约 83°。':east&&moved?'主卧北门封墙，西墙开隐形门。双冰箱沿餐厅东墙朝西，南侧贴墙。按现有拉手估算，南侧 B 柜可开约 83°。':east?'原主卫与衣帽间改为儿童房及主卧厕间。客卫、北阳台和厨房旁双冰箱保留。':'原厨房双冰箱 · 原衣帽间与客卫'}</p>
 ${east?`<section class="doorCompare">
 <strong>${cross?'横床方案 C · 约 6.99 ㎡':original?'竖床衣柜 · 约 6.99 ㎡':'儿童房空房 · 约 6.99 ㎡'}</strong>
 <div class="choice">${eastButtons([54,38,40,41,45,55])}</div>
 <p class="sub">${cross?'床头朝东，白色到顶柜宽 1200、深 450、高 2700。西墙书桌 1400 × 500，东窗书架 450 × 300，高 880。切到「竖床衣柜」可对比。':original?'床头朝南，东窗书桌 1150 × 550，左侧为白色到顶衣柜，宽 550、深 570、高 2700。':'北段 2450 × 1710，南段 1405 × 1990 mm。'}</p>
 </section><section class="doorCompare">
 ${cross?`<div class="grid"><strong>西南门 · 原主卫门</strong><button data-door="child"></button></div>
 <div class="choice doorTypes">${eastButtons([39,52,53])}</div>
 <p class="sub">门洞宽 770，南铰内开。为避开新门，双冰箱保留在厨房旁。</p>`:`
 <div class="grid"><strong>儿童房门对比</strong><button data-door="child"></button></div>
 <div class="choice doorTypes" role="group" aria-label="儿童房门款">${Object.entries(childDoors).map(([key,d])=>`<button data-child-style="${key}">${d.name}</button>`).join('')}</div>
 <div class="choice doorTypes">${eastButtons([39,52,53])}</div>
 <p class="sub alternatives" aria-live="polite">${Object.entries(childDoors).map(([key,d])=>`<span data-child-note="${key}">门扇 ${d.size} mm<br>${d.note}</span>`).join('')}</p>`}
 </section><section class="doorCompare">
 <strong>岛台餐桌 · ${moved?'靠北墙纵放':'靠西墙横放'}</strong>
 <div class="choice">${eastButtons([50,51])}</div>
 <div class="pair"><button data-island="${compactLength}">收起 · ${compactLength}</button><button data-island="${fullLength}">展开 · ${fullLength}</button></div>
 <p class="sub">总长单位 mm · 浅色岩板，四人位。<br>${moved?'展开时请留意桌角与冰箱门的间距。':'冰箱侧的两把餐椅需收好再开门。'}</p>
 </section><section class="doorCompare">
 <strong>主卧入口与餐厅 · ${moved===2?'冰箱朝北':moved?'冰箱朝西':'原布局'}</strong>
 <div class="choice">${eastButtons(moved?[46,47,48]:[46])}${moved?'<button data-door="master"></button>':''}</div>
 <p class="sub">${moved?'门洞宽 910 mm，北铰内开，门板齐客厅墙面。开洞前须复核承重属性、门头及管线。':cross?'餐厅东墙原门已封，主卧入口不变。':'点上方「冰箱朝西」或「冰箱朝北」可在同一视角对比。'}</p>
 </section><section class="doorCompare">
 <strong>主卧厕间 · 895 × 1560 mm</strong>
 <div class="choice">${eastButtons([44,42,43])}<button data-door="hinge"></button></div>
 <p class="sub">${cross?'沿用竖床隔墙。门扇宽 704，极简框洞宽 746，主卧侧各余 44 mm，需现场复测。':'复用衣帽间整套门，暂按洞宽 780 mm、右铰内开。门全开时盆沿至把手约 506 mm。'}保留原地面，墙排、固定支架及防水待核。改卧室前需核实上层用途与改造条件。</p>
 </section>`:''}
 <div class="choice">${east?`<button data-focus="${moved?49:0}">冰箱正面</button><button data-focus="6">餐厅整墙</button>`:buttons}</div>
 <div class="grid"><h3>试开门</h3><button id="shut">全部关闭</button></div>
 <div class="pair">${moves}</div>
 <p class="sub alternatives" id="operation"><span class="active">点击试开，再次点击关闭。</span></p>
 <button class="outline minor" id="showPlan">查看全屋平面图</button>
 <details ${preview?"open":""}><summary>本地 GLB 预览</summary><div id="options"><button id="other" hidden></button></div><input id="file" type="file" accept=".glb"></details></div>`
}
