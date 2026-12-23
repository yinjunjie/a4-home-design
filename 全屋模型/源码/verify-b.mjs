// 检查交付文件的实际几何（GLB 节点以米为单位）。不依赖浏览器或原始图片。
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,Vector3,Quaternion,Box3} from 'three'
import validator from 'gltf-validator'
const glazed=process.argv.includes('--door-c')
const swing=process.argv.includes('--swing'),outer=process.argv.includes('--original')
const bus=process.argv.includes('--bus'),flush=swing||bus
const ghost=process.argv.includes('--ghost')
const inside=!flush&&!outer&&!ghost
const suffix=ghost?'-主卫幽灵门':outer?'-主卫原外移门':bus?'-主卫巴士移门':swing?'-主卫隐形门':process.argv.includes('--inside')?'-主卫内移门':glazed?'-儿童房门C':''
const bytes=readFileSync(new URL('../A4双盆B'+suffix+'.glb',import.meta.url))
const {issues}=await validator.validateBytes(bytes,{maxIssues:8,ignoredIssues:['UNUSED_OBJECT']})
assert.equal(issues.numErrors,0,JSON.stringify(issues.messages))
const {nodes,meshes,accessors,animations,bufferViews}=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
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
  matrix.multiply(new Matrix4().copyPosition(base).multiply(new Matrix4().makeRotationY(angle)))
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
assert.equal(Math.round(5980-1000*wc.max.z),670)
assert(Math.abs(basin.max.z-5.07)<.001)
const bath=node('主卫 · 洁具').children.map(id=>nodes[id])
assert.equal(bath.filter(n=>n.name==='主卫 · 洁具 · basin').length,2)
const mm=b=>[...b.min,...b.max].map(x=>Math.round(x*1000)+0)
// 检查交付模型中的玻璃重叠、导轨错位、入口净宽与北墙出水方向。
const fixed=mm(world(node('淋浴固定玻璃'))),slide=mm(world(node('淋浴活动玻璃')))
assert(fixed[3]<slide[0]&&fixed[5]-slide[2]>650)
assert.equal(4020-mm(world(node('淋浴活动玻璃横档')))[5]-16,710)
assert(!nodes.some(n=>n.name==='淋浴隔断'))
const riser=mm(world(node('花洒立杆'))),head=mm(world(node('北墙顶喷')))
assert.equal(riser[2],2448)
assert.equal(head[0]+head[3],riser[0]+riser[3])
assert(head[2]>riser[5]&&head[5]<3030)
const jambs=nodes.filter(n=>n.name===(flush?'主卫 · 隐藏门框':'主卫移门 · 门套')).map(n=>mm(world(n))).sort((a,b)=>a[2]-b[2])
assert.deepEqual([jambs[0][5],jambs[1][2]],flush?[2920,3610]:[2940,3590])
const entryName=ghost?'主卫 · 幽灵门':bus?'主卫 · 巴士移门':swing?'主卫 · 隐形门':inside?'主卫 · 内移门':'主卫 · 移门'
const entryNode=node(entryName),axis=parents.get(entryNode)
assert.deepEqual(nodes.filter(n=>['主卫 · 幽灵门','主卫 · 巴士移门','主卫 · 隐形门','主卫 · 内移门','主卫 · 移门'].includes(n.name)),[entryNode])
assert.equal(nodes.some(n=>n.name==='主卫 · 吊轨'),outer)
assert.equal(nodes.some(n=>n.name==='主卫 · 内侧吊轨'),inside)
assert(animations[0].channels.some(c=>nodes[c.target.node]===axis&&c.target.path===(swing?'rotation':'translation')))
assert.equal(nodes.some(n=>n.name==='巴士移门 · 餐厅侧吊轨'),bus)
if(bus){
 // 读取实际 GLB 动画数据，核实往返两次拐点，无斜向穿墙插值。
 const clip=animations[0],channel=clip.channels.find(c=>nodes[c.target.node]===axis)
 const sampler=clip.samplers[channel.sampler]
 const floats=(index,width)=>{
  const acc=accessors[index],view=bufferViews[acc.bufferView]
  const start=28+bytes.readUInt32LE(12)+(view.byteOffset??0)+(acc.byteOffset??0)
  assert.equal(acc.componentType,5126)
  return Array.from({length:acc.count*width},(_,i)=>Math.round(bytes.readFloatLE(start+4*i)*1000))
 }
 assert.equal(sampler.interpolation??'LINEAR','LINEAR')
 assert.deepEqual(floats(sampler.input,1),[0,800,1200,2200,2600,3400])
 const shut=[5384,0,3265],turn=[5330,0,3265],opened=[5330,0,3955]
 assert.deepEqual(floats(sampler.output,3),[opened,turn,shut,shut,turn,opened].flat())
}
if(flush||inside){
 const open=transform(axis)
 const obstacles=nodes.filter(n=>['巴士移门 · 餐厅侧吊轨','巴士移门 · 吊轨背座','双盆 B · 墙砖','主卫 · 朝北马桶','主卫 · 洁具','洗烘上柜','嵌入柜','主卫 · 内侧吊轨','主卫移门 · 门套','主卫 · 隐藏门框','主卫 · 暗框门楣','主卫移门 · 上门套','主卫门楣','内移门 · 吊轨背座','主卫 · 隐形门墙板','餐厅东墙护墙板','墙体'].includes(n.name)&&
   (n.name!=='墙体'||n.mesh!==undefined)).map(n=>[n.name,world(n)])
 const parts=axis.children.map(i=>nodes[i])
 for(let i=0;i<=180;i++){
  const t=i/180
  axis.matrix=(swing?new Matrix4().copyPosition(open).multiply(new Matrix4().makeRotationY(-Math.PI/2*t)):
   bus?new Matrix4().makeTranslation(5.384-.054*Math.min(i/60,1),0,3.265+.69*Math.max(0,(i-60)/120)):
   new Matrix4().makeTranslation(5.6,0,2.915+.675*t)).toArray()
  if(!i)assert.deepEqual(mm(world(entryNode)),flush?[5365,12,2924,5403,2180,3606]:[5581,8,2915,5619,2198,3615])
  if(bus&&!i){
   const face=mm(world(entryNode))[0]
   for(const n of nodes.filter(n=>n.name==='主卫 · 隐形门墙板'))assert.equal(mm(world(n))[0],face)
   for(const m of parts)assert(mm(world(m))[0]>=face,'拉手突出墙面')
   assert.equal(mm(world(entryNode))[2]-jambs[0][5],4)
   assert.equal(jambs[1][2]-mm(world(entryNode))[5],4)
  }
  for(const m of parts){
   const extent=world(m).expandByScalar(-.00001)
   for(const [label,b] of obstacles)assert(!extent.intersectsBox(b),m.name+' 干涉 '+label+' '+i)
  }
 }
 axis.matrix=open.toArray()
 const panel=mm(world(entryNode))
 if(swing){
  assert.deepEqual(panel,[5407,12,3572,6089,2180,3610])
  assert.equal(mm(world(node('主卫马桶 · 朝北')))[2]-panel[5],129)
  assert.equal(panel[2]-jambs[0][5],652)
 }else if(bus){
  assert.deepEqual(panel,[5311,12,3614,5349,2180,4296])
  assert.equal(Math.min(panel[2],jambs[1][2])-jambs[0][5],690)
  assert.equal(mm(world(node('过门封板')))[2]-panel[5],234)
  assert.equal(5365-panel[3],16)
 }else{
  assert.deepEqual(panel,[5581,8,3590,5619,2198,4290])
  assert.equal(panel[2]-jambs[0][5],650)
  assert.equal(4379-panel[5],89)
  assert.equal(mm(world(node('水箱盖')))[0]-panel[3],130)
 }
 console.log(entryName,'开合、拉手、门框、台盆、马桶及通行净宽通过')
}else if(ghost){
 assert.deepEqual(mm(world(entryNode)),[5308,10,3590,5352,2350,4440])
 assert.equal(nodes.filter(n=>n.name==='幽灵门 · 背轨').length,2)
 assert.equal(4530-mm(world(entryNode))[5],90)
}else{
 assert.deepEqual(mm(world(entryNode)),[5311,8,3590,5349,2198,4290])
 assert.equal(4530-mm(world(entryNode))[5],240)
}
{
 const start=6095
 const walls=nodes.filter(n=>n.name==='墙体'&&n.mesh!==undefined).map(world)
 assert(walls.some(b=>mm(b).join()===start+',0,4690,7180,2700,4790'))
 assert.equal(parents.get(node('嵌入柜顶封')).name,'顶面')
 const cabinet=world(node('嵌入柜'))
 assert.deepEqual(mm(cabinet),[6170,0,4390,6530,2540,4690])
 assert.equal(nodes.filter(n=>n.name==='开放格灯带').length,3)
 const inside=cabinet.clone().expandByScalar(-.002)
 assert(!walls.some(b=>b.intersectsBox(inside)))
 for(const name of ['小盆 · 450 × 280','小盆镜','壁挂盆柜']){
  assert.equal(Math.round(world(node(name)).getCenter(new Vector3()).x*1000),6475)
 }
 {
  const tank=mm(world(node('原马桶 · 水箱')))
  assert.deepEqual([tank[0]-5550,6170-tank[3]],[200,40])
 }
 const obstacles=['主卫 · 朝北马桶','小盆 · 450 × 280','小盆镜','壁挂盆柜','洗烘上柜','下层 · 洗衣机','上层 · 干衣机'].map(name=>world(node(name)))
 for(const side of ['上','下']){
  const hinge=node('嵌入柜'+side+'门轴'),start=transform(hinge)
  for(let angle=0;angle<=90;angle++){
   hinge.matrix=start.clone().multiply(new Matrix4().makeRotationY(-angle*Math.PI/180)).toArray()
   const open=world(hinge)
   assert(!obstacles.some(o=>o.intersectsBox(open)),side+'柜门干涉 '+angle)
  }
  hinge.matrix=start.toArray()
 }
}
const cab=mm(world(node('洗烘上柜')))
assert.deepEqual(cab,[6530,1705,4040,7180,2540,4640])
// 从交付几何量取净缝，连接架只占用整组 1700 内的空间。
assert(!nodes.some(n=>n.name==='洗烘侧封板'))
const niche=world(node('嵌入柜'))
const shaft=nodes.filter(n=>n.name==='管井').map(world).find(b=>mm(b)[0]===7180)
const west=mm(niche),east=mm(shaft)
const adjacent=[niche,shaft,...nodes.filter(n=>n.name==='淋浴门框').map(world)]
const washer=mm(world(node('下层 · 洗衣机'))),dryer=mm(world(node('上层 · 干衣机')))
const bridge=mm(world(node('叠放连接架')))
assert.deepEqual([washer[1],washer[4],dryer[1],dryer[4]],[0,bridge[1],bridge[4],1700])
assert.equal(bridge[4]-bridge[1],36)
assert.deepEqual([east[0]-west[3],cab[5]-cab[2],cab[1]],[650,600,1705])
assert.equal(cab[1]-dryer[4],5)
assert.equal(cab[4]-cab[1],835)
for(const side of [6532,6857]){
 const hinge=node('上柜门轴'+side),initial=transform(hinge)
 for(let a=0;a<=90;a++){
  hinge.matrix=initial.clone().multiply(new Matrix4().makeRotationY((side===6532?1:-1)*a*Math.PI/180)).toArray()
  const opened=world(hinge)
  for(const b of [...adjacent,world(node('上层 · 干衣机'))])
   assert(!opened.intersectsBox(b),'洗烘上柜门干涉 '+side+' '+a)
 }
 hinge.matrix=initial.toArray()
}
assert.equal(cab[4],mm(world(node('主卫吊顶')))[1])
const fronts=nodes.filter(n=>n.name==='洗烘吊柜门')
assert.equal(fronts.length,2)
const front=2
for(const appliance of ['上层 · 干衣机','下层 · 洗衣机']){
 const shape=mm(world(node(appliance)))
 assert.deepEqual([shape[3]-shape[0],shape[5]-shape[2]],[600,600])
 assert.deepEqual([shape[0]-west[3],east[0]-shape[3]],[25,25])
 assert.equal(4690-shape[5],50)
 const face=shape[front]
 for(const door of fronts)assert.equal(mm(world(door))[front],face)
}
assert.equal(Math.round(world(node('主卫马桶 · 朝北')).getCenter(new Vector3()).x*1000),5940)
const storage=world(node('主卧厕间 · 浅柜'))
assert.deepEqual(mm(storage),[7210,1440,4530,7890,2540,4760])
assert.deepEqual(mm(world(node('壁挂马桶 · 半高水箱墙'))),[7180,0,4530,7920,1200,4790])
assert.deepEqual(mm(world(node('置物格石材背板'))),[7210,1200,4530,7890,1440,4546])
assert.equal(nodes.filter(n=>n.name==='浅柜门').length,2)
assert.equal(nodes.filter(n=>n.name==='浅柜层板').length,4)
node('置物格灯带')
assert(!nodes.some(n=>n.name==='浅柜顶灯带'||n.name==='柜顶灯槽背板'))
const recess=new Box3(new Vector3(7.211,1.202,4.56),new Vector3(7.889,1.432,4.80))
for(const n of nodes.filter(n=>n.mesh!==undefined))assert(!world(n).intersectsBox(recess),'置物格被遮挡 '+n.name)
const sides=nodes.filter(n=>n.name==='浅柜侧收口').map(world)
for(const [name,dir] of [['浅柜左门轴',-1],['浅柜右门轴',1]]){
 const pivot=node(name),rest=transform(pivot)
 for(let a=0;a<=90;a++){
  pivot.matrix=rest.clone().multiply(new Matrix4().makeRotationY(dir*a*Math.PI/180)).toArray()
  const leaf=world(pivot)
  assert(!sides.some(b=>b.intersectsBox(leaf)),name+' 与收口干涉 '+a)
  assert(leaf.max.z<5.276&&leaf.min.z>=4.741,name+' 超出开启范围 '+a)
 }
 pivot.matrix=rest.toArray()
}
const fixtures=['主卧厕间 · 浅柜','壁挂马桶 · 半高水箱墙','小盆 · 450 × 280','壁挂马桶 · 520','小盆镜','壁挂盆柜','镜灯','双档冲水面板'].map(n=>world(node(n)))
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
 assert(!adjacent.some(b=>b.intersectsBox(opened)),'舱门与邻近柜体、管井或门框相交 '+deg)
 assert(!opened.intersectsBox(obstacle),'洗衣机门与主卫马桶相交 '+deg)
 assert(opened.min.x>=5.55 && opened.max.x<=7.18,'舱门超出主卫干区 '+deg)
 if(deg===90)console.log('Open washer door extents (mm)',mm(opened))
}
if(saved.matrix)drum.matrix=saved.matrix
else delete drum.matrix

