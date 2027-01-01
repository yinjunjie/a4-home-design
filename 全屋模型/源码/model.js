import {eastLayout,buildEast,movedFridges,northFridges} from './east-child.js'
import {vanity,kitchenSink,utility,handShower} from './wet-fixtures.js'
import {glazing,balcony,openLeaf} from './openings.js'
import {wallWest} from './laundry.js'
import {buildWardrobe} from './wardrobe.js'
import {furnish} from './furniture.js'
import {showerOpen} from './shower.js'
import {childLayout,buildChild,childShaft,drainShaft,drainRight} from './child.js'
import * as T from 'three'
import {H,CUT,bedroomDoor,floors as originalFloors,walls as originalWalls,spaces as originalRooms,measures as originalMeasures} from './data.js'
import {createFitout,schemes} from './fitout.js'
import {maps,mats} from './finish.js'

// 按主卧实景估算，墙板与格栅下沿齐踢脚线顶。单位 mm。
const SKIRTING_HEIGHT=12

export function createVariant(id,addition=null,moved=0,cross=false){
const east=id===2
const home=new T.Group();home.name='A4 · '+(addition?.name??schemes[id])+(cross?' · 横床西南门':moved===2?' · 改门移冰箱朝北':moved?' · 改门移冰箱':'')
const walls=originalWalls.slice(),floors=originalFloors.slice(),spaces=originalRooms.map(o=>({...o})),measures=originalMeasures.slice()
spaces[1].note='厨房门旁为两台独立嵌入式冰箱，合计柜宽暂估 1200 mm。'
if(addition){
 const plan={walls,floors,spaces,measures}
 addition.layout(plan)
 childLayout(plan)
}
if(east)eastLayout({walls,floors,spaces,measures},moved,cross)
measures.push(moved===2?[4765,northFridges.start,4765,5925]:moved?[movedFridges.face,5270,movedFridges.face+600,5270]:addition?[addition.fridges.face,5660,addition.fridges.face+600,5660]:[3080,3000,4280,3000])
const layers={},blocks=[],caps=new T.Group(),surfaces=[],occluders=[]
let section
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
 if(key==='stone'&&name!=='厨房 · 地面')stoneAreas.push([x,z,w,d])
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
   // 卫浴与北阳台按墙段贴砖，窗洞、门洞随实体墙裁切。
   const tile=(l,r,side)=>{
    l=Math.max(l,p);r=Math.min(r,q)
    if(l<r)run(l,r,y,h,'bath',side>0?b:a-4,side>0?b+4:a,'窗边墙砖',true)
   }
   if(!east&&a===7920)tile(2370,4390,-1)
   if(!addition){
    if(a===-240){tile(4270,5820,1);tile(5960,7920,1)}
    if(a===4020)tile(0,950,1)
    if(a===5820)tile(0,950,-1)
    if(a===950)tile(4270,5820,-1)
    if(a===4390)tile(5550,7920,-1)
    if(a===5400)tile(1200,2120,1)
    if(a===2120)tile(5550,7920,-1)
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
   let mid=(a+b)/2
   group('门窗')
   if(y===0){
    group('地面')
    if(addition&&['入户','儿童房','主卫移门','主卧','次卧','厨房'].includes(name)){
     run(p-inset,q+inset,-160,142,'base',a,b,name+' · 门洞楼板')
     floorFinish(...rect(p-inset,q+inset,a,b),'stone',name+' · 门洞通铺')
    }else run(p,q,-160,160,'sill',a,b,name+' · 门槛')
    group('顶面');run(p,q,H,100,'ivory')
    group('门窗')
    if(east&&(name==='儿童房'||name==='主卧隐形门'||name==='主卧厕间'))continue // 暗框及门板由 buildEast 生成
    if(name==='主卫移门')continue // 由各门款的门框单独收口
    const jamb=name==='儿童房'?40:35
    for(let u of [p-inset,q-jamb+inset]){
     run(u,u+jamb,0,top,'door',a-20,b+20,name+' · 门套')
     if(['衣帽间','儿童房','主卧厕间'].includes(name))block(...rect(u,u+jamb,a-20,b+20),false)
    }
    run(p,q,top-45,45,'door',a-20,b+20)
    if(kind!=='推拉门'&&name!=='入户'){
     // 双盆 B 的原衣帽间门已由厕间左右铰交互接管。
     if(!addition||name!=='衣帽间')openLeaf({box,round,block},name,a,b,p,q)
     continue
    }
    if(name==='入户'){
     run(p+35,q-35,0,top-45,'entry',a+20,a+80,'入户门')
     run(q-360,q-355,40,top-130,'coal',a+80,a+85)
     run(p+135,p+165,860,450,'brass',a+80,a+124)
     block(...rect(p,q,a,a+80));continue
    }
   }
   if(name==='儿童房西窗'){
    // 窗洞左侧约 50 mm 在竖井后，窗台伸入室内的部分让开竖井。
    run(p-18,q+18,y,35,'sill',a-20,b,'儿童房西窗 · 窗台')
    run(drainRight,q+18,y,35,'sill',b,b+20,'儿童房西窗 · 窗台出挑')
   }else if(y>0)run(p-18,q+18,y,35,'sill',a-20,b+20,'窗台')
   glazing({run,rect,block},p,q,y,top,mid,name)
  }
  wall(cursor,end,0,H)
 }
 floors.forEach(buildFloor)
 walls.forEach(buildWall)
 group('南阳台 · 护栏')
 balcony({box,round,block})
 group('墙体')
 const shafts=[[1550,2020,470,300],[3620,0,400,435],east?[7135,4070,840,350]:[7180,4040,740,350],addition?childShaft:[5960,0,820,410]]
 if(addition)shafts.push(drainShaft)
 for(const shaft of shafts){
  const [x,z,w,d]=shaft
  box(x,z,w,d,0,H,!addition&&x===5960?'bath':'plaster',shaft===drainShaft?'儿童房西北角 · 原洗衣机排水竖井':'管井',true);block(x,z,w,d)
  caps.add(box(x,z,w,d,CUT-2,3,'cap'))
 }
}
function trim(){
 group('饰面')
 function panels(x,z,d,n,key,label='墙板'){
  for(let j=0;j<n;j++)box(x,z+j*d/n,24,d/n-4,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,key,label,true)
 }
 if(moved){
  // 新门厅两侧连续墙板，开关与灯带移到门洞南侧。
  box(4020,5950,24,347,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'oat','主卧 · 隐形门北板')
  box(4020,6297,24,836,2214,H-2214,'oat','主卧 · 隐形门头板')
  box(4020,7133,24,297,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'oat','主卧 · 隐形门南板')
  box(4018,7430,12,14,0,H-181,'light','客厅 · 竖向灯带')
  panels(4020,7444,2106,3,'oat')
  box(4009,7230,11,86,1220,86,'black','客厅开关')
  box(4009,7230,11,94,320,82,'trim','墙插')
 }else{
  panels(4020,6710,2840,4,'oat')
  panels(4016,5950,745,1,'veneer')
  box(4014,6688,12,18,0,H-181,'light','客厅 · 竖向灯带')
  box(4006,6350,11,86,1220,86,'black','客厅开关')
  box(4006,6400,11,94,320,82,'trim','墙插')
 }
 panels(7889,6180,3350,5,'oat')
 if(cross){
  panels(5365,2070,3060,5,'oat','餐厅东墙护墙板')
  box(5365,5130,24,770,2200,H-2200,'oat','西南门 · 门头墙板')
  box(5365,5900,24,22,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'oat','西南门 · 南收口')
 }else if(east){
  // 门头沿用墙板的竖缝，窄边收口遮蔽暗框。
  box(5365,2070,24,442,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'oat','主卫改儿童房 · 北侧墙板')
  box(5365,2512,24,736,2151,H-2151,'oat','主卫改儿童房 · 门头墙板')
  for(let i=0;i<4;i++)box(5365,3248+i*668,24,664,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'oat','餐厅东墙护墙板')
 }else if(!addition)panels(5365,2600,3320,5,'oat','餐厅东墙护墙板')
 box(8,7220,45,2230,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'marble','电视墙 · 白色纹理岩板',true)
 for(const z of [7216,9450]){
  box(8,z,47,5,12,2498,'light','电视墙 · 侧灯带')
  box(56,z,2,4,12,2498,'cove','电视墙 · 灯槽')
 }
 // 窗侧端板与电视墙的阴缝，灯光由侧边向墙面衰减。
 box(8,9455,26,95,12,2498,'oat','电视墙 · 窗侧端板')
 box(34,9455,2,94,12,2498,'pearl','电视墙 · 侧光底板')
 const beam=add(new T.PlaneGeometry(2.498,.092),'wash',37,1261,9502,'电视墙 · 暖光')
 beam.rotation.set(0,Math.PI/2,-Math.PI/2,'YXZ')
 beam.castShadow=beam.receiveShadow=false
 // 门侧仅有 20 mm 收边，避免发光面伸到次卧门洞内。
 box(8,7200,29,16,12,2498,'pearl','电视墙 · 门侧收口')
 for(let i=0;i<4;i++)box(-3640,6075+762.5*i,14,760,12,2498,'pearl','次卧 · 西墙墙板',true)
 for(const z of [6590,8500]){
  for(const y of [315,635])box(-3626,z,6,y===635?246:86,y,82,'ash','次卧 · 插座面板')
 }
 box(-268,7340,18,160,1140,84,'coal','次卧 · 开关')
 box(-268,7810,18,328,318,82,'ash','次卧 · 插座面板')
 panels(9,5100,1180,3,'pearl')
 for(let z=5630;z<5930;z+=16)box(33,z,9,13,SKIRTING_HEIGHT,H-SKIRTING_HEIGHT,'oat')
 for(let z of [8320,9140])for(let y of z===8320?[305,1070]:[305]){
  box(54,z-190,8,376,y,84,'ash','电视墙插座排')
  for(let i=0;i<5;i++){
   box(62,z-188+i*75,6,71,y+2,80,'taupe')
   for(let t of [18,43])box(68,z-188+i*75+t,3,6,y+32,12,'shadow')
  }
 }
 for(let [x,z,y] of [[58,7610,320],[4015,8290,340],[7882,6700,340],[7882,6700,634],[7882,8980,340],[7882,8980,634],[5359,3240,350],[-3625,7670,300]]){
  if((addition||east)&&x===5359)continue
  box(x,z,5,120,y,83,'trim');box(x-1,z+15,7,37,y+12,57,'coal')
 }
 group('顶面')
 for(let [x,z,w,d] of [[1550,0,2470,2320],[4270,0,1550,950],[5550,2370,2370,2020],[5550,1200,2370,920],[5960,0,1960,1200],[4270,1200,1130,1400]]){
  if(z===2370){
   if(!addition&&!east)box(x,z,w,d,H-160,160,'gypsum','主卫吊顶')
   continue
  }
  if(addition&&x>=4270)continue
  box(x,z,w,d,H-160,160,'ivory')
  if(x===4270&&z===0){
   box(4880,155,430,398,H-165,5,'sill','北阳台 · 检修框')
   box(4885,160,420,388,H-166,4,'ivory','北阳台 · 检修板')
  }
  if(x===1550){
   for(const u of [630,1510])round(2745,u,H-166,37,6,'coal').name='厨房 · 筒灯'
   round(2710,990,H-194,57,34,'white').name='厨房 · 感应器'
  }else if(x!==5960)for(const u of [-80,80])round(x+w/2+u,z+d*.66,H-166,33,6,'coal')

 }
 box(0,9800,4050,1250,H-110,110,'plaster')
 for(const [x,z,w,d] of [[0,10910,4050,140],[0,9800,138,1110],[3912,9800,138,1110]]){
  box(x,z,w,d,2528,62,'ivory','阳台 · 边吊')
  box(x,z,w,d,2524,4,'shadow','阳台 · 顶部阴缝')
 }
 box(280,10020,450,440,2586,4,'sill','阳台 · 检修口')
 box(285,10025,440,430,2585,2,'plaster','阳台 · 检修板')
 for(let j of [910,3400])round(j,10410,H-119,47,10,'black')
 function soffit(x,z,w,d,depth=280){
  for(let [l,t,a,b] of [[x,z,w,depth],[x,z+d-depth,w,depth],[x,z+depth,depth,d-2*depth],[x+w-depth,z+depth,depth,d-2*depth]]){
   if(addition&&x===2100&&t===z){
    // 北边吊顶延伸至儿童房门墙，底面连到东侧墙板，保留灯槽内缘。
    box(l,t,a,b,H-188,188,'ivory','餐厅北侧吊顶')
    continue
   }
   box(l,t,a,b,H-185,185,'ivory')
   box(l+9,t+9,a-18,b-18,H-188,3,'ivory')
  }
  cove(x+depth,z+depth,w-2*depth,d-2*depth)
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
   // 轨道内的小光源共用点阵贴图，避免每颗灯珠增加一次绘制。
   if(w<d)box(x-90,z+k+98,215,19,H-14,2,'track','客餐厅 · 轨道灯组').rotation.y=Math.PI/2
   else box(x+k,z+8,215,18,H-14,2,'track','客餐厅 · 轨道灯组')
  }
 }
 for(const [x,z] of [[2025,7740],[3710,4220],[6850,7790],[-1830,7400]]){
  for(let i=-1;i<2;i++)round(x,z+i*140,H-9,37,9,'coal')
 }
}


