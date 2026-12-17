// 检查交付文件的实际几何（GLB 节点以米为单位）。不依赖浏览器或原始图片。
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,Vector3,Quaternion,Box3} from 'three'
import validator from 'gltf-validator'
const single=process.argv.includes('--single')
const bytes=readFileSync(new URL(single?'./output/A4单盆版.glb':'./output/A4方案A.glb',import.meta.url))
const {issues}=await validator.validateBytes(bytes,{maxIssues:8,ignoredIssues:['UNUSED_OBJECT']})
assert.equal(issues.numErrors,0,JSON.stringify(issues.messages))
const {nodes,meshes,accessors,animations}=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
const node=name=>{
 const found=nodes.find(n=>n.name===name);assert(found,name);return found
}
const door=node('ClosetDoor_A')
assert.equal(animations[0].channels.length,2)
assert(animations[0].channels.some(c=>nodes[c.target.node]===door&&c.target.path==='rotation'))
const parents=new Map()
for(const p of nodes)for(const id of p.children??[])parents.set(nodes[id],p)
function transform(n){
 return n.matrix?new Matrix4().fromArray(n.matrix):new Matrix4().compose(
  new Vector3(...(n.translation??[])),new Quaternion(...(n.rotation??[0,0,0,1])),new Vector3(...(n.scale??[1,1,1])))
}
function world(n){
 const m=new Matrix4()
 for(let p=parents.get(n);p;p=parents.get(p))m.premultiply(transform(p))
 return bounds(n,m)
}
function bounds(n,parent=new Matrix4(),angle){
 const matrix=parent.clone()
 if(n===door){
  const base=new Matrix4().fromArray(n.matrix??new Matrix4().makeTranslation(...n.translation).elements)
  matrix.multiply(new Matrix4().copyPosition(base).multiply(new Matrix4().makeRotationY(-angle)))
 }else matrix.multiply(transform(n))
 const b=new Box3()
 if(n.mesh!==undefined)for(const p of meshes[n.mesh].primitives){
  const {min,max}=accessors[p.attributes.POSITION]
  b.union(new Box3(new Vector3(...min),new Vector3(...max)).applyMatrix4(matrix))
 }
 for(const i of n.children??[])b.union(bounds(nodes[i],matrix))
 return b
}
const basin=world(node('小盆 · 450 × 280')),wc=world(node('壁挂马桶 · 520'))
assert.equal(Math.round(5980-1000*wc.max.z),single?720:670)
assert(Math.abs(basin.max.z-(single?4.81:5.07))<.001)
for(const name of ['上层 · 干衣机','下层 · 洗衣机']){
 const b=world(node(name))
 if(single)assert(b.min.z>=2.3699&&b.max.z<=3.021&&b.min.x>=5.5799&&b.max.x<=6.2301&&b.max.y<=1.85)
 else assert(b.min.z>=4.0399&&b.max.z<=4.691&&b.min.x>=6.53&&b.max.x<=7.18)
}
const bath=node('主卫 · 洁具').children.map(id=>nodes[id])
assert.equal(bath.filter(n=>n.name==='主卫 · 洁具 · basin').length,single?1:2)
const mm=b=>[...b.min,...b.max].map(x=>Math.round(x*1000))
const start=single?3120:2940
const jambs=nodes.filter(n=>n.name==='主卫移门 · 门套').map(n=>mm(world(n))).sort((a,b)=>a[2]-b[2])
assert.deepEqual([jambs[0][5],jambs[1][2]],[start,start+650])
assert.equal(mm(world(node('主卫 · 移门')))[5],start)
assert.equal(mm(world(node('主卫移门 · 门槛')))[5],start+650)
if(!single)assert(nodes.filter(n=>n.name==='墙体'&&n.mesh!==undefined).some(n=>mm(world(n)).join()==='6150,0,4690,7180,2700,4790'))
else assert.equal(mm(world(bath.find(n=>n.name==='台盆')))[5],3020)
const cab=mm(world(node('洗烘上柜')))
assert.deepEqual(cab,single?[5580,1850,2370,6230,2540,3020]:[6530,1850,4040,7180,2540,4690])
assert.equal(cab[4],mm(world(node('主卫吊顶')))[1])
const fronts=nodes.filter(n=>n.name==='洗烘吊柜门')
assert.equal(fronts.length,2)
const front=single?5:2
for(const appliance of ['上层 · 干衣机','下层 · 洗衣机']){
 const shape=mm(world(node(appliance)))
 assert.equal(shape[5]-shape[2],600)
 const face=shape[front]
 for(const door of fronts)assert.equal(mm(world(door))[front],face)
}
assert.equal(Math.round(world(node('主卫马桶 · 朝北')).getCenter(new Vector3()).x*1000),6040)
if(single){
 assert.deepEqual(mm(world(node('壁挂马桶 · 半高水箱墙'))),[7180,0,4530,7920,1200,4740])
 assert.equal(mm(world(node('毛巾杆')))[1],1750)
 assert.equal(mm(basin)[2],4530)
 assert(!nodes.some(n=>n.name==='盆下检修盖'))
 const gap=mm(world(node('主卫 · 朝北马桶')))[2]-cab[5]
 assert(Math.abs(gap-720)<2)
 console.log('Washer to toilet (mm)',gap)
 const empty=new Box3(new Vector3(6.16,.02,4.534),new Vector3(7.179,2.53,4.739))
 for(const n of nodes.filter(n=>n.mesh!==undefined&&['墙体','水箱墙正面'].includes(n.name)))assert(!world(n).intersectsBox(empty))
 assert.deepEqual(mm(world(bath.find(n=>n.name==='悬空浴室柜'))),[6320,255,2370,7060,793,3012])
 const wall=nodes.filter(n=>n.name==='墙体'&&n.mesh!==undefined).map(n=>mm(world(n)))
 assert(wall.some(b=>b.join()==='5550,0,4390,7920,2700,4530'),'原门洞墙体 '+wall.filter(b=>b[2]===4390))

}
const fixtures=['小盆 · 450 × 280','壁挂马桶 · 520','小盆镜','壁挂盆柜','镜灯','双档冲水面板'].map(n=>world(node(n)))
let minZ=Infinity
for(let deg=0;deg<=90;deg++){
 const b=bounds(door,undefined,deg*Math.PI/180)
 minZ=Math.min(minZ,b.min.z)
 assert(!fixtures.some(f=>f.intersectsBox(b)),'门扇干涉 '+deg)
 if(deg===0)assert(Math.abs(b.min.x-6.308)<.001)
 if(deg===90)assert(Math.abs(b.min.z-5.276)<.001)
}
console.log('GLB validation',issues.numErrors,issues.numWarnings,'angles 0–90 OK, minimum basin Z gap (mm)', Math.round((minZ-basin.max.z)*1000))
// 在导出模型中逐度试开洗衣机舱门。投影外包盒测试只用于排查硬碰撞。
const drum=node('洗衣机门轴'),obstacle=world(node('主卫 · 朝北马桶'))
const initial=transform(drum)
const saved={...drum}
for(let deg=0;deg<=90;deg++){
 drum.matrix=initial.clone().multiply(new Matrix4().makeRotationY(-deg*Math.PI/180)).toArray()
 const opened=world(drum)
 assert(!opened.intersectsBox(obstacle),'洗衣机门与主卫马桶相交 '+deg)
 assert(opened.min.x>=5.55 && opened.max.x<=7.18,'舱门超出主卫干区 '+deg)
 if(deg===90)console.log('Open washer door extents (mm)',mm(opened))
}
if(saved.matrix)drum.matrix=saved.matrix
else delete drum.matrix
