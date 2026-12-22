import * as T from 'three'
import {buildBarn} from './barn.js'
import {CUT} from './data.js'
import {bathEntry,opening,leaf,travel} from './laundry.js'

// 从餐厅向东看，右为南（+Z）。原墙体毛洞为 Z 2905–3625，不移动洁具。
export const entries={
 original:{title:'外移门 · 向南',note:'沿餐厅侧向南滑 675 mm · 净宽 650 mm · 全开距冰箱柜约 240 mm'},
 swing:{title:'1 隐形门',note:'右铰内推 · 净宽约 652 mm · 开到位距马桶前沿约 129 mm'},
 inside:{title:'2 内移门',note:'从餐厅看向右滑 · 净宽 650 mm · 收在马桶旁'},
 bus:{title:'3 巴士移门',note:'关门与餐厅墙板齐平 · 向餐厅外移 54 mm，再向南滑 690 mm · 净宽约 690 mm，全开距冰箱柜约 234 mm。五金待复核。'},
 ghost:{title:'4 幽灵门',note:'轨道藏在门背 · 沿餐厅墙面向右滑 690 mm · 净宽 650 mm · 全开距冰箱柜约 90 mm。五金待复核。'},
 barn:{title:'5 谷仓门',note:'包豪斯风格 · 外露拉丝不锈钢圆轨与双滚轮。向右滑 725 mm，净宽 650 mm，全开距冰箱柜约 140 mm。'}
}
// 门心坐标以毫米计。先向餐厅移出，门背离墙 16 mm 后向南滑。
export const busTurn=1/3
function busPosition(t){
 const outward=Math.min(t/busTurn,1),right=Math.max(0,(t-busTurn)/(1-busTurn))
 return [(5384-54*outward)/1000,0,(3265+690*right)/1000]
}

