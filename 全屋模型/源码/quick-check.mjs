import {bedroomDoor} from './data.js'
import {unitWidth,unitDepth,northFront,top,sideGap,clearance} from './laundry.js'
import {diningViews} from './dining-review.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'

const views={east:38,video:null,child:11,laundry:5,entry:6,bath:20,shower:12,wc:7,wardrobe:18,living:15,dining:6}

export function checkScopes(scopes,preview){
 if((preview&&!scopes.length)||scopes.some(s=>!Object.hasOwn(views,s))){
  throw Error('请指定要检查的区域，可多选 '+Object.keys(views).join(' '))
 }
}

// 在刚打包的离线网页内检查，不读取上次定稿的 GLB。同步操作合并到一次渲染。
export async function quickCheck(page,scopes){
 const report=await page.evaluate(({scopes,bedroomDoor,unitWidth,unitDepth,northFront,top,sideGap,clearance})=>{
  function check(ok,msg){if(!ok)throw Error(msg)}
  const canvas=document.querySelector('#stage')
  check(canvas?.width&&canvas.height&&a4.active===2&&!a4.eastMoved&&a4.home.visible&&a4.home.children.length,'默认场景应为儿童房 B 原布局')
  check(document.querySelector('#eastChild[aria-pressed="true"]')&&document.querySelector('#eastModes:not([hidden]) [data-east-layout="0"][aria-pressed="true"]'),'默认方案按钮未同步')
  check(a4.home.parent.children.filter(o=>o.visible&&o.name.startsWith('A4 · ')).length===1&&
   a4.home.getObjectByName('帝泽 · 双冰箱').position.x===3.08&&a4.fittings.island.length===1856,'默认布局重叠或家具状态不正确')
  // 后续各局改区域的基准模型是双盆 B。
  a4.choose(1)
  const gl=canvas.getContext('webgl2')
  check(gl&&!gl.isContextLost(),'WebGL 上下文丢失')
  const plans=Object.values(sheets)
  check(plans.length>=15&&plans.every(s=>s.startsWith('data:image/svg+xml;base64,')),'内嵌图纸缺失')
  const required=['浅木横纹.png','A4侯工户型图.jpg','A4开发商户型图.png',...a4.spaces.flatMap(room=>room.photos.map(name=>name+'.JPG'))]
  check(required.every(key=>photos[key]?.startsWith('data:image/')),'内嵌素材缺失')
  const get=name=>{
   const obj=a4.home.getObjectByName(name)
   check(obj,'缺少 '+name)
   return obj
  }
  const bounds=name=>{
   const m=typeof name==='string'?get(name):name
   m.updateWorldMatrix(true,false)
   m.geometry.computeBoundingBox()
   const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
   return [...box.min,...box.max].map(n=>Math.round(n*1000))
  }
  const parts=name=>a4.home.getObjectsByProperty('name',name).filter(m=>m.isMesh).map(bounds)
  function checkFridgeFinish(){
   const bank=get('帝泽 · 双冰箱')
   const faces=bank.getObjectsByProperty('name','冰箱门板')
   const sides=bank.getObjectsByProperty('name','18 mm 侧板')
   check(faces.length===4&&sides.length===4&&[...faces,...sides].every(m=>m.material===faces[0].material),
    a4.home.name+' 冰箱柜侧板与门板饰面不一致')
  }
  const overlap=(a,b)=>[0,1,2].every(i=>a[i]<b[i+3]&&a[i+3]>b[i])
  const move=(i,value)=>{
   a4.doors.targets[i]=value
   a4.doors.advance(2)
   check(a4.doors.values[i]===value,'开合未完成 '+i)
  }
  if(scopes.includes('video')){
   for(const id of [0,1]){
    a4.choose(id)
    const panels=parts('南阳台 · 玻璃门扇')
    check(panels.length===2&&!overlap(...panels)&&panels.every(p=>p[0]>2100),'阳台双轨门未叠收在东侧')
    for(let z=9275;z<=10400;z+=25)check(a4.allowed(1450,z),'南阳台西侧通行受阻 '+z)
    check(!a4.allowed(2870,9675)&&!a4.allowed(1450,10800),'可穿过阳台玻璃或栏杆')
    check(get('南阳台 · 地面').material!==get('客厅 · 地面').material,'室内和露台应采用不同石材')
    for(const [name,axis,sign] of [['次卧南窗',-1789.4,1],['主卧南窗',5708.5,-1]]){
     const split=parts(name+' · 中梃'),handle=bounds(name+' · 窗执手')
     check(split.length===1&&Math.abs((split[0][0]+split[0][3])/2-axis)<=.5&&sign*(handle[0]-axis)>0,name+' 分格或执手错误')
     get(name+' · 防护横杆')
    }
    check(parts('电视墙 · 侧灯带').length===2&&parts('主卫 · 镜灯').length===2,'灯带缺失')
    check(parts('主卫 · 台盆 · 盆内壁').length===2&&bounds('厨房 · 窗下台面 · 盆内壁')[1]===690,'台盆或深槽错误')
    check(get('主卫窗 · 玻璃').material.name==='frost','主卫窗缺少磨砂玻璃')
    check(!a4.allowed(-710,6335)&&a4.allowed(-710,6800),'次卧门扇与通道碰撞异常')
    for(const name of ['客卫 · 镜面','北阳台 · 深池','北阳台 · 壁挂热水器','衣帽间 · 内开门']){
     check(!!a4.home.getObjectByName(name)===!id,'现状设施归属错误 '+name)
    }
    for(const {name,view:[x,z]} of a4.spaces)check(a4.allowed(x,z),'房间默认机位受阻 '+id+' '+name)
   }
   for(const [key,src] of Object.entries(sheets).filter(([k])=>/原始户型|全屋平面/.test(k))){
    const svg=new TextDecoder().decode(Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)))
    const doc=new DOMParser().parseFromString(svg,'image/svg+xml')
    check(doc.querySelectorAll('[data-width-mm="2780"] rect[height="46"]').length===2,key+' 推拉门图纸错误')
    check(!!doc.getElementById('utility-sink')===key.startsWith('A4原始'),key+' 北阳台图纸错误')
    const original=key.startsWith('A4原始')
    check(!!doc.getElementById('structure-key')===original,key+' 墙体图例归属错误')
    if(original){
     for(const type of ['shear','pc','block','unit','acoustic','enclosure']){
      check(doc.querySelector(`[data-wall-type="${type}"]`),key+' 缺少墙段 '+type)
     }
     for(const id of ['wall-0-from-4270','wall-0-from-5720','wall-6-from-5300','wall-7-from--40']){
      check(doc.getElementById(id)?.getAttribute('data-wall-type')==='shear','工作阳台剪力墙标注错误 '+id)
     }
     check(doc.getElementById('wall-finishes')&&doc.getElementById('west-lining')?.getAttribute('width')==='150','原始户型饰层缺失')
     for(let i=0;i<22;i++){
      const wall=doc.getElementById('wall-'+i)
      const thickness=[8,11,12,13].includes(i)?100:200
      const side=wall.dataset.axis==='x'?'height':'width'
      const parts=[...wall.querySelectorAll('rect')]
      check(parts.length&&parts.every(r=>+r.getAttribute(side)===thickness),'原始户型墙厚异常 '+i)
     }
    }
   }
  }
  if(scopes.includes('child')){
   const entries=a4.home.getObjectsByProperty('name','儿童房 · 门洞通铺')
   const master=bounds('主卧 · 内开木门')
   check(master[5]-master[2]===bedroomDoor.leaf,'主卧门宽异常')
   a4.setBathStyle('original')
   move(1,0)
   const northEdge=bounds('主卫 · 移门')[2]
   check(entries.length===1&&entries[0].visible,'儿童房门槛重复或缺失')
   check(a4.spaces[8].area==='约 7.92 ㎡','儿童房面积异常')
   const drain=bounds('儿童房西北角 · 原洗衣机排水竖井')
   check(drain.join()==='4270,0,0,4420,2700,150'&&a4.blocks.some(b=>b.join()==='4270,0,4420,150'),'西北角排水竖井或碰撞范围错误')
   const win=bounds('儿童房西窗')
   check(win[0]-drain[0]===100&&win[3]-win[0]===1080&&drain[3]-win[0]===50,'西窗相对西墙或排水竖井位置错误')
   check(bounds('书桌台面').join()==='4270,718,150,5992,750,600'&&bounds('书桌台面靠窗段').join()==='4420,718,0,5992,750,150','书桌左后角未留缺口')
   for(const name of ['书桌背板','抽屉柜','窗下护墙板','儿童房西窗 · 窗台','儿童房西窗 · 窗台出挑','台灯底座','左墙书架背板','左墙书架侧板','左墙书架层板','书脊']){
    const meshes=parts(name)
    check(meshes.length&&meshes.every(b=>!overlap(b,drain)),name+' 与排水竖井冲突或缺失')
   }
   const door=bounds(entries[0]),x=(door[0]+door[3])/2
   check(door[2]===2500&&door[5]===2600&&door[3]-door[0]===bedroomDoor.opening,'儿童房墙位或门洞错误')
   const drawings=Object.entries(sheets).filter(([name])=>/全屋平面|儿童房家具平面/.test(name))
   check(drawings.length===7,'儿童房图纸数量异常')
   for(const [name,src] of drawings){
    const svg=new TextDecoder().decode(Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)))
    const doc=new DOMParser().parseFromString(svg,'image/svg+xml')
    check(doc.querySelector('[data-shelf="F"]:not([display]) #south-low')&&
     !doc.querySelector('[data-shelf]:not([display]) #bookcase-footprint'),'默认图纸未显示 F 南墙矮柜 '+name)
    const shaft=doc.getElementById('nw-drain')
    check(shaft&&['x','y','width','height'].map(k=>shaft.getAttribute(k)).join()==='4270,0,150,150'&&
     doc.getElementById('opening-1').getAttribute('transform')==='translate(4370 -240) rotate(0)'&&
     doc.getElementById('worktop').getAttribute('d')==='M4420 0H5992V600H4270V150H4420Z'&&
     doc.getElementById('west-shelf').getAttribute('height')==='450','西北角图纸与模型不一致 '+name)
    check(svg.includes('齐厨房南墙')&&svg.includes('约 7.92 m²'),'儿童房门位或面积错误 '+name)
   }
   check(bounds('书桌侧洞洞板').join()==='5992,750,0,6010,2700,600','洞洞板应从北墙延伸至桌沿')
   check(get('洞洞板 · 圆孔').material.map.repeat.toArray().join()==='18,60','孔阵列错误')
   const {position,uv,normal}=get('儿童房 · 门扇').geometry.attributes
   for(let i=0;i<position.count;i++)if(normal.getZ(i)){
    check(Math.abs(uv.getX(i)*1.25-position.getY(i)-1.078)<1e-5,'房门木纹未竖排')
   }
   const {shelves}=a4.fittings
   a4.viewDetail(29)
   check(shelves.style==='F'&&document.querySelector('[data-shelf-style=F]').getAttribute('aria-pressed')==='true'&&
    !a4.allowed(6010,1910),'默认书架应为 F 南墙矮书柜')
   const visible=name=>a4.home.getObjectsByProperty('name',name).filter(m=>{
    for(let p=m;p;p=p.parent)if(!p.visible)return false
    return true
   })
   const styles=['base','A','B','D','E','F']
   const levelNames=['开放书架层板','圆角书架层板','左墙书架层板','西墙悬架层板','南墙矮柜层板']
   const envelope=prefix=>{
    const meshes=get(prefix).children.filter(m=>m.name.startsWith(prefix.startsWith('E')?'西墙悬架':'南墙矮柜')).map(bounds)
    return Array.from({length:6},(_,i)=>(i<3?Math.min:Math.max)(...meshes.map(b=>b[i])))
   }
   const e=envelope('E · 西墙悬空书架'),f=envelope('F · 南墙矮书柜')
   check(e.join()==='4270,800,680,4510,2100,1580'&&parts('西墙悬架中隔板').length===4,'E 西墙四层双列尺寸错误')
   check(f.join()==='5440,0,1880,6200,1050,2120','F 南墙矮柜尺寸错误')
   check(e[2]-bounds('书桌台面')[5]===80&&parts('抽屉拉槽').every(b=>b[4]<e[1]),'E 阻挡桌下抽屉')
   check(f[2]-bounds('书桌台面')[5]===1280&&bounds('床下储物抽面')[0]-f[3]===520,'F 桌前或床侧净距异常')
   for(const [i,key] of styles.entries()){
    const button=document.querySelector('[data-shelf-style="'+key+'"]')
    button.click()
    check(button.getAttribute('aria-pressed')==='true'&&shelves.style===key,'书架切换失败 '+key)
    check(visible('书桌侧洞洞板').length===Number(i===0)&&visible('局部洞洞板').length===Number(i>0),'洞洞板重复或缺失 '+key)
    check(visible('台灯底座').length===1&&visible('书架下柜门').length===2,'台灯或下柜异常 '+key)
    check(levelNames.map(n=>visible(n).length).join()===['6,0,0,0,0','6,0,0,0,0','0,6,0,0,0','0,0,6,0,0','0,0,0,4,0','0,0,0,0,3'][i],'层板叠加或缺失 '+key)
    if(i>0){
     const peg=visible('局部洞洞板')[0],holes=peg.getObjectByName('洞洞板 · 圆孔')
     check(bounds(peg).join()==='5981,770,9,5992,2700,313','白色洞洞板尺寸或到顶位置错误 '+key)
     check(bounds(holes).join()==='5981,775,17,5981,2695,305'&&holes.material.map.repeat.toArray().join()==='9,60','白色洞洞板孔阵列错误 '+key)
    }
    if(key==='A')check(bounds('书架西侧板').join()==='5992,750,328,6010,2700,600','A 侧板深度错误')
    if(key==='B'){
     check(bounds('书架局部侧板').join()==='5992,750,328,6010,2700,428','B 局部侧板应为 100 mm')
     check(visible('书挡横杆').length===6&&bounds('圆角书架层板')[5]===600,'B 金属书挡或圆角层板错误')
    }
    if(key==='D'){
     check(bounds('左墙书架层板').join()==='4279,1057,168,4530,1075,582','D 书架未移至左墙')
     const lamp=bounds(visible('台灯底座')[0])
     check(lamp[0]>4530&&visible('练习册').every(m=>!overlap(bounds(m),lamp)),'D 版台灯干涉')
    }
    check(a4.allowed(4500,1300)===(key!=='E')&&a4.allowed(6010,1910)===(key!=='F'),'书架漫游碰撞切换异常 '+key)
    if(key==='E'||key==='F'){
     const view=key==='E'?32:33
     check(document.querySelector('[data-focus="'+view+'"]').getAttribute('aria-pressed')==='true','书架机位未切换 '+key)
     for(const n of [8,9,14,28,29,30,31,32,33]){
      a4.viewDetail(n)
      check(a4.allowed(a4.eye.position.x*1000,a4.eye.position.z*1000),'书架机位被挡 '+key+n)
     }
    }
    const before=a4.eye.position.clone()
    document.querySelector('[data-shelf-style=base]').click()
    check(a4.eye.position.equals(before),'切换书架改变机位')
   }
   document.querySelector('#drawing').click()
   const footprints={D:'west-shelf',E:'west-floating',F:'south-low'}
   for(const [key,id] of Object.entries(footprints)){
    a4.setShelfStyle(key)
    const plans=[...document.querySelectorAll('figure img')].filter(el=>/儿童房家具平面|全屋平面/.test(el.alt))
    check(plans.length===2&&plans.every(el=>{
     const doc=new DOMParser().parseFromString(decodeURIComponent(el.src.split(',').slice(1).join(',')),'image/svg+xml')
     return Object.values(footprints).filter(n=>doc.getElementById(n)).join()===id&&doc.getElementById('window-low-top')&&
      doc.getElementById('short-pegboard')&&!doc.getElementById('bookcase-footprint')&&!doc.getElementById('desk-pegboard')
    }),key+' 图纸未切换')
   }
   a4.setShelfStyle('F')
   a4.viewDetail(28)
   check(a4.doors.targets[2]===0,'房内看门应先展示关门效果')
   const eye=a4.eye.position.clone()
   check(eye.z<2.12&&a4.allowed(eye.x*1000,eye.z*1000),'房内机位被挡')
   for(const style of ['C','wood']){
    document.querySelector('[data-child-style="'+style+'"]').click()
    document.querySelector('[data-door="child"]').click()
    check(a4.fittings.childDoor.style===style&&a4.eye.position.equals(eye)&&a4.doors.targets[2]===1,'房内切换或开门跳转')
    move(2,0)
    const parts=style==='wood'?[bounds('儿童房 · 门扇')]:a4.home.getObjectsByProperty('name','儿童房 · C 木框').map(bounds)
    const width=Math.max(...parts.map(b=>b[3]))-Math.min(...parts.map(b=>b[0]))
    check(width===bedroomDoor.leaf&&width===a4.fittings.childDoor.width,'儿童房门宽异常 '+style)
    check(parts.every(b=>b[5]===2600)&&!a4.allowed(x,2550),'儿童房门关闭位置错误 '+style)
    // 外移门向南滑，关门时的北边界即全程最靠近儿童房的位置。
    for(let deg=0;deg<=90;deg++){
     move(2,deg/90)
     a4.fittings.child.traverseVisible(m=>{
      if(!m.isMesh)return
      const b=bounds(m)
      check(b[5]<northEdge,'儿童房门干涉外移门 '+style)
      check(!overlap(b,e)&&!overlap(b,f),'儿童房门干涉 E 或 F 书架 '+style)
     })
    }
    for(let z=1800;z<=2750;z+=25)check(a4.allowed(x,z),'儿童房开门通道被挡 '+style)
   }
   a4.setBathStyle('inside')
   move(1,1)
  }
  if(scopes.includes('laundry')){
   const washer=bounds('洗衣机'),dryer=bounds('干衣机'),cab=bounds('吊柜底板')
   for(const b of [washer,dryer]){
    check(b[3]-b[0]===unitWidth&&b[5]-northFront===unitDepth&&b[0]-cab[0]===sideGap&&cab[3]-b[3]===sideGap,'洗烘尺寸或侧隙异常')
   }
   check(!a4.home.getObjectByName('洗烘侧封板')&&dryer[4]===top&&cab[1]-top===clearance,'洗烘侧板或顶留缝异常')
   const sides=parts('嵌入柜侧板')
   check(sides.length===2&&Math.min(...sides.map(b=>b[0]))===6170&&Math.max(...sides.map(b=>b[3]))===6530&&
    bounds('嵌入柜下门')[2]===4390&&bounds('嵌入柜背板')[5]===4690,'嵌入柜尺寸错误')
   check(parts('开放格灯带').length===3&&!parts('嵌入柜层板').some(b=>b[1]>0&&b[1]<852),'灯格或检修区异常')
   const divider=bounds('水电分区挡板')
   for(const key of ['洗衣机电源位','干衣机电源位'])check(bounds(key)[1]>divider[4],'电源位置异常')
   for(const key of ['洗烘进水阀','洗烘排水口'])check(bounds(key)[4]<divider[1],'给排水位置异常')
   for(const pipe of get('检修管线').children){
    const b=bounds(pipe)
    check(b[0]>=6095&&b[5]<=4690,'管线穿墙 '+pipe.name)
   }
   for(let deg=0;deg<=90;deg++){
    move(5,deg/90)
    for(const name of ['嵌入柜下门','嵌入柜上门']){
     const door=bounds(name)
     check(door[0]>6131&&door[3]<=6530,'柜门碰到马桶或洗烘机位 '+deg)
    }
   }
   move(5,0)
   move(3,1);move(4,1)
   const {panels,drum}=a4.fittings
   check(panels.length===2&&[...panels,drum].every(m=>Math.abs(m.rotation.y)===Math.PI/2),'洗烘门轴异常')
   move(3,0);move(4,0)
  }
  if(scopes.includes('entry')){
   const name='入户 · 门洞通铺',floor=bounds(name),hall=bounds('玄关 · 地面')
   check(floor[4]===hall[4]&&floor[5]===hall[2]&&get(name).material===get('玄关 · 地面').material,'入户地面不连续')
  }
  if(scopes.includes('bath')){
   const tank=bounds('原马桶 · 水箱'),lid=bounds('水箱盖'),bowl=bounds('主卫马桶 · 朝北')
   check((tank[0]+tank[3])/2-5550===390&&tank[0]-5550===200&&6170-tank[3]===40,'马桶定位错误')
   for(const [style,label] of [['original','移门'],['swing','隐形门'],['bus','巴士移门'],['ghost','幽灵门'],['barn','谷仓门'],['inside','内移门']]){
    a4.setBathStyle(style)
    for(let i=0;i<=90;i++){
     move(1,i/90)
     const panel=bounds('主卫 · '+label)
     check(![bowl,tank,lid].some(b=>overlap(b,panel)),'主卫门与马桶干涉 '+style)
     if(style==='bus'){
      const x=5384-54*Math.min(1,i/30),z=3265+690*Math.max(0,(i-30)/60)
      check(Math.abs(panel[0]+19-x)<=.5&&Math.abs(panel[2]+341-z)<=.5&&!a4.allowed(x,z),'巴士移门轨迹错误')
      for(const name of ['主卫 · 隐形门墙板','主卫 · 隐藏门框','巴士移门 · 餐厅侧吊轨','儿童房 · 门扇'])
       check(!parts(name).some(b=>overlap(b,panel)),'巴士移门干涉 '+name)
      if(i===90){
       check(5365-panel[3]===16&&bounds('过门封板')[2]-panel[5]===234,'巴士移门净距错误')
       for(let x=5150;x<=6200;x+=25)check(a4.allowed(x,3265),'巴士移门通行受阻')
       const fridge=a4.motion.actions.find(a=>a.id==='A1')
       for(let j=0;j<=90;j++){
        fridge.progress=j/90;a4.motion.update(fridge)
        fridge.node.traverse(m=>{if(m.isMesh)check(!overlap(bounds(m),panel),'冰箱门与巴士移门干涉')})
       }
       a4.motion.reset()
      }
     }
     if(i===90&&(style==='swing'||style==='inside'))check(style==='swing'?bowl[2]-panel[5]===129:lid[0]-panel[3]===130,'主卫门净距异常 '+style)
    }
   }
   a4.setBathStyle('ghost')
   check(!get('主卫 · 吊轨').parent.visible&&!get('主卫 · 内侧吊轨').parent.visible,'幽灵门有外露吊轨')
   const seats=parts('幽灵门 · 墙座')
   const obstacles=['餐厅东墙护墙板','主卫移门 · 门套','主卫移门 · 上门套','过门封板','儿童房 · 门扇'].flatMap(parts)
   const fridge=a4.motion.actions.find(a=>a.id==='A1')
   for(let i=0;i<=90;i++){
    move(1,i/90)
    const panel=bounds('主卫 · 幽灵门'),start=2900+690*i/90
    check(panel[0]===5308&&panel[3]===5352&&Math.abs(panel[2]-start)<=.5&&panel[5]-panel[2]===850,'幽灵门行程异常')
    check(!obstacles.some(b=>overlap(b,panel))&&!a4.allowed(5330,start+425),'幽灵门碰撞异常')
    const rails=parts('幽灵门 · 背轨')
    check(rails.length===2&&seats.length===2&&seats.every(b=>rails.some(r=>r[3]===b[0]&&r[1]<=b[1]&&r[4]>=b[4]&&r[2]<=b[2]&&r[5]>=b[5])),'幽灵门墙座超出背轨')
   }
   check(bounds('过门封板')[2]-bounds('主卫 · 幽灵门')[5]===90,'幽灵门距冰箱柜异常')
   for(let i=0;i<=90;i++){
    fridge.progress=i/90;a4.motion.update(fridge)
    fridge.node.traverse(m=>{if(m.isMesh)check(!overlap(bounds(m),bounds('主卫 · 幽灵门')),'冰箱门与幽灵门干涉')})
   }
   a4.motion.reset()
   for(let x=5150;x<=6200;x+=25)check(a4.allowed(x,3265),'幽灵门打开后通行异常 '+x)
   move(1,0)
   for(let z=2940;z<=3590;z+=25)check(!a4.allowed(5330,z),'幽灵门关闭后可穿越 '+z)
   for(const key of ['双盆 B幽灵门全屋平面 · 窄拉篮.svg','双盆 B幽灵门平面.svg'])check(sheets[key],'缺少图纸 '+key)
   a4.viewDetail(20)
   document.querySelector('[data-bath-style=barn]').click()
   check(a4.fittings.bathDoor.style==='barn'&&get('主卫 · 谷仓门组件').visible&&!get('主卫 · 幽灵门组件').visible,'谷仓门未单独显示')
   a4.viewDetail(34)
   check(a4.allowed(a4.eye.position.x*1000,a4.eye.position.z*1000),'吊轨近景机位被挡')
   check(bounds('谷仓门 · 不锈钢圆轨').join()==='5311,2296,2775,5339,2324,4485','谷仓门吊轨尺寸错误')
   const wheels=a4.home.getObjectsByProperty('name','谷仓门 · 滚轮轴')
   const rail=bounds('谷仓门 · 不锈钢圆轨')
   check(wheels.length===2&&parts('谷仓门 · 墙座').length===4,'谷仓门挂件数量异常')
   for(let i=0;i<=90;i++){
    move(1,i/90)
    const panel=bounds('主卫 · 谷仓门'),handle=bounds('谷仓门 · 圆管拉手'),start=2865+725*i/90
    check(Math.abs(panel[2]-start)<=.501&&Math.abs(panel[5]-start-800)<=.501&&panel[0]===5310&&panel[3]===5350&&panel[4]===2230,'谷仓门行程或宽厚异常 '+[i,start,...panel])
    check(!obstacles.some(b=>overlap(b,panel)||overlap(b,handle))&&!a4.allowed(5330,start+400),'谷仓门或拉手干涉')
    // 直接测转动后的轮面顶点，避免局部包围盒随轮转动后放大。
    for(const [k,wheel] of wheels.entries()){
     const tread=wheel.getObjectByName('谷仓门 · 滚轮踏面')
     tread.updateWorldMatrix(true,false)
     const p=tread.geometry.attributes.position,v=a4.eye.position.clone()
     let bottom=Infinity
     for(let j=0;j<p.count;j++)bottom=Math.min(bottom,v.fromBufferAttribute(p,j).applyMatrix4(tread.matrixWorld).y*1000)
     const z=wheel.getWorldPosition(v).z*1000
     check(z-46>rail[2]&&z+46<rail[5]&&Math.abs(bottom-rail[4])<.1&&
      Math.abs(z-start-[128,672][k])<.01,'滚轮位置错误 '+[i,k,bottom,z])
    }
    check(wheels.every(w=>Math.abs(w.rotation.x+725*i/90/40)<.001),'滚轮未随门运动')
   }
   check(bounds('过门封板')[2]-bounds('主卫 · 谷仓门')[5]===140,'谷仓门与冰箱柜净距异常')
   for(let x=5150;x<=6200;x+=25)check(a4.allowed(x,3265),'谷仓门全开通行受阻')
   const openBarn=['主卫 · 谷仓门','谷仓门 · 圆管拉手','谷仓门 · 不锈钢圆轨'].map(bounds)
   for(let i=0;i<=90;i++){
    fridge.progress=i/90;a4.motion.update(fridge)
    fridge.node.traverse(m=>{if(m.isMesh)check(!openBarn.some(b=>overlap(b,bounds(m))),'冰箱门干涉谷仓门')})
   }
   a4.motion.reset()
   move(1,0)
   for(let z=2940;z<=3590;z+=25)check(!a4.allowed(5330,z),'谷仓门关闭后可穿越')
   for(const child of ['C','wood']){
    a4.setChildStyle(child)
    for(let i=0;i<=90;i++){
     move(2,i/90)
     a4.fittings.child.traverseVisible(m=>{
      if(m.isMesh)check(bounds(m)[5]<rail[2],'儿童房门干涉谷仓门')
     })
    }
   }
   document.querySelector('#drawing').click()
   const barnPlans=Array.from(document.querySelectorAll('figure img')).slice(0,2)
   // 全屋图按书架与厕间门款动态裁剪，显示后的 URI 会与未裁剪底图不同。
   check(barnPlans.length===2&&barnPlans.every((el,i)=>{
    const name='双盆 B谷仓门'+(i?'平面':'全屋平面 · 窄拉篮')
    if(el.alt!==name||!sheets[name+'.svg'])return false
    if(i)return el.src===sheets[name+'.svg']
    const doc=new DOMParser().parseFromString(decodeURIComponent(el.src.split(',').slice(1).join(',')),'image/svg+xml')
    return doc.getElementById('south-low')&&[2865,3590].every(y=>
     doc.querySelector('rect[x="5310"][y="'+y+'"][width="40"][height="800"]'))
   }),'谷仓门图纸未切换')
   document.querySelector('#close').click()
   a4.setBathStyle('original')
   check(!get('主卫 · 谷仓门组件').visible,'谷仓门五金未隐藏')
   check(bounds('主卫 · 吊轨').join()==='5305,2200,2915,5363,2255,4315','外移门吊轨位置异常')
   for(const state of [0,.5,1]){
    move(1,state)
    const panel=bounds('主卫 · 移门')
    const start=2915+675*state
    check(Math.abs(a4.fittings.bathDoor.pivot.position.z*1000-start)<.001&&
     Math.abs(panel[2]-start)<=.5&&Math.abs(panel[5]-start-700)<=.5,'外移门向南行程异常 '+panel)
    check(!a4.allowed(5330,panel[2]+350),'主卫外移门碰撞未跟随')
    check(a4.allowed(5330,3265)===(state===1),'外移门通行异常')
   }
   a4.setBathStyle('inside')
   for(const state of [0,1]){
    move(1,state)
    check(a4.allowed(5460,3265)===!!state,'主卫门通行异常')
   }
  }
  if(scopes.includes('shower'))check(a4.allowed(7180,3650)&&!a4.allowed(7180,3120),'淋浴移门通行异常')
  if(scopes.includes('wc')){
   const {door,wcDoor}=a4.fittings
   const ceiling=bounds('厕间吊顶')[1],basin=bounds('小盆 · 450 × 280')
   check(ceiling===2540&&bounds('厕间柜上吊顶')[1]===ceiling,'吊顶未覆盖柜顶')
   check(parts('浅柜侧板').length===2&&parts('浅柜侧板').every(b=>b[1]===1440&&b[4]===ceiling)&&
    parts('浅柜层板').some(b=>b[4]===ceiling),'厕间吊柜未到顶')
   check(!a4.home.getObjectByName('柜顶灯槽背板')&&!a4.home.getObjectByName('浅柜顶灯带')&&
    bounds('置物格石材背板').join()==='7210,1200,4530,7890,1440,4546'&&bounds('置物格灯带')[4]===1440,'厕间灯槽或置物格异常')
   const faces=door.getObjectsByProperty('name','木饰面')
   check(faces.length===2&&faces.every(m=>m.material.name==='veneer'&&m.material.color.getHex()===0xb3997b),'厕间门扇两面应保留原木饰面')
   const wood=get('浅柜门').material
   check(wood.name==='wcOak'&&wood.map,'缺少厕间木纹材质')
   for(const name of ['浅柜门','浅柜侧板','浅柜背板','浅柜层板','壁挂盆柜','盆柜抽面']){
    const panels=a4.home.getObjectsByProperty('name',name)
    check(panels.length&&panels.every(m=>m.material.map===wood.map&&m.material.color.equals(wood.color)),'厕间木饰面不一致 '+name)
   }
   const obstacles=['小盆 · 450 × 280','小盆镜','镜灯','壁挂盆柜','盆柜抽面','壁挂马桶 · 520','水箱墙正面','浅柜侧板'].flatMap(parts)
   check(wcDoor.side==='left','默认应为左铰内开')
   a4.viewDetail(35)
   for(const side of ['right','left']){
    const click=()=>document.querySelector('[data-wc-side="'+side+'"]').click()
    click()
    const sign=side==='left'?1:-1,axis=sign===1?6308:7012
    check(wcDoor.side===side&&door.position.x*1000===axis&&a4.camera===a4.ortho,'厕间门铰链或俯视机位错误')
    check(parts('厕间门合页').every(b=>(b[0]+b[3])/2===axis),'合页没有换侧')
    for(let i=0;i<=90;i++){
     move(0,i/90);move(6,i/90)
     const panels=parts('浅柜门')
     check(panels.length===2&&panels.every(b=>b[4]===ceiling-2&&b[1]===1442&&b[5]<5276&&
      !parts('浅柜侧收口').some(c=>overlap(b,c))),'柜门开合干涉 '+i)
     check(Math.abs(door.rotation.y-sign*i*Math.PI/180)<1e-6,'门扇未向内开 '+side)
     for(const child of door.children){
      const leaf=bounds(child)
      check(![...obstacles,...panels].some(b=>overlap(b,leaf)),'厕间门干涉 '+[side,i,child.name])
     }
     if(i===0){
      const slab=bounds(door.getObjectByName('门芯'))
      check(slab[0]===6308&&slab[3]===7012&&!a4.allowed(6660,6000),'关门没有覆盖原门洞')
      check((bounds(door.getObjectByName('锁座'))[0]>6660)===(side==='left'),'锁座未换边')
     }
    }
    const opened=bounds(door.getObjectByName('门芯'))
    check(opened[2]===5276&&opened[2]-basin[5]===206&&opened[2]-bounds('盆柜抽面')[5]===207&&a4.allowed(6660,5980)&&!a4.allowed(axis,5550),'全开位置或通行异常')
    a4.viewDetail(36)
    const eye=a4.eye.position.clone()
    move(0,.5);click()
    check(a4.eye.position.equals(eye)&&a4.doors.values[0]===.5,'切换方向改变卧室机位或开度')
    a4.viewDetail(35)
   }
   a4.setShelfStyle('E')
   document.querySelector('#drawing').click()
   for(const side of ['right','left']){
    a4.setWcSide(side)
    const plans=Array.from(document.querySelectorAll('figure img')).slice(0,2)
    for(const [i,el] of plans.entries()){
     const src=el.src.split(',').slice(1).join(',')
     const xml=el.src.includes(';base64,')?new TextDecoder().decode(Uint8Array.from(atob(src),c=>c.charCodeAt(0))):decodeURIComponent(src)
     const doc=new DOMParser().parseFromString(xml,'image/svg+xml')
     check(doc.querySelector('[data-wc-side]:not([display])')?.getAttribute('data-wc-side')===side&&(i||doc.getElementById('west-floating')),'厕间门图纸切换异常 '+side+i)
    }
   }
   document.querySelector('#close').click()
   a4.setShelfStyle('F');move(0,0);move(6,0)
  }
  if(scopes.includes('wardrobe')){
   const {wardrobe}=a4.fittings
   check(parts('衣柜 · 荔枝纹门面').length===24&&parts('衣柜 · 皮纹拉手').length===8,'衣柜立面异常')
   check(!parts('衣柜 · 层板').length&&!parts('衣柜 · 烟灰抽面').length,'衣柜内部分隔未清空')
   const grain=get('衣柜 · 荔枝纹门面').material
   check(grain.map&&grain.normalMap&&grain===get('衣柜 · 皮纹拉手').material,'皮纹材质缺失')
   const extent=group=>{
    const boxes=[]
    group.traverse(m=>{if(m.isMesh)boxes.push(bounds(m))})
    return Array.from({length:6},(_,i)=>(i<3?Math.min:Math.max)(...boxes.map(b=>b[i])))
   }
   for(const [i,name,unit,expected,pt] of [
    [7,'主卧 · 床尾衣柜',wardrobe,[4310,0,7130,4938,2500,9330],[5200,8230]],
    [8,'次卧 · 西北角衣柜',wardrobe.guest,[-3610,0,6100,-1410,2500,6728],[-2510,7000]]
   ]){
    const box=extent(get(name))
    check(box.join()===expected.join(),name+' 外廓异常 '+box)
    check(!a4.allowed((box[0]+box[3])/2,(box[2]+box[5])/2)&&a4.allowed(...pt),name+' 闭门碰撞异常')
    const limit=i===7?bounds('主卧 · 内开木门'):[-1080,0,6300,-250,2260,7200]
    for(let a=0;a<=85;a++){
     move(i,a/85)
     const leaves=unit.pivots.map(extent)
     check(leaves.length===4&&leaves.every((l,j)=>!overlap(l,limit)&&l[0]>-3650&&l[5]<9530&&leaves.slice(j+1).every(b=>!overlap(l,b))),name+' 开门干涉 '+a)
    }
    check(!a4.allowed(...pt)&&a4.doors.values[15-i]===0,name+' 独立开门异常')
    move(i,0)
   }
   check(a4.allowed(-850,6760)&&sheets['两卧衣柜尺寸与立面.svg'],'次卧入口或衣柜图纸异常')
  }
  if(scopes.includes('living')){get('客厅 · 三联电视柜');get('客厅 · 75 英寸电视')}
  if(scopes.includes('dining')){
   get('双层窄拉篮')
   const walls=parts('墙体')
   const partitions=[[5550,0,4390,6170,2700,4530],[5995,0,4530,6095,2700,5980],[6095,0,4690,7180,2700,4790]]
   for(const w of partitions)check(walls.some(b=>b.join()===w.join())&&walls.filter(b=>overlap(b,w)).length===1,'墙体错位或重复 '+w)
   check(!walls.some(b=>overlap(b,[6095,0,4530,6170,2700,4690])||overlap(b,[6170,0,4390,6530,2540,4690])),'管线位或柜体被墙占用')
   check(parts('背板').some(b=>5995-b[3]===30)&&bounds('过门封板')[3]===5995,'冰箱柜背隙错误')
   check(bounds('主卧厕间 · 地面')[3]-bounds('主卧厕间 · 地面')[0]===1825,'主卧厕间净宽错误')
   for(const tone of [1,0]){
    a4.setTone(tone)
    check(a4.tone===tone,'餐厅饰面切换失败')
    checkFridgeFinish()
   }
  }
  if(scopes.includes('east')||!scopes.length){
   const click=s=>document.querySelector(s).click()
   click('#eastChild')
   checkFridgeFinish()
   check(a4.active===2&&a4.spaces.length===12,'儿童房 B 顶部切换失败')
   check(!a4.home.getObjectByName('主卫 · 镜面')&&!a4.home.getObjectByName('双层窄拉篮'),'旧主卫或移位冰箱残留')
   for(const name of ['客卫 · 镜面','北阳台 · 深池','帝泽 · 双冰箱'])get(name)
   for(const [name,rect] of [
    ['儿童房 B · 床台',[5710,190,4040,6910,340,6040]],
    ['儿童房 B · 连续桌面',[7405,718,2370,7955,750,4070]],
    ['儿童房 B · 书柜背板',[7959,750,2370,7975,2700,2920]],
    ['儿童房 B · 柜底补板',[7955,718,2370,7975,750,2920]],
    ['主卧厕间 · 地面',[7055,-18,4420,7950,0,5980]],
    ['儿童房 B · 隐蔽水箱墙',[7055,0,4420,7950,1175,4620]],
    ['壁挂马桶 · 盖板',[7323,421,4620,7683,453,5100]],
    ['主卧厕间 · 迷你台盆',[7055,728,5160,7225,840,5480]]
   ])check(bounds(name).every((n,j)=>Math.abs(n-rect[j])<=1),name+' 位置错误 '+bounds(name))
   function checkReusedDoor(){
    const door=a4.fittings.wc.pivot,basin=bounds('主卧厕间 · 迷你台盆')
    const jambs=parts('原衣帽间 · 门框'),trim=parts('原衣帽间 · 门套')
    check(jambs.length===2&&jambs[0].join()==='7082,0,5980,7117,2160,6180'&&jambs[1].join()==='7827,0,5980,7862,2160,6180','原门框位置错误')
    check(trim.length===2&&trim[0][0]===7058&&trim[1][3]===7886&&bounds('原衣帽间 · 上门套')[3]===7886,'门套外宽错误')
    const obstacles=[...jambs,...trim,bounds('原衣帽间 · 上门框'),bounds('小盆镜框'),bounds('小盆镜面'),basin,bounds('壁挂马桶 · 盖板'),...parts('墙体').filter(b=>b[3]>=7055&&b[5]>=5100&&b[2]<=6180)]
    check(!trim.some(t=>[...parts('主卧 · 北墙饰面'),...parts('墙板')].some(b=>overlap(t,b))),'门套与主卧墙板干涉')
    const slab=door.getObjectByName('门芯')
    for(let deg=0;deg<=90;deg++){
     move(0,deg/90)
     for(const m of door.children){
      const b=bounds(m)
      check(!obstacles.some(o=>overlap(o,b)),'衣帽间门与墙、框或洁具干涉 '+m.name+' / '+deg)
     }
     if(!deg)check(bounds(slab).join()==='7120,12,5982,7824,2152,6018'&&!a4.allowed(7500,5980),'原门扇闭合错误')
    }
    const handle=Math.min(...door.getObjectsByProperty('name','门把手').map(m=>bounds(m)[0]))
    check(handle-basin[3]===506&&bounds(slab)[2]===5276,'门扇或把手全开余量错误')
    check(Math.hypot(7824-basin[3],5980-basin[5])-Math.hypot(704,41)>70,'盆角与门扇间距不足')
    check(parts('墙体').some(b=>b.join()==='7055,0,4070,7135,2700,4420'),'竖井西侧缝隙未封')
    check(bounds('儿童房 B · 床台').join()==='5710,190,4040,6910,340,6040','床位不一致')
    for(let x=5975;x<=6600;x+=25)check(a4.allowed(x,3740),'床尾通道受阻')
   }
   checkReusedDoor()
   const shelves=parts('书柜层板').sort((a,b)=>a[1]-b[1])
   check(shelves.length===6&&shelves[0][1]===750&&shelves[5][4]===2700&&
    shelves.every((b,i)=>b[0]===7695&&b[3]===7959&&b[2]===2388&&b[5]===2902&&(!i||b[1]-shelves[i-1][4]>=368)),'到顶书柜分层错误')
   check(parts('书柜侧板').every(b=>b[1]===750&&b[4]===2700)&&
    bounds('儿童房东侧窗 · 玻璃')[2]>2920&&bounds('儿童房 B · 台灯底座')[2]>2920,'书柜高度、窗边或台灯位置错误')
   check(parts('收纳盒拉环').every(b=>b[3]===7723)&&parts('书签').every(b=>b[3]===7737),'书柜内物品朝向错误')
   function tryFridges(){
    const roomDoors=a4.doors.targets.slice()
    for(const target of [1,0]){
     click('#trial')
     a4.motion.advance(2)
     check(a4.motion.actions.length===4&&a4.motion.actions.every(a=>a.progress===target),'试开门未切换四扇冰箱门')
     check(document.querySelector('#trial span').textContent===(target?'关冰箱门':'试开门'),'试开门文字未同步')
     check(document.querySelector('[data-focus="'+(a4.eastMoved?49:0)+'"]').classList.contains('active'),'试开门机位错误')
     check(a4.doors.targets.join()===roomDoors.join(),'试开冰箱误动房门')
    }
   }
   function checkIsland(){
    const island=a4.fittings.island,moved=a4.eastMoved
    const group=get('岛台餐桌')
    const chairs=group.children.filter(o=>o.name.endsWith('餐椅'))
    check(chairs.length===4&&chairs.filter(o=>o.name==='藤编餐椅').length===2,'餐椅配置异常')
    check(island.length===1856&&get('岛柜岩板').material===get('餐桌岩板').material,'默认桌长或材质异常')
    const cabinet=bounds('岛柜岩板')
    check(cabinet.join()===(moved?'3200,918,2600,4090,930,3066':'2116,918,3950,2582,930,4840'),'岛柜位置异常 '+cabinet)
    for(const n of [39,6,50,51]){
     click('[data-focus="'+n+'"]')
     const p=a4.camera.position
     check(n===51?a4.camera===a4.ortho:a4.allowed(p.x*1000,p.z*1000),'岛台附近机位受阻 '+n)
    }
    for(const length of [2099,1856]){
     const button=document.querySelector('[data-island="'+length+'"]')
     button.click()
     island.advance(2)
     const top=bounds('餐桌岩板')
     check(button.getAttribute('aria-pressed')==='true'&&island.length===length&&
      top[moved?5:3]===length+(moved?2600:2116)&&bounds('餐桌木衬')[1]===720&&
      bounds('岛柜岩板').join()===cabinet.join(),'岛台伸缩尺寸错误 '+length)
     const beyond=moved?[3645,4680]:[4200,4395]
     check(a4.allowed(...beyond)===(length===1856),'桌端碰撞未随伸缩更新')
     click('#showPlan')
     const plan=document.querySelector('figure img').src
     const markup=decodeURIComponent(plan.slice(plan.indexOf(',')+1))
     const states=new DOMParser().parseFromString(markup,'image/svg+xml').querySelectorAll('[data-island-mm]')
     check(states.length===1&&+states[0].dataset.islandMm===length&&!states[0].hasAttribute('display'),'岛台平面未随伸缩切换')
     check(states[0].parentNode.getAttribute('transform').startsWith(moved?'translate(3645 2600)':'translate(2116 4395)'),'岛台平面与模型位置不一致')
     click('#variants')
     click('[data-focus="51"]')
     const occupied=[]
     group.traverse(m=>{if(m.isMesh&&m.name!=='接地阴影')occupied.push(bounds(m))})
     for(const chair of chairs){
      const p=chair.position
      check(!a4.allowed(...(moved?[3645-p.z*1000,2600+p.x*1000]:[2116+p.x*1000,4395+p.z*1000])),'穿过餐椅')
     }
     for(const action of a4.motion.actions)action.target=1
     for(let step=0;step<=90;step++){
      if(step)a4.motion.advance(1/(90*1.7))
      for(const {node} of a4.motion.actions)node.traverse(m=>{
       if(!m.isMesh)return
       const b=bounds(m)
       if(a4.eastLayout===2)check(b[3]<5365,'朝北版冰箱门与东墙干涉 '+step)
       check(!occupied.some(o=>overlap(b,o)),'冰箱门与餐桌椅干涉 '+length+' / '+step)
      })
     }
     if(!moved){
      const north=Math.min(...occupied.map(b=>b[2]))
      const reach=Math.max(...parts('冰箱门板').map(b=>b[5]))
      check(north-reach>=100,'收椅后冰箱全开余量小于 100 mm')
     }
     a4.motion.reset()
     for(let z=3390;z<=5600;z+=25)check(a4.allowed(moved?2610:4570,z),'餐厅过道受阻 '+z)
     for(let x=800;x<=3500;x+=25)check(a4.allowed(x,5580),'玄关通道受阻 '+x)
    }
   }
   const hidden=get('儿童房 B · 隐形门'),face=get('儿童房 B · 北侧墙板')
   check(!parts('儿童房 · 门套').length&&hidden.material===face.material,'隐形门饰面或门套错误')
   for(let deg=0;deg<=90;deg++){
    move(2,deg/90)
    const b=bounds(hidden)
    check(b[2]>=2515&&b[5]<=3247&&b[4]<2151&&b[3]<=6133,'门扇与暗框或家具冲突 '+deg)
    if(!deg)check(b.join()==='5365,12,2515,5403,2148,3245'&&b[0]===bounds(face)[0],'餐厅侧未齐平')
    if(deg===90)check(b.join()==='5403,12,2515,6133,2148,2553','门未贴北墙开启')
   }
   check(parts('管井').some(b=>b.join()==='7135,0,4070,7975,2700,4420'),'保留竖井位置错误')
   check(parts('墙体').some(b=>b.join()==='6930,0,4070,7055,2700,6060'),'新墙未对齐竖井')
   for(const {name,view:[x,z]} of a4.spaces)check(a4.allowed(x,z),'默认机位受阻 '+name)
   for(const [i,x,z] of [[0,7500,5980],[2,5525,2880]]){
    check(a4.allowed(x,z),'开门后通道阻塞 '+i)
    move(i,0);check(!a4.allowed(x,z),'可穿过关门 '+i);move(i,1)
   }
   for(let z=5320;z<6500;z+=20)check(a4.allowed(7500,z),'厕间通行受阻 '+z)
   check(!a4.allowed(6640,6100)&&!a4.allowed(6500,4800)&&!a4.allowed(7750,3610),'封门或家具碰撞缺失')
   if(!document.querySelector('#drawer.review'))click('#variants')
   for(const n of [38,39,40,41,42,43,44,45]){
    click('[data-focus="'+n+'"]')
    if(n===39)check(a4.doors.targets[2]===0,'隐形门正面未展示关门状态')
    check((a4.camera===a4.ortho)===[38,44].includes(n),'详情视角错误 '+n)
   }
   click('[data-door=hinge]');check(!a4.doors.targets[0],'厕间门按钮错误')
   click('[data-door=child]');check(a4.doors.targets[2]===1,'隐形门未打开')
   click('[data-door=child]');check(!a4.doors.targets[2],'儿童房门按钮错误')
   move(0,1);move(2,1)
   click('#showPlan')
   check(document.querySelectorAll('figure img[alt^="儿童房 B"]').length===3,'儿童房 B 图纸不全')
   for(const sheet of ['全屋布置','改门移冰箱','冰箱朝北','东窗书桌']){
    const src=sheets['儿童房 B · '+sheet+'.svg']
    const svg=new TextDecoder().decode(Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)))
    const doc=new DOMParser().parseFromString(svg,'image/svg+xml')
    if(sheet==='冰箱朝北')for(const i of [0,1])check(doc.getElementById('fridge-'+i).getAttribute('transform')==='translate('+(5365-i*600)+' 5925) rotate(180)','平面冰箱转向错误')
    check(doc.getElementById('opening-south')?.dataset.widthMm==='780'&&doc.getElementById('swing-south')?.dataset.leafMm==='704'&&doc.getElementById('B-mini-basin')?.getAttribute('transform').startsWith('translate(0 740)'),'厕间门或盆位置错误 '+sheet)
    const dims={'north-width':2450,'south-width':1405,'total-depth':3700,'alcove-width':895,'alcove-depth':1560}
    if(sheet==='东窗书桌')Object.assign(dims,{'north-depth':1710,'south-depth':1990,entry:800,'east-window':980,passage:1400,'bed-west':185,'chair-to-bed':600})
    for(const [id,n] of Object.entries(dims)){
     const d=doc.getElementById('dim-'+id)
     check(d?.getAttribute('data-mm')===String(n)&&d.querySelector('text')?.textContent===String(n),sheet+' 尺寸标注错误 '+id)
    }
   }
   click('#size')
   check(document.querySelector('#contents').textContent.includes('895 × 1560'),'尺寸表缺失')
   click('#size');a4.switchMode('bird',0)
   check(!a4.eastMoved&&!document.querySelector('#eastModes').hidden,'默认未进入原布局')
   const original=a4.home
   tryFridges()
   checkIsland()
   click('[data-focus="46"]')
   const pose=a4.camera.position.clone(),zoom=a4.camera.zoom
   click('[data-east-layout="1"]')
   checkReusedDoor()
   check(a4.eastMoved&&a4.active===2&&a4.home.visible&&!original.visible,'未切换到改门移冰箱')
   checkFridgeFinish()
   check(a4.camera.position.equals(pose)&&a4.camera.zoom===zoom,'切换布局时俯视机位变化')
   check(!parts('主卧 · 内开木门').length&&!a4.allowed(4800,6050),'原主卧门未封闭')
   tryFridges()
   checkIsland()
   click('[data-focus="46"]')
   const bank=get('帝泽 · 双冰箱')
   check(bank.position.x===4.765&&bank.position.z===4.725&&bank.rotation.y===-Math.PI/2,'冰箱位置或朝向错误')
   const southFace=bounds('主卧 · 原门封墙外饰面')[2]
   check(southFace===5925&&bounds('柜顶通长封板')[5]===southFace&&
    Math.max(...parts('18 mm 侧板').map(b=>b[5]))===southFace,'冰箱柜南端未贴墙')
   check(!a4.allowed(3600,2900)&&a4.allowed(2600,2900)&&!a4.allowed(5000,5250)&&a4.motion.actions.length===4,'岛柜或冰箱柜碰撞错误')
   for(const {name,view:[x,z]} of a4.spaces)check(a4.allowed(x,z),'新布局默认机位受阻 '+name)
   check(get('主卧 · 隐形门').material===get('主卧 · 隐形门北板').material,'主卧门饰面错误')
   for(let deg=0;deg<=90;deg++){
    move(3,deg/90)
    const b=bounds('主卧 · 隐形门')
    check(b[2]>=6301&&b[5]<=7130&&b[3]<=4885&&b[4]<2214,'主卧门与门框冲突 '+deg)
    if(!deg)check(b[0]===4020&&b[4]===2210&&!a4.allowed(4140,6700),'主卧门未齐平或关闭')
    if(deg===90)check(b[3]===4885&&b[5]<=6340&&a4.allowed(4140,6700),'主卧门未贴北墙开启')
   }
   for(const a of a4.motion.actions)click('[data-move="'+a.id+'"]')
   for(let step=1;step<=90;step++){
    a4.motion.advance(1/(90*1.7))
    for(const {node} of a4.motion.actions){
     node.traverse(part=>{
      if(!part.isMesh)return
      const b=bounds(part)
      check(b[2]>3280&&b[5]<southFace,part.name+'与儿童房门或南墙冲突 '+step)
     })
    }
   }
   a4.motion.advance(2)
   for(const {id,node,progress} of a4.motion.actions){
    const south=id.startsWith('B'),deg=Math.abs(node.rotation.y)*180/Math.PI
    check(progress===1&&Math.abs(deg-(south?83:90))<.01,'冰箱开度错误 '+id)
    if(south)check(southFace-bounds(node.getObjectByName('拉手'))[5]===1,'贴墙把手余量错误 '+id)
   }
   click('#shut');a4.motion.advance(2)
   click('[data-focus="47"]');check(!a4.doors.targets[3],'主卧正面未关门')
   click('[data-door="master"]');check(a4.doors.targets[3],'主卧门按钮错误')
   click('[data-focus="48"]');click('[data-focus="49"]')
   click('#showPlan')
   check(document.querySelector('figure img[alt="儿童房 B · 改门移冰箱"]'),'新平面缺失')
   const west=a4.home
   click('[data-east-layout="2"]')
   check(a4.eastLayout===2&&!west.visible&&a4.home.visible&&document.querySelector('figure img[alt="儿童房 B · 冰箱朝北"]'),'朝北版切换失败')
   checkReusedDoor()
   const northBank=get('帝泽 · 双冰箱')
   check(northBank.rotation.y===Math.PI&&parts('冰箱门板').every(b=>b[2]===5325)&&
    Math.min(...parts('18 mm 侧板').map(b=>b[0]))===4165&&Math.max(...parts('18 mm 侧板').map(b=>b[5]))===southFace,'朝北版冰箱位置错误')
   check(!a4.allowed(4700,5600)&&a4.allowed(5230,4950)&&!a4.allowed(4800,6050)&&get('主卧 · 隐形门'),'朝北版柜体或主卧入口错误')
   checkFridgeFinish()
   tryFridges()
   check(a4.eye.position.z===3.34&&a4.allowed(4765,3340),'朝北版冰箱机位错误')
   for(const {name,view:[x,z]} of a4.spaces)check(a4.allowed(x,z),'朝北版默认机位受阻 '+name)
   click('[data-east-layout="1"]')
   check(a4.home===west&&a4.eye.position.x===2.44,'切回朝西版时机位未更新')
   click('[data-east-layout="2"]')
   check(a4.eye.position.z===3.34,'切回朝北版时机位未更新')
   checkIsland()
   click('[data-focus="46"]')
   for(const a of a4.motion.actions)click('[data-move="'+a.id+'"]')
   a4.motion.advance(2)
   check(a4.motion.obstructs(5230,4950)&&!a4.motion.obstructs(4765,4950),'朝北版冰箱门碰撞方向错误')
   for(const {id,node} of a4.motion.actions){
    const east=id[0]==='A'
    check(Math.abs(Math.abs(node.rotation.y)*180/Math.PI-(east?83:90))<.01,'朝北版开度错误 '+id)
    if(east)check(5365-bounds(node.getObjectByName('拉手'))[3]===1,'朝北版拉手余量错误 '+id)
   }
   click('#shut');a4.motion.advance(2)
   click('#showPlan')
   click('[data-east-layout="0"]')
   check(a4.home===original&&original.visible&&document.querySelector('figure img[alt="儿童房 B · 全屋布置"]'),'原布局未恢复')
   a4.switchMode('bird',0)
   click('#base');check(a4.active===0&&a4.spaces[6].name==='主卫'&&document.querySelector('#eastModes').hidden,'精装切换失败')
   check(!a4.home.getObjectByName('岛台餐桌'),'精装现状不应增加岛台')
   checkFridgeFinish()
   click('#doubleB');check(a4.active===1&&a4.fittings.bathDoor,'双盆 B 切换失败')
   check(!a4.home.getObjectByName('岛台餐桌'),'双盆 B 不应增加岛台')
   checkFridgeFinish()
  }
  if(!scopes.length){
   document.querySelector('#variants').click()
   const drawer=document.querySelector('#drawer'),details=drawer.querySelector('details')
   details.open=true
   function clickOption(selector){
    const button=drawer.querySelector(selector)
    button.scrollIntoView({block:'center'})
    button.focus({preventScroll:true})
    const top=drawer.scrollTop,height=drawer.scrollHeight
    button.click()
    check(button===document.activeElement&&details.isConnected&&details.open,'局改面板被重建 '+selector)
    check(drawer.scrollTop===top&&drawer.scrollHeight===height,'局改面板滚动位置或高度改变 '+selector)
    check(button.getAttribute('aria-pressed')==='true','局改选项未同步 '+selector)
   }
   clickOption('[data-bath-style=barn]')
   clickOption('[data-bath-style=ghost]')
   clickOption('[data-bath-style=bus]')
   clickOption('[data-bath-style=inside]')
   check(a4.fittings.bathDoor.style==='inside','主卫门款未切换')
   check(!document.querySelector('[data-child-position]'),'仍有儿童房门位选项')
   clickOption('[data-focus="24"]')
   check(a4.camera===a4.ortho,'两门俯视机位未切换')
   clickOption('[data-child-style=C]')
   check(a4.fittings.childDoor.style==='C','儿童房门款未切换')
   clickOption('[data-focus="3"]')
   check(a4.camera===a4.ortho,'局部俯视机位未切换')
   clickOption('[data-focus="25"]')
   check(a4.doors.targets[5]===1,'检修柜未自动打开')
   clickOption('[data-door=guestWardrobe]')
   check(a4.doors.targets[8]===1,'次卧衣柜门未开启')
   clickOption('[data-door=wardrobe]')
   check(a4.doors.targets[7]===1,'衣柜门未开启')
   clickOption('[data-move=B1]')
   clickOption('[data-move=P0]')
   check(a4.motion.actions.filter(a=>a.target).map(a=>a.id).join()==='P0','冰箱与拉篮联动失效')
  }
  return [plans.length,Object.keys(photos).length]
 },{scopes,bedroomDoor,unitWidth,unitDepth,northFront,top,sideGap,clearance})
 console.log('离线检查通过，图纸 %d，素材 %d，局部检查 %s',...report,scopes.join(' ')||'局改面板')
}

