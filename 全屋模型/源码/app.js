import {outlook} from './outlook.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {createVariant} from './model.js'
import {schemes} from './fitout.js'
import {review,views} from './review.js'
import {childDoors,eastDoors,eastSheets,roomViews,crossSheets,oldSheets,layoutSheets,northFridgeView} from './east-child.js'
import {fullLength} from './island.js'

// 保留精装现状和主卫改儿童房的原编号，已归档的方案不再构建。
const eastOptions=[0,1,2].map(index=>{
 const layout=createVariant(2,null,index)
 layout.doors=eastDoors(layout.fittings)
 return layout
})
const crossLayout=createVariant(2,null,0,true)
crossLayout.doors=eastDoors(crossLayout.fittings)
const layouts={0:createVariant(0,null),2:crossLayout}
let version='cross',eastViews=roomViews(version)
const allLayouts=[layouts[0],crossLayout,...eastOptions]
let active=2,focus=-1,moved=0
let {home,layers,blocks,caps,walls,floors,spaces,measures,motion,doors:doorState}=layouts[active]
import {H,CUT,photoViews} from './data.js'
const $=id=>document.getElementById(id),canvas=$('stage')
const render=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
render.setPixelRatio(Math.min(devicePixelRatio,2))
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
render.localClippingEnabled=true
const scene=new T.Scene()
// 主卫改儿童房的三种布局共用方案编号，首屏只显示当前选中的模型。
for(let v of allLayouts){scene.add(v.home,v.caps);v.home.visible=v.home===home;v.caps.visible=false}
// 漫游中仅对客餐厅和玄关的亮面地砖叠加柔和反射。
const outline=new T.Shape()
;[[0,5.10],[2.10,5.10],[2.10,2.60],[5.40,2.60],[5.40,5.95],[4.05,5.95],[4.05,9.55],[0,9.55]].forEach(([x,z],i)=>i?outline.lineTo(x,-z):outline.moveTo(x,-z))
outline.closePath()
function stoneReflection(id){return new T.ShapeGeometry(
 layouts[id].stoneAreas.map(([x,z,w,d])=>{
  const area=new T.Shape()
  area.moveTo(x/1000,-z/1000)
  area.lineTo((x+w)/1000,-z/1000)
  area.lineTo((x+w)/1000,-(z+d)/1000)
  area.lineTo(x/1000,-(z+d)/1000)
  area.closePath()
  return area
 })
)}
const reflectiveFloors=[new T.ShapeGeometry(outline),null,stoneReflection(2)]
const glossy=new Reflector(reflectiveFloors[active],{color:0x808080,textureWidth:680,textureHeight:420,multisample:0,clipBias:.002})
glossy.rotation.x=-Math.PI/2;glossy.position.y=.001
glossy.material.fragmentShader=glossy.material.fragmentShader.replace('color ), 1.0','color ), 0.205')
glossy.material.transparent=true;glossy.material.depthWrite=false
scene.add(glossy)
// 镜柜和地面共用一次额外渲染的预算，仅在卫浴附近启用对应的镜面。
const mirror=new Reflector(new T.PlaneGeometry(1,1),{color:0xaaaeb2,textureWidth:640,textureHeight:480,multisample:0,clipBias:.002})
scene.add(mirror)
const mirrors=new Map(allLayouts.map(({home})=>[home,['主卫 · 镜面','客卫 · 镜面','小盆镜面'].map(name=>home.getObjectByName(name))]))
function reflections(){
 const on=mode==='walk'&&!preview&&wallMode===0
 const {x,z}=eye.position
 const wc=active===2&&x>7.13&&z>4.42&&z<6.18
 const panel=on&&x>5.35&&(wc||z<4.58)&&mirrors.get(home)[wc?2:z<2.24?1:0]
 if(panel)panel.getWorldPosition(mirror.position)
 mirror.visible=!!panel
 glossy.visible=on&&!panel
 if(panel){
  panel.getWorldQuaternion(mirror.quaternion)
  mirror.scale.set(panel.scale.x,panel.scale.y,1)
  mirror.translateZ(panel.scale.z/2+.0007)
 }
}
// 仅对抛光面和五金补充室内高光，保持护墙板、木地板和石材本色。
if(render.extensions.has('EXT_color_buffer_float')){
 const studio=new RoomEnvironment(),generator=new T.PMREMGenerator(render)
 const env=generator.fromScene(studio,.035,.1,100,{size:64}).texture
 const polished={face:.48,kitchen:.34,chrome:.65,steel:.55,bronze:.62,counter:.22,glass:.35,graphite:.2,vanity:.18}
 for(const v of allLayouts)v.home.traverse(m=>{
  if(m.isMesh&&Object.hasOwn(polished,m.material.name)){
   m.material.envMap=env;m.material.envMapIntensity=polished[m.material.name]
  }
 })
 studio.dispose();generator.dispose()
}
const sun=new T.DirectionalLight(0xfff6ea,.88)
sun.position.set(6,11,12);sun.target.position.set(2,0,5)
sun.castShadow=true;sun.shadow.radius=5
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:38})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00035;sun.shadow.normalBias=.012
scene.add(new T.HemisphereLight(0xfffbf7,0xdcdce0,2.32),sun,sun.target)
const fill=new T.DirectionalLight(0xeaf4ff,.46);fill.position.set(-5,5,-2);scene.add(fill)
for(const [x,y,z,power,range] of [[6.5,2.31,3.28,1.1,3.7],[6.9,2.32,5.5,1.22,3.7],[6.1,2.34,1.28,1.22,3.7],
 [6.32,1.18,2.6,.19,1.25],[7.68,1.18,1.56,.18,1.16]]){
 const l=new T.PointLight(y<1.2?0xffce8a:0xffe6c5,power,range,1.55)
 l.position.set(x,y,z);scene.add(l)
}
for(let v of allLayouts)v.layers['顶面'].traverse(m=>m.castShadow=false)
const plane=new T.Plane(new T.Vector3(0,-1,0),CUT/1000)
const clipped=allLayouts.flatMap(v=>['墙体','门窗','饰面'].map(key=>v.layers[key]))
const altered=new Map()
for(let g of clipped)g.traverse(m=>{
 if(!m.isMesh)return
 if(!altered.has(m.material)){let a=m.material.clone();a.clipShadows=true;altered.set(m.material,a)}
 m.material=altered.get(m.material)
})
// 平面投影阴影，独立于模型导出。
let shadow=document.createElement('canvas');shadow.width=shadow.height=1024
let ctx=shadow.getContext('2d')
ctx.filter='blur(17px)';ctx.fillStyle='#252726'
for(let [x,z,u,v] of floors)ctx.fillRect((x+5900)/16-10,(z+2500)/16-8,(u-x)/16+20,(v-z)/16+21)
let shade=new T.Mesh(new T.PlaneGeometry(16.384,16.384),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false,opacity:.28}))
shade.position.set(2.292,-.17,5.692);shade.rotation.x=-Math.PI/2;scene.add(shade)
const outside=outlook()
scene.add(outside)
const ortho=new T.OrthographicCamera(-8,8,8,-8,.1,130),eye=new T.PerspectiveCamera(68,1,.024,140)
const orbit=new OrbitControls(ortho,canvas);orbit.minZoom=.55;orbit.maxZoom=6
orbit.minPolarAngle=.001;orbit.maxPolarAngle=1.49;orbit.zoomToCursor=true
let camera=ortho,mode='bird',current=0,wallMode=1,ceiling=false,tags=true,panel='',yaw=0,pitch=0,W=0,V=0,items=[],dirty=true,matched=''
const keys=new Set(),center=new T.Vector3(2.13,.48,5.4)
const invalidate=()=>dirty=true
orbit.addEventListener('change',invalidate)
function fit(){
 let left=$('rooms').hidden?48:$('rooms').offsetWidth+42,right=90
 if(panel&&W>860)right+=panel==='variants'?328:350
 if(panel==='variants'&&W<=1420)left=30
 if(W<720){left=15;right=53}
 const available=Math.max(W*.45,W-left-right)
 let size=Math.max(14.45*W/available,13.75*W/Math.max(1,V-92))
 if(mode==='plan')size=Math.max(12.9*W/available,12.35*W/Math.max(1,V-88))
 ortho.left=-size/2;ortho.right=size/2;ortho.top=size*V/W/2;ortho.bottom=-ortho.top
 const mobileReview=panel==='variants'&&W<=860
 ortho.setViewOffset(W,V,(right-left)/2,mobileReview?V*.145:-12,W,V)
 ortho.updateProjectionMatrix()
 eye.setViewOffset(W,V,panel&&W>860?(panel==='variants'?190:110):0,mobileReview?V*.17:-10,W,V);invalidate()
}
function resize(){
 W=canvas.clientWidth;V=canvas.clientHeight
 if(W<720)fold(true)
 render.setSize(W,V,false);eye.aspect=W/V;eye.updateProjectionMatrix();fit()
}
window.addEventListener('resize',resize)
function setShell(){
 for(let m of altered.values()){m.clippingPlanes=wallMode===1?[plane]:null;m.needsUpdate=true}
 for(let g of clipped)g.visible=wallMode!==2
 caps.visible=!preview&&wallMode===1
 home.traverse(m=>{if(m.name==='过门封板')m.visible=mode==='walk'||wallMode===0})
 layers['顶面'].visible=ceiling
 layers['吊柜'].visible=mode==='walk'||wallMode===0
 if(alternate){
  alternate.traverse(o=>{
   if(o.name==='顶面')o.visible=ceiling
   if(o.name==='吊柜')o.visible=mode==='walk'||wallMode===0
   if(['墙体','门窗','饰面','检修管线','嵌入柜','主卧厕间 · 浅柜','主卧厕间 · 置物格','儿童房 · 开放书架','主卧 · 床尾衣柜','次卧 · 西北角衣柜'].includes(o.name)){
    o.visible=wallMode!==2
    o.traverse(m=>{if(m.isMesh){m.material.clippingPlanes=wallMode===1?[plane]:null;m.material.needsUpdate=true}})
   }
  })
 }
 $('cut').querySelector('span').textContent=['全墙','半墙','无墙'][wallMode]
 $('cut').title=['切换为半墙','隐藏墙体','显示完整墙体'][wallMode]
 $('roof').title=ceiling?'隐藏天花板':'显示天花板'
 $('roof').classList.toggle('active',ceiling)
 $('cut').classList.toggle('active',wallMode!==0)
 invalidate()
}
function setView(i,angle){
 if(!angle)matched=''
 let [x,z,u,v,h=1550,tilt,fov=68]=angle||spaces[i].view
 yaw=Math.atan2(x-u,z-v);pitch=tilt??[-.13,-.12,-.12,-.18,-.15,-.17,-.21,-.17,-.27,-.21,-.28,-.08][i]
 eye.position.set(x/1000,h/1000,z/1000)
 eye.rotation.set(pitch,yaw,0,'YXZ');eye.fov=fov;eye.updateProjectionMatrix()
 current=i;selection();invalidate()
}
function selection(){
 document.querySelectorAll('#list button').forEach((b,i)=>b.classList.toggle('active',mode==='walk'&&i===current))
 let s=spaces[current]
 $('info').hidden=mode!=='walk'
 $('info').innerHTML='<b>'+s.name+'</b>　'+s.area+'<button class="soft" id="ref">'+(s.photos.length?'看实景':'看图纸')+'</button><p>'+s.note+'</p><small>尺寸参考 · '+s.size+' mm</small>'
 $('ref').onclick=()=>drawer(s.photos.length?'photo':'drawing')
 if(panel==='photo')content()
}
function switchMode(next,i=current,detail=-1){
 mode=next;keys.clear();focus=detail
 let walking=mode==='walk'
 if(walking&&innerWidth<1000)fold(true)
 camera=walking?eye:ortho;orbit.enabled=!walking;orbit.enableRotate=mode==='bird'
 orbit.mouseButtons.LEFT=mode==='plan'?T.MOUSE.PAN:T.MOUSE.ROTATE
 orbit.touches.ONE=mode==='plan'?T.TOUCH.PAN:T.TOUCH.ROTATE
 outside.visible=walking;shade.visible=!walking
 wallMode=walking?0:1;ceiling=walking;tags=!walking
 setShell()
 for(let k of ['bird','plan','walk'])$(k).classList.toggle('active',mode===k)
 $('compass').hidden=walking;$('pad').hidden=!walking
 $('tips').textContent=walking?'拖动环视　 · 　W A S D 移动　 · 　Esc 返回鸟瞰':mode==='bird'?'拖动旋转　 · 　滚轮缩放　 · 　右键平移':'拖动平移　 · 　滚轮缩放　 · 　点击房间进入'
 if(walking)setView(i)
 else{
  ortho.zoom=1;orbit.target.copy(center);ortho.position.copy(center).add(mode==='plan'?new T.Vector3(0,28,.03):new T.Vector3(6.3,22,12.3))
  fit();orbit.update();selection()
 }
 if(panel==='variants')syncReview()
 annotations();invalidate()
}
function enter(i){
 if(panel&&panel!=='photo')drawer('')
 switchMode('walk',i)
}
let dimensionLines=new T.Group();scene.add(dimensionLines)
function annotations(){
 $('tag').classList.toggle('active',tags)
 $('labels').replaceChildren();items=[]
 dimensionLines.children.forEach(x=>x.geometry.dispose());dimensionLines.clear()
 let measuring=(panel==='size'||(panel==='variants'&&focus===3))&&mode!=='walk'
 function pin(text,x,y,z,i){
  let el=document.createElement(i==null?'span':'button');el.textContent=text
  el.className=i==null?'measure':'pin'
  if(i!=null)el.onclick=()=>enter(i)
  $('labels').append(el);items.push([el,new T.Vector3(x/1000,y/1000,z/1000)])
 }
 if(measuring){
  let pts=[]
  const lengths=measures
  for(let [x,z,r,b] of lengths){
   let u=x===r?75:0,v=x===r?0:75
   for(let [l,t] of [[x,z],[r,b],[x-u,z-v],[x+u,z+v],[r-u,b-v],[r+u,b+v]])pts.push(l/1000,1.16,t/1000)
   pin(Math.abs(x-r+z-b),(x+r)/2,1160,(z+b)/2)
  }
  let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  let line=new T.LineSegments(geom,new T.LineBasicMaterial({color:0x1a654c,depthTest:false}));line.renderOrder=101;dimensionLines.add(line)
 }else if(tags){
  for(let i=0;i<spaces.length;i++){
   let [x,z,u,v]=floors.find(a=>a[4]===i)
   if(i===8){x=5960;z=0}
   if(mode==='walk'&&i!==current)continue
   pin(spaces[i].name,(x+u)/2,mode==='walk'?1350:820,(z+v)/2,i)
  }
 }
 invalidate()
}
function paint(){
 document.querySelector('main').classList.toggle('facadeView',[6,20,21,22,34].includes(focus)&&panel==='variants')
 reflections()
 render.render(scene,camera)
 let placed=[]
 for(let [el,pos] of items){
  let v=pos.clone().project(camera),x=(1+v.x)*W/2,y=(1-v.y)*V/2
  el.hidden=Math.abs(v.z)>1||x<0||y<0||x>W||y>V||placed.some(([a,b])=>Math.abs(a-x)<54&&Math.abs(b-y)<25)
  if(!el.hidden){placed.push([x,y]);el.style.left=x+'px';el.style.top=y+'px'}
 }
 $('needle').style.transform='rotate('+(-orbit.getAzimuthalAngle())+'rad)'
 dirty=false
}

