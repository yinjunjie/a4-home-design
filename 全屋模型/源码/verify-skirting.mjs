// 独立核对交付 GLB，防止重新生成全屋时误用旧的踢脚线高度。
import assert from 'node:assert/strict'
import {Box3,Matrix4,Vector3,Quaternion} from 'three'
import {existsSync,readFileSync} from 'node:fs'

for(const name of ['精装现状','主卫改儿童房','主卫改儿童房-改门移冰箱','主卫改儿童房-改门移冰箱朝北']){
 const file='A4'+name+'.glb'
 const url=new URL('../独立模型/'+file,import.meta.url)
 if(name!=='精装现状'&&!existsSync(url))continue
 const bytes=readFileSync(url)
 const {scenes,scene,nodes,meshes,accessors}=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
 let count=0,panels=0
 function visit(index,parent){
  const n=nodes[index]
  const local=n.matrix?new Matrix4().fromArray(n.matrix):new Matrix4().compose(
   new Vector3(...(n.translation??[])),new Quaternion(...(n.rotation??[0,0,0,1])),new Vector3(...(n.scale??[1,1,1])))
  const world=parent.clone().multiply(local)
  if(n.name==='踢脚线'||['墙板','主卫 · 隐形门墙板','餐厅东墙护墙板','玄关端板','餐厅西墙面板','主卧 · 西墙护墙板','主卧 · 北墙饰面','主卧门左饰面','主卧门右饰面','电视墙 · 白色纹理岩板'].includes(n.name)){
   const b=new Box3()
   for(const prim of meshes[n.mesh].primitives){
    const {min,max}=accessors[prim.attributes.POSITION]
    b.union(new Box3(new Vector3(...min),new Vector3(...max)).applyMatrix4(world))
   }
   const bottom=b.min.y*1000,top=b.max.y*1000
   const note=file+' '+n.name+' #'+index+' 标高 '+bottom+'–'+top+' mm'
   if(n.name==='踢脚线'){
    assert(Math.abs(bottom)<.01&&Math.abs(top-12)<.01,note)
    count++
   }else if(n.name==='主卫 · 隐形门墙板'&&bottom>2000){
    assert(Math.abs(bottom-2184)<.01,note)
   }else if(n.name!=='餐厅东墙护墙板'||bottom<2199){ // 移门上方另有一块门头板
    assert(Math.abs(bottom-12)<.01,note)
    panels++
   }
  }
  for(const child of n.children??[])visit(child,world)
 }
 for(const root of scenes[scene??0].nodes)visit(root,new Matrix4())
 assert(count>0&&panels>0,file+' 缺少踢脚线或墙板')
 console.log(file,count+' 段踢脚线均为 0–12 mm，'+panels+' 块墙板下沿为 12 mm')
}