export async function previewAreas(page,scopes){
 mkdirSync('output/preview',{recursive:true})
 for(const scope of scopes){
  if(scope==='east'){
   for(const n of [0,38,40,41,43,44,45,39,'open']){
    const png=await page.evaluate(n=>{
     if(a4.active!==2)a4.choose(2)
     if(n==='open')a4.doors.targets[2]=1
     else if(n)a4.viewDetail(n)
     a4.doors.advance(2)
     const cam=a4.camera
     cam.clearViewOffset()
     if(n===38||n===44)cam.zoom=Math.min((cam.top-cam.bottom)/(n===38?4.5:2.4),(cam.right-cam.left)/3.1)
     cam.updateProjectionMatrix();a4.paint()
     return document.querySelector('#stage').toDataURL().split(',')[1]
    },n)
    writeFileSync('output/preview/east-'+n+'.png',Buffer.from(png,'base64'))
   }
   for(const layout of [1,2])for(const n of (layout===1?[46,47,48,49,'fridges']:[46,49,'fridges'])){
    const png=await page.evaluate(([layout,n])=>{
     a4.setEastLayout(layout)
     if(n==='fridges')for(const a of a4.motion.actions)a.target=1
     else a4.viewDetail(n)
     a4.doors.advance(2);a4.motion.advance(2)
     const cam=a4.camera
     cam.clearViewOffset()
     if(n===46)cam.zoom=Math.min((cam.top-cam.bottom)/5.65,(cam.right-cam.left)/4.1)
     cam.updateProjectionMatrix();a4.paint()
     return document.querySelector('#stage').toDataURL().split(',')[1]
    },[layout,n])
    writeFileSync('output/preview/'+(layout===1?'moved-':'north-')+n+'.png',Buffer.from(png,'base64'))
   }
   await page.evaluate(()=>{a4.setEastLayout(false);document.querySelector('#variants').click();a4.choose(1);a4.switchMode('bird',0)})
   continue
  }
  if(scope==='video'){
   // 0031 室内与 0032 阳台的相近机位。截图只写入本地预览缓存。
   for(const [name,id,room,from,to,fov] of [
    ['secondary',0,7,[-2,1.36,6.61],[-2.08,1.33,9.2],57],
    ['living',0,0,[3.52,1.42,8.22],[0,1.4,8.18],58],
    ['doors',0,0,[2.09,1.39,6.4],[2.18,1.28,9.65],59],
    ['kitchen',0,3,[2.71,1.44,2.07],[2.81,1.2,.31],72],
    ['service',0,10,[5.46,1.34,.61],[4.27,1.23,.42],92],
    ['guest',0,8,[5.73,1.44,1.57],[7.7,1.26,1.33],68],
    ['master',1,4,[5.83,1.39,6.55],[6.1,1.27,9.53],60],
    ['vanity',0,6,[6.57,1.39,4.25],[6.3,1.21,2.36],72],
    ['terrace',1,9,[3.61,1.46,10.19],[.87,.71,11.13],66],
    ['skyline',1,9,[1.9,1.59,10.49],[2.3,1.45,21],54]
   ]){
    const data=await page.evaluate(({id,room,from,to,fov})=>{
     if(a4.active!==id)a4.choose(id)
     a4.switchMode('walk',room)
     const cam=a4.eye
     cam.clearViewOffset();cam.position.set(...from);cam.lookAt(...to);cam.fov=fov
     cam.updateProjectionMatrix();a4.paint()
     return document.querySelector('#stage').toDataURL().split(',')[1]
    },{id,room,from,to,fov})
    writeFileSync('output/preview/video-'+name+'.png',Buffer.from(data,'base64'))
   }
   await page.evaluate(()=>a4.switchMode('bird',0))
   continue
  }
  const data=await page.evaluate(({view,scope,entry})=>{
   a4.viewDetail(view)
   a4.doors.targets.splice(0,8,0,1,0,0,0,0,0,0)
   a4.doors.advance(2)
   const cam=a4.eye
   cam.clearViewOffset()
   if(scope==='entry'){
    const [,from,to,fov]=entry
    cam.position.set(...from);cam.lookAt(...to);cam.fov=fov
   }
   cam.updateProjectionMatrix()
   a4.paint()
   return document.querySelector('#stage').toDataURL().split(',')[1]
  },{view:views[scope],scope,entry:diningViews.find(([name])=>name==='入户')})
  const file='output/preview/'+scope+'.png'
  writeFileSync(file,Buffer.from(data,'base64'))
  console.log(file)
  if(scope==='wc'){
   for(const [name,view,side,open] of [['left',35,'left',0],['right',35,'right',0],['cabinet',37,'left',0],['shelves',37,'left',1],['entrance',36,'left',0]]){
    const png=await page.evaluate(({view,side,open})=>{
     a4.setWcSide(side);a4.viewDetail(view)
     a4.doors.targets[0]=+(view!==37);a4.doors.targets[6]=open;a4.doors.advance(2)
     const cam=a4.camera
     cam.clearViewOffset()
     if(view===35)cam.zoom=Math.min((cam.top-cam.bottom)/1.8,(cam.right-cam.left)/2.31)
     cam.updateProjectionMatrix();a4.paint()
     return document.querySelector('#stage').toDataURL().split(',')[1]
    },{view,side,open})
    writeFileSync('output/preview/wc-'+name+'.png',Buffer.from(png,'base64'))
   }
  }
  if(scope==='bath'){
   for(const [name,view,open,tone] of [['closed',20,0,0],['track',34,0,0],['open',20,1,0],['oak',20,0,1]]){
    const png=await page.evaluate(({view,open,tone})=>{
     a4.setBathStyle('barn');a4.setTone(tone);a4.viewDetail(view)
     a4.doors.targets[1]=open;a4.doors.advance(2)
     a4.eye.clearViewOffset()
     // 导出的近景没有右侧面板，用整个画幅展示圆轨。
     if(view===34){
      a4.eye.fov=2*Math.atan(.67/a4.eye.aspect)*180/Math.PI
      a4.eye.updateProjectionMatrix()
     }
     a4.paint()
     return document.querySelector('#stage').toDataURL().split(',')[1]
    },{view,open,tone})
    writeFileSync('output/preview/barn-'+name+'.png',Buffer.from(png,'base64'))
   }
   await page.evaluate(()=>{a4.setTone(0);a4.setBathStyle('inside')})
  }
  if(scope==='child'){
   for(const [style,view] of [['base',29],['A',29],['B',29],['B',30],['D',29],['D',31],['E',32],['F',33]]){
    const png=await page.evaluate(({style,view})=>{
     a4.viewDetail(view)
     a4.setShelfStyle(style)
     a4.eye.clearViewOffset()
     a4.paint()
     return document.querySelector('#stage').toDataURL().split(',')[1]
    },{style,view})
    writeFileSync('output/preview/child-'+style+'-'+view+'.png',Buffer.from(png,'base64'))
   }
   await page.evaluate(()=>a4.setShelfStyle('F'))
  }
 }
}
