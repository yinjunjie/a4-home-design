import {depth,singleFront,entrySingle,opening,singleOptions} from './laundry.js'
import {schemeA as previous} from './scheme-a.js'

// 和原始平面相同的毫米坐标。主卫东侧竖管与淋浴玻璃齐平。
export const [schemeA,swapped]=singleOptions.map(({name,label,basin,washer,trim,panel})=>({
 ...previous,
 name,
 entry:entrySingle,face:4740,mainWC:6040,sealed:true,
 vanityDepth:depth,vanity:[basin,740,1],laundry:{x:washer+325,front:singleFront},
 layout({walls,floors,spaces,measures}){
  const {entry}=this
  walls[8]=['z',5400,5550,1200,4530,[...walls[8][5],[entry,entry+opening,0,2200,'门','主卫移门']]]
  walls[11]=['x',4390,4530,5550,7920,[]]
  walls[12]=['z',6050,6150,4530,5980,[]]
  floors[5]=[6150,4530,7920,5980,5,'bath']
  floors.push([5400,4530,6150,5980,1,'stone'])
  spaces[5]={...spaces[5],name:'主卧厕间',area:'约 2.41 ㎡',size:'宽 1770 · 盆侧深 1450 · 马桶侧深 1240',note:'只从主卧进入'}
  spaces[6]={...spaces[6],note:label+' · 面向北墙，'+(washer<basin?'左洗烘、右台盆。':'左台盆、右洗烘。')+'淋浴移门向北打开。'}
  spaces[1]={...spaces[1],note:'双冰箱朝餐厅'}
  measures[6]=[6150,5520,7920,5520]
  measures.push([7550,5260,7550,5980],[washer,singleFront,washer+650,singleFront])
 },
 build(api){
  const fittings=previous.build.call(this,api)
  const {box,group}=api
  group('主卫 · 门洞封堵')
  box(6240,4387,770,3,0,2200,'bath','原门位置 · 连续墙面')
  group('主卫 · 单盆收口')
  box(panel,2370,18,depth,0,2540,'white','洗烘侧板')
  box(trim,2370,62,depth,255,538,'coal','台盆收口')
  box(trim,2370,62,depth,797,109,'white','台面收口')
  box(basin-5,2400,750,22,2140,19,'light','镜前灯')
  return fittings
 },
 views:[
  ['主卫北墙','单盆与洗烘','单盆台面与洗烘均深 650 mm，前沿齐平。',[6.36,1.285,4.326],[6.36,1.265,2.67],95],
  ['俯视','上北下南 · 原门封实','主卫只从餐厅进入。小盆侧净深约 1450 mm，马桶侧约 1240 mm。',[6.34,.45,4.24],[0,10,.001],5.32,4.7],
  ['主卧看门','主卧 → 原衣帽间','保留右铰内开门，原洞暂按 780 mm。',[6.60,1.38,8.35],[6.68,1.07,5.94],62],
  ['厕间','主卧独立厕间','小盆贴原墙。右侧半墙暂高 1200 mm，上方设毛巾架。',[6.98,1.165,5.963],[7.02,1.00,4.65],94],
  ['南墙','主卫 · 原门封堵','原门封实。朝北马桶与双盆版 同位，靠餐厅一侧。',[6.46,1.39,2.975],[6.35,.91,4.255],85],
  ['餐厅','餐厅东墙','餐厅通往主卫的门洞净宽 650 mm，移门向北开启。',[2.44,1.42,4.27],[5.41,1.24,4.12],56],
  ['全屋','全屋 · '+label,'承重、排污、防水、通风及设备条件需现场复核。',[2.1,.55,5.25],[-3.5,16,7],15.4,15.6],
  ['鸟瞰','局部鸟瞰','主卫原门封实，保留主卧与厕间之间的平开门。',[6.37,.32,4.27],[-2.2,10,3.15],5.52,5.4]
 ],
 snapshots:['主卫北墙','俯视','主卧看门','主卧厕间','主卫南墙','餐厅','全屋','局部鸟瞰']
}))
