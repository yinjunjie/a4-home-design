import * as T from 'three'
import {travel} from './laundry.js'
import {mats} from './finish.js'

// 从单文件网页中解码用户提供的横纹样板。固定立面 UV，开门时纹理随门板旋转。
const sample=new Image()
sample.src=photos['浅木横纹.png']
await sample.decode()
const map=new T.Texture(sample)
map.name='浅木竖纹 · 用户样板'
map.colorSpace=T.SRGBColorSpace
map.anisotropy=8
map.needsUpdate=true
const wood=new T.MeshStandardMaterial({map,roughness:.62,name:'原木色 · 浅木竖纹'})
const neutral=mats.oat.clone()
neutral.name='墙面同色 · 暖灰米色'
const wallWood=wood.clone(),wallNeutral=neutral.clone()
// 补偿网页东墙背光。导出的 GLB 沿用样板原色，便于在不同光照环境中使用。
for(const m of [wallWood,wood])m.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb *= vec3(1.60, 1.61, 1.65);')
}
export const wallFinishes=[wallNeutral,wallWood]
export function prepareFacade(layout){
 const panels=[]
 if(!layout.id)return ()=>{}
 const root=layout.home,bank=root.getObjectByName('帝泽 · 双冰箱')
 root.updateMatrixWorld(true)
 const p=new T.Vector3()
 function register(m,isWall,closedOffset=0){
  const geo=m.geometry=m.geometry.clone(),{position,uv}=geo.attributes
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld)
   uv.setXY(i,p.y/2.7,1-(p.z+closedOffset-1.645+(p.x-5.40)*.34)/4.8)
  }
  const inset=['侧板','背板','浅格背衬','木层板','底座'].includes(m.name)
  panels.push([m,isWall?wallFinishes:[inset?m.material:neutral,wood]])
 }
 layout.layers['饰面'].traverse(m=>{if(m.name==='餐厅东墙护墙板')register(m,true)})
 // 装配时移门已推开。按关门后的墙面坐标排纹，开门时木纹随门扇移动。
 register(layout.fittings.slide.getObjectByName('主卫 · 移门'),true,travel/1000)
 const faces=new Set(['冰箱门板','顶柜','门板','侧收口','南侧封板','过门封板','踢脚上沿','踢脚下沿','进风收口','柜顶通长封板','底座','侧板','背板','浅格背衬','木层板'])
 bank.traverse(m=>{if(m.isMesh&&faces.has(m.name))register(m,false)})
 return tone=>{
  for(const [m,pair] of panels)m.material=pair[tone]
  root.userData.finish=tone?'原木护墙':'墙面同色'
 }
}
