import {base,ceiling,machineHeight,connector,depth,unitDepth,northFront,opening,entryA,leaf,wallBack,wallFace} from './laundry.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {buildNiche} from './niche.js'
import {mats} from './finish.js'

// 单位 mm，X 向东，Z 向南。03A 平面与原模型共用原点。
export const schemeA={
 name:'双盆 A',entry:entryA,face:wallFace,
 layout({walls,floors,spaces,measures}){
  walls[8]=['z',5400,5550,1200,4530,[...walls[8][5],[entryA,entryA+opening,0,2200,'门','主卫移门']]]
  const mainBath=!!this.mainBath
  walls[11]=['x',4390,4530,5550,mainBath?6240:6530,[]]
  walls[12]=['z',6050,6150,4530,5980,[]]
  walls.push(['x',4390,4530,7180,7920,[]],['z',mainBath?6150:6430,mainBath?6240:6530,4530,wallBack,[]],
    ['z',7180,7280,4530,wallFace-30,[]],['x',wallBack,wallFace,mainBath?6150:6430,7180,[]],['x',wallFace-30,wallFace,7180,7920,[]])
  floors[5]=[6150,wallFace,7920,5980,5,'bath']
  floors.push([5400,4530,6150,5980,1,'stone'],[6150,4530,6530,wallFace,5,'bath'],
   [6530,4390,7180,wallBack,6,'bath'],[6530,wallBack,7180,wallFace,5,'bath'],[7180,4530,7920,wallFace,5,'bath'])
  spaces[5]={...spaces[5],name:'主卧厕间',area:'约 2.11 ㎡',size:'1770 × 1190',note:mainBath?'小盆保留原位，嵌入柜朝主卫。':'嵌入柜朝厕间，宽 280、深 260 mm。小盆和镜子右移 330 mm。'}
  spaces[6]={...spaces[6],note:mainBath?'马桶向西移 50 mm，中心距西墙 440 mm。嵌入柜宽 290、深 300 mm。':'北墙双盆、南侧洗烘，嵌入柜朝主卧厕间。'}
  spaces[1]={...spaces[1],note:'双冰箱移至餐厅东侧'}
  measures[6]=[6150,5520,7920,5520]
  measures.push([7550,5310,7550,5980],[6530,4040,7180,4040])
 },
 fridges:{start:4630,build({bank,box,block}){
  for(const [x,w] of [[-100,100]])box(bank,'侧收口',x,0,-600,w,2510,598,'oat')
  box(bank,'过门封板',-100,2510,-650,1450,190,645,'plaster')
  for(const x of [-100,1340])box(bank,'风道侧板',x,0,-650,10,2510,50,'duct')
  block(5400,4530,650,1450)
 }},
 build(api){
  const {home,group,box,round,block,add,tap,layers}=api
  const {entry,face,mainWC=6040}=this
  const sealed=!!this.sealed, basinWall=sealed?4530:face
  const mainBath=!!this.mainBath
  const inCloset=!sealed&&!mainBath
  const wallStart=inCloset?6430:6150
  // 置于局部铰链下的门扇，旋转原点即门轴。开门状态与平面图一致。
  function node(name,x,z,y=0){
   const g=new T.Group();g.name=name;g.position.set(x/1000,y/1000,z/1000);home.add(g);return g
  }
  function local(g,name,x,y,z,w,h,d,k){
   const m=new T.Mesh(new T.BoxGeometry(w/1000,h/1000,d/1000),mats[k])
   m.position.set(x/1000,y/1000,z/1000);m.name=name;m.castShadow=m.receiveShadow=true;g.add(m);return m
  }
  const door=node('ClosetDoor_A',7012,5980)
  door.userData={label:'主卧至原衣帽间 · 右铰内开',opening:780,leaf:704}
  local(door,'门芯',-352,1082,20,704,2140,36,'wood')
  for(const side of [-1,1]){
   local(door,'木饰面',-352,1082,20+side*19,698,2136,2,'veneer')
   for(const y of [344,1860])local(door,'门扇嵌条',-352,y,20+side*20,696,5,2,'brass')
   local(door,'锁座',-624,995,20+side*22,52,148,6,'coal')
   local(door,'把手底座',-624,1010,20+side*44,19,20,42,'brass')
   local(door,'门把手',-572,1010,20+side*64,126,20,18,'coal')
  }
  const slide=node('BathroomSlider_A',5330,entry-leaf)
  local(slide,'主卫 · 移门',0,1103,leaf/2,38,2190,leaf,'oat')
  for(const side of [-1,1]){
   local(slide,'嵌入式拉手',side*20,1040,leaf-88,4,300,36,'coal')
   local(slide,'拉手内框',side*23,1040,leaf-88,3,274,19,'brass')
  }
  group('门窗')
  box(5305,entry-leaf,58,leaf*2,2200,55,'wood','主卫 · 吊轨')
  for(const y of [210,1110,1920])round(7012,5979,y,8,79,'brass')
  for(const x of [6246,7015])box(x,6179,59,34,0,2220,'wood','原衣帽间 · 门套')
  box(6246,6179,828,34,2164,58,'wood','原衣帽间 · 上门套')
  for(const [x,w] of [[6270,35],[7015,35]])box(x,5980,w,200,0,2160,'door','原衣帽间 · 门框')
  group('顶面')
  box(6150,basinWall,1770,5980-basinWall,2540,160,'ivory','厕间吊顶')
  box(5550,2370,2370,2020,2540,160,'gypsum','主卫吊顶')
  box(6300,3240,500,220,2532,8,'light','主卫顶灯')
  box(6795,5200,480,200,2532,8,'light','厕间顶灯')
  if(!sealed)box(6530,4390,650,wallBack-4390,2540,160,'gypsum','洗烘吊顶')
  group('墙体')
  // 湿区饰面沿门洞分段，单盆版只在壁挂马桶后局部包水箱。
  for(const [x,z,w,d] of [[5540,2370,10,entry-2370-35],[5540,entry+opening+35,10,4390-entry-opening-35],[5550,2360,2370,10],
   [5550,4380,mainBath?690:sealed?1630:980,10],[wallStart,basinWall-10,7920-wallStart,10],[6140,basinWall,10,5980-basinWall],[7920,basinWall,10,5980-basinWall],
   [6150,5980,120,9],[7050,5980,870,9],...(sealed?[]:[[6530,wallBack,650,10]])]){
   // 将墙砖面放在墙体内边界上，避免重复共面。
   const dx=x===5540||x===6140?1:x===7920?-1:0
   const dz=z===2360||z===basinWall-10?1:z===5980||z===4380?-1:0
   box(x+dx,z+dz,w,d,0,2540,'bath',this.name+' · 墙砖',true)
  }
  box(6150,5979,1770,10,2200,340,'bath','厕间门楣')
  box(5541,entry,10,opening,2200,340,'bath','主卫门楣')
  group('隐藏水箱及管线')
  for(const x of [7300,7760])box(x,sealed?face-200:4600,40,160,0,1150,'steel','水箱独立支架')
  box(7340,face-205,420,150,535,540,'white','暗装水箱')
  if(sealed){
   // 小盆冷热水及排水在盆柜内靠原墙预留，标记止于柜内，不暗示已确定穿墙路线。
   for(const [x,r,y] of [[6400,9,565],[6550,9,565],[6475,20,485]]){
    round(x,4580,y,r,100,'steel','z').name=r===20?'盆柜排水预留':'盆柜给水预留'
   }
   group('壁挂马桶 · 半高水箱墙')
   box(7180,4530,30,180,0,1180,'bath','水箱墙左封板',true)
   box(7210,4530,710,180,1178,2,'steel','压顶基层')
   box(7180,4710,740,30,0,1180,'bath','水箱墙正面',true)
   box(7180,4530,740,210,1180,20,'quartz','半墙台面')
   block(7180,4530,740,210)
   group('毛巾架')
   for(const x of [7280,7820]){
    round(x,4539,1760,25,16,'steel','z')
    round(x,4605,1760,10,145,'coal','z')
   }
   round(7550,4675,1760,10,570,'coal','x').name='毛巾杆'
   // 一条搭在杆上的浅色手巾，杆两端外露。
   for(const [z,bottom] of [[4661,1410],[4688,1370]]){
    box(7370,z-4,242,8,bottom,1760-bottom,'ivory','手巾')
    for(const d of [22,34])box(7370,z+4,242,1,bottom+d,4,'ash','手巾织边')
   }
   round(7491,4675,1760,17,242,'ivory','x')
  }else{
   group('顶面')
   box(mainBath?6240:6150,mainBath?4390:4530,mainBath?290:280,mainBath?300:260,2540,160,'gypsum','嵌入柜顶封')
   block(6150,4530,380,face-4530);block(7180,4530,740,face-4530)
  }
  // 洁具成品示意。带圆角的实体及陶瓷圈使俯视和近景可辨。
  function rounded(x,z,w,d,y,h,k,r,name){
   return add(new RoundedBoxGeometry(w/1000,h/1000,d/1000,3,r/1000),k,x,y+h/2,z,name)
  }
  function wc(x,wall,sign,hung){
   const center=wall+sign*(hung?298:429)
   const z0=hung?230:100
   rounded(x,wall+sign*151,318,297,z0-35,367-z0+35,'white',38,'座便器后部')
   if(!hung){
    rounded(x,wall-87,380,174,0,729,'white',42,'原马桶 · 水箱')
    rounded(x,wall-87,382,175,728,24,'quartz',11,'水箱盖')
    round(x,wall-80,752,33,4,'chrome')
    rounded(x,wall-330,280,406,0,223,'white',40,'落地底座')
   }
   const bowl=round(x,center,z0-56,179,429-z0,'white','y',125)
   bowl.scale.z=1.24;bowl.name=hung?'壁挂马桶 · 520':'主卫马桶 · 朝北'
   const seat=round(x,center,374,178,22,'basin');seat.scale.z=1.24
   const cover=round(x,center,399,178,24,'white');cover.scale.z=1.24
   for(const side of [-1,1])round(x+side*82,center-172*sign,366,13,36,'steel')
  }
  group('主卫 · 朝北马桶')
  wc(mainWC,4390,-1,false);block(mainWC-190,3740,380,650)
  group('主卧厕间 · 洁具')
  wc(7550,4840,1,true);block(7370,face,360,520)
  box(7420,4842,260,10,948,154,'steel','双档冲水面板')
  for(const [x,r] of [[7498,46],[7605,32]])round(x,4856,1025,r,12,'chrome','z')
  layers['主卧厕间 · 洁具'].position.z=(face-4840)/1000
  const nicheDoors=sealed?null:buildNiche(api,mainBath)
  group('主卧厕间 · 小盆')
  rounded(6475,4978,436,264,320,477,'wood',12,'壁挂盆柜')
  for(let j=0;j<2;j++)box(6259,5109,432,10,328+j*231,222,'veneer','盆柜抽面')
  rounded(6475,4980,450,280,793,77,'quartz',18,'小盆 · 450 × 280')
  rounded(6475,5003,381,181,866,6,'basin',3,'盆内')
  round(6475,5003,872,16,2,'chrome')
  tap(6475,4880,871)
  box(6220,4842,510,31,1080,994,'brass','镜框')
  box(6230,4873,490,5,1090,974,'mirror','小盆镜')
  box(6220,4843,510,70,2074,18,'light','镜灯')
  const shift=inCloset?330:0
  layers['主卧厕间 · 小盆'].position.set(shift/1000,0,(basinWall-4840)/1000)
  block(6250+shift,basinWall,450,280)
  // 洗烘最前端含门位于 4040 处。机位内背部暂留 50 mm，右侧不侵入淋浴房。
  // 各门扇绕本机坐标旋转，洗烘换向后左右铰链仍按面对机器的视角计算。
  function pivot(parent,name,x,z,parts){
   const g=new T.Group()
   g.name=name;g.position.set(x/1000,0,z/1000);parent.add(g)
   for(const m of parts)g.attach(m)
   return g
  }
  let drum
  function machine(y,dryer){
   const x=6855
   group(dryer?'上层 · 干衣机':'下层 · 洗衣机')
   rounded(x,northFront+21+unitDepth/2,600,unitDepth-42,y,machineHeight,'white',17,dryer?'干衣机':'洗衣机')
   rounded(x,4078,594,28,y+698,128,'ivory',10,'控制台')
   rounded(x+150,4062,223,9,y+722,80,'black',4,'控制屏')
   for(let i=0;i<4;i++)box(x+82+i*35,4056,17,4,y+758,5,'light','指示灯')
   round(x-25,4058,y+765,49,24,'steel','z')
   round(x-25,4045,y+765,44,6,'white','z')
   box(x-275,4060,168,6,y+727,68,'sill','抽屉')
   box(x-254,4054,126,8,y+776,10,'gray','拉槽')
   const machineLayer=layers[dryer?'上层 · 干衣机':'下层 · 洗衣机']
   if(!dryer){
    round(x,4080,412,201,6,'coal','z').name='滚筒口'
    round(x,4076,412,164,4,'shadow','z').name='滚筒内侧'
   }
   const first=machineLayer.children.length
   for(const [z,r,key,h] of [[4075,235,'chrome',21],[4060,221,'coal',24],[4049,175,'screen',8],[4043,153,'black',6]]){
    const mesh=round(x,z,y+412,r,h,key,'z');mesh.name='滚筒舱门'
   }
   const rim=new T.TorusGeometry(.19,.005,8,64)
   add(rim,'steel',x,y+412,4046,'滚筒装饰环')
   if(!dryer)drum=pivot(machineLayer,'洗衣机门轴',7090,4050,machineLayer.children.slice(first))
   if(dryer)for(let i=0;i<7;i++)box(6600,4078,495,5,y+32+i*11,5,'ash','散热格栅')
   else round(7060,4077,y+84,54,9,'sill','z')
  }
  machine(0,false)
  box(6555,4070,600,unitDepth-30,machineHeight,connector,'gray','叠放连接架')
  machine(machineHeight+connector,true)
  // 柜底标高由两台机器和叠放架实际高度确定，顶封板接石膏板。
  group('洗烘上柜')
  const topPanel=ceiling-40-18, clearHeight=topPanel-base-18
  box(6530,4062,650,depth-22,base,18,'white','吊柜底板')
  box(6530,4062,650,depth-22,topPanel,18,'white','吊柜顶板')
  for(const x of [6530,7162])box(x,4062,18,depth-22,base+18,clearHeight,'white','吊柜侧板')
  box(6548,northFront+depth-16,614,16,base+18,clearHeight,'white','吊柜背板')
  box(6548,4090,614,depth-66,base+18+(clearHeight-18)/2,18,'white','吊柜层板')
  const panels=[], cabinet=layers['洗烘上柜']
  for(const x of [6532,6857]){
   const first=cabinet.children.length
   box(x,4040,321,20,base+31,ceiling-43-base-31,'white','洗烘吊柜门')
   box(x,4040,321,20,base+3,20,'white','吊柜下沿')
   panels.push(pivot(cabinet,'上柜门轴'+x,x===6532?x:x+321,4040,cabinet.children.slice(first)))
  }
  box(6530,4040,650,depth,ceiling-40,40,'white','吊柜顶封板')
  if(this.laundry){
   const {x,front}=this.laundry
   // 洗烘与顶柜从朝北的局部原型旋转至北墙，保留叠放结构和背后预留。
   for(const key of ['下层 · 洗衣机','上层 · 干衣机','洗烘上柜']){
    const g=layers[key]
    g.rotation.y=Math.PI
    g.position.set((x+6855)/1000,0,(front+4040)/1000)
   }
   block(x-325,front-depth,650,depth)
  }else{
   block(6530,northFront,650,depth)
  }
  return {door,slide,panels,drum,nicheDoors}
 }
}

export const doubleB={...schemeA,name:'双盆 B',mainBath:true,mainWC:5990}
