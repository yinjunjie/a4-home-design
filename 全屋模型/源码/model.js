import {wallWest} from './laundry.js'
import {buildWardrobe} from './wardrobe.js'
import {furnish} from './furniture.js'
import {showerOpen} from './shower.js'
import {childLayout,buildChild,childShaft,childEntries,childWall} from './child.js'
import * as T from 'three'
import {H,CUT,bedroomDoor,floors as originalFloors,walls as originalWalls,spaces as originalRooms,measures as originalMeasures} from './data.js'
import {createFitout,schemes} from './fitout.js'
import {maps,mats} from './finish.js'

// 按主卧实景估算，墙板与格栅下沿齐踢脚线顶。单位 mm。
const SKIRTING_HEIGHT=12

export function createVariant(id,addition=null){
const home=new T.Group();home.name='A4 · '+(addition?.name??schemes[id])
const walls=originalWalls.slice(),floors=originalFloors.slice(),spaces=originalRooms.map(o=>({...o})),measures=originalMeasures.slice()
spaces[1].note='厨房门旁为两台独立嵌入式冰箱，合计柜宽暂估 1200 mm。'
if(addition){
 const plan={walls,floors,spaces,measures}
 addition.layout(plan)
 childLayout(plan)
}
measures.push(id?[addition.fridges.face,5660,addition.fridges.face+600,5660]:[3080,3000,4280,3000])
const layers={},blocks=[],caps=new T.Group(),surfaces=[],occluders=[]
let section,buildingEntry
const entrances={}
function group(key){
 section=layers[key]??=new T.Group()
 section.name=key
 if(!section.parent)home.add(section)
}
const unit=new T.BoxGeometry()
function add(geo,key,x,y,z,name){
 let m=new T.Mesh(geo,mats[key]);m.position.set(x/1000,y/1000,z/1000)
 m.name=name||section.name+' · '+key;section.add(m)
 m.castShadow=key!=='glass'
 // 无窗厕间采用漫射光，保留墙角的环境遮蔽，避开全屋方向光投下的硬阴影。
 m.receiveShadow=!key.startsWith('wc')
 return m
}
// x,z 均为平面坐标，y 为离地高度
function box(x,z,w,d,y,h,key,name,shade=false){
 if(Math.min(w,d,h)<=0)return
 let span=maps[key],geo=unit
 if(shade||span){
  geo=new T.BoxGeometry(w/1000,h/1000,d/1000,...[w,h,d].map(v=>shade?Math.ceil(v/95):1))
  if(span){
   let {position:p,normal:n,uv}=geo.attributes
   for(let i=0;i<p.count;i++){
    let X=p.getX(i)*1000+w/2+x,Z=p.getZ(i)*1000+d/2+z,Y=p.getY(i)*1000+h/2+y
    uv.setXY(i,(n.getX(i)?Z:X)/span,(n.getY(i)?Z:Y)/span)
   }
  }
 }
 let m=add(geo,key,x+w/2,y+h/2,z+d/2,name)
 if(buildingEntry)m.userData.childPosition=buildingEntry
 if(geo===unit)m.scale.set(w/1000,h/1000,d/1000)
 if(shade)surfaces.push({m,x,z,w,d,y,h})
 return m
}
function round(x,z,y,r,h,key,axis='y',rB=r){
 let m=add(new T.CylinderGeometry(r/1000,rB/1000,h/1000,32),key,x,y+h/2,z)
 if(axis==='z'){m.rotation.x=Math.PI/2;m.position.y=y/1000}
 if(axis==='x'){m.rotation.z=Math.PI/2;m.position.y=y/1000}
 return m
}
function block(x,z,w,d,ao=true){
 if(buildingEntry){
  entrances[buildingEntry].blocks.push([x,z,x+w,z+d])
  return
 }
 blocks.push([x,z,x+w,z+d])
 if(ao)occluders.push([x,z,x+w,z+d])
}
function ambient(){
 let cache=new Map()
 for(let {m,x,z,w,d,y,h} of surfaces){
  let g=m.geometry,p=g.attributes.position,n=g.attributes.normal,colors=new Float32Array(p.count*3)
  let near=occluders.filter(([l,t,r,b])=>x+w+1100>l&&x-1100<r&&z+d+1100>t&&z-1100<b)
  for(let i=0;i<p.count;i++){
   let X=x+w/2+p.getX(i)*1000+n.getX(i)*4,Z=z+d/2+p.getZ(i)*1000+n.getZ(i)*4,Y=y+h/2+p.getY(i)*1000
   let dist=2000
   for(let [l,t,r,b] of near){
    if(l===x&&t===z&&r===x+w&&b===z+d&&h>40)continue
    if((n.getX(i)>0&&r<X)||(n.getX(i)<0&&l>X)||(n.getZ(i)>0&&b<Z)||(n.getZ(i)<0&&t>Z))continue
    dist=Math.min(dist,Math.sqrt(Math.max(0,l-X,X-r)**2+Math.max(0,t-Z,Z-b)**2))
   }
   let f=1-.31*Math.exp(-dist/310)-.18*Math.exp(-dist/70)
   if(!n.getY(i))f*=1-.28*Math.exp(-Y/240)-.15*Math.exp(-(H-Y)/220)
   colors.set([f,f,f],i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  if(!cache.has(m.material)){let a=m.material.clone();a.vertexColors=true;cache.set(m.material,a)}
  m.material=cache.get(m.material)
 }
}
// 与客餐厅共用世界坐标纹理和地面反射，门套下也铺满毛洞。
const stoneAreas=[]
function floorFinish(x,z,w,d,key,name){
 box(x,z,w,d,-18,18,key,name,true)
 if(key==='stone')(buildingEntry?entrances[buildingEntry].stone:stoneAreas).push([x,z,w,d])
}
function buildShell(){
 function buildFloor([x,z,r,b,id,key]){
  let w=r-x,d=b-z,name=spaces[id].name
  group('地面')
  box(x,z,w,d,-160,142,'base',name+' · 楼板')
  floorFinish(x,z,w,d,key,name+' · 地面')
  group('顶面');box(x,z,w,d,H,100,'ivory',name+' · 顶面')
 }
 function buildWall([axis,a,b,start,end,holes]){
  let horizontal=axis==='x',th=b-a
  function rect(p,q,s,t){return horizontal?[p,s,q-p,t-s]:[s,p,t-s,q-p]}
  function run(p,q,y,h,key,s=a,t=b,name,ao){return box(...rect(p,q,s,t),y,h,key,name,ao)}
  function wall(p,q,y,h){
   if(p>=q||h<=0)return
   let coords=rect(p,q,a,b);group('墙体')
   run(p,q,y,h,'plaster',a,b,'墙体',true)
   if(y<CUT&&y+h>CUT){
    let cap=run(p,q,CUT-2,3,'cap');caps.add(cap)
   }
   if(y===0){
    block(...coords)
    if(!(addition&&a===wallWest))run(p,q,0,SKIRTING_HEIGHT,'trim',a-7,b+7,'踢脚线')
    group('地面');run(p,q,-160,160,'base')
   }
  }
  let cursor=start
  for(let [p,q,y,top,kind,name] of holes){
   // 主卫移门洞按完成面标注。两侧门套各占墙内 35 mm，避免墙体与门框重面。
   const inset=name==='主卫移门'?35:0
   wall(cursor,p-inset,0,H);wall(p-inset,q+inset,0,y)
   wall(p-inset,q+inset,top,H-top);cursor=q+inset
   let mid=(a+b)/2,wide=q-p
   group('门窗')
   if(y===0){
    group('地面')
    if(addition&&['入户','儿童房','主卫移门','主卧','次卧','厨房'].includes(name)){
     run(p-inset,q+inset,-160,142,'base',a,b,name+' · 门洞楼板')
     floorFinish(...rect(p-inset,q+inset,a,b),'stone',name+' · 门洞通铺')
    }else run(p,q,-160,160,'sill',a,b,name+' · 门槛')
    group('顶面');run(p,q,H,100,'ivory')
    group('门窗')
    if(name==='主卫移门')continue // 由各门款的门框单独收口
    const jamb=name==='儿童房'?40:35
    for(let u of [p-inset,q-jamb+inset]){
     run(u,u+jamb,0,top,'door',a-20,b+20,name+' · 门套')
     if(name==='衣帽间'||name==='儿童房')block(...rect(u,u+jamb,a-20,b+20),false)
    }
    run(p,q,top-45,45,'door',a-20,b+20)
    if(kind==='门'&&name!=='入户')continue
    if(name==='入户'){
     run(p+35,q-35,0,top-45,'entry',a+20,a+80,'入户门')
     run(q-360,q-355,40,top-130,'coal',a+80,a+85)
     run(p+135,p+165,860,450,'brass',a+80,a+124)
     block(...rect(p,q,a,a+80));continue
    }
   }
   if(y>0)run(p-18,q+18,y,35,'sill',a-20,b+20,'窗台')
   let count=wide>2400?3:wide>1100?2:1
   const rail=(l,r,k,v)=>run(l,r,k,v,'coal',mid-36,mid+36,name+' · 窗框')
   rail(p,q,y,57);rail(p,q,top-60,60)
   for(let i=0;i<=count;i++){
    let u=p+i*wide/count
    rail(Math.max(p,u-26),Math.min(q,u+26),y,top-y)
   }
   if(name==='南阳台'){
    for(let u of [p+68,q-93]){
     run(u,u+25,890,215,'steel',mid-56,mid-30,'推拉门拉手')
     run(u+5,u+20,915,164,'shadow',mid-58,mid-56)
    }
    for(let k of [-52,52])run(p,q,0,10,'steel',mid+k-6,mid+k+6,'推拉门轨道')
   }
   if(name==='次卧南窗'||name==='主卧南窗'||name==='客卫窗')rail(p,q,y+825,36)
   if(kind==='窗'){
    run(p,q,y,top-y,'glass',mid-5,mid+5,name)
   }else{
    // 漫游时从中间开启的玻璃扇通行
    if(count===3){
     for(let s of [p,q-wide/3]){
      run(s,s+wide/3,0,top,'glass',mid-6,mid+6,name)
      block(...rect(s,s+wide/3,mid-30,mid+30),false)
     }
    }
   }
  }
  wall(cursor,end,0,H)
 }
 floors.forEach((floor,i)=>{if(!addition||i!==9)buildFloor(floor)})
 walls.forEach((wall,i)=>{if(!addition||i!==6)buildWall(wall)})
 // 两个门位只各建一小段入口，复用全屋其余部分和门扇动画。
 if(addition)for(const [key,entry] of Object.entries(childEntries)){
  buildingEntry=key
  entrances[key]={blocks:[],stone:[]}
  buildFloor(entry.floor)
  buildWall(childWall(entry))
  buildingEntry=null
 }
 group('南阳台 · 护栏')
 function rail(x,z,w,d){
  box(x,z,w,d,0,90,'trim');box(x,z,w,d,90,1050,'glass');box(x-8,z-8,w+16,d+16,1140,45,'coal')
  block(x,z,w,d,false)
 }
 rail(0,11010,4050,35);rail(0,9800,35,1210);rail(4015,9800,35,1210)
 for(let x of [18,1350,2700,4030])box(x-18,11006,36,44,0,1140,'coal')
 group('墙体')
 for(let [x,z,w,d] of [[1550,2020,470,300],[3620,0,400,435],[7180,4040,740,350],addition?childShaft:[5960,0,820,410]]){
  box(x,z,w,d,0,H,'plaster','管井',true);block(x,z,w,d)
  caps.add(box(x,z,w,d,CUT-2,3,'cap'))
 }
}
function trim(){
 group('饰面')
 function panels(x,z,d,n,key,label='墙板'){
  for(let j=0;j<n;j++)box(x,z+j*d/n,24,d/n-4,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,key,label,true)
 }
 panels(4020,6710,2840,4,'oat')
 panels(4016,5950,745,1,'veneer')
 box(4014,6688,12,18,0,H-181,'light','客厅 · 竖向灯带')
 box(4006,6350,11,86,1220,86,'black','客厅开关')
 box(4006,6400,11,94,320,82,'trim','墙插')
 panels(7889,6180,3350,5,'oat')
 if(id&&!addition){
  // 从客卫门套南缘铺到柜端，保证过道和餐厅之间不留断开的白墙。
  box(5389,2054,10,2476,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'trim','东墙拼缝底衬')
  panels(5365,2054,2476,4,'oat','餐厅东墙护墙板')
 }else if(!addition)panels(5365,2600,3320,5,'oat','餐厅东墙护墙板')
 box(8,7220,45,2230,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'marble','电视墙 · 白色纹理岩板',true)
 for(let z of [7740,8930])box(53,z,3,2,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'taupe')
 panels(9,5100,1180,3,'pearl')
 for(let z=5630;z<5930;z+=16)box(33,z,9,13,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'oat')
 for(let z of [8320,9140])for(let y of z===8320?[305,1070]:[305]){
  box(54,z-190,8,376,y,84,'ash','电视墙插座排')
  for(let i=0;i<5;i++){
   box(62,z-188+i*75,6,71,y+2,80,'taupe')
   for(let t of [18,43])box(68,z-188+i*75+t,3,6,y+32,12,'shadow')
  }
 }
 for(let [x,z,y] of [[58,7610,320],[4015,8290,340],[7882,6700,340],[7882,6700,634],[7882,8980,340],[7882,8980,634],[5359,3240,350],[-3645,7670,300]]){
  if(addition&&x===5359)continue
  box(x,z,5,120,y,83,'trim');box(x-1,z+15,7,37,y+12,57,'coal')
 }
 group('顶面')
 for(let [x,z,w,d] of [[1550,0,2470,2320],[4270,0,1550,950],[5550,2370,2370,2020],[5550,1200,2370,920],[5960,0,1960,1200],[4270,1200,1130,1400]]){
  if(z===2370){
   if(!addition){
    box(x,z,w,d,H-160,160,'gypsum','主卫吊顶')
    box(6300,3240,500,220,2532,8,'light','主卫顶灯')
   }
   continue
  }
  if(addition&&x>=4270)continue
  box(x,z,w,d,H-160,160,'ivory')
  for(let j=300;j<w;j+=300)box(x+j,z,3,d,H-162,3,'sill')
  box(x+w/2-215,z+d/2-145,430,290,H-166,7,'light')
 }
 box(0,9800,4050,1250,H-110,110,'plaster')
 for(let j=230;j<4050;j+=230)box(j,9800,3,1250,H-113,4,'ash')
 for(let j of [600,3400])round(j,10410,H-119,47,10,'black')
 function soffit(x,z,w,d,depth=280){
  for(let [l,t,a,b] of [[x,z,w,depth],[x,z+d-depth,w,depth],[x,z+depth,depth,d-2*depth],[x+w-depth,z+depth,depth,d-2*depth]]){
   if(addition&&x===2100&&t===z){
    // 北边吊顶延伸至儿童房门墙，底面连到东侧墙板，保留灯槽内缘。
    box(l,t,a,b,H-188,188,'ivory','餐厅北侧吊顶')
    box(4270,2220,5400-4270,z-2220,H-188,188,'ivory','餐厅门口吊顶').userData.childPosition='recessed'
    continue
   }
   box(l,t,a,b,H-185,185,'ivory')
   box(l+9,t+9,a-18,b-18,H-188,3,'ivory')
  }
  if(x!==-3650)cove(x+depth,z+depth,w-2*depth,d-2*depth)
  if(x===0||x===2100)return
  for(let k of [x+depth/2,x+w-depth/2])for(let u of [.27,.72]){
   // 西侧南端的原筒灯在衣柜上方，试排隐藏，现场需移位。
   if(addition&&x===4270&&k===4410&&u===.72)continue
   round(k,z+u*d,H-191,42,9,'black');round(k,z+u*d,H-194,30,5,'light')
  }
 }
 soffit(0,5950,4050,3600,335);soffit(2100,2600,3300,3350)
 soffit(4270,6180,3650,3350);soffit(-3650,6075,3400,3050)
 for(let [x,z,w,d] of [[560,6320,35,2860],[3470,6320,35,2860],[2450,3200,2570,34],[2450,5270,2570,34]]){
  box(x,z,w,d,H-13,13,'black')
  for(let j=0;j<4;j++){
   let k=100+j*620
   if(w<d)box(x+8,z+k,19,215,H-14,2,'steel')
   else box(x+k,z+8,215,18,H-14,2,'steel')
  }
 }
 for(let [x,z] of [[2025,7740],[3710,4220],[4800,1790],[1050,5520],[2710,1180],[6680,3380],[6810,1510],[2000,10400]]){
  for(let i=-1;i<2;i++)round(x,z+i*140,H-9,37,9,'coal')
 }
}


function tap(x,z,y,sign=1,finish){
 round(x,z,y,21,215,finish??'chrome');round(x,z+78*sign,y+201,15,163,finish??'chrome','z')
 round(x,z+150*sign,y+165,15,38,finish??'chrome')
 box(x+21,z-10,13,66,y+73,18,finish??'steel')
}
function cabinets(){
 // 双冰箱和窄拉篮由 createFitout 统一构建。
 group('厨房 · 橱柜')
 function lower(x,z,w,d,n,side){
  block(x,z,w,d)
  box(x+18,z+18,w-36,d-36,0,105,'shadow')
  box(x,z,w,d,105,740,'trim')
  for(let i=0;i<n;i++){
   if(!side)box(x+i*w/n,z+d,w/n-4,18,106,693,'kitchen','地柜')
   else box(side>0?x+w:x-18,z+i*d/n,18,d/n-4,106,693,'kitchen','地柜')
  }
  box(x-15,z,w+30,d+10,844,42,'quartz','石英石台面')
 }
 lower(1565,0,2040,565,4,0);lower(1565,575,530,1430,3,1);lower(3425,575,580,1050,2,-1)
 box(1560,15,2030,23,885,65,'quartz')
 box(2310,116,790,390,887,12,'black');box(2340,137,730,345,899,4,'screen')
 round(2710,322,904,37,5,'chrome');tap(2730,81,888)
 box(1610,785,445,775,887,20,'black','灶台')
 for(let z of [986,1368]){
  round(1810,z,908,137,16,'steel');round(1810,z,924,110,14,'black')
  for(let a of [0,Math.PI/2]){let m=box(1650,z-8,320,16,942,14,'coal');m.rotation.y=a}
  round(2000,z,909,24,32,'chrome')
 }
 group('吊柜')
 for(let i=0;i<4;i++){
  box(1550,35+i*495,350,490,1590,920,'kitchen','吊柜')
  box(3660,441+i*290,360,285,1590,920,'kitchen','吊柜')
 }
 box(1560,752,395,855,1500,90,'black','油烟机')
 box(1580,770,480,820,1491,16,'steel')
 group('厨房 · 橱柜')
 box(3415,1638,605,682,0,2510,'kitchen','电器高柜');block(3415,1638,605,682)
 box(3389,1652,31,656,765,620,'black','嵌入式烤箱')
 box(3382,1670,8,620,795,365,'screen')
 box(3376,1652,13,656,1230,155,'steel')
 for(let z of [1740,2220])round(3360,z,1310,39,42,'black','x')
 box(3330,1680,45,595,1165,30,'steel')
 for(let y of [310,1610,2110])box(3410,1650,8,657,y,6,'trim')
 if(addition)return
 group('北阳台 · 家政台')
 box(4270,10,460,665,0,861,'sill','北阳台 · 家政台占位');block(4270,10,460,665)
 box(4270,15,475,675,861,25,'quartz')
 box(4360,128,348,415,887,5,'steel','家政池');tap(4330,237,890)
}
function bathrooms(){
 function basin(x,z,w,n,sign,depth=500){
  const extra=depth-500
  box(x,z,w,depth-(extra?8:0),255,538,'coal','悬空浴室柜');block(x,z,w,depth)
  box(x,extra?z:z-12,w,extra?depth:524,797,109,'white','台盆')
  let front=z+(sign>0?depth-(extra?8:0):-8)
  for(let j=0;j<n;j++){
   let cx=x+(j+.5)*w/n
   for(let k of [-1,0])box(cx+k*w/n/2+3,front,w/n/2-6,8,276,473,'shadow')
   box(cx-230,z+extra+98,460,314,906,5,'basin')
   box(cx-200,z+extra+108,400,290,911,2,'sill')
   round(cx,z+extra+250,913,19,5,'chrome')
   tap(cx,z+extra+(sign>0?57:443),906,sign)
  }
  let mz=z+(sign>0?7:473)
  box(x,mz,w,20,1110,1020,'mirror','镜面')
  box(x,mz-3,w,26,1110,12,'brass')
 }
 function wc(x,z){
  box(x,z,175,381,0,705,'white','坐便器水箱')
  box(x-3,z-5,185,391,705,22,'quartz')
  round(x+94,z+190,727,35,4,'chrome')
  let seat=round(x+380,z+190,0,187,405,'white','y',124);seat.scale.x=1.42
  let lid=round(x+380,z+190,405,188,46,'quartz');lid.scale.x=1.44
  block(x,z,650,380)
 }
 function shower(x,z,d,wide){
  box(x,z,wide,d,1,24,'sill','淋浴底盘')
  box(x,z,32,d,26,2100,'glass','淋浴隔断')
  for(let k of [27,2090])box(x,z,32,d,k,31,'black')
  for(let t of [z,z+d-31])box(x,t,32,31,27,2090,'black')
  box(x+32,z,wide-35,25,27,2070,'glass')
  box(x+32,z,wide-35,28,2092,28,'black')
  box(x+wide-34,z,30,28,25,2075,'black')
  box(x-22,z+d*.42,25,24,812,360,'steel')
  let fx=x+wide-82,fz=z+d*.54
  round(fx,fz,915,16,1020,'chrome')
  round(fx-126,fz,1930,14,280,'chrome','x')
  round(fx-254,fz,1880,113,49,'chrome')
  round(fx,fz,950,36,277,'chrome','z')
  round(x+210,z+205,25,46,5,'steel')
  block(x,z,wide,d,false)
 }
 group('主卫 · 洁具')
 const [vanityX,vanityWidth,basinCount]=addition?.vanity??[5580,1480,2]
 basin(vanityX,2370,vanityWidth,basinCount,1,addition?.vanityDepth)
 if(addition)showerOpen({group,box,round,block,add})
 else {wc(5550,3270);shower(7080,2375,1665,835)}
 if(addition)return
 group('客卫 · 洁具')
 // 旋转洁具使台盆面向房门，重新登记全局碰撞位置
 function turn(make,x,z,rect){
  let k=section.children.length;make()
  blocks.pop();occluders.pop()
  let g=new T.Group();g.name='客卫 · 固定洁具'
  for(let child of section.children.slice(k))g.add(child)
  g.rotation.y=-Math.PI/2;g.position.set(x/1000,0,z/1000)
  section.add(g);block(...rect)
 }
 turn(()=>wc(0,0),6550,420,[6169,420,381,650])
 turn(()=>basin(0,0,1050,1,1),7920,1040,[7420,1040,500,1050])
 const corners=[[6790,0],[6790,580],[7250,1010],[7910,1010]]
 for(let i=1;i<corners.length;i++){
  let [x,z]=corners[i-1],[u,v]=corners[i],d=Math.hypot(u-x,v-z)
  for(let [y,h,key] of [[0,34,'trim'],[34,2040,'glass'],[2074,23,'black']]){
   let m=box((x+u-d)/2,(z+v)/2-11,d,22,y,h,key,'客卫 · 淋浴隔断')
   m.rotation.y=-Math.atan2(v-z,u-x)
  }
  box(x-11,z-11,22,22,34,2063,'black')
 }
 block(6790,0,1120,580,false);block(7010,580,900,215,false);block(7250,795,660,215,false)
 round(7840,460,875,15,1150,'chrome');round(7700,460,2020,13,300,'chrome','x')
 round(7550,460,1970,118,47,'chrome');round(7840,460,920,30,255,'chrome','z')
 round(7700,770,1,43,5,'steel');box(7010,762,24,25,820,355,'steel')
 for(let [x,z,w,d] of [[5550,2370,2370,2020],[5960,0,1960,1200],[5550,1200,2370,920]]){
  group('墙体')
  if(addition&&z===2370)continue
  if(z!==1200)box(x,z,9,d,0,H,'bath','墙砖',true);if(z!==2370)box(x+w-9,z,9,d,0,H,'bath','墙砖',true)
  if(z!==0&&z!==1200)box(x,z,w,9,0,H,'bath','墙砖',true)
 }
}
buildShell();trim();detail2026();cabinets();bathrooms()
const motion=createFitout(id,home,block,addition?.fridges)
const api={home,box,round,block,group,add,layers,tap}
const fittings=addition?.build(api)
if(fittings){
 fittings.childDoor=buildChild(api,walls[0][5],SKIRTING_HEIGHT)
 fittings.child=fittings.childDoor.pivot
 furnish(api,spaces)
 fittings.wardrobe=buildWardrobe(api)
 const parts=[]
 for(const root of [home,caps])root.traverse(m=>{if(m.userData.childPosition)parts.push(m)})
 const fixedBlocks=blocks.length,fixedStone=stoneAreas.length
 fittings.childDoor.setPosition=key=>{
  const entry=childEntries[key]
  if(!Object.hasOwn(childEntries,key))throw Error('未知儿童房门位')
  for(const m of parts)m.visible=m.userData.childPosition===key
  walls[6]=childWall(entry)
  floors[9]=entry.floor
  spaces[8].area=entry.area
  measures[12][1]=measures[12][3]=entry.wall+60
  blocks.splice(fixedBlocks,Infinity,...entrances[key].blocks)
  stoneAreas.splice(fixedStone,Infinity,...entrances[key].stone)
  fittings.child.position.z=entry.hinge/1000
  fittings.childDoor.position=key
 }
 fittings.childDoor.setPosition('recessed')
}
ambient()



// 依据补拍照片复原吊顶内缘的暖光渐变，导出 GLB 时保留颜色。
function cove(x,z,w,d){
 for(let [l,t,a,b] of [[x,z,w,4],[x,z+d-4,w,4],[x,z,4,d],[x+w-4,z,4,d]]){
  box(l,t,a,b,H-15,15,'cove','灯槽')
  let geo=new T.BoxGeometry(a/1000,.161,b/1000,1,12,1)
  let m=add(geo,'ivory',l+a/2,H-95.5,t+b/2,'灯槽 · 暖白反光')
  let p=geo.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
   let u=p.getY(i)/.161+.5,f=Math.pow(u,3)
   colors.push(.59+.41*f,.56+.30*f,.54+.12*f)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  m.material=m.material.clone();m.material.vertexColors=true;m.material.emissive.setRGB(.28,.219,.153)
  box(l-4,t-4,a+8,b+8,H-188,13,'white','灯槽收口')
 }
}
function detail2026(){
 group('饰面')
 // 入户门右侧与餐厅之间的包板
 box(1365,5100,735,18,SKIRTING_HEIGHT,2510-SKIRTING_HEIGHT,'pearl','玄关端板',true)
 for(let x of [1410,2045])box(x,5118,3,3,SKIRTING_HEIGHT,2510-SKIRTING_HEIGHT,'trim','端板分缝')
 for(let i=0;i<4;i++)box(2100,2600+630*i,16,627,SKIRTING_HEIGHT,2510-SKIRTING_HEIGHT,'pearl','餐厅西墙面板',true)
 box(38,5410,15,102,1150,144,'black','入户面板')
 box(4100,5925,246,25,SKIRTING_HEIGHT,2504-SKIRTING_HEIGHT,'veneer','主卧门左饰面')
 box(5261,5925,120,25,SKIRTING_HEIGHT,2504-SKIRTING_HEIGHT,'veneer','主卧门右饰面')
 box(4346,5925,915,25,2260,244,'veneer','主卧门头饰面')
 box(4050,5925,55,25,SKIRTING_HEIGHT,2504-SKIRTING_HEIGHT,'veneer')
 for(let x of [4350,5215])box(x,5913,45,25,0,2260,'wood','主卧 · 门套线')
 box(4350,5913,910,25,2215,45,'wood')
 // 主卧门扇贴西墙开启，门把手朝室内
 group('门窗')
 box(4335,6178,42,bedroomDoor.leaf,12,2198,'veneer','主卧 · 内开木门',true)
 block(4335,6178,42,bedroomDoor.leaf,false)
 for(let y of [900,1000])round(4389,6920,y,27,32,'black','x')
 box(4400,6780,25,149,988,19,'black','卧室门把手')
 for(let y of [210,1840])round(4348,6182,y,12,120,'brass')
 group('饰面')
 for(let j=0;j<4;j++)box(4270,6180+837.5*j,12,835,SKIRTING_HEIGHT,H-5-SKIRTING_HEIGHT,'pearl','主卧 · 西墙护墙板')
 // 饰面随衣帽间门洞裁切，避免覆盖门套和通道。
 const [,,northFace,,,[ [closetStart] ]]=walls.find(w=>w[5].some(h=>h[5]==='衣帽间'))
 for(let x of [5420,6000])box(x,northFace,Math.min(560,closetStart-x),14,SKIRTING_HEIGHT,H-6-SKIRTING_HEIGHT,'pearl','主卧 · 北墙饰面')
 for(let [z,n] of [[7180,1],[7480,3],[8180,2]]){
  for(let y of [340,1040]){
   if(z===7180&&y>500)continue
   for(let j=0;j<n;j++){
    box(4283,z+j*87,8,85,y,86,'ash','主卧 · 插座面板')
    for(let t of [30,50])box(4291,z+j*87+t,2,5,y+34,9,'trim')
   }
  }
 }
 box(5480,6196,88,12,1140,90,'black','主卧 · 控制面板')
 box(5555,6196,86,10,315,86,'ash','主卧 · 门侧插座')
 group('顶面')
 box(0,5100,2100,850,H-185,185,'ivory','玄关吊顶')
 box(3940,5940,18,3590,H-193,8,'light','客厅东侧灯带')
 function grille(x,z,length,master){
  let name=master?'主卧':'客餐厅'
  let run=(s,t,w,d,y,h,key,part)=>
   box(x+s,z+t,w,d,y,h,key,name+part)
  run(0,1,length,9,H-150,117,'white',' · 送风框')
  run(9,10,length-18,6,H-141,100,'black',' · 送风口')
  for(let j=1;j<6;j++)run(9,16,length-18,3,H-141+16*j,4,'taupe',' · 送风百叶')
  let a=master?length+120:2380
  run(0,-276,a,226,H-195,12,'sill',' · 回风框')
  run(5,-270,a-10,214,H-197,3,'black',' · 回风口')
  for(let j=0;j<15;j++)run(6,-267+j*14,a-12,4,H-199,2,'gray',' · 回风百叶')
 }
 grille(1420,6285,1230,false)
 grille(4560,6460,1080,true)
}

return {id,home,layers,blocks,caps,motion,fittings,floors,walls,spaces,measures,stoneAreas}
}
