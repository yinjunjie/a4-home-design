import {outlook} from './outlook.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {wallWest,wcWest,fridgeGap,partition,machineSize,openingSize,cabinetSize,sideGap,clearance,serviceDepth} from './laundry.js'
import {entries} from './bath-entry.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {createVariant} from './model.js'
import {schemes} from './fitout.js'
import {prepareFacade,wallFinishes} from './facade.js'
import {review,views,doors,fixtures} from './review.js'
import {shelfStyles,whitePegHeight} from './child.js'
import {doubleB} from './scheme-b.js'
import {eastDoors,eastSheets,eastViews,layoutSheets,northFridgeView} from './east-child.js'
import {fullLength} from './island.js'
const layouts=[null,doubleB,null].map((plan,i)=>{
 const layout=createVariant(i,plan)
 if(i===2)layout.doors=eastDoors(layout.fittings)
 if(plan){
  layout.doors=doors(layout)
  const {section,guides}=layout.fittings.bathDoor
  layout.caps.add(section,guides)
 }
 return layout
})
// 三版各自保留门扇及冰箱状态，共用儿童房 B 的房间索引和相机。
const movedHomes=[1,2].map(index=>{
 const layout=createVariant(2,null,index)
 layout.doors=eastDoors(layout.fittings)
 return layout
})
const eastOptions=[layouts[2],...movedHomes],allLayouts=[...layouts,...movedHomes]
let active=2,focus=-1,tone=0,moved=0
let {home,layers,blocks,caps,walls,floors,spaces,measures,motion,doors:doorState}=layouts[active]
import {H,CUT,photoViews} from './data.js'
const $=id=>document.getElementById(id),canvas=$('stage')
const render=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
render.setPixelRatio(Math.min(devicePixelRatio,2))
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
render.localClippingEnabled=true
const scene=new T.Scene()
// 儿童房 B 的两个布局共用方案编号，首屏只显示当前选中的模型。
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
const reflectiveFloors=[new T.ShapeGeometry(outline),stoneReflection(1),stoneReflection(2)]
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
for(const v of layouts.filter(v=>v.fittings?.bathDoor)){
 const {door,child}=v.fittings
 clipped.push(v.layers['检修管线'],v.layers['嵌入柜'],v.layers['主卧厕间 · 浅柜'],v.layers['主卧厕间 · 置物格'])
 clipped.push(v.layers['主卧 · 床尾衣柜'],v.layers['次卧 · 西北角衣柜'],door,child,v.layers['洗烘上柜'],v.layers['儿童房 · 开放书架'],v.layers['主卫 · 淋浴移门'])
}
const altered=new Map()
for(let g of clipped)g.traverse(m=>{
 if(!m.isMesh)return
 if(!altered.has(m.material)){let a=m.material.clone();a.clipShadows=true;altered.set(m.material,a)}
 m.material=altered.get(m.material)
})
const diningFinishes=layouts.map(prepareFacade)
for(const m of wallFinishes){m.clipShadows=true;altered.set(m,m)}
for(const apply of diningFinishes)apply(0)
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
 ortho.setViewOffset(W,V,(right-left)/2,mobileReview?V*.17:-6,W,V)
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
  const local=focus===3&&active===1
  const lengths=local?[[5365,4530,5365,5980],[5365,4960,5965,4960],[wcWest,5420,7920,5420],measures[13],measures[14]]:measures
  for(let [x,z,r,b] of lengths){
   let u=x===r?75:0,v=x===r?0:75
   for(let [l,t] of [[x,z],[r,b],[x-u,z-v],[x+u,z+v],[r-u,b-v],[r+u,b+v]])pts.push(l/1000,1.16,t/1000)
   pin(Math.abs(x-r+z-b),(x+r)/2,1160,(z+b)/2)
  }
  if(local){
   pin('水电柜 360',6350,1200,4520)
   pin('距西墙 390',5745,1200,4030)
   pin('柜后 '+fridgeGap,wallWest-fridgeGap/2,1200,4680)
   pin('单墙 '+partition,(wallWest+wcWest)/2,1200,5810)
   pin('拉篮 250',5665,1200,5855)
  }
  let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  let line=new T.LineSegments(geom,new T.LineBasicMaterial({color:0x1a654c,depthTest:false}));line.renderOrder=101;dimensionLines.add(line)
 }else if(tags){
  for(let i=0;i<spaces.length;i++){
   let [x,z,u,v]=floors.find(a=>a[4]===i)
   if(i===8&&active!==1){x=5960;z=0}
   if(i===8&&active===1){x=5200;u=6640;z=920;v=2080}
   if(mode==='walk'&&i!==current)continue
   pin(spaces[i].name,(x+u)/2,mode==='walk'?1350:820,(z+v)/2,i)
  }
 }
 invalidate()
}
function paint(){
 if(active===1){
  const bath=layouts[active].fittings.bathDoor
  doorState.wcPlan.visible=focus===35
  bath.guides.visible=focus===22||focus===24
  bath.section.visible=focus===22||focus===24||bath.style!=='original'
 }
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
// 独立图默认左铰、F 南墙矮书柜。网页按当前选择组合两组独立图层。
function drawingSource(name){
 const src=sheets[name+'.svg'],fittings=layouts[active].fittings
 const islandPlan=active===2&&layoutSheets.includes(name)
 if(active!==1&&!islandPlan)return src
 const style=fittings.shelves?.style,side=fittings.wcDoor?.side
 const changeShelf=active===1&&/全屋平面|儿童房家具平面/.test(name)
 const changeDoor=active===1&&side!=='left'&&name.startsWith(schemes[active])&&name.includes('平面')
 if(!changeShelf&&!changeDoor&&!islandPlan)return src
 const xml=new TextDecoder().decode(Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)))
 const drawing=new DOMParser().parseFromString(xml,'image/svg+xml')
 for(const part of drawing.querySelectorAll('[data-island-mm]')){
  if(+part.dataset.islandMm===fittings.island.target)part.removeAttribute('display')
  else part.remove()
 }
 for(const part of drawing.querySelectorAll('[data-shelf]')){
  if(part.dataset.shelf.split(' ').includes(style))part.removeAttribute('display')
  else part.remove()
 }
 for(const part of drawing.querySelectorAll('[data-wc-side]')){
  if(part.dataset.wcSide===side)part.removeAttribute('display')
  else part.remove()
 }
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(drawing))
}
function content(){
 const bathStyle=layouts[active].fittings?.bathDoor?.style
 const shelf=layouts[active].fittings?.shelves?.style
 let s=spaces[current],out='',table=rows=>'<table>'+rows.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</table>'
 let figure=(name,ext='.JPG')=>'<figure><img loading="lazy" src="'+(ext==='.svg'?drawingSource(name):photos[name+ext])+'" alt="'+name+'"><figcaption>'+name+' · 点击放大</figcaption>'+(ext==='.JPG'?'<button class="soft match" data-name="'+name+'">切换至相近视角</button>':'')+'</figure>'
 const names={size:'尺寸核对 · mm',photo:'实景对照',drawing:'图纸 · '+schemes[active],help:'查看与操作',variants:'局改详情'}
 $('heading').textContent=names[panel]
 if(panel==='size'){
  out='<div class="note">图纸注明尺寸为推算值。模型仅供空间比较，定制和施工前需现场复测。</div><h3>'+schemes[active]+' · 双冰箱</h3>'+table([['型号','DRP930JEC × 2'],['单台宽 × 深 × 高','555 × 545 × 1772'],...(active===1?[['柜面合计','600 + 600 + 250 = 1450'],['背部预留 / 隔墙',fridgeGap+' / '+partition],['侧柜','250 窄拉篮'],['洗烘整组 · 宽 × 深 × 高',machineSize],['洗烘净空 · 宽 × 深 × 高',openingSize],['左右各留 / 顶留',sideGap+' / '+clearance],['机后管线空间另留',serviceDepth],['洗烘吊柜',cabinetSize],['主卫入口',entries[bathStyle].note],...(bathStyle==='barn'?[['谷仓门扇','800 × 2220 × 40，底缝 10'],['不锈钢圆轨','Ø28 × 1710，轨心高 2310，轮顶高 2410']]:[]),['主卫石膏板平顶','2540'],['主卫嵌入柜','360 × 300，下柜为洗烘检修区'],['洗烘水电','2 个电源、进水阀、排水口'],['柜侧管线位','75 × 160'],['主卫马桶','中心距西墙 390'],['厕间半高墙','高 1200，深 260'],['置物格','高 240，柜下灯带'],['厕间到顶吊柜','680 × 230 × 1100，柜底 1440，柜顶 2540'],['主卧厕间门',layouts[active].fittings.wcDoor.side==='left'?'新版 · 左铰内开':'原版 · 右铰内开'], ['儿童房门位','齐厨房南墙，入口 1130 × 380'],['儿童房门扇','宽 '+layouts[active].fittings.childDoor.width+(layouts[active].fittings.childDoor.style==='C'?'，竖窗 200 × 1760，离地 270':'，浅橡木竖纹')],['西北角排水竖井','150 × 150，原洗衣机下水管'],['儿童房西窗','左沿距西墙内侧约 100，竖井遮挡约 50'],['窗间竖井','720 × 310，饰面厚 18'],['书桌','1722 × 600，高 750，左后角让 150 × 150'],['儿童房书架',shelfStyles[shelf][0]],['书架尺寸',({
   D:'左墙 450 × 260，桌面余宽 1462',
   E:'西墙 900 × 240 × 1300，离地 800',
   F:'南墙 760 × 240 × 1050，距床侧 520',
   B:'728 × 272，侧板深 100，前侧敞开 172'
  })[shelf]??'728 × 272'],['书桌侧洞洞板',shelf==='base'?'宽 600 × 高 1950，北墙至桌沿':'宽 304 × 高 '+whitePegHeight+'，白色到顶'],['窗下护墙板','厚 18，顶齐窗台下沿 1000'],['矩形床','1200 × 2000，床台 350 + 垫 100'],['南墙床头','宽 1200，顶高 950，含软靠厚 80'],['床尾与竖井','含饰面重叠 28 × 208']]:active===2&&moved?[['双柜合计',moved===2?'1200 × 600，朝北':'1200 × 600，朝西'],[moved===2?'柜东侧距墙面':'柜南侧距墙面','0（贴墙）'],[moved===2?'东侧冰箱开度':'南侧冰箱开度','约 83°，按现有拉手估算'],['主卧隐形门洞','910 × 2260，北侧留 80'],['门扇','827 × 2198，北铰内开']]:[['原位置占地','约 0.72 ㎡']])])+
  (active===2?'<h3>儿童房 B · 试排尺寸</h3>'+table([
   ['床外廓','1200 × 2000'],['床区内宽','1405，床西余 185、东余 20'],['东窗书桌','1700 × 550，高 750'],['东墙到顶书柜','550 × 280，高 '+(H-750)+'，五层朝西'],['柜前桌深','290'],['右侧桌面','1150 × 550'],
   ['儿童房隐形门','门扇 730 × 2136 × 38，北铰内开'],['主卧厕间','895 × 1560，含水箱墙'],['复用衣帽间门','暂估洞口 780 × 2200，门扇 704，右铰内开'],['门套外宽 / 门墙厚','828 / 200，包墙厚度待复测'],['壁挂马桶','360 × 480'],['水箱墙','深 200，高 1200'],
   ['西墙迷你盆','320 × 170，高 840'],['全开时盆沿至把手','约 506']
  ]):'')+
  (active===1?'<h3>客厅与卧室</h3>'+table([['电视','75 英寸，屏幕中心高 1050'],['三联电视柜','宽 2100 × 深 350 × 高 480，按照片估算'],['柜顶至电视下沿','约 95，复核柜后插座与走线'],['两卧衣柜','各宽 2200 × 深 600 × 高 2500，拉手另凸 28'],['柜门','Poliform Cover 风格 · 奶咖荔枝皮纹，四扇各占 550，内部待定'],['主卧西墙','房门全开后余 125，窗帘侧留 200'],['次卧西北角','沿北墙，门朝南，距全开的房门约 330']]):'')+
  (active===2?'<h3>岛台餐桌 · 四人位</h3>'+table([['总长 · 收起 / 展开','1856 / 2099'],['岛柜总深 × 高','890 × 930'],['桌下净高','720'],['摆位',moved?'岛柜靠北，桌端朝南':'岛柜靠西，桌端朝东']]):'')+
  '<h3>图纸及方案 · 净尺寸</h3>'+table(spaces.map(o=>[o.name,o.size]))+
  '<h3>模型估算 · 待复测</h3>'+table([['室内净高',H],['局部吊顶下沉',185],['餐厅高柜 宽 × 深 × 高',(active===1?'1450':'1200')+' × 600 × 2510']])+
  '<h3>门窗洞口估算 · 宽 × 高</h3>'+table(walls.flatMap(w=>w[5].map(([a,b,c,d,,name])=>name==='主卫移门'&&['swing','bus'].includes(bathStyle)?[bathStyle==='bus'?'主卫巴士移门 · 框内':'主卫隐形门 · 框内','690 × 2185']:name==='主卫移门'&&['ghost','barn'].includes(bathStyle)?[bathStyle==='barn'?'主卫谷仓门 · 框内':'主卫幽灵门 · 框内','650 × 2155']:[name,(b-a)+' × '+(d-c)])))+
  '<h3>墙段长度 · 模型估算</h3><small>从图纸西侧或北侧起算，扣除门窗洞口。可与原图对照。</small>'+
  table(walls.map(([axis,a,b,l,r,holes],i)=>{
   let q=l,segments=[]
   for(let [u,v] of holes){segments.push(u-q);q=v}
   segments.push(r-q)
   let ref=active===2&&[11,22,23,24,25].includes(i)?({11:'厕间西',22:'儿童房东窗',23:'厕间东',24:'主卧东',25:'儿童房南'})[i]:holes.length?holes.map(o=>o[5]).join('、'):['','厨房西','厨房东','','餐厅西','','',active===1?'儿童房南':'北阳台东','',active===1?'主卫北':'双卫之间','','',active?'厕间西':'衣帽间西','','餐厅南','主卧西','','','','次卧北','次卧西'][i]||'隔墙'
   return [ref+' · '+(axis==='x'?'横':'纵'),segments.filter(Boolean).join(' + ')]
  }))
 }else if(panel==='photo'){
  if(mode==='walk')out='<b>'+s.name+'</b><p>'+s.note+'</p>'+(s.photos.length?[...s.photos].sort((a,b)=>Number(b===matched)-Number(a===matched)).map(n=>figure(n)).join(''):'<p>暂无独立实景照片，请对照户型图。</p>')+'<button id="all" class="outline">查看全部照片</button>'
  else out='<b>新增视角</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 15px">'+Object.keys(photoViews).filter(k=>k.endsWith('视角')).map(n=>'<button class="soft match" data-name="'+n+'">'+n.replace('视角','')+' ↗</button>').join('')+'</div><p>点击照片放大，点击房间名进入对应空间。</p>'+spaces.map((o,i)=>o.photos.length?'<button class="soft jump" data-i="'+i+'">'+o.name+' ↗</button>'+o.photos.map(n=>figure(n)).join(''):'').join('')
 }else if(panel==='drawing'){
  const suffix=bathStyle==='swing'?'隐形门':bathStyle==='inside'?'内移门':bathStyle==='bus'?'巴士移门':bathStyle==='ghost'?'幽灵门':bathStyle==='barn'?'谷仓门':''
  const names=active===2?[layoutSheets[moved],...eastSheets.slice(1),'A4原始户型']:active?[schemes[active]+suffix+'全屋平面 · 窄拉篮',schemes[active]+suffix+'平面','洗烘机位尺寸','两卧衣柜尺寸与立面','主卧厕间 · 北墙立面','主卫 · 方案 B','餐厅双冰箱立面','儿童房家具平面 · 书架布局','A4原始户型']:['A4原始户型']
  out='<p>点击放大，再次点击查看细节。尺寸单位为毫米。</p>'+names.map(n=>figure(n,'.svg')).join('')+figure('A4侯工户型图','.jpg')+figure('A4开发商户型图','.png')
 }
 else if(panel==='variants')out=review(active,motion,preview,moved)
 else if(panel==='help')out='<h3>浏览全屋</h3><p>拖动旋转、滚轮缩放、右键平移。平面视图可拖动查看。点击名称或左侧列表进入房间。</p><h3>室内漫游</h3><p>拖动画面环视，用 W A S D 或方向键行走，也可以按住右下方箭头。Esc 返回鸟瞰。</p><h3>查看结构</h3><p>墙体按钮依次切换全墙、半墙、无墙。顶面单独控制。点击尺寸查看推算值及门洞表。</p><h3>建模说明</h3><p>层高、门窗、吊顶、材质、设备及未拍到的区域为估算。原始照片仅用于对照。局改详情可操作主卫、厕间、儿童房的门及柜体。儿童房 B 下可切换原布局、冰箱朝西和冰箱朝北，查看主卧西墙隐形门。窗外为示意。</p><div class="note">本文件内含户型和照片，仅在本地显示。外发前请注意隐私。</div>'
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
  setView(i,active===1&&n==='主卧向餐厅视角'?[5350,8400,4590,6090,1280,.02,73]:pose);$('drawer').scrollTop=0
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
 for(const b of document.querySelectorAll('[data-focus]'))syncButton(b,+b.dataset.focus===focus)
 if(active===2)for(const b of document.querySelectorAll('[data-island]'))syncButton(b,+b.dataset.island===layouts[2].fittings.island.target)
 if(active===1){
  const {bathDoor,childDoor,shelves,wcDoor}=layouts[active].fittings
  for(const b of document.querySelectorAll('[data-wc-side]'))syncButton(b,b.dataset.wcSide===wcDoor.side)
  for(const b of document.querySelectorAll('[data-shelf-style]'))syncButton(b,b.dataset.shelfStyle===shelves.style)
  for(const el of document.querySelectorAll('[data-shelf-note]'))el.classList.toggle('active',el.dataset.shelfNote===shelves.style)
  if($('childArea').textContent!==spaces[8].area)$('childArea').textContent=spaces[8].area
  for(const b of document.querySelectorAll('[data-bath-style]'))syncButton(b,b.dataset.bathStyle===bathDoor.style)
  for(const b of document.querySelectorAll('[data-child-style]'))syncButton(b,b.dataset.childStyle===childDoor.style)
  for(const el of document.querySelectorAll('[data-bath-note]'))el.classList.toggle('active',el.dataset.bathNote===bathDoor.style)
  for(const el of document.querySelectorAll('[data-child-note]'))el.classList.toggle('active',el.dataset.childNote===childDoor.style)
 }
 syncActions()
}
function doorIndex(b){
 return b.dataset.door==='master'?3:fixtures.findIndex(([id])=>id===b.dataset.door)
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
  syncButton(b,on,(on?'关':'开')+(active===2&&i===3?'主卧门':active===2&&i===2?'隐形门':fixtures[i][1]))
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
 $('eastModes').hidden=!east
 syncTrial()
 for(const b of document.querySelectorAll('[data-east-layout]'))syncButton(b,+b.dataset.eastLayout===moved)
 if(alternate)alternate.visible=state
 syncOther()
 syncTone()
 $('variantTag').textContent=state?'外部预览':'局改详情'
 document.querySelectorAll('[data-plan]').forEach(el=>{
  let on=!state&&+el.dataset.plan===active
  el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on))
 })
 setShell();invalidate()
}
function syncTone(){
 $('summary').textContent=(active?'三室二厅二卫':'二室二厅二卫')+'　约 120 m²'
 for(const b of document.querySelectorAll('[data-tone]'))b.disabled=active!==1||preview
 for(const b of document.querySelectorAll('[data-tone]')){
  const on=active===1&&!preview&&tone===+b.dataset.tone
  b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))
 }
}
function setTone(n,show=false){
 tone=n
 for(const apply of diningFinishes)apply(n)
 syncTone();invalidate()
}
function choose(id){
 if(!layouts[id])return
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
function setEastLayout(next){
 next=Number(next)
 if(active!==2||preview||!eastOptions[next]||next===moved)return
 moved=next
 layouts[2]=eastOptions[moved]
 choose(2)
 if(panel==='variants'&&[50,51,39,6,0,49].includes(focus))viewDetail(focus)
 if(mode==='walk'&&!allowed(eye.position.x*1000,eye.position.z*1000)){
  focus=-1
  setView(current)
 }
 if(panel==='variants')content()
}
function viewDetail(n){
 if(active===2&&(n===0||n===49))n=moved?49:0
 if(preview)selectOther(false)
 if(panel!=='variants')drawer('variants')
 if(active===2&&eastViews[n]){
  if(n===38||n===44||n===46||n===51){
   switchMode('plan',current,n)
   tags=false
   const wc=n===44,comparison=n===46
   if(n===51)orbit.target.set(3.74,.35,4.32)
   else if(comparison)orbit.target.set(4.08,.35,4.79)
   else orbit.target.set(wc?7.50:6.75,.35,wc?5.24:4.21)
   ortho.position.copy(orbit.target).add(new T.Vector3(0,28,.03))
   const height=(ortho.top-ortho.bottom)*(W<=860?.44:.76)
   const width=(ortho.right-ortho.left)*(W<=860?.84:1-430/W)
   ortho.zoom=Math.min(6,height/(n===51?4.05:comparison?5.65:wc?2.25:4.27),width/(n===51?3.85:comparison?4.1:wc?1.66:3.02))
   ortho.updateProjectionMatrix();orbit.update()
  }else{
   if(n===39)doorState.targets[2]=0
   if(moved&&(n===47||n===48))doorState.targets[3]=Number(n===48)
   const [,room,pose]=eastViews[n]
   switchMode('walk',room,n)
   let pos=(n===50?spaces[1].view:n===49&&moved===2?northFridgeView:pose).slice()
   if(n===39)pos=moved?[2420,3770,5365,2990,1570,-.13,61]:[3010,3540,5365,2950,1470,-.09,68]
   if(n===50)pos[6]=Math.max(pos[6],Math.min(116,2*Math.atan(.57/(eye.aspect*(W<=860?1:1-420/W)))*180/Math.PI))
   else if(W<=860)pos[6]=Math.min(116,pos[6]+30)
   setView(room,pos)
  }
 }else if(n===22||n===24||n===35){
  if(n===35)doorState.targets[0]=1
  if(n===22)doorState.targets[1]=1
  switchMode('plan',current,n)
  tags=false
  if(n===35)orbit.target.set(6.99,.35,5.435)
  else if(n===24)orbit.target.set(4.18,.35,2.6)
  else orbit.target.set(5.86,.35,3.385)
  ortho.position.copy(orbit.target).add(new T.Vector3(0,28,.03))
  const factor=W<=860?.46:.78
  const [depth,width]=n===35?[1.9,2.36]:n===24?[4.55,5.5]:[2.72,3.15]
  ortho.zoom=Math.min((ortho.top-ortho.bottom)*factor/depth,(ortho.right-ortho.left)*(W<=860?.92:1-430/W)/width)
  ortho.updateProjectionMatrix();orbit.update()
 }else if(n===3||n===10){
  switchMode(n===3?'plan':'bird',current,n)
  orbit.target.set(active?6.33:4.18,.35,active?4.22:4.4)
  ortho.position.copy(orbit.target).add(n===3?new T.Vector3(0,28,.03):new T.Vector3(-2.2,10,3.15))
  ortho.zoom=W<=860?2.75:3.15;ortho.updateProjectionMatrix();orbit.update()
 }else{
  const [,i,v]=views[n]
  if((n===7||n===37)&&doorState)doorState.targets[0]=0
  if(n===28&&doorState)doorState.targets[2]=0
  if(n===27&&doorState){doorState.targets[7]=doorState.values[7]=0;doorState.apply()}
  if(n===25&&doorState)doorState.targets[5]=1
  switchMode('walk',i,n)
  let pos=v.slice()
  if(n===7&&doorState)pos=[7035,5950,7035,4790,1330,-.015,109]
  if(active!==1&&n===0)pos=[3650,5500,3680,3080,1260,-.02,65]
  if(active===2&&n===0)pos=[3660,5790,3680,3080,1570,-.13,65]
  if(active===2&&n===6)pos=[2340,3720,5390,4050,1540,-.14,70]
  if(n===2&&active===1)pos=[5320,8400,6610,6000,1380,-.13,70]
  if(n===4&&active===1)pos=[6340,3960,6430,2490,1450,-.15,90]
  if(n===36||n===37){
   const aspect=eye.aspect*(W<=860?1:1-425/W)
   // 手机顶部有方案切换条，给到顶吊柜上方留出可见的吊顶。
   if(n===37&&W<=860)pos[5]=.235
   const minHalf=W<=860?(n===37?1.76:1.33):0
   pos[6]=Math.max(pos[6],2*Math.atan(Math.max(minHalf,(n===36?.44:.56)/aspect))*180/Math.PI)
  }else if(n===18||n===23||n===26){
   const aspect=eye.aspect*(W<=860?1:1-425/W)
   pos[6]=Math.max(pos[6],2*Math.atan(Math.max(W<=860?1.14:0,(n===18?.65:.7)/aspect))*180/Math.PI)
  }else if(n===15||n===16){
   const usable=eye.aspect*(W<=860?1:1-425/W)
   const span=n===15?.52:.63
   pos[6]=Math.max(pos[6],2*Math.atan(span/usable)*180/Math.PI)
  }else if(n===20||n===21){
   if(W<=860)pos[6]=2*Math.atan(Math.tan(pos[6]*Math.PI/360)*2.08)*180/Math.PI
   else pos[6]=Math.max(pos[6],2*Math.atan(1.12/((n===20?2.25:1.36)*eye.aspect*(1-425/W)))*180/Math.PI)
  }else if(n===34){
   const aspect=eye.aspect*(W<=860?1:1-425/W)
   pos[6]=Math.max(pos[6],2*Math.atan(.67/aspect)*180/Math.PI)
  }else if(n===28&&W<=860){
   // 在顶部选项和下方详情面板之间保留整樘门。
   pos[5]=-.05;pos[6]=114
  }else if(n===6)pos[6]=Math.max(64,Math.min(125,2*Math.atan(2.13/(3.05*eye.aspect*(W<=860?1:1-415/W)))*180/Math.PI+3))
  else if(W<=860)pos[6]=Math.min(119,pos[6]+32)
  setView(i,pos)
 }
 annotations();invalidate()
}
function setBathStyle(key,compare=false){
 if(active!==1)return
 layouts[active].fittings.bathDoor.select(key)
 // 从任意房间选款先看餐厅关门效果。已在对比机位则保留视角和开度。
 const jump=compare&&(preview||![6,20,21,22,24,34].includes(focus))
 if(jump)doorState.values[1]=doorState.targets[1]=0
 doorState.apply()
 if(jump)return viewDetail(20)
 if(panel==='variants')syncReview()
 else if(panel)content()
 invalidate()
}
function setWcSide(side,compare=false){
 if(active!==1)return
 layouts[active].fittings.wcDoor.select(side)
 doorState.apply()
 // 首次比较直接看全开位置。俯视或卧室看门时保留开度和机位。
 if(compare&&(preview||![35,36].includes(focus)))return viewDetail(35)
 if(panel==='variants')syncReview()
 else if(panel)content()
 invalidate()
}
function setChildStyle(key,compare=false){
 if(active!==1)return
 layouts[active].fittings.childDoor.select(key)
 if(compare){
  // 仅关闭影响对比的两扇门，保留其他柜体和饰面状态。
  doorState.targets[1]=doorState.targets[2]=0
  if(preview||![11,19,24,28].includes(focus))return viewDetail(11)
 }
 if(panel==='variants')syncReview()
 else if(panel)content()
 invalidate()
}
function setShelfStyle(key,compare=false){
 if(active!==1)return
 layouts[active].fittings.shelves.select(key)
 if(compare){
  const target={E:32,F:33}[key]
  if(target&&focus!==target)return viewDetail(target)
  if(preview||![8,9,14,29,30,31,32,33].includes(focus))return viewDetail(target??29)
 }
 if(panel==='variants')syncReview()
 else if(panel)content()
 invalidate()
}
function options(){
 for(const b of document.querySelectorAll('[data-island]'))b.onclick=()=>{
  if(preview||![50,51,46,49,0,6].includes(focus))viewDetail(50)
  layouts[2].fittings.island.extend(+b.dataset.island===fullLength)
  syncReview()
 }
 for(const b of document.querySelectorAll('[data-wc-side]'))b.onclick=()=>setWcSide(b.dataset.wcSide,true)
 for(const b of document.querySelectorAll('[data-shelf-style]'))b.onclick=()=>setShelfStyle(b.dataset.shelfStyle,true)
 for(const b of document.querySelectorAll('[data-bath-style]'))b.onclick=()=>setBathStyle(b.dataset.bathStyle,true)
 for(const b of document.querySelectorAll('[data-child-style]'))b.onclick=()=>setChildStyle(b.dataset.childStyle,true)
 $('showPlan').onclick=()=>drawer('drawing')
 for(const b of document.querySelectorAll('[data-door]'))b.onclick=()=>{
  const i=doorIndex(b)
  if(active===2){
   const child=i===2,master=i===3,next=1-doorState.targets[i]
   if(!(master?[46,47,48]:child?[38,39]:[38,42,43,44]).includes(focus))viewDetail(master?47:child?39:42)
   doorState.targets[i]=next;syncActions();return
  }
  const n=fixtures[i][2]
  if(![3,10,n].includes(focus)&&!(n===36&&[2,35].includes(focus))&&!(n===37&&focus===7)&&!(b.dataset.door==='niche'&&focus===25)&&!(n===18&&focus===23)&&!(n===11&&[19,24,28,32,33].includes(focus))&&!(n===20&&[6,21,22,24,34].includes(focus)))viewDetail(n)
  doorState.targets[i]=1-doorState.targets[i];syncActions()
 }
 for(const b of document.querySelectorAll('[data-focus]'))b.onclick=()=>viewDetail(+b.dataset.focus)
 for(const b of document.querySelectorAll('[data-move]'))b.onclick=()=>{
  let a=motion.actions.find(a=>a.id===b.dataset.move)
  if(preview||!(active===2&&moved?[46,49,51]:[0,3,46,51]).includes(focus))viewDetail(0)
  a.target=1-a.target
  let blocked=false
  if(a.target&&active===1&&(a.slide||a.id.startsWith('B'))){
   const conflict=motion.actions.filter(o=>a.slide?o.id.startsWith('B'):o.slide)
   if(conflict.some(o=>o.progress||o.target)){
    for(const o of conflict)o.target=0
    blocked=true
   }
  }
  syncActions(blocked)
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
for(const b of document.querySelectorAll('[data-tone]'))b.onclick=()=>setTone(+b.dataset.tone,true)
for(const b of document.querySelectorAll('[data-plan]'))b.onclick=()=>choose(+b.dataset.plan)
for(const b of document.querySelectorAll('[data-east-layout]'))b.onclick=()=>setEastLayout(b.dataset.eastLayout)
$('trial').onclick=()=>{
 viewDetail(0)
 if(active!==2)return
 // 儿童房 B 各布局均有四扇冰箱门。再次点击可在动画中途反向。
 const target=motion.actions.every(a=>a.target)?0:1
 for(const a of motion.actions)a.target=target
 syncActions()
}
selectOther(false)
if(innerWidth<720)fold(true)
resize();switchMode('bird');paint();$('busy').hidden=true;requestAnimationFrame(frame)
window.a4={setEastLayout,get eastMoved(){return !!moved},get eastLayout(){return moved},allowed,setWcSide,setShelfStyle,setBathStyle,setChildStyle,setTone,ortho,get doors(){return doorState},get fittings(){return layouts[active].fittings},get camera(){return camera},get tone(){return tone},get blocks(){return blocks},get spaces(){return spaces},get home(){return home},get active(){return active},get motion(){return motion},switchMode,paint,eye,choose,viewDetail,
 async glb(){
  motion.reset();syncActions()
  let model=home.clone(true)
  if(active===1){
   layouts[active].fittings.shelves.prune(model)
   layouts[active].fittings.childDoor.prune(model)
   layouts[active].fittings.bathDoor.prune(model)
  }
  model.traverse(m=>m.visible=true)
  model.visible=true;model.children.forEach(m=>m.visible=true)
  let buffer=await new GLTFExporter().parseAsync(model,{binary:true,onlyVisible:false,animations:doorState?[doorState.animation(model)]:[]})
  let url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}))
  let a=document.createElement('a');a.href=url;a.download='A4.glb';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
 }}

