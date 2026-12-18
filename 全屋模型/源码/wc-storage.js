import * as T from 'three'
import {wallFace,ceiling} from './laundry.js'

// 北墙完成面 Z=4530，柜门比水箱墙面退 30 mm。尺寸为模型暂定值。
export const storage={x:7210,width:680,back:4530,depth:230,sill:1200,bottom:1440,top:2460}
export function buildStorage({group,box,layers,block}){
 const {x,width:w,back:z,depth:d,sill,bottom,top}=storage
 const front=z+d,face=wallFace
 group('壁挂马桶 · 半高水箱墙')
 box(7180,face-30,740,30,0,sill-20,'wcStone','水箱墙正面',true)
 box(7180,z,740,face-z,sill-20,20,'wcTop','半墙台面')
 block(7180,z,740,face-z)
 group('主卧厕间 · 置物格')
 // 两边各留 30 mm 收口，洗烘背墙与水箱包墙正面保持齐平。
 for(const edge of [7180,x+w]){
  box(edge,z,30,face-z-30,0,sill-20,'wcStone','水箱墙侧封板')
  box(edge,z,30,face-z,sill,ceiling-sill,'wcStone','浅柜侧收口')
 }
 // 灯带与石材上的暖光渐变一起导出，外部查看器无需实时灯光。
 function wash(y,h,z0,key,label,topLight=false){
  const panel=box(x,z0,w,16,y,h,key,label)
  const canvas=document.createElement('canvas')
  canvas.width=32;canvas.height=128
  const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,128)
  gradient.addColorStop(0,'#ffdf9e')
  gradient.addColorStop(.16,topLight?'#ffcc80':'#be8c54')
  gradient.addColorStop(1,topLight?'#a87037':'#100800')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,32,128)
  const glow=new T.CanvasTexture(canvas)
  glow.colorSpace=T.SRGBColorSpace
  panel.material=panel.material.clone()
  panel.material.color.setHex(topLight?0x956637:0xb29777)
  panel.material.emissive.setHex(0xffffff)
  panel.material.emissiveMap=glow
  // 石材纹理和灯光渐变分别使用世界坐标和面板局部坐标。
  panel.geometry=panel.geometry.clone()
  panel.geometry.setAttribute('uv1',new T.BoxGeometry().getAttribute('uv'))
  glow.channel=1
 }
 wash(sill,bottom-sill,z,'wcTop','置物格石材背板')
 box(x+12,z+24,w-24,15,bottom-6,6,'light','置物格灯带')
 wash(top,ceiling-top,front-48,'ivory','柜顶灯槽背板',true)
 box(x+12,front-30,w-24,14,top,6,'cove','浅柜顶灯带')
 group('主卧厕间 · 浅柜')
 const cabinet=layers['主卧厕间 · 浅柜']
 const rear=z
 for(const side of [x,x+w-18])box(side,rear,18,front-rear-20,bottom,top-bottom,'wcOak','浅柜侧板')
 box(x+18,rear,w-36,9,bottom,top-bottom,'wcOak','浅柜背板')
 for(const y of [bottom,bottom+340,bottom+680,top-18]){
  box(x+18,rear+9,w-36,front-rear-29,y,18,'wcOak','浅柜层板')
 }
 return [-1,1].map(sign=>{
  const hinge=new T.Group()
  hinge.name=sign<0?'浅柜左门轴':'浅柜右门轴'
  hinge.position.set((x+w/2+sign*(w/2-4))/1000,0,front/1000)
  cabinet.add(hinge)
  const start=sign<0?x+4:x+w/2+2
  const door=box(start,front-18,w/2-6,18,bottom+2,top-bottom-4,'wcOak','浅柜门')
  const uv=door.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)-bottom/1060+.02)
  door.position.sub(hinge.position)
  hinge.add(door)
  // 门板内侧做深色封边，让对开缝在关门时可辨。
  const edge=box(sign<0?x+w/2-3:x+w/2+2,front-18,1,18.2,bottom+2,top-bottom-4,'coal','浅柜门封边')
  edge.position.sub(hinge.position)
  hinge.add(edge)
  return hinge
 })
}
