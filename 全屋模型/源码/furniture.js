import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import plan from './furniture.json' with {type:'json'}

// 与全屋 SVG 共用 [西边 X, 北边 Z, 东西长, 南北长]，单位 mm。局部坐标以家具西北角为原点。
export function furnish({group,layers,block},spaces){
 const finish=(name,color,roughness=.8,metalness=0,options={})=>
  new T.MeshStandardMaterial({name,color,roughness,metalness,...options})
 const steel=finish('亮铬管',0xe4e9ef,.22,.44),ink=finish('炭黑烤漆',0x262728,.37,.13)
 const front=finish('冷白烤漆',0xf4f6ff,.38)
 const satin=finish('缎面银',0xd4d9de,.35,.29)
 const under=finish('开放格内衬',0x89919d,.54,.12)
 const recess=finish('开放格背板',0x434954,.65)
 const shelf=finish('开放格底板',0x929aa7,.46,.11,{vertexColors:true})
 let root
 function place(id,name,solid=false){
  const [x,z,w,d]=plan[id]
  group(name)
  root=layers[name]
  root.position.set(x/1000,0,z/1000)
  if(solid)block(x,z,w+plan.handleProjection,d)
  return [w,d]
 }
 const cube=new T.BoxGeometry(),disk=new T.CylinderGeometry(1,1,1,40),ball=new T.SphereGeometry(1,32,20)
 function mesh(geo,mat,x,y,z,name){
  const m=new T.Mesh(geo,mat)
  m.position.set(x/1000,y/1000,z/1000)
  m.name=name||mat.name
  m.castShadow=true;m.receiveShadow=true
  root.add(m)
  return m
 }
 function box(x,y,z,w,h,d,mat,r=0,name){
  const geo=r?new RoundedBoxGeometry(w/1000,h/1000,d/1000,3,r/1000):cube
  const m=mesh(geo,mat,x+w/2,y+h/2,z+d/2,name)
  if(!r)m.scale.set(w/1000,h/1000,d/1000)
  return m
 }
 // 西墙岩板中心，按屏幕有效对角线计算，机身另留窄边框。
 const [,tvLength]=place('tv','客厅 · 75 英寸电视',false)
 const center=plan.tvCenter,screenH=plan.tvInches*25.4/Math.hypot(16,9)*9,screenW=screenH*16/9
 box(-42,center-155,295,42,310,110,ink)
 box(-42,center-155,tvLength-405,42,310,110,ink)
 box(0,center-475,0,52,950,tvLength,ink,8,'电视机身')
 const screen=finish('关屏玻璃',0x171d26,.17,.22)
 box(52,center-screenH/2,(tvLength-screenW)/2,3,screenH,screenW,screen,1,'75 英寸 · 16∶9')
 box(53,center-472,825,2,2,26,steel)

 // IMG_2027 的三联落地柜。长向为 Z，+X 为正面，尺寸按照片比例试排。
 const [depth,length]=place('console','客厅 · 三联电视柜',true)
 const {consoleHeight:h,shelfHeight:s,handleProjection:pull}=plan
 const r=6,step=(length-2*r)/3
 function rail(x,y,z,axis,len){
  const m=mesh(disk,steel,x,y,z,'电视柜 · 银色圆框')
  m.scale.set(r/1000,len/1000,r/1000)
  if(axis==='x')m.rotation.z=-Math.PI/2
  if(axis==='z')m.rotation.x=Math.PI/2
 }
 for(const x of [r,depth-r]){
  for(const y of [r,s,h-r])rail(x,y,length/2,'z',length-2*r)
 }
 // 前框上下两层共用连接球。
 for(let i=0;i<=3;i++){
  const z=r+i*step
  for(const x of [r,depth-r]){
   rail(x,h/2,z,'y',h-2*r)
   for(const y of [r,s,h-r])mesh(ball,steel,x,y,z,'框架接头').scale.setScalar(r/1000)
  }
  for(const y of [r,s,h-r])rail(depth/2,y,z,'x',depth-2*r)
  box(r,r,z-3,depth-2*r,h-2*r,6,i===0||i===3?satin:under,1,'电视柜 · 立板')
 }
 // 开放格里侧受层板遮挡，沿深度方向逐渐压暗，网页和 GLB 共用。
 const bottom=new T.BoxGeometry((depth-4*r)/1000,.006,(step-2*r)/1000,10,1,1)
 const colors=[]
 const points=bottom.attributes.position
 for(let i=0;i<points.count;i++){
  const t=.5+points.getX(i)*1000/(depth-4*r)
  const light=.13+.87*t*t
  colors.push(light,light,light)
 }
 bottom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 for(let i=0;i<3;i++){
  const z=2*r+i*step,w=step-2*r,mid=z+w/2
  box(r,r,z,6,s-r,w,recess,0,'电视柜 · 开放格背板')
  box(r,s,z,6,h-r-s,w,under)
  mesh(bottom,shelf,depth/2,8,mid,'电视柜 · 开放格底板')
  box(r,s-4,z,depth-2*r,8,w,satin,1,'电视柜 · 层板')
  box(depth-27,s+r,z,6,h-s-3*r,w,under)
  box(depth-19,s+r+2,z+2,16,h-s-3*r-4,w-4,front,2,'电视柜 · 白色门板')
  box(depth-3,h-78,mid-19,10,11,38,steel,1)
  box(depth+7,h-83,mid-28,pull-7,21,56,steel,1.5,'电视柜 · 方拉手')
  // 三片拼接顶板，四角为齐平的金属紧固件。
  for(let j=0;j<3;j++){
   const d=(depth-4*r)/3
   box(2*r+j*d,h-9,z,d-1,8,w,satin,1,'电视柜 · 拼接顶板')
  }
  for(const x of [28,depth-28])for(const u of [z+14,z+w-14]){
   mesh(disk,steel,x,h-.7,u,'沉头螺钉').scale.set(.004,.0006,.004)
   box(x-2,h-.4,u-.5,4,.2,1,ink)
  }
 }
 spaces[0].note='西墙保留 75 英寸电视，下方居中布置三联电视柜，白色柜门下设开放格。'
 spaces[4].note='床尾西墙试排 Poliform Cover 风格衣柜，宽 2200、深 600 mm，奶咖色荔枝皮纹配哑光香槟金。'
 spaces[7].note='西北角沿北墙布置同款四门衣柜，柜门朝南，内部待定。'
 spaces[7].view=[-1270,8720,-2460,6560,1270,-.01,75]
 spaces[4].view=[7450,6940,4700,8170,1340,-.05,65]
 spaces[0].view=[3030,8070,120,8335,1220,-.13,60]
}
