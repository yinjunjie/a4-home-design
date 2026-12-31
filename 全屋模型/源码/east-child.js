import {closetLeaf,closetFrame} from './closet-door.js'
// 东窗书桌 B。与 plan-child-bare.py 共用墙身内角 (5525,2360)，单位 mm。
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {CUT,H,bedroomDoor} from './data.js'
import {counter} from './wet-fixtures.js'
import {buildIsland} from './island.js'

export const eastSheets=['主卫改儿童房 · 全屋布置','主卫改儿童房 · 东窗书桌','主卫改儿童房 · 主卧厕间']
export const layoutSheets=[eastSheets[0],'主卫改儿童房 · 改门移冰箱','主卫改儿童房 · 冰箱朝北']
export const northFridgeView=[4765,3340,4765,5325,1290,-.02,73]
// 东墙饰面 X=5365，主卧北墙餐厅侧饰面 Z=5925。柜背与南侧均贴墙。
// B 柜轴心距墙 2，拉手外凸 25，近端距轴 198。83° 时还剩约 1.3 mm。
export const movedFridges={face:4765,start:5925-1200,end:5925,bOpenDegrees:83,build({block}){
 block(this.face,this.start,600,this.end-this.start)
}}
// 朝北时，柜面局部原点在东端，A 柜铰链靠东墙。
export const northFridges={face:5365,start:5925-600,width:1200,rotation:Math.PI,aOpenDegrees:83,build({block}){
 block(this.face-this.width,this.start,this.width,600)
}}
const masterStart=6180+80,masterEnd=masterStart+bedroomDoor.opening
export const childDoors={
 hidden:{name:'隐形门',size:'730 × 2136 × 38',note:'北铰内开，餐厅侧与墙板齐平。双面指槽，开启至 90°。'},
 wood:{name:'普通门',size:'730 × 2136 × 42',note:'北铰内开。沿用主卧木饰面、木门套和黑色执手，适配原 800 mm 门洞。'},
 ghost:{name:'幽灵门',size:'860 × 2210 × 38',note:'餐厅侧向南滑 810 mm，轨道藏在门背。墙面留缝和五金尺寸待复核。'}
}
export const eastViews={
 52:['房内看门',6,[6730,3360,5470,2900,1230,-.06,104]],
 53:['门口俯视'],
 50:['岛台近景',1,[5070,5760,3100,4550,1430,-.47,63]],
 51:['岛台俯视'],
 46:['门位与冰箱俯视'],47:['主卧隐形门',0,[1620,6890,4020,6760,1320,-.04,63]],
 48:['主卧内看门',4,[6490,7970,4230,6620,1420,-.10,66]],
 49:['移位后冰箱',1,[2440,5200,4765,5325,1310,-.025,66]],
 38:['局部俯视'],39:['餐厅看门',1,[3735,3745,5365,3170,1170,-.02,94]],
 40:['东窗书桌',6,[5770,3730,7550,3110,1300,-.24,72]],
 41:['床尾看床',6,[6170,2670,6410,5730,1430,-.33,72]],
 42:['主卧看门',4,[7300,8040,7480,5990,1270,-.10,71]],
 43:['厕间内景',5,[7500,5810,7430,4620,1430,-.53,90]],
 44:['厕间俯视'],45:['到顶书柜',6,[5880,3280,7800,2650,1600,.065,72]]
}
export function eastLayout({walls,floors,spaces,measures},moved){
 spaces[1].view=moved?[2450,5750,3650,3570,1500,-.46,63]:eastViews[50][2]
 if(moved){
  walls[14]=[...walls[14].slice(0,5),[]]
  walls[15]=['z',4050,4270,6180,9800,[[masterStart,masterEnd,0,2260,'门','主卧隐形门']]]
  spaces[1].note=(moved===2?'双冰箱东侧贴墙，柜门朝北。':'双冰箱南侧贴墙，柜门朝西。')+'柜体合计宽 1200，深 600 mm。'
  spaces[4].note='北侧原门洞封墙，西侧改北铰内开隐形门。墙体属性、暗管和门头需复核。'
  measures.push([4050,masterStart,4050,masterEnd],moved===2?[4165,5625,5365,5625]:[5065,movedFridges.start,5065,movedFridges.end])
 }
 spaces[1].note+=moved?'岛台靠厨房南墙，餐桌向南伸。':'岛台靠西墙，餐桌向东伸。'
 spaces[5]={name:'主卧厕间',size:'895 × 1560',area:'约 1.40 ㎡',view:eastViews[43][2],photos:[],
  note:'整套复用原衣帽间门，右铰内开。壁挂马桶背靠竖井，西墙挂迷你盆。墙排、支架和防水条件待核实。'}
 spaces[6]={name:'儿童房',size:'北段 2450 · 南段 1405 · 进深 3700',area:'约 6.99 ㎡',view:eastViews[40][2],photos:['主卫'],
  note:'原主卫与衣帽间合并。桌面左端的到顶书柜背靠东墙，开口朝西，西侧门通往餐厅，床头朝南，从床尾上下床。实景为改造前。'}
 floors[5]=[7055,4420,7950,5980,5,'oak']
 floors[6]=[5525,2360,7975,4070,6,'oak']
 floors.push([5525,4070,6930,6060,6,'oak'])
 // 只替换原双卫间墙以南。北侧客卫、家政阳台与精装共用。
 walls[8]=['z',5400,5550,1200,2120,[[1240,2050,0,2200,'门','客卫']]]
 walls[9]=['x',2120,2360,5400,7920,[]]
 walls[10]=['z',7920,8160,0,2360,[]]
 walls[11]=['z',6930,7055,4070,6060,[]]
 walls[12]=['z',5400,5525,2360,6060,[[2480,3280,0,2200,'门','儿童房']]]
 walls[13]=['x',5980,6180,7055,7950,[[7082,7862,0,2200,'门','主卧厕间']]]
 // 竖井保留原位，补齐隔墙西移后留下的 80 mm 空隙。
 walls.push(['x',4070,4420,7055,7135,[]],['z',7975,8160,2360,4420,[[3030,4010,900,2260,'窗','儿童房东侧窗']]],
  ['z',7950,8160,4420,6180,[]],['z',7920,8160,6180,9770,[]],
  ['x',6060,6180,5400,7055,[]])
 measures[6]=[7055,5370,7950,5370]
 measures[7]=[5525,3380,7975,3380]
 measures.push([5525,5370,6930,5370],[5680,2360,5680,6060],[7800,4420,7800,5980])
}

