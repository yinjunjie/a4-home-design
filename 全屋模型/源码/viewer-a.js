import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {createVariant} from './model.js'
import {schemeA} from './scheme-a.js'
import {schemeA as single} from './scheme-single.js'
import {travel,leaf} from './laundry.js'
const $=id=>document.getElementById(id), canvas=$('scene')
let home,layers,caps,motion,door,slide,panels,drum,sliderStart,sliderEnd,cuts,views,layout
const variants=new Map()
const scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const sun=new T.DirectionalLight(0xfff0dc,1.66)
sun.position.set(-2,13,8);sun.target.position.set(4,0,4)
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.3,far:33})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0003;sun.shadow.normalBias=.009
sun.castShadow=true
const sky=new T.HemisphereLight(0xfff9ef,0xd7e1e9,1.86)
const fill=new T.DirectionalLight(0xe7f0ff,.55);fill.position.set(6,6,-4)
scene.add(sky,fill,sun,sun.target)
const lamps=[[6.55,2.34,3.25],[6.95,2.32,5.52],[6.2,2.23,7.25],[4.2,2.32,4.48]].map(p=>{
 const l=new T.PointLight(0xffefd9,1.05,3.7,1.6);l.position.set(...p);scene.add(l);return l
})
const actions=['hinge','slider','cold','upper','drum']
const active=[true,true,false,false,false],pos=active.map(Number)
function sync(){
 door.rotation.y=-Math.PI*.5*pos[0]
 slide.position.z=pos[1]===1?sliderStart:sliderEnd-travel/1000*pos[1]
 panels.forEach((m,i)=>m.rotation.y=(i?-1:1)*Math.PI*.5*pos[3])
 drum.rotation.y=-Math.PI*.5*pos[4]
 for(const a of motion.actions){
  a.progress=pos[2];a.target=+active[2];a.node.rotation.y=-a.side*a.progress*Math.PI/2
 }
 ;actions.forEach((id,i)=>{
  $(id).setAttribute('aria-pressed',active[i])
  $(id).textContent=(active[i]?'关闭':'打开')+['厕间门','主卫移门','双冰箱','吊柜','洗衣机门'][i]
 })
}
// 两方案共享机位，切换时保持观察角度、缩放及门扇状态。
const aViews=single.views.map((v,i)=>{
 const detail=[
  ['主卫北墙','主卫双盆','双盆靠北墙，洗烘位于对面。'],
  ['俯视','方案 A · 剖面俯视','主卫门净宽 650 mm。厕间净深 1190 mm，壁挂马桶前方约 670 mm。'],
  null,
  ['厕间','主卧独立厕间','洗烘背墙与水箱墙齐平，向原衣帽间借位 260 mm。'],
  ['南墙','洗烘与竖管','洗烘深 650 mm，正面与竖管北边齐平，上柜接吊顶。'],
  null,
  ['全屋','全屋 · 方案 A',v[2]],
  ['鸟瞰','方案 A · 双盆','洗烘在主卫南侧，餐厅侧移门净宽 650 mm。']
 ][i]
 return detail?[...detail,...v.slice(3)]:v
})
// 双盆版北侧可贴近镜面取景，避开洗烘塔。南侧机位在两方案中都对准主卫。
aViews[4]=[...aViews[4].slice(0,3),[6.52,1.27,2.63],[6.52,1.23,4.25],93]
const buttons=single.views.map(([name],i)=>{
 const b=document.createElement('button');b.textContent=({0:'北墙',2:'主卧',7:'鸟瞰'})[i]??name
 b.onclick=()=>view(i);$('views').append(b);return b
})
// 正交俯瞰时剪切围护墙，并给切面加盖。模型导出使用完整墙高。
const plane=new T.Plane(new T.Vector3(0,-1,0),1.12)
const cutMaterials=new Map()
function makeVariant(plan){
 const model=createVariant(3,plan)
 const cuts=[]
 model.layers['顶面'].traverse(o=>o.castShadow=false)
 model.home.traverse(o=>{
 if(!o.isMesh)return
 const original=o.material
 if(!cutMaterials.has(original)){
  const m=original.clone();m.clippingPlanes=[plane];m.clipShadows=true
  m.side=T.DoubleSide;cutMaterials.set(original,m)
 }
 const group=o.parent.parent?.name==='洗烘上柜'||o.parent.parent?.name==='下层 · 洗衣机'?o.parent.parent.name:o.parent.name
 const keepTall=group==='洗烘上柜'||group.includes('干衣机')||group.includes('洗衣机')
 cuts.push([o,original,cutMaterials.get(original),keepTall])
})
 return {...model,cuts}
}
function choose(plan){
 if(layout===plan)return
 if(home)scene.remove(home,caps)
 layout=plan
 if(!variants.has(plan))variants.set(plan,makeVariant(plan))
 ;({home,layers,caps,cuts,motion,fittings:{door,slide,panels,drum}}=variants.get(plan))
 scene.add(home,caps)
 sliderStart=(plan.entry-leaf)/1000
 sliderEnd=sliderStart+travel/1000
 views=plan===single?single.views:aViews
 for(const [id,selected] of [['double',plan===schemeA],['single',plan===single]])$(id).setAttribute('aria-pressed',selected)
 $('plan').src=window.plans[plan===single?1:0]
 $('plan').alt=plan.name+'平面图'
 sync()
 view(current,false,true)
}
$('double').onclick=()=>choose(schemeA)
$('single').onclick=()=>choose(single)
$('sheet').onclick=()=>{
 const on=$('plan').hidden
 $('plan').hidden=!on
 $('sheet').setAttribute('aria-pressed',on)
 $('sheet').textContent=on?'返回 3D':'看平面图'
}
renderer.localClippingEnabled=true
let camera,control,current=7,dirty=true
function draw(){renderer.render(scene,camera);dirty=false}
function view(i,resetDoor=true,preserve=false){
 if(resetDoor&&!$('plan').hidden)$('sheet').click()
 const prior=preserve&&camera&&[camera.position.clone(),control.target.clone(),camera.zoom]
 if(resetDoor&&(i===2||i===3||current===3)){
  active[0]=i!==3;pos[0]=+active[0];sync()
 }
 current=i
 const [name,title,caption,p,q,l,w]=views[i],bird=!!w
 const ww=canvas.clientWidth,hh=canvas.clientHeight,aspect=ww/hh
 renderer.setSize(ww,hh,false)
 control?.dispose()
 if(bird){
  const height=Math.max(l,w/aspect)
  camera=new T.OrthographicCamera(-height*aspect/2,height*aspect/2,height/2,-height/2,.01,60)
 }else camera=new T.PerspectiveCamera(Math.max(l,Math.min(114,2*Math.atan(Math.tan(l*Math.PI/360)*1.2/aspect)*180/Math.PI)),aspect,.015,60)
 const target=new T.Vector3(...(bird?p:q))
 camera.position.set(...(bird?q:p))
 if(bird)camera.position.add(target)
 control=new OrbitControls(camera,canvas)
 control.target.copy(target);control.maxPolarAngle=bird?Math.PI*.492:Math.PI*.96
 control.minZoom=.65;control.maxZoom=10;control.minDistance=.2;control.maxDistance=26
 if(prior){
  camera.position.copy(prior[0]);control.target.copy(prior[1]);camera.zoom=prior[2];camera.updateProjectionMatrix()
 }
 control.update()
 control.addEventListener('change',()=>{dirty=true})
 layers['顶面'].visible=!bird
 layers['吊柜'].visible=!bird
 caps.visible=bird
 for(const [o,original,cut,tall] of cuts)o.material=bird&&!(tall&&(i===0||i===7))?cut:original
 for(const l of lamps)l.intensity=bird?.13:1.23
 sky.intensity=bird?1.84:1.54
 sun.intensity=bird?1.66:.68
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('title').textContent=title;$('caption').textContent=caption
 draw()
}
let previous=0
function frame(t){
 const step=Math.min(1,(t-previous)/640);previous=t
 for(const [i,x] of pos.entries())if(x!==+active[i]){
  pos[i]=active[i]?Math.min(1,x+step):Math.max(0,x-step);dirty=true
 }
 if(dirty){sync();draw()}
 requestAnimationFrame(frame)
}
actions.forEach((id,i)=>$(id).onclick=()=>{
 if(!$('plan').hidden)$('sheet').click()
 const front=layout.sealed?0:4
 if(i>=3&&!active[i]&&current!==front&&!(i===4&&current===1))view(front)
 active[i]=!active[i]
})
$('reset').onclick=()=>view(current)
window.addEventListener('resize',()=>view(current,false))
choose(schemeA);$('loading').hidden=true;requestAnimationFrame(frame)
async function exportGLB(){
 const m=home.clone(true)
 const meshList=[]
 m.traverse(o=>{o.visible=true;if(o.isMesh)meshList.push(o)})
 meshList.forEach((o,i)=>o.material=cuts[i][1])
 const leaf=m.getObjectByName(door.name),panel=m.getObjectByName(slide.name)
 leaf.rotation.y=-Math.PI/2;panel.position.z=sliderStart
 const turns=[-Math.PI/2,0,0,-Math.PI/2].flatMap(t=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),t).toArray())
 const clip=new T.AnimationClip('Doors · 主卧厕间及主卫门',-1,[
  new T.QuaternionKeyframeTrack(leaf.uuid+'.quaternion',[0,1.2,2.2,3.4],turns),
  new T.VectorKeyframeTrack(panel.uuid+'.position',[0,1.2,2.2,3.4],[sliderStart,sliderEnd,sliderEnd,sliderStart].flatMap(z=>[5.33,0,z]))
 ])
 const bytes=await new GLTFExporter().parseAsync(m,{binary:true,onlyVisible:false,animations:[clip]})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));a.download=layout.sealed?'A4单盆版.glb':'A4-A.glb';a.click()
}
window.scheme={get panels(){return panels},get drum(){return drum},get start(){return sliderStart},get home(){return home},get door(){return door},get slide(){return slide},get camera(){return camera},get layout(){return layout.name},view,exportGLB,pos,active,draw}
