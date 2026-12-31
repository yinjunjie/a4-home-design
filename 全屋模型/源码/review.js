import {machineSize,openingSize,sideGap,clearance,serviceDepth,base,ceiling} from './laundry.js'
import {bedroomDoor,CUT} from './data.js'
import {eastViews} from './east-child.js'
import {compactLength,fullLength} from './island.js'
import {schemes} from './fitout.js'
import {shelfStyles} from './child.js'
import {entries} from './bath-entry.js'
import * as T from 'three'

// [标题、房间号、相机 X/Z、目标 X/Z、视高、俯仰、视角]
export const views=[
 ['冰箱正面',1,[2770,5290,5400,5290,1270,0,64]],
 ['原柜位置',1,[3730,5620,3420,2700,1480,-.10,64]],
 ['主卧看门',4,[6600,8350,6680,5940,1380,-.13,62]],
 ['局部俯视'],['主卫北墙',6,[6360,4326,6360,2670,1285,-.03,95]],
 ['主卫南墙',6,[6520,2630,6520,4250,1270,-.024,93]],
 ['餐厅整墙',1,[2290,4000,5390,4010,1280,-.015,66]],
 ['主卧厕间',5,[6980,5963,7020,4650,1165,-.125,94]],
 ['儿童房全景',8,[4830,1900,6080,600,1340,-.13,82]],
 ['书桌与床',8,[6420,1950,6100,370,1350,-.01,98]],
 ['局部鸟瞰'],['儿童房入口',1,[4860,4270,4850,1480,1420,-.095,64]],
 ['淋浴移门',6,[5750,3570,7180,3250,1140,-.035,84]],
 ['北墙花洒',6,[7420,3860,7330,2370,1190,-.035,94]],
 ['儿童房床头',8,[6080,845,7300,1690,1290,-.36,69]],
 ['客厅看电视',0,[2830,8335,100,8335,1040,-.09,47]],
 ['电视柜近景',0,[2050,9290,300,8480,960,-.36,44]],
 ['主卧看东墙',4,[4820,6520,7060,7910,1360,-.20,71]],
 ['床尾衣柜',4,[7510,8210,4900,8230,1260,-.005,65]],
 ['餐厅看房门',1,[3650,5490,4520,2210,1450,-.08,61]],
 ['餐厅正面',1,[3110,3370,5400,3370,1300,-.055,64]],
 ['主卫内看',6,[6960,3330,5550,3330,1280,-.115,85]],
 ['门口俯视'],['入门看衣柜',4,[6830,6460,4810,7930,1280,-.014,74]],['两门俯视'],['水电检修柜',6,[6350,3610,6350,4480,640,-.21,72]],
 ['次卧衣柜',7,[-2290,8870,-2490,6700,1260,-.005,74]],
 ['皮纹与拉手',4,[5310,7870,4910,7680,917,-.05,47]],
 ['房内看门',8,[4700,830,4835,2562,1310,-.10,79]],
 ['书架全景',8,[4980,2170,5780,330,1350,-.025,84]],
 ['侧板近景',8,[4770,1320,6130,434,1280,-.035,48]],
 ['看桌左端',8,[6490,1830,4950,330,1350,-.05,75]],
 ['看西墙',8,[6480,840,4300,1280,1390,-.045,66]],
 ['看南墙',8,[5660,770,5810,2110,1190,-.27,85]],
 ['吊轨近景',1,[3990,3200,5325,3540,2090,.108,38]],
 ['开门俯视'],
 ['卧室看门',4,[6660,7860,6660,5520,1290,-.084,73]],
 ['吊柜近景',5,[7410,5750,7510,4610,1680,.094,91]]
]
export const fixtures=[
 ['hinge','厕间门',36],['slider','主卫门',20],['child','儿童房门',11],
 ['upper','洗烘吊柜',5],['drum','洗衣机门',5],['niche','嵌入柜门',5],['storage','厕间吊柜',37],['wardrobe','床尾衣柜',18],['guestWardrobe','次卧衣柜',26]
]
export function doors(layout){
 const {door,wcDoor,bathDoor,child,childDoor,panels,drum,nicheDoors,storageDoors}=layout.fittings
 const values=[1,1,1,0,0,0,0,0,0],targets=values.slice()
 // 俯视对比时标出门扇截面和扫掠弧，随门轴镜像，不写入实体模型。
 const wcPlan=new T.Group(),marker=new T.Group()
 layout.caps.add(wcPlan)
 wcPlan.add(marker)
 const ink=new T.MeshBasicMaterial({color:0x08796e}),h=CUT/1000
 const leaf=new T.Mesh(new T.BoxGeometry(.704,.006,.04),ink)
 leaf.position.set(.352,h+.006,.02)
 marker.add(leaf)
 const hub=new T.Mesh(new T.CylinderGeometry(.03,.03,.008,32),new T.MeshBasicMaterial({color:0x174039}))
 hub.position.y=h+.014
 wcPlan.add(hub)
 const dash=new T.BoxGeometry(.012,.003,.036)
 for(let i=0;i<18;i++){
  const a=(i+.5)*Math.PI/36,line=new T.Mesh(dash,ink)
  line.position.set(.704*Math.cos(a),h+.002,-.704*Math.sin(a))
  line.rotation.y=a
  wcPlan.add(line)
 }
 function apply(){
  wcPlan.position.copy(door.position)
  wcPlan.scale.x=wcDoor.sign
  marker.rotation.y=Math.PI/2*values[0]
  layout.fittings.wardrobe.apply(values[7])
  layout.fittings.wardrobe.guest.apply(values[8])
  door.rotation.y=wcDoor.sign*Math.PI/2*values[0]
  bathDoor.apply(values[1])
  child.rotation.y=Math.PI/2*values[2]
  panels.forEach((m,i)=>m.rotation.y=(i?-1:1)*Math.PI/2*values[3])
  drum.rotation.y=-Math.PI/2*values[4]
  for(const hinge of nicheDoors)hinge.rotation.y=-Math.PI/2*values[5]
  storageDoors.forEach((m,i)=>m.rotation.y=(i?1:-1)*Math.PI/2*values[6])
 }
 apply()
 function advance(dt){
  let changed=false
  values.forEach((v,i)=>{
   if(v===targets[i])return
   const step=i===1&&bathDoor.style==='bus'?dt/1.2:dt*1.8
   values[i]=v<targets[i]?Math.min(targets[i],v+step):Math.max(targets[i],v-step)
   changed=true
  })
  if(changed)apply()
  return changed
 }
 function blocks(x,z,r){
  if(layout.fittings.shelves.blocks(x,z,r)||bathDoor.blocks(x,z,r)||layout.fittings.wardrobe.blocks(x,z,r))return true
  for(const [pivot,dx,dz,len] of [[child,1,0,childDoor.width],[door,wcDoor.sign,0,door.userData.leaf]]){
   const p=pivot.position,t=pivot.rotation.y
   const u=dx*Math.cos(t)+dz*Math.sin(t),v=dz*Math.cos(t)-dx*Math.sin(t)
   const a=x-p.x*1000,b=z-p.z*1000,d=T.MathUtils.clamp(a*u+b*v,0,len)
   if(Math.hypot(a-u*d,b-v*d)<r+20)return true
  }
  return false
 }
 function animation(model){
  const d=model.getObjectByName(door.name)
  const openAngle=wcDoor.sign*Math.PI/2
  const turns=[openAngle,0,0,openAngle].flatMap(t=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),t).toArray())
  return new T.AnimationClip('主卧厕间及主卫门',-1,[
   new T.QuaternionKeyframeTrack(d.uuid+'.quaternion',[0,1.2,2.2,3.4],turns),
   bathDoor.track(model,[0,1.2,2.2,3.4])
  ])
 }
 return {values,targets,apply,advance,blocks,animation,wcPlan}
}
export function review(active,motion,preview,moved=false){
 const order=[15,16,17,0,1,2,3,4,5,25,12,13,6,8,9,10,11]
 const buttons=order.map(i=>active===1||[0,1,2,3,6].includes(i)?
  `<button data-focus="${i}">${views[i][0]}</button>`:'').join('')
 const moves=motion.actions.map(a=>`<button data-move="${a.id}">${a.label}</button>`).join('')
 const other=fixtures.filter(([id])=>id!=='hinge'&&id!=='storage'&&id!=='child'&&id!=='slider'&&id!=='wardrobe'&&id!=='guestWardrobe').map(([id,t])=>`<button data-door="${id}">${t}</button>`).join('')
 const eastButtons=ids=>ids.map(i=>`<button data-focus="${i}">${eastViews[i][0]}</button>`).join('')
 const east=active===2
 return `<div id="detail"><strong>${schemes[active]}</strong>
 <p class="sub">${east&&moved===2?'主卧北门封墙，西墙开隐形门。双冰箱沿餐厅南墙朝北，东侧贴墙。按现有拉手估算，东侧 A 柜可开约 83°。':east&&moved?'主卧北门封墙，西墙开隐形门。双冰箱沿餐厅东墙朝西，南侧贴墙。按现有拉手估算，南侧 B 柜可开约 83°。':east?'原主卫与衣帽间改为儿童房及主卧厕间。客卫、北阳台和厨房旁双冰箱保留。':!active?'原厨房双冰箱 · 原衣帽间与客卫':'主卧厕间设半高水箱墙、带灯置物格和到顶吊柜。主卫马桶中心距西墙 390 mm，洗烘旁下柜设两个电源位和上下水。'}</p>
 ${east?`<section class="doorCompare">
 <strong>岛台餐桌 · ${moved?'靠北墙纵放':'靠西墙横放'}</strong>
 <div class="choice">${eastButtons([50,51])}</div>
 <div class="pair"><button data-island="${compactLength}">收起 · ${compactLength}</button><button data-island="${fullLength}">展开 · ${fullLength}</button></div>
 <p class="sub">总长单位 mm · 浅色岩板，四人位。<br>${moved?'展开时请留意桌角与冰箱门的间距。':'冰箱侧的两把餐椅需收好再开门。'}</p>
 </section><section class="doorCompare">
 <strong>主卧入口与餐厅 · ${moved===2?'冰箱朝北':moved?'冰箱朝西':'原布局'}</strong>
 <div class="choice">${eastButtons(moved?[46,47,48]:[46])}${moved?'<button data-door="master"></button>':''}</div>
 <p class="sub">${moved?'门洞宽 910 mm，北铰内开，门板齐客厅墙面。开洞前须复核承重属性、门头及管线。':'点上方「冰箱朝西」或「冰箱朝北」可在同一视角对比。'}</p>
 </section><section class="doorCompare">
 <strong>东窗书桌与南侧单人床</strong>
 <div class="choice">${eastButtons([38,39,40,45,41])}<button data-door="child"></button></div>
 <p class="sub">五层到顶书柜背靠东墙，朝西。柜前桌深 290 mm，右侧桌面 1150 × 550 mm。隐形门与餐厅墙板齐平，向内贴北墙开启。</p>
 </section><section class="doorCompare">
 <strong>主卧厕间 · 895 × 1560 mm</strong>
 <div class="choice">${eastButtons([44,42,43])}<button data-door="hinge"></button></div>
 <p class="sub">复用衣帽间整套门，暂按洞宽 780 mm、右铰内开。门全开时盆沿至把手约 506 mm。保留原地面，墙排、固定支架及防水待核。改卧室前需核实上层用途与改造条件。</p>
 </section>`:active?`<section class="doorCompare">
 <strong>主卧厕间 · 内开门对比</strong>
 <div class="choice">
 <button data-wc-side="left">新版 · 左铰内开</button><button data-wc-side="right">原版 · 右铰内开</button>
 </div>
 <div class="choice">${[35,36,7,37].map(i=>`<button data-focus="${i}">${views[i][0]}</button>`).join('')}</div>
 <div class="choice"><button data-door="hinge"></button><button data-door="storage"></button></div>
 <p class="sub">从主卧看，左侧是小盆，右侧是马桶。左铰门全开时距小盆前沿约 206 mm，需核对盆柜抽屉行程。</p>
 </section>
 <section class="doorCompare">
 <strong>儿童房书架对比</strong>
 <div class="choice">${Object.entries(shelfStyles).map(([key,[label]])=>
  `<button data-shelf-style="${key}">${label}</button>`).join('')}</div>
 <div class="choice doorViews">${[29,30,31,32,33,14].map(i=>`<button data-focus="${i}">${views[i][0]}</button>`).join('')}</div>
 <p class="sub alternatives">${Object.entries(shelfStyles).map(([key,[,note]])=>
  `<span data-shelf-note="${key}">${note}</span>`).join('')}</p>
 </section>
 <section class="doorCompare">
 <strong>Poliform · Cover 风格衣柜</strong>
 <div class="choice">${[18,23,26,27].map(i=>`<button data-focus="${i}">${views[i][0]}</button>`).join('')}</div>
 <div class="choice"><button data-door="wardrobe"></button><button data-door="guestWardrobe"></button></div>
 <p class="sub">奶咖荔枝皮纹 · 哑光香槟金 · 柜内留空<br>主卧西墙、次卧西北角，各 2200 × 600 × 2500 mm</p>
 </section>
 <section class="doorCompare">
 <div class="grid"><strong>主卫门对比</strong><button data-door="slider"></button></div>
 <div class="choice">
 ${Object.entries(entries).map(([id,{title}])=>`<button data-bath-style="${id}">${title}</button>`).join('')}
 </div>
 <div class="choice railViews">
 ${[20,21,22,34].map(i=>`<button data-focus="${i}">${views[i][0]}</button>`).join('')}
 </div>
 <p class="sub alternatives">${Object.entries(entries).map(([id,{note}])=>`<span data-bath-note="${id}">${note}</span>`).join('')}</p>
 </section>
 <section class="doorCompare">
 <div class="grid"><strong>儿童房门对比</strong><button data-door="child"></button></div>
 <div class="choice">${[['wood','原木门 · '+bedroomDoor.leaf],['C','C 竖窗 · '+bedroomDoor.leaf]].map(([key,label])=>
  `<button data-child-style="${key}">${label}</button>`).join('')}
 </div>
 <div class="choice doorViews">
 ${[19,28,24].map(i=>`<button data-focus="${i}">${views[i][0]}</button>`).join('')}
 </div>
 <p class="sub">门墙齐厨房南墙 · 与主卧同宽 · 门洞 ${bedroomDoor.opening} mm<br><span class="alternatives"><span data-child-note="C">雾面长虹 200 × 1760 mm，离地 270 mm</span><span data-child-note="wood">浅橡木门 · 双面竖纹</span></span></p>
 </section>`:''}
 <div class="choice">${east?`<button data-focus="${moved?49:0}">冰箱正面</button><button data-focus="6">餐厅整墙</button>`:buttons}</div>
 <div class="grid"><h3>试开门</h3><button id="shut">全部关闭</button></div>
 <div class="pair">${active===1?other:''}${moves}</div>
 <p class="sub alternatives" id="operation"><span class="active">点击试开，再次点击关闭。</span><span>B 门拉手可能挡住拉篮，演示先收起相邻部件。</span></p>
 ${active===1?`<section>洗烘叠放（无侧板）· 宽 × 深 × 高（mm）<br>整组 ${machineSize}<br>净空 <b>${openingSize}</b><br>左右各留 ${sideGap}，顶留 ${clearance}，机后另留 ${serviceDepth}<br>白柜底 ${base} · 平顶 ${ceiling}</section><p class="sub">儿童房<span id="childArea"></span> · 桌高 750 · 床面高 450 mm。西北角原洗衣机排水竖井 150 × 150 mm，西窗左沿距西墙内侧约 100 mm，左侧约 50 mm 被遮挡。床尾与竖井饰面重叠 28 × 208 mm。施工前复核窗边防坠、结构及排水。</p>`:''}
 <button class="outline minor" id="showPlan">查看全屋平面图</button>
 <details ${preview?"open":""}><summary>本地 GLB 预览</summary><div id="options"><button id="other" hidden></button></div><input id="file" type="file" accept=".glb"></details></div>`
}
