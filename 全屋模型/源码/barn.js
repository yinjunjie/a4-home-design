import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// 毫米。墙面 X=5365，餐厅侧门扇背面 X=5350；轨道沿 Z，向南开。
export function buildBarn(fixed,node,local,faces){
 const from=2865,to=3590,width=800,thickness=40
 const pivot=node('主卫谷仓门轴',5330,from)
 fixed.add(pivot)
 faces.push(local(pivot,'主卫 · 谷仓门',0,1120,width/2,thickness,2220,width,'oat'))
 // 无环境贴图的室内场景，用沿圆管的明暗带表现拉丝银色的反光。
 const steel=new T.MeshStandardMaterial({name:'谷仓门 · 拉丝不锈钢',color:0xf4f9ff,roughness:.32,metalness:.32,vertexColors:true})
 const gasket=new T.MeshStandardMaterial({name:'谷仓门 · 石墨色胶圈',color:0x35393d,roughness:.66})
 function hardware(parent,name,geo,x,y,z,axis='y',dark=false){
  if(axis==='x')geo.rotateZ(-Math.PI/2)
  if(axis==='z')geo.rotateX(Math.PI/2)
  if(!dark){
   const {normal:n,position:p}=geo.attributes,colors=[]
   for(let i=0;i<n.count;i++){
    const t=axis==='y'?n.getZ(i):n.getY(i)
    const grain=axis==='x'&&Math.abs(n.getX(i))>.99?
     .85+.45*Math.cos(2*Math.atan2(p.getY(i),p.getZ(i))+.8):
     .65+.88*Math.exp(-((t-.24)**2)/.055)+.52*Math.exp(-((t+.72)**2)/.025)
    const intensity=grain/1.54
    colors.push(intensity,intensity,intensity)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  }
  const m=new T.Mesh(geo,dark?gasket:steel)
  m.name='谷仓门 · '+name
  m.position.set(x/1000,y/1000,z/1000)
  m.castShadow=m.receiveShadow=true
  parent.add(m)
  return m
 }
 function tube(parent,name,x,y,z,r,length,axis,dark=false){
  return hardware(parent,name,new T.CylinderGeometry(r/1000,r/1000,length/1000,48),x,y,z,axis,dark)
 }
 // 横杆、墙座和两端止挡固定不动。端部滚轮中心分别停在 2993、4262。
 tube(fixed,'不锈钢圆轨',5325,2310,3630,14,1710,'z')
 for(const z of [2825,3330,3820,4435]){
  tube(fixed,'墙座',5362,2310,z,27,6,'x')
  tube(fixed,'支承套筒',5348,2310,z,8,22,'x')
 }
 for(const z of [2778,4482])tube(fixed,'圆轨端盖',5325,2310,z,16,6,'z')
 for(const z of [2933,4322]){
  tube(fixed,'限位环',5325,2310,z,21,22,'z')
  tube(fixed,'止挡柱',5325,2346,z,10,40,'y')
  tube(fixed,'止挡胶套',5325,2363,z,14,22,'y',true)
 }
 // 门扇两端各有一只带槽滚轮。滚动半径 40，轮缘外径 92。
 const wheels=[]
 for(const z of [128,width-128]){
  const wheel=new T.Group()
  wheel.name='谷仓门 · 滚轮轴'
  wheel.position.set(-.005,2.364,z/1000)
  pivot.add(wheel);wheels.push(wheel)
  tube(wheel,'滚轮踏面',0,0,0,40,26,'x',true)
  for(const x of [-15,15])tube(wheel,'不锈钢轮缘',x,0,0,46,4,'x')
  tube(wheel,'轴承圈',-18,0,0,34,2,'x',true)
  tube(wheel,'轮毂',-20,0,0,30,3,'x')
  tube(pivot,'轮轴',-24,2364,z,12,20,'x')
  hardware(pivot,'圆角吊片',new RoundedBoxGeometry(.008,.318,.042,4,.004),-38,2220,z)
  tube(pivot,'轴帽',-45,2364,z,15,6,'x')
  tube(pivot,'轴心',-49,2364,z,6,2,'x',true)
  tube(pivot,'防跳销',-17,2285,z,7,34,'x')
  for(const y of [2100,2188]){
   tube(pivot,'吊片垫柱',-27,y,z,12,14,'x')
   tube(pivot,'圆头紧固件',-44,y,z,10,4,'x')
   tube(pivot,'螺钉孔',-46.5,y,z,3,1,'x',true)
  }
 }
 tube(pivot,'圆管拉手',-76,1040,98,11,420,'y')
 for(const y of [876,1204]){
  tube(pivot,'拉手座',-23,y,98,18,6,'x')
  tube(pivot,'拉手连接',-50,y,98,9,50,'x')
 }
 // 内侧薄指扣和门边回拉扣。底导向固定在开关门扇重叠区域中，不设地轨。
 local(pivot,'谷仓门 · 内拉手框',21,1040,98,2,240,38,'chrome')
 local(pivot,'谷仓门 · 内拉手槽',22.5,1040,98,1,215,24,'coal')
 local(pivot,'谷仓门 · 回拉扣',0,1040,.5,18,92,1.2,'coal')
 local(fixed,'谷仓门 · 下导向座',5330,4,3628,58,8,34,'steel')
 for(const x of [5305,5355])tube(fixed,'下导轮',x,19,3628,4,22,'y',true)
 return {pivot,from,to,width,thickness,roll(progress){
  for(const wheel of wheels)wheel.rotation.x=-(to-from)*progress/40
 }}
}