export function buildEast(api,caps,moved){
 const {box,block,add,group,round,layers}=api
 function soft(x,z,w,d,y,h,key,r,name){
  return add(new RoundedBoxGeometry(w/1000,h/1000,d/1000,4,r/1000),key,x+w/2,y+h/2,z+d/2,name)
 }
 group('儿童房 · 睡眠区')
 block(5710,4040,1200,2000)
 box(5760,4090,1100,1900,0,210,'wood','床台内收底座')
 soft(5710,4040,1200,2000,190,150,'maple',24,'主卫改儿童房 · 床台')
 soft(5710,6000,1200,40,340,580,'maple',20,'床头板')
 soft(5730,5928,1160,72,454,440,'sage',34,'床头软包')
 soft(5720,4050,1180,1940,340,135,'white',42,'床垫')
 soft(5730,4045,1160,1390,443,108,'sage',53,'棉被')
 soft(5727,5310,1166,162,530,51,'paper',25,'翻边')
 for(let i=0;i<3;i++)soft(5765,4180+29*i,1090,10,550,3,'paper',1,'被面织带')
 soft(5890,5510,840,380,475,165,'white',80,'枕头')
 group('儿童房 · 东窗书桌')
 block(7405,2370,550,1700)
 box(7405,2370,550,1700,718,32,'maple','主卫改儿童房 · 连续桌面')
 for(const z of [2380,4032])box(7425,z,515,28,0,718,'maple','落地桌腿')
 box(7900,2408,25,1624,583,135,'maple','桌后横撑')
 // 书柜背贴东墙，南端到窗洞留 110 mm。只在柜底补齐桌后 20 mm 缝隙。
 box(7955,2370,20,550,718,32,'maple','主卫改儿童房 · 柜底补板')
 const base=750,th=18,levels=Array.from({length:6},(_,i)=>base+Math.round((H-base-th)*i/5))
 box(7959,2370,16,550,base,H-base,'maple','主卫改儿童房 · 书柜背板')
 for(const z of [2370,2902])box(7695,z,264,th,base,H-base,'maple','书柜侧板')
 for(const y of levels)box(7695,2388,264,514,y,th,'maple','书柜层板')
 for(const [index,count] of [11,8,6,9].entries()){
  const y=levels[index]+th
  for(let i=0;i<count;i++){
   const h=200+(i*37+y)%90,z=2405+i*34,key=['sage','paper','indigo','clay','oat'][i%5]
   box(7737,z,198,32,y,h,key,'书脊')
   box(7736,z+3,1,26,y+h-52,4,'white','书签')
  }
 }
 for(let i=0;i<3;i++)box(7725,2745,212,139,levels[1]+th+i*30,28,['sage','paper','clay'][i],'平放书籍')
 for(const [z,index,key] of [[2655,2,'sage'],[2409,4,'oat'],[2655,4,'paper']]){
  const y=levels[index]+th
  soft(7723,z,224,222,y,188,key,6,'收纳盒')
  soft(7720,z-3,230,228,y+188,18,key,4,'收纳盒盖')
  box(7720,z+81,3,60,y+114,14,'trim','收纳盒拉环')
 }
 round(7855,3026,750,75,14,'brass').name='主卫改儿童房 · 台灯底座'
 round(7855,3026,764,8,359,'brass')
 round(7755,3026,1123,8,216,'brass','x')
 round(7655,3026,1027,40,96,'sage','y',83)
 round(7655,3026,1025,75,3,'light')
 box(7530,3830,242,174,750,15,'clay','笔记本')
 box(7532,3833,237,168,765,7,'paper','内页')
 round(7670,3900,777,5,155,'indigo','x')
 block(6925,3000,440,440)
 for(const x of [6960,7325])for(const z of [3040,3400])round(x,z,0,19,418,'wood','y',14)
 soft(6925,3000,440,440,402,67,'sage',32,'主卫改儿童房 · 座椅')
 for(const z of [3045,3395])round(6952,z,455,13,335,'wood')
 soft(6925,3000,60,440,634,200,'sage',28,'椅背')
 group('主卧厕间 · 洁具')
 block(7055,4420,895,200)
 box(7055,4420,895,200,0,1175,'wcStone','主卫改儿童房 · 隐蔽水箱墙')
 box(7055,4420,895,200,1175,25,'wcTop','水箱台面')
 box(7382.5,4620,240,6,925,150,'wcMetal','冲水面板')
 for(const [x,r] of [[7455,38],[7550,26]])round(x,4630,1000,r,9,'wcButton','z')
 const cx=7502.5
 block(cx-180,4620,360,480)
 soft(cx-176,4620,352,270,151,239,'white',42,'壁挂座便器 · 挂墙端')
 const bowl=round(cx,4860,125,178,265,'white','y',112)
 bowl.scale.z=1.32
 // D 形座圈与盖板，前端圆弧与下方陶瓷盆体相接。
 const seat=new T.Shape()
 seat.moveTo(-.175,-.005);seat.lineTo(.175,-.005);seat.lineTo(.175,-.300)
 seat.absarc(0,-.300,.175,0,-Math.PI,true);seat.closePath()
 for(const [y,key,name] of [[389,'basin','座圈'],[421,'quartz','盖板']]){
  const geom=new T.ExtrudeGeometry(seat,{depth:.022,bevelThickness:.005,bevelSize:.005,bevelSegments:4,curveSegments:24})
  add(geom.rotateX(-Math.PI/2),key,cx,y+5,4620,'壁挂马桶 · '+name)
 }
 block(7055,5160,170,320)
 counter(api,7055,5160,170,320,840,112,'white','主卧厕间 · 迷你台盆',[[16,72,138,230,96,'basin']])
 round(7140,5197,840,19,125,'chrome')
 round(7140,5240,954,11,95,'chrome','z')
 round(7140,5281,930,11,24,'chrome')
 round(7140,5347,590,17,138,'chrome')
 round(7098,5347,606,17,85,'chrome','x')
 box(7055,5150,14,340,1030,805,'wcMetal','小盆镜框')
 const mirror=box(7069+2.5-163,5320-2.5,326,5,1037,791,'mirror','小盆镜面')
 mirror.rotation.y=Math.PI/2
 group('顶面')
 for(const [x,z] of [[6540,3430],[6320,5120],[7500,5320]]){
  round(x,z,2682,83,18,'white')
  round(x,z,2679,72,3,'light')
 }
 group('门窗')
 // 门洞 2480–3280，框内宽 736 mm。隐形门外表面与餐厅墙板同在 X=5365。
 for(const z of [2480,3248]){
  box(5389,z,136,32,0,2151,'oat','主卫改儿童房 · 暗框')
  block(5389,z,136,32,false)
 }
 box(5389,2480,136,800,2151,49,'oat','主卫改儿童房 · 暗框门楣')
 function leaf(name,x,z,length,sign,flush=false,height=2136,style='hidden'){
  const sliding=style==='ghost',wood=style==='wood'
  const depth=wood?42:flush?38:40
  const pivot=new T.Group()
  pivot.name=name+' · 门轴'
  pivot.position.set(x/1000,0,z/1000)
  layers['门窗'].add(pivot)
  const attach=m=>{pivot.add(m);return m}
  if(wood){
   // 原主卧木门的 42 厚木饰面、黑色圆座把手及三只合页。门轴靠儿童房侧。
   attach(box(0,0,length,42,12,height,'veneer','儿童房 · 内开木门'))
   for(const side of [-1,1]){
    const face=side<0?0:42
    for(const y of [900,1000])attach(round(length-85,face+side*14,y,27,28,'black','z')).name='普通门 · 黑色圆座'
    attach(box(length-225,side<0?-48:65,149,25,988,19,'black','普通门 · 执手'))
   }
   for(const y of [210,1070,1840])attach(round(2,-6,y,5,110,'black')).name='普通门 · 合页'
  }else if(flush){
   // 本地 X 沿门扇，Z 指向餐厅。双面指槽共用中间背板，不凸出完成面。
   const shape=new T.Shape()
   shape.moveTo(0,0);shape.lineTo(length,0);shape.lineTo(length,height);shape.lineTo(0,height)
   if(sliding){
    // 全开后面拉手已贴墙，门扇前缘留出侧拉槽，房内可从门口勾回。
    shape.lineTo(0,1098);shape.lineTo(18,1098);shape.lineTo(18,918);shape.lineTo(0,918)
   }
   shape.closePath()
   const slot=new T.Path(),u=sliding?72:length-85
   slot.moveTo(u,918);slot.lineTo(u,1098);slot.lineTo(u+20,1098);slot.lineTo(u+20,918);slot.closePath()
   shape.holes.push(slot)
   const panel=new T.ExtrudeGeometry(shape,{depth:38,bevelEnabled:false})
   panel.scale(.001,.001,.001)
   attach(add(panel,'oat',0,12,0,name==='主卧'?'主卧 · 隐形门':'主卫改儿童房 · '+childDoors[style].name))
   attach(box(u,17,20,4,930,180,'trim',childDoors[style].name+' · 指槽内衬'))
   for(const v of [1,32])attach(box(u+17,v,3,5,930,180,'brass',childDoors[style].name+' · 扣边'))
   if(sliding){
    // 轨道随门移动。两端限位均让固定导向座落在门背，餐厅面没有外露吊轨。
    for(const [u,y,h] of [[0,12,918],[0,1110,1112],[855,12,height]]){
     attach(box(u,38,5,1,y,h,'trim','幽灵门 · 窄封边'))
    }
    for(const y of [12,2217])attach(box(5,38,850,1,y,5,'trim','幽灵门 · 横封边'))
    attach(box(0,1,18,4,930,180,'brass','幽灵门 · 侧拉槽内扣'))
    attach(box(0,33,18,4,930,180,'brass','幽灵门 · 侧拉槽外扣'))
    attach(box(16,5,2,28,930,180,'trim','幽灵门 · 侧拉槽底板'))
    attach(box(6,-6,848,6,2156,32,'trim','幽灵门 · 背轨'))
    attach(box(6,-5,848,5,35,12,'trim','幽灵门 · 下导槽'))
    for(const u of [38,822])attach(round(u,19,12,12,18,'black','z')).name='幽灵门 · 底轮'
   }
  }else{
   pivot.userData={side:'right',opening:780,leaf:length}
   closetLeaf(pivot,(_,label,x,y,z,w,h,d,key)=>attach(box(x-w/2,z-d/2,w,d,y-h/2,h,key,label)))
  }
  const cut=new T.Group()
  cut.position.copy(pivot.position)
  const top=new T.Mesh(new T.BoxGeometry(length/1000,.004,depth/1000),new T.MeshBasicMaterial({color:wood?0xb3997b:flush?0xc5bbae:0x987252}))
  top.position.set(sign*length/2000,(CUT+2)/1000,depth/2000)
  cut.add(top);caps.add(cut)
  return {pivot,cut,length,sign,flush,depth,wood,sliding}
 }
 // 780 洞口，左右门框各 35，门缝各 3。包墙深 200 暂按原门细模试排。
 closetFrame(box,7082,5980)
 box(7082,5980,780,200,2160,40,'door','原衣帽间 · 上门框')
 for(const [x,z,w,d] of [[7082,5980,35,200],[7827,5980,35,200],[7058,6179,59,34],[7827,6179,59,34]]){
  block(x,z,w,d,false)
  caps.add(box(x,z,w,d,CUT-2,3,'wood'))
 }
 for(const y of [210,1110,1920])round(7824,5979,y,8,79,'brass').name='厕间门合页'
 const variants={
  hidden:leaf('儿童房',5403,2515,730,1,true),
  wood:leaf('儿童房普通门',5525,2515,730,1,true,2136,'wood'),
  ghost:leaf('儿童房幽灵门',5353,2450,860,1,true,2210,'ghost')
 }
 for(const [key,door] of Object.entries(variants)){
  const frame=new T.Group()
  frame.name='儿童房 · '+childDoors[key].name+'组件'
  frame.userData.childDoor=key
  layers['门窗'].add(frame)
  frame.add(door.pivot)
  door.frame=frame
 }
 // 门套压住原框边，外侧和房内各凸出 12，开口净宽仍为 736。
 for(const x of [5353,5525]){
  for(const z of [2467,3248])variants.wood.frame.add(box(x,z,12,45,0,2151,'wood','普通门 · 门套线'))
  variants.wood.frame.add(box(x,2467,12,826,2151,45,'wood','普通门 · 上门套'))
 }
 for(const z of [2512,3247])variants.wood.frame.add(box(5365,z,160,1,0,2151,'door','普通门 · 框内收口'))
 variants.ghost.frame.add(box(5359,3268,6,34,2156,32,'steel','幽灵门 · 固定导向座'))
 variants.ghost.frame.add(box(5358,3268,7,34,35,12,'steel','幽灵门 · 下导向座'))
 const fittings={wc:leaf('主卧厕间',7824,5980,704,-1),variants}
 if(moved){
  // 客厅饰面 X=4020，轴在门板内缘。框宽 37，净缝每侧 4.5。
  for(const z of [masterStart,masterEnd-37]){
   box(4044,z,226,37,0,2214,'oat','主卧 · 隐藏门框')
   block(4044,z,226,37,false)
  }
  box(4044,masterStart,226,910,2214,46,'oat','主卧 · 暗框门楣')
  fittings.master=leaf('主卧',4058,masterStart+(bedroomDoor.opening-bedroomDoor.leaf)/2,bedroomDoor.leaf,1,true,2198)
 }
 fittings.island=buildIsland(api.home,moved)
 return fittings
}