function tap(x,z,y,sign=1,finish){
 round(x,z,y,21,215,finish??'chrome');round(x,z+78*sign,y+201,15,163,finish??'chrome','z')
 round(x,z+150*sign,y+165,15,38,finish??'chrome')
 box(x+21,z-10,13,66,y+73,18,finish??'steel')
}
const plumbing={box,round,block,tap,add}
function cabinets(){
 // 双冰箱和窄拉篮由 createFitout 统一构建。
 group('厨房 · 橱柜')
 function lower(x,z,w,d,n,side){
  block(x,z,w,d)
  box(x+18,z+18,w-36,d-36,0,105,'shadow')
  box(x,z,w,d,105,side?740:554,'trim')
  for(let i=0;i<n;i++){
   if(!side)box(x+i*w/n,z+d,w/n-4,18,106,693,'kitchen','地柜')
   else box(side>0?x+w:x-18,z+i*d/n,18,d/n-4,106,693,'kitchen','地柜')
  }
  if(side)box(x-15,z,w+30,d+10,844,42,'counter','厨房 · 侧台面')
  else box(x,z+d,w,18,799,45,'shadow','厨房 · 拉手槽')
 }
 lower(1565,0,2040,565,4,0);lower(1565,575,530,1430,3,1);lower(3425,575,580,1050,2,-1)
 kitchenSink(plumbing)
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
 box(1560,752,395,855,1500,90,'steel','油烟机')
 for(let i=0;i<5;i++)box(1955,1102+i*29,3,12,1540,12,'light','油烟机 · 按键')
 for(let i=0;i<26;i++)box(1630,802+i*29,314,14,1487,5,'coal','油烟机 · 滤网')
 box(1580,770,480,820,1491,16,'steel')
 group('厨房 · 橱柜')
 box(3415,1638,605,682,0,2510,'kitchen','电器高柜');block(3415,1638,605,682)
 box(3389,1652,31,656,765,620,'black','嵌入式烤箱')
 box(3382,1670,8,620,795,365,'screen')
 box(3376,1652,13,656,1230,155,'steel')
 for(let z of [1740,2220])round(3360,z,1310,39,42,'black','x')
 box(3330,1680,45,595,1165,30,'steel')
 for(const y of [310,765,1385,2110]){
  box(3410,1650,8,657,y,5,'trim','电器高柜 · 分缝')
  const k=y+(y===1385?48:-48)
  for(const j of [1860,2090])box(3380,j,35,11,k,11,'chrome')
  box(3374,1854,11,253,k,13,'steel','电器高柜 · 拉手')
 }
 if(addition)return
 group('北阳台 · 家政设备')
 utility(plumbing)
}
function bathrooms(){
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
  handShower(plumbing,fx,fz)
  round(fx,fz,915,16,1020,'chrome')
  round(fx-126,fz,1930,14,280,'chrome','x')
  round(fx-254,fz,1880,113,49,'chrome')
  round(fx,fz,950,36,277,'chrome','z')
  round(x+210,z+205,25,46,5,'steel')
  block(x,z,wide,d,false)
 }
 if(!east){
  group('主卫 · 洁具')
  vanity(plumbing,5580,2370,1480,2)
  if(addition){showerOpen({group,box,round,block,add});return}
  wc(5550,3270);shower(7080,2375,1665,835)
 }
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
 turn(()=>vanity(plumbing,0,0,1050,1),7920,1040,[7410,1040,510,1050])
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
 handShower(plumbing,7840,460)
 round(7840,460,875,15,1150,'chrome');round(7700,460,2020,13,300,'chrome','x')
 round(7550,460,1970,118,47,'chrome');round(7840,460,920,30,255,'chrome','z')
 round(7700,770,1,43,5,'steel');box(7010,762,24,25,820,355,'steel')
 for(const [x,z] of [[7360,2020],[6940,855]]){
  box(x,z,72,72,0,5,'steel','客卫 · 地漏')
  for(let i=0;i<5;i++)box(x+8,z+8+12*i,56,5,5,1,'coal')
 }
 for(let [x,z,w,d] of [[5550,2370,2370,2020],[5960,0,1960,1200],[5550,1200,2370,920]]){
  if(east&&z===2370)continue
  group('墙体')
  if(z!==1200)box(x,z,9,d,0,H,'bath','墙砖',true);if(z!==2370)box(x+w-9,z,9,d,0,H,'bath','墙砖',true)
  if(z===2370)box(x,z,w,9,0,H,'bath','墙砖',true)
 }
}
buildShell();trim();detail2026();cabinets();bathrooms()
const motion=createFitout(moved?1:east?0:id,home,block,moved===2?northFridges:moved?movedFridges:addition?.fridges)
const api={home,box,round,block,group,add,layers,tap}
const fittings=east?buildEast(api,caps,moved,cross):addition?.build(api)
if(addition){
 Object.assign(fittings,buildChild(api,walls[0][5],SKIRTING_HEIGHT))
 fittings.child=fittings.childDoor.pivot
 furnish(api,spaces)
 fittings.wardrobe=buildWardrobe(api)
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
 if(moved){
  for(const x of [4050,4725])box(x,5925,672,25,SKIRTING_HEIGHT,2504-SKIRTING_HEIGHT,'veneer','主卧 · 原门封墙外饰面')
  for(const x of [4282,4851])box(x,6180,566,14,SKIRTING_HEIGHT,H-6-SKIRTING_HEIGHT,'pearl','主卧 · 封墙内饰面')
  box(4270,6180,12,80,SKIRTING_HEIGHT,H-5-SKIRTING_HEIGHT,'pearl','主卧 · 西墙护墙板')
  box(4270,6260,12,910,2260,H-2265,'pearl','主卧 · 西墙门头')
  for(let j=0;j<3;j++)box(4270,7170+j*787,12,784,SKIRTING_HEIGHT,H-5-SKIRTING_HEIGHT,'pearl','主卧 · 西墙护墙板')
 }else{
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
  for(let y of [210,1070,1840])round(4348,6182,y,12,120,'black')
  group('饰面')
  for(let j=0;j<4;j++)box(4270,6180+837.5*j,12,835,SKIRTING_HEIGHT,H-5-SKIRTING_HEIGHT,'pearl','主卧 · 西墙护墙板')
 }
 // 饰面随衣帽间门洞裁切，避免覆盖门套和通道。
 const [,,northFace,,,[ [closetStart] ]]=walls.find(w=>w[5].some(h=>h[5]===(east?'主卧厕间':'衣帽间')))
 for(let x of (east?[5420,6000,6580]:[5420,6000]))box(x,northFace,Math.min(560,closetStart-(east&&!cross?24:0)-x),14,SKIRTING_HEIGHT,H-6-SKIRTING_HEIGHT,'pearl','主卧 · 北墙饰面')
 for(let [z,n] of [[moved?7260:7180,1],[7480,3],[8180,2]]){
  for(let y of [340,1040]){
   if(n===1&&y>500)continue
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
 function grille(x,z,length,name,side=false){
  const run=(s,t,w,d,y,h,key,part)=>side?
   box(x-t-d,z+s,d,w,y,h,key,name+part):
   box(x+s,z+t,w,d,y,h,key,name+part)
  run(0,1,length,9,H-150,117,'white',' · 送风框')
  run(9,10,length-18,6,H-141,100,'black',' · 送风口')
  for(let j=1;j<6;j++)run(9,16,length-18,3,H-141+16*j,4,'taupe',' · 送风百叶')
  let a=name==='客餐厅'?2380:length+120
  run(0,-276,a,226,H-195,12,'sill',' · 回风框')
  run(5,-270,a-10,214,H-197,3,'black',' · 回风口')
  for(let j=0;j<15;j++)run(6,-267+j*14,a-12,4,H-199,2,'gray',' · 回风百叶')
 }
 grille(1420,6285,1230,'客餐厅')
 grille(4560,6460,1080,'主卧')
 grille(-530,6360,1120,'次卧',true)
 // 原交付主卫的暖风设备，局改白色平顶维持现有布置。
 if(!addition&&!east){
  box(6430,3660,462,338,2527,13,'white','主卫 · 风暖面板')
  for(let i=0;i<14;i++)box(6692+i*12,3670,8,312,2525,2,'coal','主卫 · 风暖格栅')
  for(const x of [6020,6620])round(x,2670,2531,36,9,'black')
  for(const z of [5100,5260])round(6670,z,H-8,36,8,'black')
 }
}

return {id,home,layers,blocks,caps,motion,fittings,floors,walls,spaces,measures,stoneAreas}
}
