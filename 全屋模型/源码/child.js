import {maps} from './finish.js'
import {H,bedroomDoor} from './data.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// 竖井沿原中心线 X=6370 对称缩窄，北边贴墙。床按平面图试摆，保留已标出的干涉。
// 西北角原洗衣机排水竖井单独保留。西窗从西墙内侧量，窗宽仍沿用原估值。
export const drainShaft=[4270,0,150,150]
const [west,,drainWidth,drainDepth]=drainShaft
export const drainRight=west+drainWidth
const windowLeft=west+100
export const childShaft=[6010,0,720,310]
const [shaftX,,shaftWidth,shaftDepth]=childShaft
const finish=18, left=shaftX-finish, right=shaftX+shaftWidth+finish, front=shaftDepth+finish
const deskWidth=left-4270, bedX=6720, shelfWidth=bedX-left, shelfDepth=600-front

const openingLeft=4835-bedroomDoor.opening/2, openingRight=openingLeft+bedroomDoor.opening
const leafWidth=bedroomDoor.leaf, hingeX=Math.floor(4835-leafWidth/2)

// 墙体南面与厨房南墙齐平。门扇厚 38，距转轴 1，关闭时外表面也落在 Z=2600。
const wallZ=2500, hingeZ=2561

// 与分层 SVG 共用原点，北窗内沿 Z=0。保留房间 0–9 的编号，合并原房间 8、10、11。
export function childLayout({walls,floors,spaces,measures}){
 spaces[8]={name:'儿童房',area:'约 7.92 ㎡',size:'3650 × 2120 + 入口 1130 × 380',view:[4930,1950,6170,590,1340,-.13,82],
  photos:[],note:'西北角原洗衣机排水竖井 150 × 150 mm，西窗洞左沿距西墙内侧约 100 mm。两段浅橡木护墙板接至窗台，南墙床头配浅绿软靠。床尾与竖井饰面重叠 28 × 208 mm。'}
 spaces.length=10
 spaces[1].photos=[...spaces[1].photos,'餐厅向北阳台视角']
 spaces[5].view=[6700,5540,7100,4720,1320,-.24,90]
 spaces[6].view=[6370,3470,6760,2440,1430,-.25,94]
 const [kitchen,win,east]=walls[0][5]
 walls[0]=[...walls[0].slice(0,5),[kitchen,
  [windowLeft,windowLeft+win[1]-win[0],...win.slice(2,5),'儿童房西窗'],
  [...east.slice(0,5),'儿童房东窗']]]
 walls[6]=['x',wallZ,wallZ+100,4270,5400,[[openingLeft,openingRight,0,2200,'门','儿童房']]]
 walls[7]=['z',5400,5550,2120,2370,[]]
 walls[8]=['z',5400,5550,2370,4530,[walls[8][5].at(-1)]]
 floors[8]=[4270,0,7920,2120,8,'oak']
 floors[9]=[4270,2120,5400,wallZ,8,'oak']
 floors.splice(11,2)
 measures[9]=[4270,1260,7920,1260]
 measures[11]=[6510,0,6510,2120]
 measures[12]=[openingLeft,wallZ+60,openingRight,wallZ+60]
}

function verticalGrain(m){
 const {uv}=m.geometry.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i))
}

