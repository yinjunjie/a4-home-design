import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// 与分层 SVG 共用原点，北窗内沿 Z=0。保留房间 0–9 的编号，合并原房间 8、10、11。
export function childLayout({walls,floors,spaces,measures}){
 spaces[8]={name:'儿童房',area:'约 7.40 ㎡',size:'3650 × 2120',view:[4930,1950,6170,590,1450,-.37,78],
  photos:[],note:'书桌与绘本台高 750，床面高 450。窗下防坠、墙体和楼上卫生间位置待复核。'}
 spaces.length=10
 spaces[1].photos=[...spaces[1].photos,'餐厅向北阳台视角']
 spaces[5].view=[6700,5540,7100,4720,1320,-.24,90]
 spaces[6].view=[6370,3470,6760,2440,1430,-.25,94]
 walls[0]=[...walls[0].slice(0,5),walls[0][5].map((h,i)=>i?[...h.slice(0,5),i===1?'儿童房西窗':'儿童房东窗']:h)]
 walls[6]=['x',2120,2220,4270,5400,[[4385,5285,0,2200,'门','儿童房']]]
 walls[7]=['z',5400,5550,2120,2370,[]]
 walls[8]=['z',5400,5550,2370,4530,[walls[8][5].at(-1)]]
 floors[8]=[4270,0,7920,2120,8,'oak']
 floors[9]=[4270,2220,5400,2600,1,'stone']
 floors.splice(11,2)
 measures[9]=[4270,1260,7920,1260]
 measures[11]=[6510,0,6510,2120]
 measures[12]=[4385,2180,5285,2180]
}

export function buildChild({home,group,box,block,round,add}){
 const wood='maple'
 function soft(name,x,z,w,d,y,h,key,r=14){
  return add(new RoundedBoxGeometry(w/1000,h/1000,d/1000,3,r/1000),key,x+w/2,y+h/2,z+d/2,name)
 }
 group('顶面')
 round(5990,1290,2660,202,39,'light').name='儿童房吸顶灯'
 group('饰面')
 box(5942,0,18,410,0,2700,wood,'竖井西饰面')
 box(6780,0,18,410,0,2700,wood,'竖井东饰面')
 box(5942,410,856,18,0,2700,wood,'竖井可拆饰面')
 block(5942,0,856,428)
 group('儿童房 · 书桌')
 box(4270,0,1672,600,718,32,wood,'书桌台面')
 box(4270,0,1672,20,0,718,wood,'书桌背板')
 box(5918,20,24,560,0,698,wood,'书桌侧板')
 box(4280,25,410,534,0,718,wood,'抽屉柜')
 for(let i=0;i<4;i++){
  box(4283,559,404,22,35+169*i,156,wood,'书桌抽面')
  box(4300,559,370,7,192+i*169,10,'trim','抽屉拉槽')
 }
 block(4270,0,1672,600)
 // 书、铅笔和小台灯
 for(let i=0;i<2;i++){
  const book=soft('练习册',4820,186,316,235,750+i*18,17,i?'paper':'sage',4)
  book.rotation.y=.08-i*.15
 }
 for(const x of [5200,5216])round(x,311,756,5,160,'clay','z')
 round(4430,230,750,85,16,'sage')
 round(4430,230,766,9,357,'brass')
 round(4530,230,1122,9,210,'brass','x')
 round(4630,230,1025,46,103,'sage','y',95)
 round(4630,230,1023,90,5,'light')
 for(const x of [4940,5300])for(const z of [690,1000])round(x,z,0,17,413,wood)
 soft('学习椅坐垫',4900,625,450,440,413,60,'sage',30)
 for(const x of [4940,5300])round(x,1020,460,14,300,wood)
 soft('学习椅靠背',4895,993,460,57,632,170,'sage',26)
 block(4900,625,450,440,false)
 group('儿童房 · 绘本台')
 box(5942,428,778,172,718,32,wood,'可拆绘本浅台')
 for(const x of [5944,6698])box(x,430,20,165,0,718,wood,'浅台支撑')
 soft('圆角挡条',5960,536,584,18,750,46,wood,8)
 const books=['clay','indigo','sage']
 for(let i=0;i<3;i++){
  const x=5978+i*185,h=[202,241,176][i]
  soft('绘本封面',x,455,165,22,750,h,books[i],4)
  box(x+8,458,149,16,750+h,1,'paper')
  round(x+84,478,750+h*.58,37,3,'paper','z')
  box(x+37,477,90,3,750+h-27,6,'paper')
 }
 round(6641,507,750,56,20,'brass')
 add(new T.SphereGeometry(.052,24,18),'light',6641,814,507,'小夜灯')
 block(5942,428,778,172)

 group('儿童房 · 榻榻米')
 // 床尾局部避开竖井，西侧抽屉向房间打开。床台总高 350，软垫顶标高 450。
 box(6798,0,1122,428,0,350,wood,'榻榻米床尾')
 box(6740,428,1180,1692,0,350,wood,'储物床箱')
 box(6720,428,20,1692,322,28,wood,'床台收口')
 for(let i=0;i<3;i++){
  const z=430+i*564
  box(6720,z,20,558,22,293,wood,'床下储物抽面')
  soft('暗拉手',6717,z+199,6,160,260,15,'trim',3)
 }
 block(6798,0,1122,428);block(6720,428,1200,1692)
 soft('定制床垫 · 床尾',6798,120,1122,308,350,100,'paper',14)
 soft('定制床垫 · 床身',6720,428,1200,1692,350,100,'paper',17)
 soft('床被',6734,465,1170,1100,447,73,'sage',35)
 soft('薄毯',6729,491,1180,327,515,31,'indigo')
 for(const z of [521,540,776,795])box(6747,z,1144,5,546,1,'paper')
 soft('翻边',6738,1390,1164,139,505,44,'paper',20)
 soft('枕头朝南',6970,1610,700,410,450,133,'white',64)
 group('门窗')
 const door=new T.Group()
 door.name='儿童房门轴';door.position.set(4.42,0,2.12)
 home.add(door)
 for(const m of [
  box(4420,2121,830,38,10,2136,wood,'儿童房 · 门扇'),
  box(5090,2100,108,21,998,18,'coal','儿童房内把手'),
  box(5090,2159,108,21,998,18,'coal','儿童房外把手')
 ])door.attach(m)
 return door
}