function fold(state){$('rooms').hidden=state;$('reopen').hidden=!state;if(W)fit()}
function drawingSource(name){
 const src=sheets[name+'.svg'],fittings=layouts[active].fittings
 const islandPlan=active===2&&[...layoutSheets,...oldSheets.slice(0,3),crossSheets[0]].includes(name)
 if(!islandPlan&&!(active===2&&[eastSheets[1],oldSheets[3]].includes(name)))return src
 const xml=new TextDecoder().decode(Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)))
 const drawing=new DOMParser().parseFromString(xml,'image/svg+xml')
 for(const part of drawing.querySelectorAll('[data-island-mm]')){
  if(+part.dataset.islandMm===fittings.island.target)part.removeAttribute('display')
  else part.remove()
 }
 for(const part of drawing.querySelectorAll('[data-child-door]')){
  if(part.dataset.childDoor===doorState.style)part.removeAttribute('display')
  else part.remove()
 }
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(drawing))
}
function content(){
 let s=spaces[current],out='',table=rows=>'<table>'+rows.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</table>'
 let figure=(name,ext='.JPG')=>'<figure><img loading="lazy" src="'+(ext==='.svg'?drawingSource(name):photos[name+ext])+'" alt="'+name+'"><figcaption>'+name+' · 点击放大</figcaption>'+(ext==='.JPG'?'<button class="soft match" data-name="'+name+'">切换至相近视角</button>':'')+'</figure>'
 const names={size:'尺寸核对 · mm',photo:'实景对照',drawing:'图纸 · '+schemes[active],help:'查看与操作',variants:'局改详情'}
 $('heading').textContent=names[panel]
 if(panel==='size'){
  out='<div class="note">图纸注明尺寸为推算值。模型仅供空间比较，定制和施工前需现场复测。</div><h3>'+schemes[active]+' · 双冰箱</h3>'+table([['型号','DRP930JEC × 2'],['单台宽 × 深 × 高','555 × 545 × 1772'],...(active===2&&moved?[['双柜合计',moved===2?'1200 × 600，朝北':'1200 × 600，朝西'],[moved===2?'柜东侧距墙面':'柜南侧距墙面','0（贴墙）'],[moved===2?'东侧冰箱开度':'南侧冰箱开度','约 83°，按现有拉手估算'],['主卧隐形门洞','910 × 2260，北侧留 80'],['门扇','827 × 2198，北铰内开']]:[['原位置占地','约 0.72 ㎡']])])+
  (active===2?'<h3>主卫改儿童房 · 试排尺寸</h3>'+table(version==='cross'?[
   ['儿童房 · 北段','2450 × 1710'],['儿童房 · 南段','1405 × 1990，沿用竖床隔墙'],['儿童房合计','约 6.99 ㎡，总进深 3700'],
   ['横床','2000 × 1200'],['白色到顶柜','宽 1200，深 450，高 '+H+'，未扣安装缝'],['东窗','宽 980，窗台高 900，与床头重合 530，需核对开启'],
   ['西墙书桌','1400 × 500，高 750'],['东窗下书架','宽 450，深 300，高 880。距窗台底 20，距床和竖井各 30'],['收椅后通道','705，桌沿至隔墙 905'],
   ['西南门 · 原主卫门','暂按洞口 770 × 2200，门扇 700，南铰内开。书桌距门洞 170，餐厅侧南端余 25'],
   ['主卧厕间','895 × 1560，含水箱墙 200'],['衣帽间门扇','704 × 2140，右铰内开，极简框每侧 18，门缝各 3'],
   ['门洞 / 可用宽度','746 / 834，两侧各余 44，需现场复核'],['壁挂马桶 / 迷你盆','360 × 480 / 320 × 170']
  ]:[
   ...(version==='original'?[['单人床','1200 × 2000，床头朝南'],['东窗书桌','1150 × 550，高 750'],['左侧到顶衣柜','宽 550，深 570，高 '+H+'，距窗洞 110']]:[]),
   ['儿童房 · 北段','2450 × 1710，约 4.19 ㎡'],['儿童房 · 南段','1405 × 1990，约 2.80 ㎡'],
   ['儿童房合计','约 6.99 ㎡，总进深 3700，未扣饰面'],['转角至东墙','1045，含隔墙 125、补墙 80、竖井宽 840'],
   ['西侧门洞','800 × 2200，北墙至洞口 120'],['东窗洞','980 × 1360，窗台高 900，距北墙 670、竖井 60'],['保留竖井','840 × 350'],
   ['儿童房 · '+childDoors[doorState.style].name,childDoors[doorState.style].size+' mm，'+childDoors[doorState.style].note],['主卧厕间','895 × 1560，含水箱墙'],['复用衣帽间门','暂估洞口 780 × 2200，门扇 704，右铰内开'],['门套外宽 / 门墙厚','828 / 200，包墙厚度待复测'],['壁挂马桶','360 × 480'],['水箱墙','深 200，高 1200'],
   ['西墙迷你盆','320 × 170，高 840'],['全开时盆沿至把手','约 506']
  ]):'')+
  (active===2?'<h3>岛台餐桌 · 四人位</h3>'+table([['总长 · 收起 / 展开','1856 / 2099'],['岛柜总深 × 高','890 × 930'],['桌下净高','720'],['摆位',moved?'岛柜靠北，桌端朝南':'岛柜靠西，桌端朝东']]):'')+
  '<h3>图纸及方案 · 净尺寸</h3>'+table(spaces.map(o=>[o.name,o.size]))+
  '<h3>模型估算 · 待复测</h3>'+table([['室内净高',H],['局部吊顶下沉',185],['餐厅高柜 宽 × 深 × 高','1200 × 600 × 2510']])+
  '<h3>门窗洞口估算 · 宽 × 高</h3>'+table(walls.flatMap(w=>w[5].map(([a,b,c,d,,name])=>[name,(b-a)+' × '+(d-c)])))+
  '<h3>墙段长度 · 模型估算</h3><small>从图纸西侧或北侧起算，扣除门窗洞口。可与原图对照。</small>'+
  table(walls.map(([axis,a,b,l,r,holes],i)=>{
   let q=l,segments=[]
   for(let [u,v] of holes){segments.push(u-q);q=v}
   segments.push(r-q)
   let ref=active===2&&[11,22,23,24,25].includes(i)?({11:'厕间西',22:'儿童房东窗',23:'厕间东',24:'主卧东',25:'儿童房南'})[i]:holes.length?holes.map(o=>o[5]).join('、'):['','厨房西','厨房东','','餐厅西','','','北阳台东','','双卫之间','','',active?'厕间西':'衣帽间西','','餐厅南','主卧西','','','','次卧北','次卧西'][i]||'隔墙'
   return [ref+' · '+(axis==='x'?'横':'纵'),segments.filter(Boolean).join(' + ')]
  }))
 }else if(panel==='photo'){
  if(mode==='walk')out='<b>'+s.name+'</b><p>'+s.note+'</p>'+(s.photos.length?[...s.photos].sort((a,b)=>Number(b===matched)-Number(a===matched)).map(n=>figure(n)).join(''):'<p>暂无独立实景照片，请对照户型图。</p>')+'<button id="all" class="outline">查看全部照片</button>'
  else out='<b>新增视角</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 15px">'+Object.keys(photoViews).filter(k=>k.endsWith('视角')).map(n=>'<button class="soft match" data-name="'+n+'">'+n.replace('视角','')+' ↗</button>').join('')+'</div><p>点击照片放大，点击房间名进入对应空间。</p>'+spaces.map((o,i)=>o.photos.length?'<button class="soft jump" data-i="'+i+'">'+o.name+' ↗</button>'+o.photos.map(n=>figure(n)).join(''):'').join('')
 }else if(panel==='drawing'){
  const names=active!==2?[]:version==='cross'?[...crossSheets]:version==='original'?[oldSheets[moved],oldSheets[3],eastSheets[2]]:[layoutSheets[moved],...eastSheets.slice(1)]
  names.push('A4原始户型')
  out='<p>点击放大，再次点击查看细节。尺寸单位为毫米。</p>'+names.map(n=>figure(n,'.svg')).join('')+figure('A4侯工户型图','.jpg')+figure('A4开发商户型图','.png')
 }
 else if(panel==='variants')out=review(active,motion,preview,moved,version)
 else if(panel==='help')out='<h3>浏览全屋</h3><p>拖动旋转、滚轮缩放、右键平移。平面视图可拖动查看。点击名称或左侧列表进入房间。</p><h3>室内漫游</h3><p>拖动画面环视，用 W A S D 或方向键行走，也可以按住右下方箭头。Esc 返回鸟瞰。</p><h3>查看结构</h3><p>墙体按钮依次切换全墙、半墙、无墙。顶面单独控制。点击尺寸查看推算值及门洞表。</p><h3>建模说明</h3><p>层高、门窗、吊顶、材质、设备及未拍到的区域为估算。原始照片仅用于对照。顶部可切换横床方案 C、竖床衣柜和空房。局改详情中点「局部俯视」后切换可同角度对比。竖床衣柜与空房可在「儿童房门对比」切换隐形门、普通门和幽灵门，点开关按钮试开。这两版还可切换原布局、冰箱朝西和冰箱朝北，查看主卧西墙隐形门。窗外为示意。</p><div class="note">本文件内含户型和照片，仅在本地显示。外发前请注意隐私。</div>'
 $('contents').innerHTML=out
 $('drawer').scrollTop=0
 for(let el of document.querySelectorAll('figure img'))el.onclick=()=>{
  $('zoom').classList.remove('full')
  $('zoom').querySelector('img').src=el.src;$('zoom').querySelector('h2').textContent=el.alt+'　·　点击图片缩放';$('zoom').showModal()
  $('zoom').querySelector('img').onclick=()=>$('zoom').classList.toggle('full')
 }
 for(let el of document.querySelectorAll('.jump'))el.onclick=()=>enter(+el.dataset.i)
 for(let el of document.querySelectorAll('.match'))el.onclick=()=>{
  let n=el.dataset.name,i=spaces.findIndex(o=>o.photos.includes(n))
  if(i<0){choose(0);i=spaces.findIndex(o=>o.photos.includes(n))}
  let pose=photoViews[n]
  if(active===2&&pose&&layouts[2].fittings.island.blocks(pose[0],pose[1],145)){
   const location=n==='餐厅 (2)'?[3630,5750]:moved?[2450,3310]:[4620,3590]
   pose=[...location,...pose.slice(2)]
  }
  if(mode!=='walk')switchMode('walk',i)
  matched=n
  setView(i,pose);$('drawer').scrollTop=0
  if(W<720)drawer('')
 }
 if($('all'))$('all').onclick=()=>switchMode('bird')
 if(panel==='variants')options()
}
let alternate=null,otherName='',preview=false
// 同一方案内保留局改面板和控件，只更新发生变化的状态。
function syncButton(b,on,label){
 if(b.getAttribute('aria-pressed')!==String(on)){
  b.classList.toggle('active',on)
  b.setAttribute('aria-pressed',String(on))
 }
 if(label!==undefined&&b.textContent!==label)b.textContent=label
}
function syncReview(){
 if(active===2){
  for(const b of document.querySelectorAll('[data-child-style]'))syncButton(b,b.dataset.childStyle===doorState.style)
  for(const el of document.querySelectorAll('[data-child-note]'))el.classList.toggle('active',el.dataset.childNote===doorState.style)
 }
 for(const b of document.querySelectorAll('[data-focus]'))syncButton(b,+b.dataset.focus===focus)
 if(active===2)for(const b of document.querySelectorAll('[data-island]'))syncButton(b,+b.dataset.island===layouts[2].fittings.island.target)
 syncActions()
}
function doorIndex(b){
 return {hinge:0,child:2,master:3}[b.dataset.door]
}
function syncTrial(){
 const east=active===2&&!preview
 const open=east&&motion.actions.every(a=>a.target)
 const button=$('trial')
 button.querySelector('span').textContent=open?'关冰箱门':'试开门'
 button.title=east?(open?'关闭双冰箱的四扇门':'打开双冰箱的四扇门'):'查看冰箱与开门控制'
 button.classList.toggle('active',open)
}
function syncActions(conflict=false){
 syncTrial()
 document.querySelectorAll('[data-door]').forEach(b=>{
  const i=doorIndex(b)
  const on=!!doorState?.targets[i]
  syncButton(b,on,(on?'关':'开')+(i===2?(childDoors[doorState.style]?.name??'儿童房门'):i===3?'主卧门':'厕间门'))
 })
 for(const el of document.querySelectorAll('[data-move]')){
  const a=motion.actions.find(item=>item.id===el.dataset.move)
  if(a)syncButton(el,!!a.target,a.label+(a.target?' · 收起':''))
 }
 document.querySelectorAll('#operation span').forEach((el,i)=>el.classList.toggle('active',i===Number(conflict)))
}
function syncOther(){
 if(!alternate||!$('other'))return
 $('other').hidden=false
 syncButton($('other'),preview,'外部　'+otherName.slice(0,18))
}
function selectOther(state){
 preview=state;home.visible=!state
 const east=active===2&&!state
 $('schemebar').classList.toggle('eastMode',east)
 $('roomModes').hidden=!east
 $('eastModes').hidden=!east||version==='cross'
 for(const b of document.querySelectorAll('[data-room-plan]'))syncButton(b,b.dataset.roomPlan===version)
 syncTrial()
 for(const b of document.querySelectorAll('[data-east-layout]'))syncButton(b,+b.dataset.eastLayout===moved)
 if(alternate)alternate.visible=state
 syncOther()
 syncSummary()
 $('variantTag').textContent=state?'外部预览':'局改详情'
 document.querySelectorAll('[data-plan]').forEach(el=>{
  let on=!state&&+el.dataset.plan===active
  el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on))
 })
 setShell();invalidate()
}
function syncSummary(){
 $('summary').textContent=(active?'三室二厅二卫':'二室二厅二卫')+'　约 120 m²'
}
function choose(id){
 if(id!==0&&id!==2)return
 const old=active
 home.visible=false;caps.visible=false
 active=id
 glossy.geometry=reflectiveFloors[id]
 ;({home,layers,blocks,caps,walls,floors,spaces,measures,motion,doors:doorState}=layouts[id])
 if(old!==id){
  const from=layouts[old].spaces[current]
  const same=spaces.findIndex(room=>room.name===from.name)
  if(same>=0)current=same
  else if(!spaces[current])current=8
  if(focus>=0&&mode!=='walk'){ortho.zoom=1;orbit.target.copy(center);ortho.position.copy(center).add(mode==='plan'?new T.Vector3(0,28,.03):new T.Vector3(6.3,22,12.3));fit();orbit.update();tags=true}
  focus=-1
 }
 listRooms();selectOther(false)
 if(mode==='walk'&&old!==id&&(current!==layouts[old].spaces.findIndex(o=>o.name===spaces[current].name)||
  [5,6,8].includes(current)||!allowed(eye.position.x*1000,eye.position.z*1000)))setView(current)
 selection()
 if(panel&&(panel!=='variants'||old!==id))content()
 annotations();invalidate()
}
function setRoomPlan(next){
 if(active!==2||preview||!['cross','original','empty'].includes(next)||next===version)return
 const cross=next==='cross'
 if(cross)moved=0
 else for(const layout of eastOptions)layout.fittings.furnishOriginal(next==='original',layout)
 const dest=cross?crossLayout:eastOptions[moved]
 const target=dest.doors
 for(const i of [0,2]){
  target.values[i]=doorState.values[i]
  target.targets[i]=doorState.targets[i]
 }
 target.apply()
 version=next
 eastViews=roomViews(next)
 layouts[2]=dest
 choose(2)
 // 俯视保留缩放和平移。门口近景跟随新门位，漫游遇到家具时退回可行走机位。
 if([39,40,41,45,52,53,55,47,48,49].includes(focus)&&panel==='variants'){
  viewDetail(!moved&&[47,48].includes(focus)?46:focus,true)
 }else if(mode==='walk'&&!allowed(eye.position.x*1000,eye.position.z*1000)){
  focus=-1
  setView(current)
 }
 if(panel==='variants')content()
 annotations();invalidate()
}
function setEastLayout(next){
 next=Number(next)
 if(active!==2||version==='cross'||preview||!eastOptions[next]||next===moved)return
 // 切换冰箱位置时继续对比同一门款、同一开度。
 const nextDoor=eastOptions[next].doors
 nextDoor.values[2]=doorState.values[2]
 nextDoor.targets[2]=doorState.targets[2]
 nextDoor.select(doorState.style)
 moved=next
 layouts[2]=eastOptions[moved]
 choose(2)
 if(panel==='variants'&&[50,51,39,6,0,49].includes(focus))viewDetail(focus,true)
 if(mode==='walk'&&!allowed(eye.position.x*1000,eye.position.z*1000)){
  focus=-1
  setView(current)
 }
 if(panel==='variants')content()
}
function viewDetail(n,keepDoor=false){
 if(active===2&&(n===0||n===49))n=moved?49:0
 if(preview)selectOther(false)
 if(panel!=='variants')drawer('variants')
 if(active===2&&eastViews[n]){
  if(n===38||n===44||n===46||n===51||n===53||n===54){
   const angled=n===54
   switchMode(angled?'bird':'plan',current,n)
   tags=false
   const wc=n===44,comparison=n===46
   if(n===53)orbit.target.set(5.62,.35,version==='cross'?5.42:3.22)
   else if(n===51)orbit.target.set(3.74,.35,4.32)
   else if(comparison)orbit.target.set(4.08,.35,4.79)
   else orbit.target.set(wc?7.50:6.75,.35,wc?5.24:4.21)
   ortho.position.copy(orbit.target).add(angled?new T.Vector3(7,23,8):new T.Vector3(0,28,.03))
   const height=(ortho.top-ortho.bottom)*(W<=860?.395:.72)
   const width=(ortho.right-ortho.left)*(W<=860?.84:1-430/W)
   ortho.zoom=Math.min(6,height/(angled?5.18:n===53?2.3:n===51?4.05:comparison?5.65:wc?2.25:4.27),width/(angled?4.7:n===53?2.2:n===51?3.85:comparison?4.1:wc?1.66:3.02))
   ortho.updateProjectionMatrix();orbit.update()
  }else{
   if(n===39&&!keepDoor)doorState.targets[2]=0
   if(moved&&(n===47||n===48))doorState.targets[3]=Number(n===48)
   const [,room,pose]=eastViews[n]
   switchMode('walk',room,n)
   let pos=(n===50?spaces[1].view:n===49&&moved===2?northFridgeView:pose).slice()
   if(n===39){
    pos=version==='cross'?pose.slice():moved?[2420,3770,5365,3160,1410,-.08,61]:[3735,3745,5365,3170,1170,-.02,94]
    if(!moved)for(const a of motion.actions)a.target=0
   }
   if(n===50)pos[6]=Math.max(pos[6],Math.min(116,2*Math.atan(.57/(eye.aspect*(W<=860?1:1-420/W)))*180/Math.PI))
   else if(W<=860)pos[6]=Math.min(120,pos[6]+(n===39&&!moved?24:30))
   setView(room,pos)
  }
 }else if(n===3||n===10){
  switchMode(n===3?'plan':'bird',current,n)
  orbit.target.set(active?6.33:4.18,.35,active?4.22:4.4)
  ortho.position.copy(orbit.target).add(n===3?new T.Vector3(0,28,.03):new T.Vector3(-2.2,10,3.15))
  ortho.zoom=W<=860?2.75:3.15;ortho.updateProjectionMatrix();orbit.update()
 }else{
  const [,i,v]=views[n]
  switchMode('walk',i,n)
  let pos=v.slice()
  if(n===0)pos=[3650,5500,3680,3080,1260,-.02,65]
  if(active===2&&n===0)pos=[3660,5790,3680,3080,1570,-.13,65]
  if(active===2&&n===6)pos=[2340,3720,5390,4050,1540,-.14,70]
  if(n===6)pos[6]=Math.max(64,Math.min(125,2*Math.atan(2.13/(3.05*eye.aspect*(W<=860?1:1-415/W)))*180/Math.PI+3))
  else if(W<=860)pos[6]=Math.min(119,pos[6]+32)
  setView(i,pos)
 }
 annotations();invalidate()
}
function setChildStyle(key){
 if(active!==2||version==='cross'||!Object.hasOwn(childDoors,key))return
 const compare=panel==='variants'&&!preview&&[38,39,52,53,54].includes(focus)
 for(const layout of eastOptions)layout.doors.select(key)
 if(!compare){
  doorState.values[2]=doorState.targets[2]=0
  doorState.apply()
  viewDetail(39)
 }
 syncReview()
 invalidate()
}
function options(){
 for(const b of document.querySelectorAll('[data-child-style]'))b.onclick=()=>setChildStyle(b.dataset.childStyle)
 for(const b of document.querySelectorAll('[data-island]'))b.onclick=()=>{
  if(preview||![50,51,46,49,0,6].includes(focus))viewDetail(50)
  layouts[2].fittings.island.extend(+b.dataset.island===fullLength)
  syncReview()
 }
 $('showPlan').onclick=()=>drawer('drawing')
 for(const b of document.querySelectorAll('[data-door]'))b.onclick=()=>{
  const i=doorIndex(b)
  if(active===2){
   const child=i===2,master=i===3,next=1-doorState.targets[i]
   if(!(master?[46,47,48]:child?[38,39,52,53,54]:[38,42,43,44,54]).includes(focus))viewDetail(master?47:child?39:42)
   doorState.targets[i]=next;syncActions();return
  }
 }
 for(const b of document.querySelectorAll('[data-focus]'))b.onclick=()=>viewDetail(+b.dataset.focus)
 for(const b of document.querySelectorAll('[data-move]'))b.onclick=()=>{
  let a=motion.actions.find(a=>a.id===b.dataset.move)
  if(preview||!(active===2&&moved?[46,49,51]:[0,3,46,51]).includes(focus))viewDetail(0)
  a.target=1-a.target
  syncActions()
 }
 $('shut').onclick=()=>{for(const a of motion.actions)a.target=0;doorState?.targets.fill(0);syncActions()}
 syncReview()
 syncOther()
 $('other').onclick=()=>selectOther(true)
 $('file').onchange=async e=>{
  let f=e.target.files[0];if(!f)return
  try{
   let {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
   let manager=new T.LoadingManager().setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error();return url})
   let model=await new GLTFLoader(manager).parseAsync(await f.arrayBuffer(),'')
   if(alternate)scene.remove(alternate)
   alternate=model.scene
   alternate.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.receiveShadow=true;o.castShadow=o.parent.name!=='顶面'&&!o.material.transparent;o.material.clipShadows=true}})
   scene.add(alternate);otherName=f.name
   selectOther(true)
  }catch{alert('无法加载，请使用资源内嵌的 GLB 模型。')}
 }
}
function drawer(next){
 panel=panel===next?'':next
 if(panel&&W<860)fold(true)
 $('drawer').hidden=!panel
 $('drawer').classList.toggle('review',panel==='variants')
 document.querySelector('main').classList.toggle('review',panel==='variants')
 if(panel!=='variants')focus=-1
 for(let k of ['size','photo','drawing','variants','help'])$(k).classList.toggle('active',panel===k)
 if(panel==='size'&&mode!=='walk'){ceiling=false;wallMode=1;setShell()}
 if(panel)content()
 fit();annotations()
}
function allowed(x,z){
 let r=145
 if(active===2&&layouts[2].fittings.island.blocks(x,z,r))return false
 return x>-3800&&x<8010&&z>-60&&z<11050&&!doorState?.blocks(x,z,r)&&!motion.obstructs(x,z,r)&&!blocks.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r)
}
function move(dt){
 let has=(a,b)=>+(keys.has(a)||keys.has(b))
 let front=has('KeyW','ArrowUp')-has('KeyS','ArrowDown'),right=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')
 let len=Math.hypot(front,right)
 if(!len)return
 let f=dt*1550/len,dx=(right*Math.cos(yaw)-front*Math.sin(yaw))*f,dz=(-front*Math.cos(yaw)-right*Math.sin(yaw))*f
 let x=eye.position.x*1000,z=eye.position.z*1000
 if(allowed(x+dx,z))x+=dx
 if(allowed(x,z+dz))z+=dz
 eye.position.set(x/1000,eye.position.y,z/1000)
 let tile=floors.find(([l,t,r,b])=>x>=l&&z>=t&&x<r&&z<b)
 if(tile&&tile[4]!==current){current=tile[4];selection();annotations()}
 invalidate()
}
let drag=null
canvas.onpointerdown=e=>{if(mode==='walk'){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}}
canvas.onpointermove=e=>{
 if(!drag||mode!=='walk')return
 yaw-=(e.clientX-drag[0])*.004;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.004,-1.46,1.46)
 drag=[e.clientX,e.clientY];eye.rotation.set(pitch,yaw,0,'YXZ');invalidate()
}
canvas.onpointerup=canvas.onpointercancel=()=>drag=null
window.addEventListener('keydown',e=>{
 if($('zoom').open)return
 if(e.key==='Escape'){if(panel)drawer('');else switchMode('bird');return}
 if(mode==='walk'&&/^(Key[ASWD]|Arrow.*)$/.test(e.code)){e.preventDefault();keys.add(e.code)}
})
window.onkeyup=e=>keys.delete(e.code);window.onblur=()=>keys.clear()
for(let b of document.querySelectorAll('#pad button')){
 b.onpointerdown=e=>{keys.add(b.dataset.key);b.setPointerCapture(e.pointerId)}
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.key)
}
for(let k of ['bird','plan','walk'])$(k).onclick=()=>switchMode(k)
for(let k of ['size','photo','drawing','help','variants'])$(k).onclick=()=>drawer(k)
$('close').onclick=()=>drawer('')
$('roof').onclick=()=>{ceiling=!ceiling;setShell()}
$('cut').onclick=()=>{wallMode=(wallMode+1)%3;setShell()}
$('tag').onclick=()=>{tags=!tags;annotations()}
$('collapse').onclick=()=>fold(true)
$('reopen').onclick=()=>{if(W<860)drawer('');fold(false)}
$('reset').onclick=()=>switchMode(mode)
$('compass').onclick=()=>{ortho.position.set(center.x,22,center.z+12);orbit.target.copy(center);orbit.update();invalidate()}
for(let [k,s] of [['plus',1.18],['minus',1/1.18]])$(k).onclick=()=>{
 if(mode==='walk')eye.fov=T.MathUtils.clamp(eye.fov/s,34,95)
 else ortho.zoom=T.MathUtils.clamp(ortho.zoom*s,.55,6)
 camera.updateProjectionMatrix();invalidate()
}
function listRooms(){
 $('list').replaceChildren()
 spaces.forEach((s,i)=>{
 let b=document.createElement('button')
 b.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+s.name+'@icon(chevron-right)'
 b.title='进入'+s.name;b.onclick=()=>enter(i);$('list').append(b)
})
}
listRooms()
let last=0
function frame(t){
 let dt=Math.min(.65,(t-last)/1000)
 if(active===2&&layouts[2].fittings.island.advance(dt)){
  if(mode==='walk'&&layouts[2].fittings.island.blocks(eye.position.x*1000,eye.position.z*1000,145))setView(1)
  invalidate()
 }
 if(doorState?.advance(dt))invalidate()
 if(motion.advance(dt)){
  if(mode==='walk'&&motion.obstructs(eye.position.x*1000,eye.position.z*1000))setView(1,active===2&&moved?(moved===2?northFridgeView:eastViews[49][2]):views[0][2])
  invalidate()
 }
 if(mode==='walk')move(Math.min(.06,dt))
 last=t;if(dirty)paint()
 requestAnimationFrame(frame)
}
for(const b of document.querySelectorAll('[data-plan]'))b.onclick=()=>choose(+b.dataset.plan)
for(const b of document.querySelectorAll('[data-room-plan]'))b.onclick=()=>setRoomPlan(b.dataset.roomPlan)
for(const b of document.querySelectorAll('[data-east-layout]'))b.onclick=()=>setEastLayout(b.dataset.eastLayout)
$('trial').onclick=()=>{
 viewDetail(0)
 if(active!==2)return
 // 主卫改儿童房各布局均有四扇冰箱门。再次点击可在动画中途反向。
 const target=motion.actions.every(a=>a.target)?0:1
 for(const a of motion.actions)a.target=target
 syncActions()
}
selectOther(false)
if(innerWidth<720)fold(true)
resize();switchMode('bird');paint();$('busy').hidden=true;requestAnimationFrame(frame)
window.a4={setRoomPlan,get roomPlan(){return version},setEastLayout,setChildStyle,get eastMoved(){return !!moved},get eastLayout(){return moved},allowed,ortho,get doors(){return doorState},get fittings(){return layouts[active].fittings},get camera(){return camera},get blocks(){return blocks},get spaces(){return spaces},get home(){return home},get active(){return active},get motion(){return motion},switchMode,paint,eye,choose,viewDetail,
 async glb(){
  motion.reset();syncActions()
  let model=home.clone(true)
  doorState?.prune(model)
  model.traverse(m=>m.visible=true)
  model.visible=true;model.children.forEach(m=>m.visible=true)
  let buffer=await new GLTFExporter().parseAsync(model,{binary:true,onlyVisible:false,animations:doorState?[doorState.animation(model)]:[]})
  let url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}))
  let a=document.createElement('a');a.href=url;a.download='A4.glb';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
 }}