// 对交付 GLB 的世界坐标逐项验收，避免只核对源参数。
const span=n=>mm(world(n))
const height=n=>[span(n)[1],span(n)[4]]
console.log('洗烘整组 600 × 600 × 1700 mm，左右各 25 mm，顶部 5 mm，机后 50 mm，开门检查通过')
assert.equal(meshes[node('主卫吊顶').mesh].primitives[0].material!==undefined,true)
const material=name=>meshes[node(name).mesh].primitives[0].material
const matNames=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12))).materials
assert.equal(matNames[material('主卫吊顶')].name,'gypsum')
// 只给主卧独立厕间换色，主卫沿用原墙地砖和白吊顶。
for(const [key,parts] of Object.entries({
 wcStone:['主卧厕间 · 墙砖','主卧厕间 · 地面','水箱墙正面','浅柜侧收口'],
 wcOak:['浅柜门','浅柜层板','浅柜侧板','浅柜背板','壁挂盆柜','盆柜抽面'],veneer:['木饰面'],wcTop:['半墙台面','置物格石材背板'],
 wcMetal:['双档冲水面板','镜框'],wcMirror:['小盆镜'],
 bath:['双盆 B · 墙砖','主卫 · 地面']
}))for(const part of parts)assert.equal(matNames[material(part)].name,key,part)
for(const n of ['吊柜底板','吊柜顶板','吊柜侧板','吊柜下沿','洗烘吊柜门','吊柜顶封板','吊柜层板'])assert.equal(matNames[material(n)].name,'white')
// 六处毛洞从客餐厅和玄关铺至室内边缘，材质、标高与公共区一致。
for(const [name,x,z,r,b] of [
 ['入户',135,4860,1365,5100],['厨房',2160,2320,3050,2600],['儿童房',4380,2500,5290,2600],
 ['主卫移门',5400,2905,5550,3625],['主卧',4350,5950,5260,6180],['次卧',-250,6300,0,7200]
]){
 const key=name+' · 门洞通铺'
 assert.deepEqual(span(node(key)),[x,-18,z,r,0,b])
 assert.equal(material(key),material('餐厅 · 地面'))
 assert(!nodes.some(n=>n.name===name+' · 门槛'||n.name==='暗框门槛收口'))
}
assert(!nodes.some(n=>n.name==='餐厅门口吊顶'))
assert.deepEqual(span(node('餐厅北侧吊顶')),[2100,2512,2600,5400,2700,2880])
assert(!nodes.some(n=>n.name==='侧收口'))
assert.deepEqual(span(node('过门封板')),[5365,2510,4530,5995,2700,5980])
for(const [name,start,end] of [['独立柜 A',4530,5130],['独立柜 B',5130,5730],['双层窄拉篮',5730,5980]]){
 const box=span(node(name))
 assert.deepEqual([box[2],box[5]],[start,end])
}
for(const n of nodes.filter(n=>['冰箱门板','柜顶通长封板','顶柜','餐厅东墙护墙板','主卫 · 隐形门墙板'].includes(n.name))){
 assert.equal(span(n)[0],5365,n.name)
}
// 北侧冰箱上、下门连同拉手全行程检查。墙板位于 X ≥ 5365、Z ≤ 4530。
for(const zone of ['冷藏','冷冻']){
 const pivot=node('A · '+zone+'门'),rest=transform(pivot),saved=pivot.matrix
 for(let deg=0;deg<=90;deg++){
  pivot.matrix=rest.clone().multiply(new Matrix4().makeRotationY(-deg*Math.PI/180)).toArray()
  for(const i of pivot.children){
   const part=world(nodes[i])
   assert(part.max.x<=5.365001||part.min.z>=4.529999,zone+nodes[i].name+' 触墙 '+deg)
  }
 }
 if(saved)pivot.matrix=saved
 else delete pivot.matrix
}
console.log('六处门洞、餐厅吊顶、东墙齐平、双冰箱北靠及开门避让通过')
// 核对导出的实际材质，两侧同名顶柜按所属模块区分。
const original=readFileSync(new URL('../A4精装现状.glb',import.meta.url))
const base=JSON.parse(original.subarray(20,20+original.readUInt32LE(12)))
const gray=base.materials[base.meshes[base.nodes.find(n=>n.name==='冰箱门板').mesh].primitives[0].material]
const wall=matNames[material(flush?'主卫 · 隐形门墙板':'餐厅东墙护墙板')]
if(bus||ghost)assert.deepEqual(matNames[material(entryName)],wall)
const finish=n=>matNames[meshes[n.mesh].primitives[0].material]
for(const n of nodes.filter(n=>['冰箱门板','柜顶通长封板','顶柜','踢脚上沿','踢脚下沿','进风收口','过门封板'].includes(n.name))){
 const followsWall=parents.get(n)===node('双层窄拉篮')||n.name==='过门封板'
 assert.deepEqual(finish(n),followsWall?wall:gray,n.name)
}
for(const [name,range] of [['上拉篮',[824,1905]],['下拉篮',[130,818]]]){
 const moving=node(name).children.map(i=>nodes[i])
 assert.deepEqual(finish(moving.find(n=>n.name==='门板')),wall,name)
 assert.deepEqual(span(moving.find(n=>n.name==='门板')),[5365,range[0],5732,5385,range[1],5978])
 assert.equal(span(moving.find(n=>n.name==='篮底'))[5]-span(moving.find(n=>n.name==='篮底'))[2],208)
 assert.equal(nodes.filter(n=>n.name==='冰箱门板'&&height(n).join()===range.join()).length,2)
 for(const n of moving){
  const [l,h]=height(n);assert(l>=range[0]&&h<=range[1],name+n.name+' 超出门板范围')
 }
}
assert.deepEqual(span(node('儿童房西北角 · 原洗衣机排水竖井')),[4270,0,0,4420,2700,150])
assert.deepEqual(span(node('儿童房西窗')),[4370,1000,-125,5450,2270,-115])
assert.deepEqual(span(node('书桌台面')),[4270,718,150,5992,750,600])
assert.deepEqual(span(node('书桌台面靠窗段')),[4420,718,0,5992,750,150])
assert.deepEqual(span(node('书桌上方护墙板')),[4420,750,0,5992,1000,18])
assert.deepEqual(span(node('床尾护墙板')),[6748,12,0,7920,1000,18])
assert.deepEqual(span(node('儿童房床头板')),[6720,450,2096,7920,950,2120])
assert.deepEqual(span(node('床头软靠')),[6756,478,2040,7884,914,2096])
assert(!world(node('床头软靠')).intersectsBox(world(node('枕头朝南'))))
assert.deepEqual(span(node('书架台面')),[5992,718,328,6720,750,600])
assert.deepEqual(span(node('南墙矮柜背板')),[5440,42,2111,6200,1050,2120])
assert.deepEqual(span(node('局部洞洞板')),[5981,770,9,5992,2700,313])
assert.equal(nodes.filter(n=>n.name==='南墙矮柜层板').length,3)
assert(!nodes.some(n=>n.name==='开放书架层板'||n.name==='书桌侧洞洞板'))
assert.deepEqual(nodes.filter(n=>n.name==='书架下柜门').map(span),[
 [5994,42,582,6354,715,600],[6358,42,582,6718,715,600]
])
assert(nodes.some(n=>n.name==='管井'&&span(n).join()==='6010,0,0,6730,2700,310'))
assert.deepEqual(span(node('竖井暖白可拆饰面')),[6010,0,310,6748,2700,328])
assert.deepEqual(span(node('矩形床垫')),[6720,350,120,7920,450,2120])
assert.deepEqual(mm(world(node('矩形床垫')).intersect(world(node('竖井东侧暖白饰面')))),[6730,350,120,6748,450,310])
assert(!nodes.some(n=>/客卫|家政台|固定侧封板/.test(n.name)))
const wallEnds=nodes.filter(n=>n.name==='墙体'&&n.mesh!==undefined).map(span)
assert(wallEnds.some(b=>b.join()==='4270,0,2500,4380,2700,2600'))
assert(wallEnds.some(b=>b.join()==='5290,0,2500,5400,2700,2600'))
if(outer)assert.deepEqual(span(node('主卫 · 吊轨')),[5305,2200,2915,5363,2255,4315])
const child=node('儿童房门轴'),pivot=transform(child)
for(let deg=0;deg<=90;deg++){
 child.matrix=new Matrix4().copyPosition(pivot).multiply(new Matrix4().makeRotationY(deg*Math.PI/180)).toArray()
 if(!deg){
  const glass='儿童房 · 雾面长虹夹层玻璃'
  assert.equal(nodes.filter(n=>n.name===glass).length,+glazed)
  assert.equal(nodes.filter(n=>n.name==='儿童房 · 门扇').length,+!glazed)
  assert(!nodes.some(n=>n.name==='门框加宽条'))
  const primary=span(node('主卧 · 内开木门')),leaf=span(child)
  assert.equal(leaf[3]-leaf[0],primary[5]-primary[2])
  if(glazed){
   assert.deepEqual(span(node(glass)),[4551,270,2576,4751,2030,2586])
   assert.deepEqual(span(child),[4421,10,2541,5248,2146,2621])
   assert.equal(nodes.filter(n=>n.name==='儿童房 · C 木框').length,4)
   for(const m of nodes.filter(n=>n.name==='儿童房 · C 木框'))
    assert(!world(m).intersectsBox(world(node(glass))))
  }else assert.deepEqual(span(node('儿童房 · 门扇')),[4421,10,2562,5248,2146,2600])
 }
 const swept=world(child)
 for(const k of ['书桌台面','学习椅坐垫','学习椅靠背',entryName,...(swing?[]:[ghost?'幽灵门 · 背轨':bus?'巴士移门 · 餐厅侧吊轨':inside?'主卫 · 内侧吊轨':'主卫 · 吊轨'])])assert(!swept.intersectsBox(world(node(k))),k+' 干涉儿童房门 '+deg)
}
console.log('Cabinet clearance, aligned faces, child furniture and swing OK')

