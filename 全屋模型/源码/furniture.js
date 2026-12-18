import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import plan from './furniture.json' with {type:'json'}

// 与全屋 SVG 共用 [西边 X, 北边 Z, 东西长, 南北长]，单位 mm。局部坐标以家具西北角为原点。
export function furnish({group,layers,block},spaces){
 const finish=(name,color,roughness=.8,metalness=0,options={})=>
  new T.MeshStandardMaterial({name,color,roughness,metalness,...options})
 const steel=finish('亮铬管',0xe4e9ef,.19,.55),ink=finish('炭黑烤漆',0x262728,.37,.13)
 const enamel=finish('象牙白烤漆',0xf2efe6,.45),leather=finish('黑皮革',0x303030,.52)
 const flax=finish('本色亚麻',0xe3d9c7),white=finish('棉布',0xfffcf3),sand=finish('暖灰织物',0xb9afa2)
 const blue=finish('群青',0x254e82),red=finish('朱红',0xc83724),wood=finish('榉木',0xc69b72)
 const glass=finish('浅烟色玻璃',0x91b4b7,.12,.15,{transparent:true,opacity:.36,depthWrite:false})
 const bulb=finish('乳白玻璃',0xfff9e5,.32,0,{emissive:0xffdfad,emissiveIntensity:.55})
 let root
 function place(id,name,solid=true,angle=0){
  const [x,z,w,d]=plan[id]
  group(name)
  root=layers[name]
  root.position.set(x/1000,0,z/1000)
  if(angle){
   const pivot=new T.Group()
   root.position.set((x+w/2)/1000,0,(z+d/2)/1000)
   root.rotation.y=-angle*Math.PI/180
   pivot.position.set(-w/2000,0,-d/2000)
   root.add(pivot);root=pivot
   const pad=(Math.cos(root.parent.rotation.y)+Math.abs(Math.sin(root.parent.rotation.y))-1)*w/2
   block(x-pad,z-pad,w+2*pad,d+2*pad)
  }else if(solid)block(x,z,w,d)
  return [w,d]
 }
 const cube=new T.BoxGeometry(),disk=new T.CylinderGeometry(1,1,1,40),ball=new T.SphereGeometry(1,32,20)
 function mesh(geo,mat,x,y,z,name){
  const m=new T.Mesh(geo,mat)
  m.position.set(x/1000,y/1000,z/1000)
  m.name=name||mat.name
  m.castShadow=mat!==glass;m.receiveShadow=true
  root.add(m)
  return m
 }
 function box(x,y,z,w,h,d,mat,r=0,name){
  const geo=r?new RoundedBoxGeometry(w/1000,h/1000,d/1000,3,r/1000):cube
  const m=mesh(geo,mat,x+w/2,y+h/2,z+d/2,name)
  if(!r)m.scale.set(w/1000,h/1000,d/1000)
  return m
 }
 function cylinder(x,y,z,r,h,mat){
  const m=mesh(disk,mat,x,y+h/2,z)
  m.scale.set(r/1000,h/1000,r/1000)
  return m
 }
 function tube(points,r=12,mat=steel){
  const p=points.map(a=>new T.Vector3(...a).multiplyScalar(.001))
  const curve=new T.CurvePath()
  let start=p[0]
  for(let i=1;i<p.length-1;i++){
   const shift=q=>q.clone().sub(p[i]).clampLength(0,.042).add(p[i])
   const a=shift(p[i-1]),b=shift(p[i+1])
   curve.add(new T.LineCurve3(start,a))
   curve.add(new T.QuadraticBezierCurve3(a,p[i],b))
   start=b
  }
  curve.add(new T.LineCurve3(start,p.at(-1)))
  mesh(new T.TubeGeometry(curve,p.length===2?1:points.length*18,r/1000,12,false),mat,0,0,0)
 }
 // 图案烘焙入 GLB，地毯不参与漫游碰撞。
 function rug(id,name,accent){
  const [w,d]=place(id,name,false)
  const c=document.createElement('canvas');c.width=400;c.height=560
  const g=c.getContext('2d')
  g.fillStyle='#e3d9c4';g.fillRect(0,0,400,560)
  g.fillStyle=accent;g.beginPath();g.arc(0,460,96,0,Math.PI*2);g.fill()
  g.fillStyle='#b7a991';g.fillRect(0,0,175,88)
  g.fillStyle='#333638'
  for(let i=0;i<5;i++)g.fillRect(38+i*9,0,3,185)
  g.fillRect(0,358,335,4);g.fillRect(270,170,4,390)
  g.fillStyle='#b54d34';g.beginPath();g.arc(270,135,40,0,Math.PI*2);g.fill()
  g.fillStyle='#53392912'
  for(let y=0;y<560;y+=3)g.fillRect(0,y,400,1)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  box(0,2,0,w,8,d,finish(name,0xffffff,1,0,{map}))
 }
 rug('livingRug','客厅 · 几何地毯','#385474')
 rug('bedRug','主卧 · 几何地毯','#77786e')

 // 西墙岩板中心，按屏幕有效对角线计算，机身另留窄边框。
 const [,tvLength]=place('tv','客厅 · 75 英寸电视',false)
 const center=plan.tvCenter,screenH=plan.tvInches*25.4/Math.hypot(16,9)*9,screenW=screenH*16/9
 box(-42,center-155,295,42,310,110,ink)
 box(-42,center-155,tvLength-405,42,310,110,ink)
 box(0,center-475,0,52,950,tvLength,ink,8,'电视机身')
 const screen=finish('关屏玻璃',0x171d26,.17,.22)
 box(52,center-screenH/2,(tvLength-screenW)/2,3,screenH,screenW,screen,1,'75 英寸 · 16∶9')
 box(53,center-472,825,2,2,26,steel)
 const [,length]=place('console','客厅 · 悬浮电视柜')
 box(0,165,0,310,250,length,ink,6)
 for(const z of [145,1110])box(-22,225,z,22,95,115,ink)
 for(let i=0;i<3;i++)box(310,172,5+i*630,20,235,625,leather,3)
 box(0,415,0,330,9,length,ink,3)
 for(let i=0;i<2;i++)box(85,424+i*32,1280+i*30,198,32,300,i?white:blue,3)

 place('sofa','客厅 · 三人沙发')
 for(const z of [48,2252]){
  tube([[780,150,z],[780,18,z],[78,18,z],[78,150,z]],15)
  tube([[70,260,z],[70,530,z],[789,530,z],[789,260,z]],14)
  box(42,508,z-46,782,76,92,leather,32)
 }
 box(18,145,23,860,135,2254,flax,36)
 tube([[710,215,24],[16,215,24],[16,215,2276],[710,215,2276]],13)
 for(let i=0;i<3;i++){
  const z=108+i*696
  box(12,273,z,713,167,692,flax,56)
  box(667,268,z,186,545,692,flax,64).rotation.z=-.135
 }
 for(const [z,m,a] of [[137,blue,-.18],[1820,red,.19]]){
  const cushion=box(454,432,z,166,363,346,m,81)
  cushion.rotation.set(a,0,-.29)
 }
 for(const [id,name,mat] of [['sideNorth','北',ink],['sideSouth','南',red]]){
  place(id,'客厅 · 圆几'+name)
  cylinder(190,0,190,140,12,ink);cylinder(190,12,190,16,515,steel)
  cylinder(190,527,190,190,18,mat)
 }
 place('coffee','客厅 · 玻璃茶几')
 for(const z of [60,1040])tube([[40,354,z],[40,24,z],[560,24,z],[560,354,z]],14)
 for(const x of [40,560])tube([[x,347,45],[x,347,1055]],12)
 box(0,360,0,600,18,1100,glass,7)
 box(127,378,148,260,30,345,ink,2)
 box(140,408,170,222,19,302,white,2).rotation.y=.08
 box(165,427,191,65,1,65,red)
 cylinder(340,378,815,116,18,ink);cylinder(340,396,815,105,3,sand)

 // 单椅朝东南，连续弯管围合悬空的黑色座面。
 place('chair','客厅 · 弯管单椅',true,plan.chairAngle)
 for(const z of [32,668]){
  tube([[130,359,z],[645,359,z],[645,25,z],[48,25,z],[48,590,z],[637,590,z],[637,359,z]],13)
  box(85,572,z-29,531,36,58,leather,16)
  tube([[165,330,z],[52,742,z]],13)
 }
 for(const x of [90,595])tube([[x,25,32],[x,25,668]])
 box(130,360,60,536,69,580,leather,27).rotation.z=.06
 box(68,430,40,68,309,620,leather,26).rotation.z=.27
 tube([[52,731,32],[52,731,668]])

 const [bw,bd]=place('bed','主卧 · 双人床')
 for(const x of [110,bw-180])for(const z of [95,bd-95])cylinder(x,10,z,25,147,steel)
 box(0,146,0,bw,166,bd,sand,38,'床架')
 box(bw-98,300,0,98,700,bd,flax,40,'软包床头')
 box(22,312,30,2000,222,1800,white,65,'主卧 · 床垫')
 // 圆角被面叠加缓和褶皱，保留床品的柔软轮廓。
 const duvet=box(2,448,6,1530,185,1848,white,88)
 const pos=duvet.geometry.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  pos.setY(i,pos.getY(i)+.012*Math.sin(7*z+3*x)+.007*Math.cos(16*z-2*x))
 }
 duvet.geometry.computeVertexNormals()
 box(1280,589,10,260,68,1840,flax,33)
 box(222,578,0,455,67,1860,blue,30)
 for(const z of [0,1844]){
  box(222,290,z,455,323,16,blue,8)
  for(const x of [265,294])box(x,292,z===0?-.5:1858.5,12,321,2,flax)
 }
 for(const x of [265,294])box(x,644,28,12,2,1804,flax)
 for(const z of [100,1000]){
  box(1570,532,z,420,164,760,white,80).rotation.z=.16
  box(1500,628,z+110,225,205,535,sand,90).rotation.z=.32
 }
 for(const [id,name] of [['nightNorth','北'],['nightSouth','南']]){
  place(id,'主卧 · 床头柜'+name)
  for(const z of [22,408])tube([[24,252,z],[24,14,z],[406,14,z],[406,252,z]])
  box(12,240,0,418,245,430,ink,8)
  box(0,253,11,18,215,408,enamel,4)
  cylinder(240,485,215,95,16,steel)
  cylinder(240,501,215,11,182,steel)
  cylinder(240,662,215,44,28,ink)
  mesh(ball,bulb,240,788,215,'乳白球灯').scale.setScalar(.108)
 }

 const [depth,span]=place('wardrobe','主卧 · 床尾衣柜')
 // 柜身止于周边吊顶下，正面封板在灯槽外补至层高。双轨门只沿 Z 移动。
 box(12,0,12,540,82,span-24,ink)
 box(0,82,0,18,2418,span,wood)
 for(const z of [0,span/2-9,span-18])box(18,82,z,494,2418,18,enamel)
 for(const y of [82,2100,2482])box(18,y,0,494,18,span,enamel)
 for(const y of [430,770,1110,1450,1790])box(18,y,1060,494,18,1022,enamel)
 tube([[270,1960,18],[270,1960,1041]],14)
 for(let z=160;z<1000;z+=142){
  tube([[270,1960,z],[270,1855,z],[70,1760,z],[470,1760,z],[270,1855,z]],9,wood)
 }
 box(0,2500,0,depth,12,span,enamel)
 box(265,2512,0,depth-265,188,2038,enamel)
 for(const y of [82,2462])box(512,y,0,88,20,span,ink)
 const track=new T.Group();track.name='衣柜 · 北侧移门';root.add(track)
 const cabinet=root
 for(const i of [0,1]){
  root=i?cabinet:track
  const x=i?514:560,z=i?1030:0
  box(x,103,z,38,2358,1070,ink,3)
  box(x+25,118,z+14,14,2328,1042,enamel,3)
  box(x+38,2070,z+14,2,6,1042,ink)
 }
 spaces[0].note='东侧三人沙发，西侧岩板居中挂装 75 英寸电视。'
 spaces[4].note='床头靠东，西侧为双轨推拉衣柜。床尾净距约 830 mm，柜后插座需复核。'
 spaces[0].view=[850,7110,3550,7900,1360,-.18,68]
 spaces[4].view=[4700,6600,7030,7900,1390,-.22,72]
 return track
}
