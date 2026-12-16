import {schemes} from './fitout.js'
export const views=['冰箱正面','原柜位置','衣帽间','俯视剖面','穿衣镜','东侧衣柜','餐厅整墙']
export const positions=[
 [[3650,5500,3680,3080,1260,-.02,65],[2650,5060,5410,5240,1280,-.035,58]],
 [[3730,5620,3420,2700,1480,-.10,64]],
 [[6660,7110,6660,4340,1420,-.08,68]],
 [],
 [[7050,5740,6140,5240,1400,-.095,92]],
 [[6380,5590,7320,5220,1370,-.07,94]],
 [[2290,4000,5390,4010,1280,-.015,66]]
]
export function diagram(id){
 if(!id)return ''
 return `<svg class="diagram" viewBox="0 0 280 212" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="主卧至主卫的通道、柜体及隔墙平面图">
 <rect x="0" y="0" width="280" height="212" rx="10" fill="#f4f3ed"/>
 <g font-family="Microsoft YaHei, sans-serif" font-size="11" text-anchor="middle" fill="#45534b">
 <text x="144" y="17">主卫 ↑</text><text x="144" y="171">主卧 ↓</text>
 <path d="M22 27H102M176 27H261V155H180M105 155H22" stroke="#837d71" fill="none" stroke-width="5"/>
 <rect x="22" y="30" width="56" height="52" fill="#66716e"/><rect x="22" y="83" width="56" height="52" fill="#66716e"/>
 <rect x="22" y="136" width="56" height="14" fill="#b2773a"/>
 <path d="M19 30V150" stroke="#235949" stroke-width="2"/><text x="10" y="82">餐</text><text x="10" y="97">厅</text>
 <text x="50" y="60" fill="white">A</text><text x="50" y="113" fill="white">B</text><text x="50" y="147" fill="white" font-size="10">${id===1?'拉篮':'开放格'}</text>
 <rect x="79" y="30" width="5" height="122" fill="#69a0a3"/>
 <rect x="84" y="29" width="9" height="124" fill="#544f48"/>
 <path d="M95 39V145" stroke="#79a8ae" stroke-width="2"/>
 <rect x="202" y="30" width="57" height="122" fill="#dec8a8"/>
 <text x="230" y="67">短衣</text><text x="230" y="122">长衣</text>
 <path d="M202 91H259" stroke="#b59875"/>
 <path d="M144 133V42m-4 6 4-6 4 6" stroke="#7d9987" stroke-width="1.4" fill="none" stroke-dasharray="4 2"/>
 <rect x="106" y="75" width="83" height="30" fill="#dbeae2" rx="4"/>
 <text x="148" y="94" fill="#205442" font-weight="bold">净宽 1170</text>
 <text x="140" y="189" font-size="10">柜 600　风道 50　隔墙 100　东柜 600</text>
 <text x="140" y="204" fill="#877a64" font-size="10">单位 mm · 方案示意 · 待复测</text></g></svg>`
}
export function review(id,motion,focus,preview){
 let msg=['柜体约 1200 × 600，位于厨房门旁。','上下两段独立拉篮，柜宽 150，靠主卧。','150 宽木饰窄格，五层暖光，前部浅收纳。'][id]
 return `<div id="detail">
 <strong>0${id+1}　${schemes[id]}</strong>
 <div class="sub">${msg}</div>
 <div class="choice">${views.map((v,i)=>!id&&i>3?'':'<button data-focus="'+i+'" class="'+(focus===i?'active':'')+'">'+v+'</button>').join('')}</div>
 <div class="grid"><h3>试开门 · 90° 假设</h3><button id="shut">全部收起</button></div>
 <div class="pair">${['A1','B1','A2','B2','P1','P0'].map(k=>motion.actions.find(a=>a.id===k)).filter(Boolean).map(a=>'<button data-move="'+a.id+'">'+a.label+'</button>').join('')}</div>
 <div class="sub" id="operation">${id===1?'B 门与拉篮错开使用，避免拉手干涉。':'点按开合，再按收起。'}铰链与抽屉净空待实机验证。</div>
 ${id?`<section class="grid"><div>通道净宽<br><b>1170</b> mm</div><div>腾出地面<br><b>0.72</b> ㎡</div></section>
 ${diagram(id)}
 <details open><summary>柜体与背墙</summary>
 <div>北 → 南　35 收口＋600 A＋600 B＋150 ${id===1?'拉篮':'开放格'}＋35 收口，合计 1420 mm。</div>
 <p>背墙距主卫、衣帽间门洞分别约 90、120 mm，未扣门套。镜面按嵌平处理。新墙隔声构造待确认。</p>
 <div class="note">拆墙可行性未确认。先核查结构、暗管及物业要求。空间不足时先减窄柜，保留冰箱开门和主卧通行。</div></details>`:'<p>单柜暂按 600 × 600 × 2510 mm。切换方案可在同一机位比较原柜位置。</p>'}
 <details><summary>设备与通风复核</summary><b>De Dietrich DRP930JEC × 2</b>
 <ul><li>每台 555 宽 × 545 深 × 1772 高，248 L。柜体拟复用，面板换饰面前核对门板厚度、重量、铰链及厂家安装图。</li>
 <li>各自独立入柜，每台底部进风有效面积至少 200 cm²，柜顶正面为整块封板。隐蔽排风出口待安装方确认，施工前须复核通路和有效面积。格栅外框面积不能代替有效通风面积。</li>
 <li>并排使用须核实防凝露套件及其独立插座，由授权技师安装套件。两台冰箱插头均应便于检修。</li>
 <li>50 mm 背部预留为方案假设，电源、隔声和散热需现场复核。设备内部示意，通行演示不代表已满足安装要求。</li></ul></details>
 <details ${preview?'open':''}><summary>载入外部 GLB</summary><input type="file" id="file" accept=".glb"><div id="options"></div>
 <small>外部模型仅预览，通行和标注沿用所选内置方案。点击顶部方案返回。</small></details></div>`
}