export function buildBathEntry({group,layers,box},node,local){
 group('门窗')
 const root=layers['门窗']
 function part(name){
  const g=new T.Group()
  g.name=name;root.add(g)
  return g
 }
 const standard=part('主卫 · 移门框及墙板')
 const outer=part('主卫 · 外移门组件'),hidden=part('主卫 · 隐形门组件'),inner=part('主卫 · 内移门组件')
 const flush=part('主卫 · 暗框及墙板'),bus=part('主卫 · 巴士移门组件')
 const ghost=part('主卫 · 幽灵门组件')
 const barn=part('主卫 · 谷仓门组件')
 const parts={original:outer,swing:hidden,inside:inner,bus,ghost,barn}
 const faces=[]
 const closed=bathEntry-(leaf-opening)/2
 function slider(container,name,label,x,inside){
  const pivot=node(name,x,closed)
  container.add(pivot)
  faces.push(local(pivot,label,0,1103,leaf/2,38,2190,leaf,'oat'))
  const z=88
  for(const side of [-1,1]){
   local(pivot,'嵌入式拉手',side*20,1040,z,4,300,36,'coal')
   local(pivot,'拉手内框',side*23,1040,z,3,274,19,'brass')
  }
  if(inside){
   // 门扇全开时餐厅一面被门垛挡住，门边留回拉扣。
   local(pivot,'内移门 · 端面拉扣',0,1040,1,20,95,2,'coal')
   container.add(box(5551,closed,20,leaf*2,2210,39,'steel','内移门 · 吊轨背座'))
   container.add(box(x-29,closed,58,leaf*2,2200,55,'steel','主卫 · 内侧吊轨'))
  }else container.add(box(5305,closed,58,leaf*2,2200,55,'wood','主卫 · 吊轨'))
  return {pivot,from:closed,to:closed+travel}
 }
 const barnDoor=buildBarn(barn,node,local,faces)
 const original=slider(outer,'BathroomSlider_A','主卫 · 移门',5330,false)
 const inside=slider(inner,'主卫内移门轴','主卫 · 内移门',5600,true)
 // 幽灵门沿餐厅侧直滑。轨条随门走，墙座始终在关门与全开的重叠段 3590–3750 内。
 const floating=node('主卫幽灵门轴',5330,2900)
 ghost.add(floating)
 const ghostPanel=local(floating,'主卫 · 幽灵门',0,1180,425,44,2340,850,'oat')
 // 双面暗拉手。局部平面横轴旋转后指向北，指槽中心距北边 104。
 const outline=new T.Shape()
 outline.moveTo(-.425,-1.17).lineTo(.425,-1.17).lineTo(.425,1.17).lineTo(-.425,1.17).closePath()
 const pull=new T.Path()
 pull.moveTo(.306,-.26).lineTo(.306,-.02).lineTo(.336,-.02).lineTo(.336,-.26).closePath()
 outline.holes.push(pull)
 ghostPanel.geometry.dispose()
 ghostPanel.geometry=new T.ExtrudeGeometry(outline,{depth:.044,bevelEnabled:false}).translate(0,0,-.022).rotateY(Math.PI/2)
 faces.push(ghostPanel)
 local(floating,'幽灵门 · 暗拉手',0,1040,104,8,240,30,'coal')
 for(const z of [90,118])local(floating,'幽灵门 · 指槽收边',0,1040,z,44,240,2,'trim')
 local(floating,'幽灵门 · 端面回拉扣',0,1040,.5,22,106,1.2,'coal')
 // 上挂件、下导向只示意五金包络，不设外露轨道或地轨。
 for(const y of [72,2280]){
  local(floating,'幽灵门 · 背轨',25,y,425,6,32,822,'steel')
  ghost.add(box(5358,3640,7,80,y-14,28,'steel','幽灵门 · 墙座'))
 }
 // 餐厅正面逆光下，用门背投影表现门板离墙的间隙。只在墙面绘制，避开门洞。
 function castShadow(parent,name,start,width,height){
  const shade=new T.Group()
  shade.name=name+' · 墙面投影'
  parent.add(shade)
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=1280
  const ctx=canvas.getContext('2d')
  ctx.filter='blur(10px)'
  ctx.fillRect(44,(2560-height-2)/2,width/2,height/2)
  const shadowMap=new T.CanvasTexture(canvas)
  const shadowMat=new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:.46,depthWrite:false})
  for(const [left,right,bottom] of [[2600,2940,12],[2940,3590,2200],[3590,4530,12]]){
   const geo=new T.PlaneGeometry((right-left)/1000,(2560-bottom)/1000)
   const uv=geo.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,(left-start+87+uv.getX(i)*(right-left))/1024,(bottom+uv.getY(i)*(2560-bottom))/2560)
   const m=new T.Mesh(geo,shadowMat)
   m.rotation.y=-Math.PI/2
   m.position.set(5.364,(bottom+2560)/2000,(left+right)/2000)
   shade.add(m)
  }
  return {shade,shadowMap}
 }
 const ghostShadow=castShadow(ghost,'幽灵门',2900,850,2340)
 const barnShadow=castShadow(barn,'谷仓门',barnDoor.from,barnDoor.width,2220)
 // 暗框每边 15，框内 690，左右各留 4。转轴在主卫侧后缘，外表面与墙板 X=5365 齐平。
 const pivot=node('主卫隐形门轴',5403,3610)
 hidden.add(pivot)
 // 门扇下留 12，上沿 2180，开启时从 2185 高的暗框下通过。
 faces.push(local(pivot,'主卫 · 隐形门',-19,1096,-345,38,2168,682,'oat'))
 for(const x of [-38.5,.5]){
  local(pivot,'隐形门 · 嵌入拉手',x,1040,-619,1,180,24,'trim')
  local(pivot,'隐形门 · 指槽',x<0?-39.2:1.2,1040,-619,.5,164,13,'coal')
 }
 // 在门板中开出双面指槽，槽底和端面回拉扣均不突出餐厅完成面。
 const carriage=node('主卫巴士移门轴',5384,3265)
 bus.add(carriage)
 const slab=local(carriage,'主卫 · 巴士移门',0,1096,0,38,2168,682,'oat')
 const shape=new T.Shape()
 shape.moveTo(-.341,-1.084).lineTo(.341,-1.084).lineTo(.341,1.084).lineTo(-.341,1.084).closePath()
 const slot=new T.Path()
 slot.moveTo(.255,-.146).lineTo(.255,.034).lineTo(.279,.034).lineTo(.279,-.146).closePath()
 shape.holes.push(slot)
 slab.geometry.dispose()
 slab.geometry=new T.ExtrudeGeometry(shape,{depth:.038,bevelEnabled:false}).translate(0,0,-.019).rotateY(Math.PI/2)
 faces.push(slab)
 local(carriage,'巴士移门 · 暗拉手',0,1040,-267,8,180,24,'coal')
 for(const z of [-278,-256])local(carriage,'巴士移门 · 指槽收边',0,1040,z,38,180,2,'trim')
 local(carriage,'巴士移门 · 端面回拉扣',0,1040,-340.5,20,95,1.2,'coal')
 // 餐厅侧吊轨只示意安装空间，横向伸缩机构需按实际五金深化。
 bus.add(box(5359,2920,6,1380,2205,40,'steel','巴士移门 · 吊轨背座'))
 bus.add(box(5301,2920,58,1380,2190,60,'steel','巴士移门 · 餐厅侧吊轨'))
 for(const z of [2905,3610]){
  flush.add(box(5389,z,162,15,0,2185,'trim','主卫 · 隐藏门框'))
 }
 flush.add(box(5389,2920,162,690,2185,15,'trim','主卫 · 暗框门楣'))
 // 两套门框共用毛洞。门头、两侧板按各自的门缝收口，关闭后木纹连续。
 for(const [g,lo,hi,top] of [[standard,2940,3590,2200],[flush,2920,3610,2184]]){
  const name=g===standard?'餐厅东墙护墙板':'主卫 · 隐形门墙板'
  const panel=(z,d,y)=>{
   const m=box(5365,z,24,d,y,2700-y,'oat',name,g===standard&&y===12)
   g.add(m);faces.push(m)
   return m
  }
  panel(2600,lo-2600-(g===flush?0:4),12)
  const span=(4530-hi)/2
  for(let i=0;i<2;i++)panel(hi+i*span,span-4,12)
  panel(lo,hi-lo,top)
 }
 for(const z of [2905,3590])standard.add(box(5380,z,190,35,0,2200,'door','主卫移门 · 门套'))
 standard.add(box(5380,2940,190,650,2155,45,'door','主卫移门 · 上门套'))
 // 截面仅显示在半墙视图，跟随实际门轴，不导出到 GLB。
 const section=new T.Group(),guides=new T.Group()
 const fill=new T.MeshBasicMaterial({color:0x087a71})
 const cut=new T.Mesh(new T.BoxGeometry(.038,.003,1),fill)
 section.add(cut)
 const configs={original,inside,barn:barnDoor,swing:{pivot},bus:{pivot:carriage},ghost:{pivot:floating,from:2900,to:3590,width:850,thickness:44}}
 for(const [key,config] of Object.entries(configs)){
  const points=[]
  if(key==='bus'){
   // 跟随门心，转角处显式留一个顶点，避免斜穿门垛。
   for(const t of [0,busTurn,1]){
    const [x,,z]=busPosition(t)
    points.push(new T.Vector3(x,1.125,z))
   }
  }else for(let i=0;i<=48;i++){
   const t=i/48,r=t*Math.PI/2
   points.push(key==='swing'?new T.Vector3(5.403+.686*Math.sin(r),1.125,3.610-.686*Math.cos(r)):
    new T.Vector3(key==='inside'?5.71:5.21,1.125,(config.from+(config.width??leaf)/2+(config.to-config.from)*t)/1000))
  }
  const path=new T.Line(new T.BufferGeometry().setFromPoints(points),
    new T.LineDashedMaterial({color:0x006659,dashSize:.045,gapSize:.025}))
  path.computeLineDistances()
  const end=points.at(-1),arrow=new T.Mesh(new T.ConeGeometry(.04,.086,3),fill)
  arrow.position.copy(end)
  arrow.rotation.x=Math.PI/2
  config.guide=new T.Group()
  config.guide.add(path,arrow)
  guides.add(config.guide)
 }
 let style='inside'
 function select(key){
  if(!Object.hasOwn(entries,key))throw Error('未知主卫门款式')
  style=key
  for(const [id,g] of Object.entries(parts))g.visible=id===key
  for(const [id,config] of Object.entries(configs))config.guide.visible=id===key
  flush.visible=key==='swing'||key==='bus'
  standard.visible=!flush.visible
 }
 select(style)
 function apply(progress){
  const {pivot,from,to,width=leaf,thickness=38}=configs[style]
  if(style==='swing')pivot.rotation.y=-Math.PI/2*progress
  else if(style==='bus')pivot.position.fromArray(busPosition(progress))
  else pivot.position.z=T.MathUtils.lerp(from,to,progress)/1000
  if(style==='ghost')ghostShadow.shadowMap.offset.x=-(to-from)*progress/1024
  if(style==='barn'){
   barnShadow.shadowMap.offset.x=-(to-from)*progress/1024
   barnDoor.roll(progress)
  }
  cut.position.set(style==='swing'?-.019:0,CUT/1000,style==='swing'?-.345:style==='bus'?0:width/2000)
  cut.scale.z=flush.visible?.682:width/1000
  cut.scale.x=thickness/38
  section.position.copy(pivot.position);section.rotation.copy(pivot.rotation)
 }
 function blocks(x,z,r){
  const hinged=style==='swing'
  const lo=flush.visible?2920:2940,hi=flush.visible?3610:3590
  if(x>5365-r&&x<5570+r&&z>2905-r&&z<3625+r&&(z<lo+r||z>hi-r))return true
  const {pivot:p,width=leaf,thickness=38}=configs[style]
  const dx=x-p.position.x*1000,dz=z-p.position.z*1000
  const c=Math.cos(p.rotation.y),s=Math.sin(p.rotation.y)
  const u=c*dx-s*dz,v=s*dx+c*dz
  const [x1,x2,z1,z2]=hinged?[-38,0,-686,-4]:style==='bus'?[-19,19,-341,341]:[-thickness/2,thickness/2,0,width]
  if(style==='barn'&&Math.hypot(u+76,v-98)<r+11)return true
  return Math.hypot(u-T.MathUtils.clamp(u,x1,x2),v-T.MathUtils.clamp(v,z1,z2))<r
 }
 function track(model,times){
  const {pivot,from,to}=configs[style],id=model.getObjectByName(pivot.name).uuid
  if(style==='swing')return new T.QuaternionKeyframeTrack(id+'.quaternion',times,
   [-Math.PI/2,0,0,-Math.PI/2].flatMap(a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a).toArray()))
  if(style==='bus'){
   const [a,b,c,d]=times
   return new T.VectorKeyframeTrack(id+'.position',[a,b-(b-a)*busTurn,b,c,c+(d-c)*busTurn,d],
    [1,busTurn,0,0,busTurn,1].flatMap(busPosition))
  }
  return new T.VectorKeyframeTrack(id+'.position',times,[to,from,from,to].flatMap(z=>[pivot.position.x,0,z/1000]))
 }
 function prune(model){
  for(const {shade} of [ghostShadow,barnShadow])model.getObjectByName(shade.name).removeFromParent()
  for(const g of [standard,flush,...Object.values(parts)])if(!g.visible)model.getObjectByName(g.name).removeFromParent()
 }
 return {get style(){return style},get pivot(){return configs[style].pivot},faces,section,guides,select,apply,blocks,track,prune}
}
