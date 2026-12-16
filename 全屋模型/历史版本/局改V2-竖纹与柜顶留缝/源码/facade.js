import * as T from 'three'
import {mats} from './finish.js'

// 一张连续的竖向白橡木纹理覆盖餐厅东立面。固定 UV 后开门时木纹随门板旋转。
function veneerTexture(){
 const c=document.createElement('canvas'),w=c.width=2048,h=c.height=1536
 const ctx=c.getContext('2d'),data=ctx.createImageData(w,h)
 let seed=98763
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const lut=Float32Array.from({length:65536},()=>rand()-.5)
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),k=(j<<8)+i
  let u=x-i,v=y-j
  u*=u*(3-2*u);v*=v*(3-2*v)
  return (lut[k&65535]*(1-u)+lut[(k+1)&65535]*u)*(1-v)+(lut[(k+256)&65535]*(1-u)+lut[(k+257)&65535]*u)*v
 }
 const bands=Array.from({length:28},()=>[rand()*1.6-.8,rand()*1.9-.45,rand()*8-4,rand()*7+6])
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const plank=Math.floor(x/81),[center,peak,shade,freq]=bands[plank]
  let u=(x%81)/81-.5+noise(x/108,y/308)*.14+noise(x/16,y/154)*.028
  let v=y/h
  let ray=Math.hypot(u-center,(v-peak)*.85)+noise(x/52,y/280)*.034+noise(x/20,y/72)*.014
  let phase=ray*freq+noise(x/75,y/300)*.34
  const ring=Math.exp(-((phase-Math.round(phase))**2)*78)
  const grain=noise((u+plank)*60,y/36)
  let d=shade+noise(x/100,y/500)*7+noise(phase*2,plank)*8-ring*9+grain*13+(rand()-.5)*5
  if(grain<-.29)d-=9
  const k=(y*w+x)*4
  data.data[k]=203+d;data.data[k+1]=169+d;data.data[k+2]=128+d;data.data[k+3]=255
 }
 ctx.putImageData(data,0,0)
 const map=new T.CanvasTexture(c)
 map.name='自然白橡 · 竖纹';map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
const wood=new T.MeshStandardMaterial({map:veneerTexture(),roughness:.62,name:'原木色 · 浅橡木'})
const neutral=mats.oat.clone()
neutral.name='墙面同色 · 暖灰米色'
const wallWood=wood.clone(),wallNeutral=neutral.clone()
export const wallFinishes=[wallNeutral,wallWood]
export function prepareFacade(layout){
 const panels=[]
 if(!layout.id)return ()=>{}
 const root=layout.home,bank=root.getObjectByName('帝泽 · 双冰箱')
 root.updateMatrixWorld(true)
 const p=new T.Vector3()
 function register(m,isWall){
  const geo=m.geometry=m.geometry.clone(),{position,uv}=geo.attributes
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld)
   uv.setXY(i,(p.z-2.0+(p.x-5.40)*.34)/4.24,p.y/2.74)
  }
  const inset=layout.id===2&&['侧板','背板','浅格背衬','木层板','底座'].includes(m.name)
  panels.push([m,isWall?wallFinishes:[inset?m.material:neutral,wood]])
 }
 layout.layers['饰面'].traverse(m=>{if(m.name==='餐厅东墙护墙板')register(m,true)})
 const faces=new Set(['冰箱门板','顶柜','门板','侧收口','南侧封板','过门封板','踢脚上沿','踢脚下沿','进风收口','顶柜封边','底座','侧板','背板','浅格背衬','木层板'])
 bank.traverse(m=>{if(m.isMesh&&faces.has(m.name))register(m,false)})
 return tone=>{
  for(const [m,pair] of panels)m.material=pair[tone]
  root.userData.finish=tone?'原木护墙':'墙面同色'
 }
}