// 一张重复的小贴图表现孔壁阴影及下沿亮边，避免为每个孔单独增加网格。
function pegHoles(panel,width,height,thickness=finish){
 const pitch=32,diameter=8,cols=Math.floor(width/pitch),rows=Math.floor(height/pitch)
 const c=document.createElement('canvas')
 c.width=c.height=128
 const ctx=c.getContext('2d'),r=diameter/2*c.width/pitch
 const shade=ctx.createLinearGradient(0,64-r,0,64+r)
 shade.addColorStop(0,'#291910')
 shade.addColorStop(.65,'#513322')
 shade.addColorStop(1,'#94623a')
 ctx.beginPath();ctx.arc(64,64,r,0,Math.PI*2)
 ctx.shadowColor='#ffe4bd';ctx.shadowOffsetY=3;ctx.shadowBlur=1
 ctx.fillStyle=shade;ctx.fill()
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(cols,rows)
 const holes=new T.Mesh(new T.PlaneGeometry(cols*pitch/1000,rows*pitch/1000),
  new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 holes.name='洞洞板 · 圆孔'
 holes.rotation.y=-Math.PI/2
 holes.position.x=-thickness/2000
 panel.add(holes)
}

const whitePegBottom=770
export const whitePegHeight=H-whitePegBottom

// 六版共用窗间下柜和床。子组随所属图层剖切。
export const shelfStyles={
 base:['原版 · 通宽洞洞板','浅橡木洞洞板宽 600 mm，从桌面连续到顶。'],
 A:['A · 暖白竖井','暖白竖井配到顶白色洞洞板，保留 272 mm 深的整块书架侧板。'],
 B:['B · 局部侧板','后侧保留 100 mm，前侧敞开 172 mm。圆角层板配金属书挡，承重待核。'],
 D:['D · 左墙书架','书架从排水竖井南侧起排，沿墙宽 450 mm，桌面余宽约 1462 mm。需核对开窗。'],
 E:['E · 西墙悬空书架','四层双列，底高 800 mm。距打开的门扇约 154 mm，须核实墙体承重与锚固。'],
 F:['F · 南墙矮书柜','三层，高 1050 mm。床侧留 520 mm，须复核床下抽屉行程，柜体固定防倾倒。']
}

function buildShelves({box,round,add,group,layers}){
 const wood='maple',sets=[]
 function parts(layer,keys,name,make){
  group(layer)
  const root=layers[layer],first=root.children.length
  make()
  const g=new T.Group()
  g.name=name
  g.userData.shelfStyles=keys
  g.add(...root.children.slice(first))
  root.add(g)
  sets.push(g)
 }
 const variants=['A','B','D','E','F'],center=['base','A','B']
 parts('饰面',['base'],'原版 · 竖井包板',()=>{
  box(right-finish,0,finish,shaftDepth,0,H,wood,'竖井东饰面')
  box(shaftX,shaftDepth,right-shaftX,finish,0,H,wood,'竖井可拆饰面')
  const board=box(left,0,finish,front+shelfDepth,750,H-750,wood,'书桌侧洞洞板')
  pegHoles(board,front+shelfDepth,H-750)
 })
 parts('饰面',variants,'暖白竖井与局部洞洞板',()=>{
  box(right-finish,0,finish,shaftDepth,0,H,'plaster','竖井东侧暖白饰面')
  box(shaftX,shaftDepth,right-shaftX,finish,0,H,'plaster','竖井暖白可拆饰面')
  box(left,0,finish,front,750,H-750,'plaster','竖井西侧暖白饰面')
  // 孔阵列按米绘制，使用实际几何尺寸，避免继承单位方盒的缩放。
  const peg=add(new T.BoxGeometry(.011,whitePegHeight/1000,.304),'white',left-5.5,whitePegBottom+whitePegHeight/2,161,'局部洞洞板')
  pegHoles(peg,304,whitePegHeight,11)
  for(const y of [930,1314])for(const z of [65,257])round(left-30,z,y,7,40,wood,'x')
  box(left-97,46,86,226,1321,13,wood,'洞洞板小托架')
  box(left-60,83,12,141,1334,164,'sage','洞洞板画卡')
  box(left-70,113,10,112,1334,144,'paper','洞洞板画卡')
 })
 function lamp(x){
  const z=260 // 底座后缘离竖井南面 25 mm
  round(x,z,750,85,16,'sage').name='台灯底座'
  round(x,z,766,9,357,'brass')
  round(x+100,z,1122,9,210,'brass','x')
  round(x+200,z,1025,46,103,'sage','y',95)
  round(x+200,z,1023,90,5,'light')
 }
 parts('儿童房 · 书桌',[...center,'E','F'],'窗边台灯',()=>lamp(4460))
 parts('儿童房 · 书桌',['D'],'左墙书架旁台灯',()=>lamp(4710))

 const layer='儿童房 · 开放书架',inner=left+finish,clearWidth=shelfWidth-2*finish
 const pitch=(H-750)/6,back=9
 function rows(make){
  for(let i=0;i<6;i++)make(750+i*pitch,i)
 }
 // D 版书脊朝东，沿 Z 排列。保留原方案书本的位置和配色。
 function books(y,row,west=false){
  function piece(x,z,w,d,h,t,key,name){
   if(west)box(4530+z-600,582-x-w,d,w,h,t,key,name)
   else box(inner+x,z,w,d,h,t,key,name)
  }
  const x=west?[24,145,46,62,26,175][row]:[18,332,54,280,32,362][row]
  upright(piece,y,row,x,[10,7,8,10,9,6][row],558)
  if(!west&&(row===0||row===3)){
   const stackX=row===0?450:24
   for(let i=0;i<3;i++)piece(stackX+i*6,365,196,208,y+i*28,28,colors[i+1],'平放书本')
  }
 }
 const colors=['indigo','paper','clay','sage','oat','wood']
 function upright(piece,y,row,x,count,edge){
  for(let i=0;i<count;i++){
   const w=20+(i*11+row*5)%19,h=175+(i*31+row*17)%104
   const z=edge+(i*13+row*7)%27
   const color=colors[(row*3+i)%colors.length]
   piece(x,z-184,w,184,y,h,color,'书脊')
   piece(x+2,z-181,w-4,173,y+h,1,'paper','书页')
   piece(x+3,z,w-6,1,y+h-44,7,color==='paper'?'trim':'paper','书脊标记')
   x+=w+2
  }
 }
 parts(layer,center,'窗间书架 · 共用',()=>{
  box(bedX-finish,front,finish,shelfDepth,750,H-750,wood,'书架侧板')
  box(inner,front,clearWidth,back,750,H-750,wood,'书架背板')
  rows((y,i)=>books(y,i))
 })
 parts(layer,['base','A'],'窗间书架 · 直角层板',()=>{
  rows(y=>box(inner,front+back,clearWidth,shelfDepth-back,y+pitch-finish,finish,wood,'开放书架层板'))
 })
 parts(layer,['A'],'A · 整侧板',()=>box(left,front,finish,shelfDepth,750,H-750,wood,'书架西侧板'))
 parts(layer,['B'],'B · 局部侧板',()=>{
  const retained=100
  box(left,front,finish,retained,750,H-750,wood,'书架局部侧板')
  // 水平轮廓沿书桌侧绕开短板，外角 R50。用米制 UV 接续原浅橡木纹理。
  const shape=new T.Shape(),w=(shelfWidth-finish)/1000,d=shelfDepth/1000,r=.05
  shape.moveTo(finish/1000,-back/1000)
  shape.lineTo(w,-back/1000);shape.lineTo(w,-d);shape.lineTo(r,-d)
  shape.absarc(r,r-d,r,-Math.PI/2,-Math.PI,true)
  shape.lineTo(0,-retained/1000);shape.lineTo(finish/1000,-retained/1000)
  shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth:finish/1000,bevelEnabled:false,curveSegments:12})
  geo.rotateX(-Math.PI/2)
  const {uv,position:p,normal:n}=geo.attributes
  for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.7?p.getZ(i):p.getX(i))*1000/maps[wood],(n.getY(i)?p.getZ(i):p.getY(i))*1000/maps[wood])
  rows(y=>{
   add(geo,wood,left,y+pitch-finish,front,'圆角书架层板')
   for(const z of [394,518])round(left+27,z,y,4,108,'brass').name='书挡立杆'
   round(left+27,456,y+108,4,124,'brass','z').name='书挡横杆'
  })
 })
 parts(layer,['D'],'D · 左墙书架',()=>{
  // 北端齐排水竖井南面，前沿仍齐桌沿。
  box(west,drainDepth,back,600-drainDepth,750,H-750,wood,'左墙书架背板')
  for(const z of [drainDepth,600-finish])box(west+back,z,260-back,finish,750,H-750,wood,'左墙书架侧板')
  rows((y,i)=>{
   box(west+back,drainDepth+finish,260-back,600-drainDepth-2*finish,y+pitch-finish,finish,wood,'左墙书架层板')
   books(y,i,true)
  })
 })
 // E、F 以柜背为起点，u 沿墙，v 朝开口。碰撞范围随方案一起切换。
 const cabinets={
  E:{x:4270,z:680,width:900,bottom:800,top:2100,levels:4,west:true},
  F:{x:5440,z:1880,width:760,bottom:42,top:1050,levels:3,west:false}
 }
 const depth=240
 for(const [key,{x,z,width,bottom,top,levels,west}] of Object.entries(cabinets)){
  parts(layer,[key],shelfStyles[key][0],()=>{
   const prefix=west?'西墙悬架':'南墙矮柜'
   function piece(u,v,w,d,y,h,material,name){
    if(west)return box(x+v,z+u,d,w,y,h,material,name)
    return box(x+u,z+depth-v-d,w,d,y,h,material,name)
   }
   if(!west)piece(15,15,width-30,depth-40,0,bottom,wood,prefix+'底座')
   piece(0,0,width,back,bottom,top-bottom,'white',prefix+'背板')
   for(const u of [0,width-finish])piece(u,back,finish,depth-back,bottom,top-bottom,wood,prefix+'侧板')
   const step=(top-bottom-finish)/levels
   for(let i=0;i<=levels;i++){
    const y=bottom+step*i
    piece(finish,back,width-2*finish,depth-back,y,finish,wood,prefix+(i===levels?'顶板':'层板'))
    if(i===levels)break
    if(west)piece((width-finish)/2,back,finish,depth-back,y+finish,step-finish,wood,prefix+'中隔板')
    const base=y+finish
    upright(piece,base,i,32+i%2*64,8+i%3,210)
    const start=width/2+38
    if(i%2)upright(piece,base,i+2,start,8,210)
    else{
     for(let j=0;j<4;j++)piece(start+5*j,34,216,182,base+28*j,28,colors[(i+j+2)%colors.length],'平放书本')
     if(west)upright(piece,base,i+1,width-147,3,210)
    }
   }
   if(!west){
    for(let i=0;i<3;i++)piece(108+i*7,32,225,170,top+i*28,28,colors[3-i],'柜顶绘本')
    round(x+600,2000,top,58,88,'sage','y',48)
    for(const [dx,h] of [[-29,106],[2,142],[30,84]]){
     const leaf=add(new T.SphereGeometry(1,12,8),'sage',x+600+dx,top+80+h/2,2000,'矮柜绿植')
     leaf.scale.set(.019,h/1800,.023)
     leaf.rotation.z=-dx*.012
    }
    box(5630,2098,370,22,1340,428,wood,'矮柜上方画框')
    box(5642,2094,346,4,1352,404,'paper','画芯')
    for(const [cx,cy,r,color] of [[5815,1610,73,'oat'],[5765,1485,56,'sage'],[5870,1460,42,'indigo']]){
     round(cx,2092,cy,r,4,color,'z').name='装饰画色块'
    }
   }
  })
 }
 function blocks(px,pz,r){
  const cabinet=cabinets[style]
  if(!cabinet)return false
  const {x,z,west,width}=cabinet
  return px>x-r&&px<x+(west?depth:width)+r&&pz>z-r&&pz<z+(west?width:depth)+r
 }
 let style
 function select(key){
  if(!Object.hasOwn(shelfStyles,key))throw Error('未知儿童房书架方案')
  style=key
  for(const g of sets)g.visible=g.userData.shelfStyles.includes(key)
 }
 select('F')
 return {select,blocks,get style(){return style},prune(model){
  for(const g of sets)if(!g.visible)model.getObjectByName(g.name).removeFromParent()
 }}
}

