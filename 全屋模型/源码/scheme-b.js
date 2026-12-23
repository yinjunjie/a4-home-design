import {buildBathEntry} from './bath-entry.js'
import {buildStorage} from './wc-storage.js'
import {fridgeFace,fridgeDepth,wallWest,wcWest,wcWidth,mainWC,nicheX,nicheWidth,nicheFront,nicheDepth,pipeWidth,base,ceiling,machineHeight,connector,depth,unitWidth,unitDepth,left,right,center,width,northFront,opening,bathEntry,wallBack,wallFace} from './laundry.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {buildNiche} from './niche.js'
import {mats} from './finish.js'

// 单位 mm，X 向东，Z 向南。双盆 B 平面与原模型共用原点。
export const doubleB={
 name:'双盆 B',entry:bathEntry,face:wallFace,
 layout({walls,floors,spaces,measures}){
  walls[8]=['z',5400,5550,1200,4530,[...walls[8][5],[bathEntry,bathEntry+opening,0,2200,'门','主卫移门']]]
  walls[11]=['x',4390,4530,5550,nicheX,[]]
  walls[12]=['z',wallWest,wcWest,4530,5980,[]]
  walls.push(['x',4390,4530,7180,7920,[]],
    ['x',wallBack,wallFace,wcWest,7180,[]])
  // 单墙相接，墙下楼板由公共墙体逻辑生成；余下 75 × 160 为管线位。
  floors[5]=[wcWest,wallFace,7920,5980,5,'wcStone']
  floors.push([5400,4530,wallWest,5980,1,'stone'],[wcWest,4530,nicheX,wallBack,6,'bath'],
   [nicheX,nicheFront,7180,wallBack,6,'bath'],[7180,4530,7920,wallFace,5,'wcStone'])
  spaces[5]={...spaces[5],name:'主卧厕间',area:'约 '+(wcWidth*(5980-wallFace)/1e6).toFixed(2)+' ㎡',size:wcWidth+' × '+(5980-wallFace),note:'小盆保留原位，壁挂马桶后设半高水箱墙、带灯置物格及到顶双门浅柜。'}
  spaces[6]={...spaces[6],note:'马桶中心距西墙 390 mm。嵌入柜宽 360、深 300 mm，下柜为洗烘水电检修区。'}
  spaces[1]={...spaces[1],note:'双冰箱移至餐厅东侧'}
  measures[6]=[wcWest,5520,7920,5520]
  measures.push([7550,5310,7550,5980],[left,northFront,right,northFront])
 },
 fridges:{face:fridgeFace,start:4530,end:5980,build({bank,box,block}){
  // 门板与护墙板共面，柜深 600，背后到新隔墙的空间留给风道。
  const width=this.end-this.start,depth=wallWest-this.face
  box(bank,'过门封板',0,2510,-depth,width,190,depth,'plaster')
  for(const x of [0,width-10])box(bank,'风道侧板',x,0,-depth,10,2510,depth-fridgeDepth,'duct')
  block(this.face,this.start,depth,width)
 }},
 build(api){
  const {home,group,box,round,block,add,tap,layers}=api
  const {entry,face}=this
  const basinWall=face
  // 置于局部铰链下的门扇，旋转原点即门轴。开门状态与平面图一致。
  function node(name,x,z,y=0){
   const g=new T.Group();g.name=name;g.position.set(x/1000,y/1000,z/1000);home.add(g);return g
  }
  function local(g,name,x,y,z,w,h,d,k){
   const m=new T.Mesh(new T.BoxGeometry(w/1000,h/1000,d/1000),mats[k])
   m.position.set(x/1000,y/1000,z/1000);m.name=name;m.castShadow=m.receiveShadow=true;g.add(m);return m
  }
  const door=node('ClosetDoor_A',6308,5980)
  local(door,'门芯',-352,1082,20,704,2140,36,'wood')
  for(const side of [-1,1]){
   const panel=local(door,'木饰面',-352,1082,20+side*19,698,2136,2,'wcOak')
   const uv=panel.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*698/2136)
   for(const y of [344,1860])local(door,'门扇嵌条',-352,y,20+side*20,696,5,2,'brass')
   local(door,'锁座',-624,995,20+side*22,52,148,6,'coal')
   local(door,'把手底座',-624,1010,20+side*44,19,20,42,'brass')
   local(door,'门把手',-572,1010,20+side*64,126,20,18,'coal')
  }
  const bathDoor=buildBathEntry(api,node,local)
  // 从主卧面向北。切换铰链时将锁座和把手一起换边，关门位置和门洞不动。
  const pins=[210,1110,1920].map(y=>{
   const pin=round(6308,5979,y,8,79,'brass')
   pin.name='厕间门合页'
   return pin
  })
  const wcDoor={
   get side(){return door.userData.side},
   get sign(){return this.side==='left'?1:-1},
   select(side){
    if(!['left','right'].includes(side))throw Error('未知厕间门铰链方向')
    door.userData={side,label:'主卧厕间 · '+(side==='left'?'左':'右')+'铰内开',opening:780,leaf:704}
    door.position.x=side==='left'?6.308:7.012
    for(const m of door.children)m.position.x=this.sign*Math.abs(m.position.x)
    for(const pin of pins)pin.position.x=door.position.x
   }
  }
  wcDoor.select('left')
  for(const x of [6246,7015])box(x,6179,59,34,0,2220,'wood','原衣帽间 · 门套')
  box(6246,6179,828,34,2164,58,'wood','原衣帽间 · 上门套')
  for(const [x,w] of [[6270,35],[7015,35]])box(x,5980,w,200,0,2160,'door','原衣帽间 · 门框')
  group('顶面')
  box(wcWest,basinWall,wcWidth,5980-basinWall,2540,160,'wcCeiling','厕间吊顶')
  box(7180,4530,740,basinWall-4530,ceiling,2700-ceiling,'wcCeiling','厕间柜上吊顶')
  box(5550,2370,2370,2020,2540,160,'gypsum','主卫吊顶')
  box(6300,3240,500,220,2532,8,'light','主卫顶灯')
  box(6795,5200,480,200,2532,8,'light','厕间顶灯')
  box(left,4390,width,wallBack-4390,2540,160,'gypsum','洗烘吊顶')
  group('墙体')
  // 洗烘背墙饰面止于水箱墙左侧，保留柜体和置物格的净深。
  for(const [x,z,w,d] of [[5540,2370,10,entry-2370-35],[5540,entry+opening+35,10,4390-entry-opening-35],[5550,2360,2370,10],
   [5550,4380,nicheX-5550,10],[wcWest,basinWall-10,7180-wcWest,10],[wcWest-10,basinWall,10,5980-basinWall],[7920,basinWall,10,5980-basinWall],
   [wcWest,5980,6270-wcWest,9],[7050,5980,870,9],[6530,wallBack,650,10]]){
   // 将墙砖面放在墙体内边界上，避免重复共面。
   const dx=x===5540||x===wcWest-10?1:x===7920?-1:0
   const dz=z===2360||z===basinWall-10?1:z===5980||z===4380?-1:0
   const inWC=z>=basinWall-10
   box(x+dx,z+dz,w,d,0,2540,inWC?'wcStone':'bath',inWC?'主卧厕间 · 墙砖':this.name+' · 墙砖',true)
  }
  box(wcWest,5979,wcWidth,10,2200,340,'wcStone','厕间门楣')
  box(5541,entry,10,opening,2200,340,'bath','主卫门楣')
  group('隐藏水箱及管线')
  for(const x of [7300,7760])box(x,4600,40,160,0,1150,'steel','水箱独立支架')
  box(7340,face-205,420,150,535,540,'white','暗装水箱')
  const storageDoors=buildStorage(api)
  group('顶面')
  box(nicheX,nicheFront,nicheWidth,nicheDepth,2540,160,'gypsum','嵌入柜顶封')
  box(wcWest,4530,pipeWidth,wallBack-4530,2540,160,'gypsum','管线位顶封')
  box(7180,4530,740,face-4530,2540,160,'wcCeiling','水箱墙顶封')
  block(wcWest,4530,pipeWidth,wallBack-4530,false)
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
  box(7420,4842,260,10,948,154,'wcMetal','双档冲水面板')
  for(const [x,r] of [[7498,46],[7605,32]])round(x,4856,1025,r,12,'wcButton','z')
  layers['主卧厕间 · 洁具'].position.z=(face-4840)/1000
  const nicheDoors=buildNiche(api)
  group('主卧厕间 · 小盆')
  rounded(6475,4978,436,264,320,477,'wcOak',12,'壁挂盆柜')
  for(let j=0;j<2;j++){
   const drawer=box(6259,5109,432,10,328+j*231,222,'wcOak','盆柜抽面')
   const uv=drawer.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i)-5.9)
  }
  rounded(6475,4980,450,280,793,77,'quartz',18,'小盆 · 450 × 280')
  rounded(6475,5003,381,181,866,6,'basin',3,'盆内')
  round(6475,5003,872,16,2,'wcMetal')
  tap(6475,4880,871,1,'wcMetal')
  box(6220,4842,510,31,1080,994,'wcMetal','镜框')
  box(6230,4873,490,5,1090,974,'wcMirror','小盆镜')
  box(6220,4843,510,70,2074,18,'light','镜灯')
  layers['主卧厕间 · 小盆'].position.set(0,0,(basinWall-4840)/1000)
  block(6250,basinWall,450,280)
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
   const x=center
   group(dryer?'上层 · 干衣机':'下层 · 洗衣机')
   rounded(x,northFront+21+unitDepth/2,unitWidth,unitDepth-42,y,machineHeight,'white',17,dryer?'干衣机':'洗衣机')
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
  group('洗烘叠放架')
  box(center-unitWidth/2,northFront+30,unitWidth,unitDepth-30,machineHeight,connector,'gray','叠放连接架')
  machine(machineHeight+connector,true)
  // 洗烘两侧敞开，白色吊柜独立承重。
  group('洗烘上柜')
  const topPanel=ceiling-40-18, clearHeight=topPanel-base-18
  const inner=width-36, cabinetFront=northFront+22
  box(left,cabinetFront,width,depth-22,base,18,'white','吊柜底板')
  box(left,cabinetFront,width,depth-22,topPanel,18,'white','吊柜顶板')
  for(const x of [left,right-18])box(x,cabinetFront,18,depth-22,base+18,clearHeight,'white','吊柜侧板')
  box(left+18,northFront+depth-16,inner,16,base+18,clearHeight,'white','吊柜背板')
  box(left+18,northFront+50,inner,depth-66,base+18+(clearHeight-18)/2,18,'white','吊柜层板')
  const panels=[], cabinet=layers['洗烘上柜'], doorWidth=width/2-4
  for(const x of [left+2,center+2]){
   const first=cabinet.children.length
   box(x,northFront,doorWidth,20,base+31,ceiling-43-base-31,'white','洗烘吊柜门')
   box(x,northFront,doorWidth,20,base+3,20,'white','吊柜下沿')
   panels.push(pivot(cabinet,'上柜门轴'+x,x<center?x:x+doorWidth,northFront,cabinet.children.slice(first)))
  }
  box(left,northFront,width,depth,ceiling-40,40,'white','吊柜顶封板')
  block(left,northFront,width,wallBack-northFront)
  return {door,wcDoor,bathDoor,get slide(){return bathDoor.pivot},panels,drum,nicheDoors,storageDoors}
 }
}
