import * as T from 'three'
import {H,CUT,floors,walls,spaces} from './data.js'
import {maps,mats} from './finish.js'
const home=new T.Group();home.name='A4 · 精装现状'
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
 m.castShadow=key!=='glass';m.receiveShadow=true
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
function buildShell(){
 for(let [x,z,r,b,id,key] of floors){
  let w=r-x,d=b-z,name=spaces[id].name
  group('地面')
  box(x,z,w,d,-160,142,'base',name+' · 楼板')
  box(x,z,w,d,-18,18,key,name+' · 地面',true)
  group('顶面');box(x,z,w,d,H,100,'ivory',name+' · 顶面')
 }
 for(let [axis,a,b,start,end,holes] of walls){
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
    run(p,q,0,67,'trim',a-7,b+7,'踢脚线')
    group('地面');run(p,q,-160,160,'base')
   }
  }
  let cursor=start
  for(let [p,q,y,top,kind,name] of holes){
   wall(cursor,p,0,H);wall(p,q,0,y);wall(p,q,top,H-top);cursor=q
   let mid=(a+b)/2,wide=q-p
   group('门窗')
   if(y===0){
    group('地面');run(p,q,-160,160,'sill',a,b,name+' · 门槛')
    group('顶面');run(p,q,H,100,'ivory')
    group('门窗')
    for(let u of [p,q-35])run(u,u+35,0,top,'door',a-20,b+20,name+' · 门套')
    run(p,q,top-45,45,'door',a-20,b+20)
    if(kind==='门'&&name!=='入户')continue
    if(name==='入户'){
     run(p+35,q-35,0,top-45,'trim',a+20,a+80,'入户门')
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
 group('南阳台 · 护栏')
 function rail(x,z,w,d){
  box(x,z,w,d,0,90,'trim');box(x,z,w,d,90,1050,'glass');box(x-8,z-8,w+16,d+16,1140,45,'coal')
  block(x,z,w,d,false)
 }
 rail(0,11010,4050,35);rail(0,9800,35,1210);rail(4015,9800,35,1210)
 for(let x of [18,1350,2700,4030])box(x-18,11006,36,44,0,1140,'coal')
 group('墙体')
 for(let [x,z,w,d] of [[1550,2020,470,300],[3620,0,400,435],[7180,4040,740,350],[5960,0,820,410]]){
  box(x,z,w,d,0,H,'plaster','管井',true);block(x,z,w,d)
  caps.add(box(x,z,w,d,CUT-2,3,'cap'))
 }
}
function trim(){
 group('饰面')
 function panels(x,z,d,n,key){
  for(let j=0;j<n;j++)box(x,z+j*d/n,24,d/n-4,70,H-70,key,'墙板',true)
 }
 panels(4020,7200,2350,4,'oat');panels(3960,7200,430,1,'wood')
 panels(7889,6180,3350,5,'oat')
 panels(5365,2600,3320,5,'oat')
 box(8,7220,45,2170,68,H-68,'quartz','背景墙',true)
 for(let z of [7910,8670])box(53,z,3,3,68,H-68,'taupe')
 for(let z=5310;z<6210;z+=30)box(6,z,20,19,70,H-70,'wood')
 for(let [x,z,y] of [[58,8070,320],[58,8390,970],[58,8660,320],[4015,8290,340],[7882,6700,340],[7882,6700,634],[7882,8980,340],[7882,8980,634],[5359,3240,350],[-3645,7670,300]]){
  box(x,z,5,120,y,83,'trim');box(x-1,z+15,7,37,y+12,57,'coal')
 }
 group('顶面')
 for(let [x,z,w,d] of [[1550,0,2470,2320],[4270,0,1550,950],[5550,2370,2370,2020],[5550,1200,2370,920],[5960,0,1960,1200],[4270,1200,1130,1400]]){
  box(x,z,w,d,H-160,160,'ivory')
  for(let j=300;j<w;j+=300)box(x+j,z,3,d,H-162,3,'sill')
  box(x+w/2-215,z+d/2-145,430,290,H-166,7,'light')
 }
 box(0,9800,4050,1250,H-110,110,'plaster')
 for(let j=230;j<4050;j+=230)box(j,9800,3,1250,H-113,4,'ash')
 for(let j of [600,3400])round(j,10410,H-119,47,10,'black')
 function soffit(x,z,w,d,depth=280){
  for(let [l,t,a,b] of [[x,z,w,depth],[x,z+d-depth,w,depth],[x,z+depth,depth,d-2*depth],[x+w-depth,z+depth,depth,d-2*depth]]){
   box(l,t,a,b,H-185,185,'ivory')
   box(l+9,t+9,a-18,b-18,H-188,3,'ivory')
  }
  for(let k of [x+depth/2,x+w-depth/2])for(let u of [.27,.72]){
   round(k,z+u*d,H-191,42,9,'black');round(k,z+u*d,H-194,30,5,'light')
  }
 }
 soffit(0,5950,4050,3600,335);soffit(2100,2600,3300,3350)
 soffit(4270,6180,3650,3350);soffit(-3650,6075,3400,3050)
 for(let [x,z,w,d] of [[560,6320,35,2860],[3470,6320,35,2860],[2450,3200,2570,34],[2450,5270,2570,34]]){
  box(x,z,w,d,H-13,13,'black');box(x+10,z+10,w-20,d-20,H-14,2,'light')
 }
 for(let [x,z] of [[2025,7740],[3710,4220],[4800,1790],[1050,5520],[2710,1180],[6680,3380],[6810,1510],[2000,10400]]){
  for(let i=-1;i<2;i++)round(x,z+i*140,H-9,37,9,'coal')
 }
}
export {home,layers,caps,blocks}

function tap(x,z,y,sign=1){
 round(x,z,y,21,215,'chrome');round(x,z+78*sign,y+201,15,163,'chrome','z')
 round(x,z+150*sign,y+165,15,38,'chrome')
 box(x+21,z-10,13,66,y+73,18,'steel')
}
function cabinets(){
 group('餐厅 · 灰色高柜')
 let X=3080,Z=2600
 box(X,Z,935,570,0,2510,'gray','高柜');block(X,Z,935,600)
 box(X+20,Z+569,895,3,55,63,'coal')
 for(let i=0;i<2;i++){
  let x=X+i*468
  for(let [y,h] of [[125,831],[962,1140],[2108,400]]){
   box(x,Z+570,462,24,y,h,'gray','门板',true)
   box(x+144,Z+594,180,19,y+(y<200?735:80),10,'steel')
  }
 }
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
 group('北阳台 · 家政台')
 box(4270,10,460,665,0,861,'sill','北阳台 · 家政台占位');block(4270,10,460,665)
 box(4270,15,475,675,861,25,'quartz')
 box(4360,128,348,415,887,5,'steel','家政池');tap(4330,237,890)
}
function bathrooms(){
 function basin(x,z,w,n,sign){
  box(x,z,w,500,255,538,'coal','悬空浴室柜');block(x,z,w,500)
  box(x,z-12,w,524,797,109,'white','台盆')
  let front=z+(sign>0?500:-8)
  for(let j=0;j<n;j++){
   let cx=x+(j+.5)*w/n
   for(let k of [-1,0])box(cx+k*w/n/2+3,front,w/n/2-6,8,276,473,'shadow')
   box(cx-230,z+98,460,314,906,5,'basin')
   box(cx-200,z+108,400,290,911,2,'sill')
   round(cx,z+250,913,19,5,'chrome')
   tap(cx,z+(sign>0?57:443),906,sign)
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
 basin(5580,2370,1480,2,1);wc(5550,3270);shower(7080,2375,1665,835)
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
  if(z!==1200)box(x,z,9,d,0,H,'bath','墙砖',true);if(z!==2370)box(x+w-9,z,9,d,0,H,'bath','墙砖',true)
  if(z!==0&&z!==1200)box(x,z,w,9,0,H,'bath','墙砖',true)
 }
}
buildShell();trim();cabinets();bathrooms();ambient()