export function eastDoors({wc,variants,master}){
 let style='hidden'
 const leaves=[[wc,0],[variants.hidden,2]]
 const values=[1,0,1]
 if(master){leaves.push([master,3]);values.push(1)}
 const targets=values.slice()
 const angle=(i,t)=>-(i===0?t:1-t)*Math.PI/2
 const slideZ=t=>2.450+.810*t
 function apply(){
  for(const [{pivot,cut,sliding},i] of leaves){
   cut.rotation.y=pivot.rotation.y=sliding?-Math.PI/2:angle(i,values[i])
   if(sliding)cut.position.z=pivot.position.z=slideZ(values[i])
  }
 }
 function select(key){
  if(!Object.hasOwn(variants,key))return
  style=key
  for(const [name,{frame,cut}] of Object.entries(variants))frame.visible=cut.visible=name===key
  leaves[1][0]=variants[key]
  apply()
 }
 select(style)
 function advance(dt){
  let changed=false
  for(const [,i] of leaves){
   const diff=targets[i]-values[i]
   if(diff){values[i]+=Math.sign(diff)*Math.min(Math.abs(diff),dt*1.8);changed=true}
  }
  if(changed)apply()
  return changed
 }
 function blocks(x,z,r){
  return leaves.some(([{pivot,sign,length,flush,depth,wood}])=>{
   if(wood&&[2467,3248].some(a=>Math.hypot(x-T.MathUtils.clamp(x,5353,5537),z-T.MathUtils.clamp(z,a,a+45))<=r))return true
   const dx=x-pivot.position.x*1000,dz=z-pivot.position.z*1000,t=pivot.rotation.y
   const u=sign*(dx*Math.cos(t)-dz*Math.sin(t)),v=dx*Math.sin(t)+dz*Math.cos(t)
   if(flush)return Math.hypot(u-T.MathUtils.clamp(u,0,length),v-T.MathUtils.clamp(v,0,depth))<=r||
    (wood&&Math.hypot(u-T.MathUtils.clamp(u,505,672),v-T.MathUtils.clamp(v,-48,90))<=r)
   // 原门本体位于门轴后 0..40，双侧拉手相对轴线为 -53..93。
   return Math.hypot(u-T.MathUtils.clamp(u,0,length),v-T.MathUtils.clamp(v,0,40))<=r||
    Math.hypot(u-T.MathUtils.clamp(u,509,635),v-T.MathUtils.clamp(v,-53,93))<=r
  })
 }
 function animation(model){
  return new T.AnimationClip(master?'儿童房、主卧与厕间门':'儿童房与主卧厕间门',-1,leaves.map(([{pivot,sliding},i])=>{
   if(sliding)return new T.VectorKeyframeTrack(model.getObjectByName(pivot.name).uuid+'.position',[0,1.2,2.2,3.4],
    [1,0,0,1].flatMap(t=>[pivot.position.x,0,slideZ(t)]))
   const turns=[1,0,0,1].flatMap(t=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle(i,t)).toArray())
   return new T.QuaternionKeyframeTrack(model.getObjectByName(pivot.name).uuid+'.quaternion',[0,1.2,2.2,3.4],turns)
  }))
 }
 function prune(model){
  for(const {frame} of Object.values(variants))if(!frame.visible)model.getObjectByName(frame.name).removeFromParent()
 }
 return {values,targets,apply,advance,blocks,animation,select,prune,get style(){return style}}
}