export function buildChild({home,group,box,block,round,add,layers},northWindows,skirtingHeight){
 const wood='maple'
 function soft(name,x,z,w,d,y,h,key,r=14){
  return add(new RoundedBoxGeometry(w/1000,h/1000,d/1000,3,r/1000),key,x+w/2,y+h/2,z+d/2,name)
 }
 group('顶面')
 round(5990,1290,2660,202,39,'light').name='儿童房吸顶灯'
 group('饰面')
 box(left,0,finish,front,0,750,wood,'竖井西饰面')
 block(left,0,right-left,front)
 // 两侧分别收至窗台板下沿，书桌背后已有背板。每块木饰面间留 3 mm 暗缝。
 function wainscot(name,x,width,bottom,sillHeight,count){
  const height=sillHeight-bottom
  const panels=new T.Group()
  panels.name=name
  layers['饰面'].add(panels)
  const panelWidth=(width-3*(count-1))/count
  for(let i=0;i<count;i++){
   const start=x+i*(panelWidth+3)
   if(i)panels.add(box(start-3,0,3,finish-3,bottom,height,'trim','窗下分缝'))
   panels.add(box(start,0,panelWidth,finish,bottom,height,wood,'窗下护墙板'))
  }
 }
 wainscot('书桌上方护墙板',drainRight,left-drainRight,750,northWindows[1][2],3)
 wainscot('床尾护墙板',right,7920-right,skirtingHeight,northWindows[2][2],2)
 group('儿童房 · 书桌')
 // 两段台面共用木纹坐标，左后角留出整根竖井。
 box(west,drainDepth,deskWidth,600-drainDepth,718,32,wood,'书桌台面')
 box(drainRight,0,left-drainRight,drainDepth,718,32,wood,'书桌台面靠窗段')
 box(drainRight,0,left-drainRight,20,0,718,wood,'书桌背板')
 box(left-24,20,24,560,0,718,wood,'书桌侧板')
 box(4280,drainDepth+5,410,559-drainDepth-5,0,718,wood,'抽屉柜')
 for(let i=0;i<4;i++){
  box(4283,559,404,22,35+169*i,156,wood,'书桌抽面')
  box(4300,559,370,7,192+i*169,10,'trim','抽屉拉槽')
 }
 block(west,drainDepth,deskWidth,600-drainDepth)
 block(drainRight,0,left-drainRight,drainDepth)
 // 书、铅笔和小台灯
 for(let i=0;i<2;i++){
  const book=soft('练习册',4820,186,316,235,750+i*18,17,i?'paper':'sage',4)
  book.rotation.y=.08-i*.15
 }
 for(const x of [5200,5216])round(x,311,756,5,160,'clay','z')
 for(const x of [4940,5300])for(const z of [690,1000])round(x,z,0,17,413,wood)
 soft('学习椅坐垫',4900,625,450,440,413,60,'sage',30)
 for(const x of [4940,5300])round(x,1020,460,14,300,wood)
 soft('学习椅靠背',4895,993,460,57,632,170,'sage',26)
 block(4900,625,450,440,false)
 // 下柜的两扇门与书桌齐平，台面与桌面等高。
 group('儿童房 · 书架下柜')
 box(left,front,shelfWidth,shelfDepth-20,0,718,wood,'书架下柜柜体')
 box(left,580,shelfWidth,2,40,678,'shadow','下柜门缝')
 for(const side of [0,1]){
  const x=left+side*shelfWidth/2
  box(x+2,582,shelfWidth/2-4,18,42,673,wood,'书架下柜门')
  box(x+(side?15:shelfWidth/2-20),600,5,5,523,121,'brass','下柜拉手')
 }
 box(left,front,shelfWidth,shelfDepth,718,32,wood,'书架台面')
 block(left,front,shelfWidth,shelfDepth)

 const shelves=buildShelves({group,box,round,add,layers})

 group('儿童房 · 矩形床')
 // 西北角与竖井含饰面重叠 28 × 208，保留完整外尺寸以供复核。
 box(bedX,120,1200,480,0,350,wood,'床尾底座')
 box(6740,600,1180,1520,0,350,wood,'储物床箱')
 box(bedX,600,20,1520,322,28,wood,'床台收口')
 for(let i=0;i<3;i++){
  const z=604+i*506
  box(bedX,z,20,500,22,293,wood,'床下储物抽面')
  soft('暗拉手',6720,z+170,6,160,260,15,'trim',3)
 }
 block(bedX,120,1200,2000)
 soft('矩形床垫',bedX,120,1200,2000,350,100,'paper',14)
 soft('床被',6734,465,1170,1100,447,73,'sage',35)
 soft('薄毯',6729,491,1180,327,515,31,'indigo')
 for(const z of [521,540,776,795])box(6747,z,1144,5,546,1,'paper')
 soft('翻边',6738,1390,1164,139,505,44,'paper',20)
 soft('枕头朝南',6970,1610,700,410,450,133,'white',64)
 // 南墙挂装床头，从床垫上沿起，向床内共突出 80 mm。
 soft('儿童房床头板',bedX,2096,1200,24,450,500,wood,10)
 soft('床头软靠',bedX+36,2040,1128,56,478,436,'sage',28)
 group('门窗')
 const pivot=new T.Group()
 pivot.name='儿童房门轴';pivot.position.set(hingeX/1000,0,hingeZ/1000)
 home.add(pivot)
 const original=[
  box(hingeX,hingeZ+1,leafWidth,38,10,2136,wood,'儿童房 · 门扇'),
  box(hingeX+leafWidth-160,hingeZ-20,108,21,998,18,'coal','儿童房内把手'),
  box(hingeX+leafWidth-160,hingeZ+39,108,21,998,18,'coal','儿童房外把手')
 ]
 verticalGrain(original[0])
 for(const m of original)pivot.attach(m)

 // 两款共用门框、门轴和门扇外轮廓，竖窗位于合页侧。
 const glazed=new T.Group()
 glazed.name='儿童房 · C 窄竖窗';glazed.position.copy(pivot.position)
 home.add(glazed)
 // 从门扇中实际留出玻璃和压条的位置。按整扇门对齐浅橡木竖纹。
 for(const [x,y,w,h] of [[0,10,120,2136],[340,10,leafWidth-340,2136],[120,10,220,250],[120,2040,220,106]]){
  const m=box(hingeX+x,hingeZ+1,w,38,y,h,wood,'儿童房 · C 木框')
  verticalGrain(m)
  glazed.attach(m)
 }
 for(const x of [hingeX+120,hingeX+330])glazed.attach(box(x,hingeZ-1,10,42,260,1780,'door','竖窗压条'))
 for(const y of [260,2030])glazed.attach(box(hingeX+130,hingeZ-1,200,42,y,10,'door','竖窗压条'))
 const pane=box(hingeX+130,hingeZ+15,200,10,270,1760,'glass','儿童房 · 雾面长虹夹层玻璃')
 pane.material=reededGlass()
 pane.castShadow=pane.receiveShadow=false
 glazed.attach(pane)
 for(const z of [hingeZ-20,hingeZ+39])glazed.attach(box(hingeX+leafWidth-184,z,118,21,998,18,'coal',z<hingeZ?'C 门内把手':'C 门外把手'))
 pivot.attach(glazed)
 let style
 function select(key){
  if(!['wood','C'].includes(key))throw Error('未知儿童房门款式')
  style=key
  const useC=key==='C'
  for(const m of original)m.visible=!useC
  glazed.visible=useC
 }
 select('wood')
 const childDoor={pivot,select,get style(){return style},width:leafWidth,
  // 导出器会恢复所有隐藏图层，先从副本中移除未选门款。
  prune(model){
   const door=model.getObjectByName(pivot.name)
   for(const m of [...door.children])if(!m.visible)door.remove(m)
  }
 }
 return {childDoor,shelves}
}

// 用低透明度和明暗渐变近似雾面散射。内嵌纹理也可在普通 GLB 查看器中显示。
function reededGlass(){
 const c=document.createElement('canvas')
 c.width=512;c.height=256
 const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,c.height)
 for(const [y,color] of [[0,'#e1edf2'],[.28,'#f6fcff'],[.6,'#dae0dc'],[1,'#b7a992']])g.addColorStop(y,color)
 ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height)
 for(let x=0;x<c.width;x+=32){
  const ridge=ctx.createLinearGradient(x,0,x+32,0)
  ridge.addColorStop(0,'#384d553d');ridge.addColorStop(.16,'#43546224')
  ridge.addColorStop(.62,'#ffffff10');ridge.addColorStop(.92,'#ffffffa8');ridge.addColorStop(1,'#ffffff00')
  ctx.fillStyle=ridge;ctx.fillRect(x,0,32,c.height)
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.MeshStandardMaterial({name:'雾面长虹 · 透光示意',map,roughness:.62,
  transparent:true,opacity:.93,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.42})
}