// 所有门款均保留原电视，增加三联电视柜和床尾衣柜。
assert.deepEqual(nodes.map(n=>n.name).filter(n=>/^(客厅|主卧) · (三人沙发|几何地毯|床头柜|床垫|双人床|悬浮电视柜|玻璃茶几|弯管单椅|圆几)/.test(n)),[])
const screen=world(node('75 英寸 · 16∶9'))
const size=screen.getSize(new Vector3()),center=screen.getCenter(new Vector3())
assert(Math.abs(Math.hypot(size.z,size.y)*1000/25.4-75)<.01)
assert(Math.abs(size.z/size.y-16/9)<.001)
assert(Math.abs(center.y-1.05)<.001&&Math.abs(center.z-8.335)<.001)
const cabinet=world(node('客厅 · 三联电视柜'))
assert.deepEqual(mm(cabinet),[95,0,7285,462,480,9385])
assert.equal(Math.round(1000*cabinet.getCenter(new Vector3()).z),8335)
assert.equal(mm(world(node('电视机身')))[1]-mm(cabinet)[4],95)
for(const part of ['白色门板','方拉手','开放格底板','开放格背板']){
 const spans=nodes.filter(n=>n.name==='电视柜 · '+part).map(n=>mm(world(n))).sort((a,b)=>a[2]-b[2])
 assert.deepEqual(spans.map(a=>(a[2]+a[5])/2),[7639,8335,9031])
}
console.log('75 英寸电视与三联柜对中、三个开放格及电视下沿净距通过')

