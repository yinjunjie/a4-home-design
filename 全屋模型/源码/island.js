// 主卫改儿童房三种布局共用。局部 X 从墙面向桌脚，Z 为桌宽方向，Y 为高度（mm）。
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mats} from './finish.js'

export const compactLength=1856,fullLength=2099
const oak=mats.wcOak.clone()
oak.color.setHex(0xffdfbb)
oak.name='岛台 · 浅橡木'
const stone=new T.MeshStandardMaterial({name:'岛台 · 暖白岩板',color:0xf5f2eb,roughness:.43})
const joint=new T.MeshStandardMaterial({color:0x70543c,roughness:.78})

// 一组交叉藤条，孔隙可透视。保留细密的经纬和斜向压条。
function weave(){
 const c=document.createElement('canvas')
 c.width=c.height=128
 const ctx=c.getContext('2d')
 function strand(x,y,u,v,w){
  for(const [color,width] of [['#996031',w+3],['#dca866',w],['#efc887',w*.4]]){
   ctx.strokeStyle=color;ctx.lineWidth=width
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
  }
 }
 for(let n=-128;n<=256;n+=64){
  strand(n,-1,n,129,13);strand(-1,n,129,n,13)
  strand(n-32,0,n+96,128,7);strand(n-32,128,n+96,0,7)
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 return new T.MeshStandardMaterial({name:'椅面 · 藤编',map,alphaTest:.38,side:T.DoubleSide,roughness:.84})
}
const cane=weave()
// 柔和的接地阴影跟随家具移动，细腿及落地框脚各自留接触点。
const shadowMap=(()=>{
 const c=document.createElement('canvas')
 c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff');g.addColorStop(.42,'#ffffff91');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
})()
const contact=new T.MeshBasicMaterial({color:0x432e1e,transparent:true,map:shadowMap,opacity:.44,depthWrite:false})
const diffuse=contact.clone()
diffuse.opacity=.18
function shade(parent,x,z,w,d,material=contact){
 const m=new T.Mesh(new T.PlaneGeometry(w/1000,d/1000),material)
 m.name='接地阴影'
 m.rotation.x=-Math.PI/2;m.position.set(x/1000,.002,z/1000)
 parent.add(m)
}
function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group()
 g.name=name;g.position.set(x/1000,y/1000,z/1000);parent.add(g)
 return g
}
function mesh(parent,name,geo,mat,x,y,z){
 const obj=new T.Mesh(geo,mat)
 obj.position.set(x/1000,y/1000,z/1000)
 obj.name=name;obj.castShadow=obj.receiveShadow=true
 parent.add(obj)
 return obj
}
// 同一块板材的纹理沿长向连续，不把整张木纹压缩在窄边上。
function slab(g,name,x,y,z,w,h,d,mat=oak,grain='x',r=2){
 const geo=new RoundedBoxGeometry(w/1000,h/1000,d/1000,2,r/1000)
 if(mat===oak){
  const {position:p,normal:n,uv}=geo.attributes
  for(let i=0;i<p.count;i++){
   const a=p.getX(i)+x/1000,b=p.getY(i)+y/1000,c=p.getZ(i)+z/1000
   const top=Math.abs(n.getY(i))>.6,end=Math.abs(n.getX(i))>.6
   if(grain==='y')uv.setXY(i,(end?c:a)/.72,top?c:b)
   else if(grain==='z')uv.setXY(i,(top?a:b)/.72,end||top?c:a)
   else uv.setXY(i,(top?c:b)/.72,end?c:a)
  }
 }
 return mesh(g,name,geo,mat,x,y,z)
}
function leg(g,name,a,b,r1,r2,mat=oak){
 const from=new T.Vector3(...a),to=new T.Vector3(...b),mid=from.clone().lerp(to,.5)
 const geo=new T.CylinderGeometry(r2/1000,r1/1000,from.distanceTo(to)/1000,20)
 const m=mesh(g,name,geo,mat,mid.x,mid.y,mid.z)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize())
 return m
}
function cabinet(g){
 const base=group(g,'岛柜')
 shade(base,242,0,790,1210)
 slab(base,'内收底座',237,32,0,410,64,830)
 slab(base,'柜体暗缝',229,386,0,442,644,850,joint)
 for(const sign of [-1,1]){
  slab(base,'岛柜门板',231,380,sign*435,454,628,20,oak,'y',5)
  slab(base,'抽面',231,811,sign*435,454,208,20,oak,'x',4)
  slab(base,'岛柜内侧双门',455,383,sign*209,20,634,415,oak,'y')
  slab(base,'滑轨侧框',232,748,sign*416,452,80,18,oak)
 }
 slab(base,'桌面滑槽',228,709,0,452,12,850,joint)
 slab(base,'电源面板木框',232,844,0,464,148,854,oak,'z',6)
 slab(base,'轨道插座',465,844,0,6,78,752,mats.graphite,'z',3)
 slab(base,'供电槽',469,844,0,2,9,742,mats.black)
 for(const z of [-188,188]){
  leg(base,'插座圆环',[469,844,z],[484,844,z],34,34,mats.black)
  leg(base,'插座面板',[484,844,z],[486,844,z],30,30,mats.coal)
  for(const s of [-1,1]){
   slab(base,'插孔',487,853,z+s*8,2,9,3,mats.black)
   slab(base,'插孔',487,831,z+s*10,2,10,3,mats.black).rotation.x=-s*.48
  }
  slab(base,'地线孔',487,841,z,2,8,3,mats.black)
 }
 slab(base,'岛柜岩板',233,924,0,466,12,890,stone,'x',4)
}
function table(g){
 // 1690 mm 的整块活动桌板滑入岛柜，展开后仍搭接约 55 mm。
 slab(g,'餐桌木衬',-845,733,0,1690,26,804,oak,'x',5)
 slab(g,'餐桌岩板',-845,752,0,1690,12,810,stone,'x',4)
 for(const s of [-1,1])slab(g,'框脚立柱',-33,360,s*374,62,720,54,oak,'y',4)
 for(const y of [21,699])slab(g,'框脚横撑',-33,y,0,62,42,694,oak,'z',3)
 shade(g,-33,0,192,1180)
}
function woodChair(){
 const g=new T.Group()
 g.name='原木餐椅'
 shade(g,0,0,710,690,diffuse)
 slab(g,'实木椅面',0,441,0,444,28,422,oak,'x',13)
 for(const s of [-1,1]){
  shade(g,195*s,-190,104,100)
  shade(g,190*s,205,104,100)
  leg(g,'前腿',[195*s,1.3,-190],[163*s,430,-156],12,21)
  leg(g,'后腿',[190*s,1.9,205],[161*s,430,149],13,22)
  leg(g,'椅背立柱',[161*s,410,150],[147*s,792,211],21,14)
  slab(g,'侧枨',160*s,406,0,26,43,316,oak,'z')
  slab(g,'横枨',0,406,153*s,322,43,25)
 }
 // 曲木靠背，两端向前包裹，背板略后倾。
 const back=slab(g,'弧形靠背',0,750,207,456,133,23,oak,'x',11)
 const geo=back.geometry,p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/.228
  p.setZ(i,p.getZ(i)-.037*u*u+.155*p.getY(i))
  p.setY(i,p.getY(i)-.012*u*u)
 }
 geo.computeVertexNormals()
 return g
}
function wovenPanel(g,name,w,h,x,y,z){
 const panel=group(g,name,x,y,z)
 function rim(shape,inset){
  const a=(w/2-inset)/1000,b=(h/2-inset)/1000,r=(52-inset)/1000
  shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.quadraticCurveTo(a,-b,a,-b+r)
  shape.lineTo(a,b-r);shape.quadraticCurveTo(a,b,a-r,b)
  shape.lineTo(-a+r,b);shape.quadraticCurveTo(-a,b,-a,b-r)
  shape.lineTo(-a,-b+r);shape.quadraticCurveTo(-a,-b,-a+r,-b)
  return shape
 }
 const frame=rim(new T.Shape(),0)
 frame.holes.push(rim(new T.Path(),24))
 const geo=new T.ExtrudeGeometry(frame,{depth:.018,bevelSegments:3,bevelThickness:.004,bevelSize:.004})
 mesh(panel,'藤椅木框',geo,oak,0,0,-9)
 const web=new T.ShapeGeometry(rim(new T.Shape(),19))
 const {position:p,uv}=web.attributes
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/.029,p.getY(i)/.029)
 mesh(panel,'藤编',web,cane,0,0,0)
 return panel
}
function wovenChair(){
 const g=new T.Group()
 g.name='藤编餐椅'
 shade(g,0,0,710,690,diffuse)
 for(const s of [-1,1])shade(g,183*s,0,95,540)
 shade(g,0,201,475,88)
 wovenPanel(g,'藤编座面',440,414,0,441,0).rotation.x=-Math.PI/2
 wovenPanel(g,'藤编靠背',444,242,0,715,204).rotation.x=.155
 // 镀铬悬臂椅架，前腿和地面回弯为一根连续钢管。
 const path=new T.CurvePath()
 let point=new T.Vector3(-.183,.735,.197)
 function line(next){path.add(new T.LineCurve3(point,next));point=next}
 function bend(mid,next){path.add(new T.QuadraticBezierCurve3(point,mid,next));point=next}
 const v=(x,y,z)=>new T.Vector3(x/1000,y/1000,z/1000)
 line(v(-183,470,168));bend(v(-183,416,159),v(-183,416,111))
 line(v(-183,416,-145));bend(v(-183,416,-196),v(-183,365,-196))
 line(v(-183,65,-196));bend(v(-183,12,-196),v(-183,12,-143))
 line(v(-183,12,156));bend(v(-183,12,201),v(-138,12,201))
 line(v(138,12,201));bend(v(183,12,201),v(183,12,156))
 line(v(183,12,-143));bend(v(183,12,-196),v(183,65,-196))
 line(v(183,365,-196));bend(v(183,416,-196),v(183,416,-145))
 line(v(183,416,111));bend(v(183,416,159),v(183,470,168))
 line(v(183,735,197))
 mesh(g,'镀铬悬臂架',new T.TubeGeometry(path,160,.012,10),mats.chrome,0,0,0)
 for(const s of [-1,1])leg(g,'座面支撑',[-206,419,s*153],[206,419,s*153],10,10,mats.chrome)
 return g
}
const timber=woodChair(),woven=wovenChair()
export function buildIsland(home,moved){
 const originX=moved?3645:2116,originZ=moved?2600:4395
 const island=group(home,'岛台餐桌',originX,0,originZ)
 if(moved)island.rotation.y=-Math.PI/2
 cabinet(island)
 const slider=group(island,'伸缩桌面')
 table(slider)
 const chairs=[]
 for(const side of [-1,1])for(const index of [0,1]){
  const chair=(side===1?timber:woven).clone()
  chair.rotation.y=side===1?0:Math.PI
  // 原布局北移 200 mm 后，冰箱侧藤椅再往桌下收 165 mm，避开门扇。
  chair.position.z=side*(!moved&&side<0?.259:.424)
  island.add(chair);chairs.push({chair,index})
 }
 let length=compactLength,target=compactLength
 function place(){
  slider.position.x=length/1000
  for(const {chair,index} of chairs)chair.position.x=(465+(length-465-66)*(.25+index*.5))/1000
 }
 place()
 function extend(on){target=on?fullLength:compactLength}
 function advance(dt){
  if(length===target)return false
  length+=Math.sign(target-length)*Math.min(Math.abs(target-length),dt*440)
  place()
  return true
 }
 function blocks(x,z,r){
  const u=moved?z-originZ:x-originX,v=moved?originX-x:z-originZ
  if(u>-r&&u<length+r&&Math.abs(v)<(u<466+r?445:405)+r)return true
  return chairs.some(({chair})=>Math.abs(v-chair.position.z*1000)<236+r&&Math.abs(u-chair.position.x*1000)<232+r)
 }
 return {extend,advance,blocks,get length(){return length},get target(){return target}}
}