// 两柜同款，拉手突出 28 mm。次卧沿北墙向南开，向西排列。
for(const [part,count] of [['荔枝纹门面',24],['皮纹拉手',8],['香槟金门框',8],['烟灰抽面',0],['层板',0],['内挂杆',0]])
 assert.equal(nodes.filter(n=>n.name==='衣柜 · '+part).length,count)
const grain=matNames[material('衣柜 · 荔枝纹门面')]
assert(grain.normalTexture&&grain.pbrMetallicRoughness.baseColorTexture)
for(const [room,name,expected] of [
 ['主卧','主卧 · 床尾衣柜',[4310,0,7130,4938,2500,9330]],
 ['次卧','次卧 · 西北角衣柜',[-3610,0,6100,-1410,2500,6728]]
]){
 const extent=mm(world(node(name)))
 assert.deepEqual(extent,expected)
 if(room==='主卧'){
  assert.equal(extent[2]-mm(world(node('主卧 · 内开木门')))[5],125)
  assert.equal(9530-extent[5],200)
 }else assert.equal(-250-830-extent[3],330)
 const leaves=[1,2,3,4].map(i=>node(room+'衣柜门轴 '+i))
 const pivots=leaves.map(n=>transform(n))
 for(let angle=0;angle<=85;angle++){
  const boxes=leaves.map((p,i)=>{
   p.matrix=new Matrix4().copyPosition(pivots[i]).multiply(new Matrix4().makeRotationY((i%2?-1:1)*angle*Math.PI/180)).toArray()
   return world(p)
  })
  for(let j=1;j<4;j++)assert(!boxes[j-1].intersectsBox(boxes[j]),name+' 柜门相碰 '+angle)
 }
}
console.log('两卧衣柜定位、皮纹和四扇柜门 0–85° 通过')
