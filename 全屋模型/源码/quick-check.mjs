import {mkdirSync,writeFileSync} from 'node:fs'

const views={east:38,video:null}

export function checkScopes(scopes,preview){
 if((preview&&!scopes.length)||scopes.some(s=>!Object.hasOwn(views,s))){
  throw Error('请指定要检查的区域，可多选 '+Object.keys(views).join(' '))
 }
}

// 在刚打包的离线网页内检查，不读取上次定稿的 GLB。同步操作合并到一次渲染。
export async function quickCheck(page,scopes){
 const report=await page.evaluate(({scopes})=>{
  function check(ok,msg){if(!ok)throw Error(msg)}
  const canvas=document.querySelector('#stage')
  check(canvas?.width&&canvas.height&&a4.active===2&&!a4.eastMoved&&a4.home.visible&&a4.home.children.length,'默认场景应为「主卫改儿童房」原布局')
  check(document.querySelector('#eastChild[aria-pressed="true"]')&&document.querySelector('#roomModes:not([hidden]) [data-room-plan="cross"][aria-pressed="true"]'),'默认方案按钮未同步')
  check(a4.home.parent.children.filter(o=>o.visible&&o.name.startsWith('A4 · ')).length===1&&
   a4.home.getObjectByName('帝泽 · 双冰箱').position.x===3.08&&a4.fittings.island.length===1856,'默认布局重叠或家具状态不正确')
  check([...document.querySelectorAll('[data-plan]')].map(b=>b.dataset.plan).join()==='0,2','方案入口与归档状态不符')
  check(!document.querySelector('[data-tone]')&&!Object.keys(sheets).some(k=>k.includes('双盆')),'仍有归档选项或图纸')
  a4.choose(1)
  check(a4.active===2,'已归档的模型不应再加载')
  a4.choose(0)
  const gl=canvas.getContext('webgl2')
  check(gl&&!gl.isContextLost(),'WebGL 上下文丢失')
  const plans=Object.values(sheets)
  check(plans.length>=6&&plans.every(s=>s.startsWith('data:image/svg+xml;base64,')),'内嵌图纸缺失')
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
   {
    a4.choose(0)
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
     check(!!a4.home.getObjectByName(name),'现状设施归属错误 '+name)
    }
    for(const {name,view:[x,z]} of a4.spaces)check(a4.allowed(x,z),'房间默认机位受阻 '+name)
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
  if(scopes.includes('east')||!scopes.length){
   const click=s=>document.querySelector(s).click()
   click('#eastChild')
   check(a4.roomPlan==='cross'&&a4.doors.style==='reuse','新版门款错误')
   for(const [name,rect] of [
    ['横床 · 床台',[5975,185,2360,7975,340,3560]],
    ['床尾柜 · 柜身',[5525,0,2360,5925,2700,3560]],
    ['床尾柜 · 顶封板',[5925,2645,2378,5975,2700,3542]],
    ['西墙书桌 · 桌面',[5525,718,3560,6025,750,4960]],
    ['书桌 · 收起座椅',[5785,405,4040,6225,471,4480]],
    ['东窗书架 · 背板',[7960,0,3590,7975,880,4040]],
    ['主卧厕间 · 地面',[7055,-18,4420,7950,0,5980]],
    ['主卧厕间 · 迷你台盆',[7055,728,5160,7225,840,5480]],
    ['主卫改儿童房 · 隐蔽水箱墙',[7055,0,4420,7950,1175,4620]]
   ])check(bounds(name).join()===rect.join(),'横床方案 C位置错误 '+name+' '+bounds(name))
   const westDesk=bounds('西墙书桌 · 桌面'),seat=bounds('书桌 · 收起座椅')
   check(5130-westDesk[5]===170&&6930-westDesk[3]===905&&6930-seat[3]===705,'加长书桌或椅后通道尺寸错误')
   check(parts('墙体').some(b=>b.join()==='7055,0,4070,7135,2700,4420'),'横床隔墙未补齐竖井')
   const rack=parts('东窗书架 · 侧板'),sill=parts('窗台').find(b=>b[0]===7955&&b[2]===3012)
   check(rack.length===2&&rack[0].join()==='7675,0,3590,7960,880,3608'&&rack[1].join()==='7675,0,4022,7960,880,4040'&&
    sill&&sill[1]-rack[0][4]===20&&rack[0][2]-bounds('横床 · 床台')[5]===30&&4070-rack[1][5]===30,'窗下书架安装余量错误')
   check(parts('东窗书架 · 层板').length===4&&!a4.allowed(7800,3810)&&!a4.allowed(5690,4900)&&!a4.home.getObjectByName('儿童房 · 桌南书架'),'书架移位或碰撞异常')
   check(parts('床尾柜 · 白色移门').length===2&&parts('床尾柜 · 白色移门').every(b=>b[3]<=5975&&b[5]<=3560&&b[4]===2633)&&
    get('床尾柜 · 柜身').material.color.getHex()===0xffffff,'床尾柜材质或移门边界错误')
   check(parts('墙体').some(b=>b.join()==='6930,0,4070,7055,2700,6060')&&!a4.allowed(5450,2900),'隔墙或封门位置错误')
   check(parts('厕间 · 极简框').map(r=>r[0]).join()==='7099,7827'&&parts('西南门 · 门框').map(r=>r[2]).join()==='5130,5868','门框位置错误')
   const reused=a4.fittings.variants.reuse.pivot,closet=a4.fittings.wc.pivot
   for(let deg=0;deg<=90;deg++){
    move(0,deg/90);move(2,deg/90)
    const basin=bounds('主卧厕间 · 迷你台盆')
    for(const mesh of closet.children){
     const b=bounds(mesh)
     // 门扇转动过程中使用局部坐标投影，避免旋转后的外包矩形误报盆角。
     const x=7824-basin[3],z=5980-basin[5]
     check(Math.hypot(x,z)>Math.hypot(704,41)&&b[3]<7950&&b[2]>5100,'极简框门干涉 '+deg)
    }
    for(const mesh of reused.children){
     const b=bounds(mesh)
     check(b[2]>4960&&b[5]<6060&&b[3]<6930,'西南门与书桌或墙面干涉 '+deg)
    }
    if(!deg)check(!a4.allowed(5525,5480)&&!a4.allowed(7500,5980),'关门后可穿门')
   }
   check(bounds('西南门 · 原主卫门扇').join()==='5525,12,5827,6225,2148,5865','西南门全开位置错误')
   check(bounds(closet.getObjectByName('门芯')).join()==='7786,12,5276,7822,2152,5980','厕间门全开位置错误')
   for(let x=5200;x<=6670;x+=10)check(a4.allowed(x,5480),'入门阻塞 '+x)
   for(let z=3800;z<=5480;z+=10)check(a4.allowed(6670,z),'桌后通道阻塞 '+z)
   for(let z=5320;z<=6400;z+=10)check(a4.allowed(7500,z),'新版厕间通行受阻 '+z)
   for(const n of [39,40,41,45,52,43,55]){
    a4.viewDetail(n)
    check(a4.allowed(a4.eye.position.x*1000,a4.eye.position.z*1000),'新版机位受阻 '+n)
   }
   a4.viewDetail(54)
   const cameraPos=a4.ortho.position.clone(),roomZoom=a4.ortho.zoom
   click('[data-room-plan="original"]')
   check(a4.ortho.position.equals(cameraPos)&&a4.ortho.zoom===roomZoom,'俯视对比时机位改变')
   for(const i of [0,1,2,0]){
    a4.setEastLayout(i)
    check(bounds('主卫改儿童房 · 床台').join()==='5710,190,4040,6910,340,6040'&&bounds('主卫改儿童房 · 连续桌面').join()==='7405,718,2920,7955,750,4070'&&
     bounds('到顶衣柜 · 柜体').join()==='7425,0,2370,7975,2700,2920'&&parts('到顶衣柜 · 白色平开门').length===2&&
     bounds('主卫改儿童房 · 座椅').join()==='6925,402,3275,7365,469,3715'&&!a4.allowed(7500,2600)&&
     !a4.allowed(6500,4800)&&!a4.allowed(7750,3610),'竖床衣柜家具或碰撞缺失')
   }
   // 用柜门与拉手的外包角点检查北铰向西开启，不改变网页里的门状态。
   for(const b of [...parts('到顶衣柜 · 白色平开门'),...parts('到顶衣柜 · 嵌入拉手')]){
    for(let deg=0;deg<=90;deg++){
     const r=deg*Math.PI/180
     for(const x of [b[0],b[3]])for(const z of [b[2],b[5]]){
      const px=7405+(x-7405)*Math.cos(r)-(z-2373)*Math.sin(r)
      const pz=2373+(x-7405)*Math.sin(r)+(z-2373)*Math.cos(r)
      check(px>6255&&pz>2360&&pz<2920,'衣柜门与北墙、房门或书桌干涉 '+deg)
     }
    }
   }
   click('#showPlan')
   check(document.querySelector('figure img[alt="竖床衣柜 · 东窗书桌"]'),'原案图纸缺失')
   click('[data-room-plan="cross"]')
   check(document.querySelector('figure img[alt="横床方案 C · 儿童房与厕间"]')&&document.querySelector('#eastModes').hidden,'新版图纸或冰箱布局错误')
   click('[data-room-plan="empty"]')
   click('#drawing')
   a4.switchMode('bird',0)
   move(2,1)
   checkFridgeFinish()
   check(a4.active===2&&a4.spaces.length===12,'主卫改儿童房 顶部切换失败')
   check(!a4.home.getObjectByName('主卫 · 镜面')&&!a4.home.getObjectByName('双层窄拉篮'),'旧主卫或移位冰箱残留')
   for(const name of ['客卫 · 镜面','北阳台 · 深池','帝泽 · 双冰箱'])get(name)
   for(const [name,rect] of [
    ['主卧厕间 · 地面',[7055,-18,4420,7950,0,5980]],
    ['主卫改儿童房 · 隐蔽水箱墙',[7055,0,4420,7950,1175,4620]],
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
   }
   checkReusedDoor()
   function checkEmptyRoom(){
    const floor=parts('儿童房 · 地面').map(b=>b.join())
    check(floor.length===2&&floor.includes('5525,-18,2360,7975,0,4070')&&floor.includes('5525,-18,4070,6930,0,6060'),'儿童房分段尺寸错误 '+floor)
    for(const name of ['儿童房 · 睡眠区','儿童房 · 东窗书桌','主卫改儿童房 · 床台','主卫改儿童房 · 连续桌面','主卫改儿童房 · 座椅','到顶衣柜 · 柜体','到顶衣柜 · 白色平开门','主卫改儿童房 · 台灯底座'])
     check(!a4.home.getObjectByName(name),'儿童房家具残留 '+name)
    get('儿童房东侧窗 · 玻璃')
    for(const [x,z] of [[6350,2650],[7770,2650],[7750,3610],[7100,3200],[6500,4800],[5900,5850]])
     check(a4.allowed(x,z),'空房通行受阻 '+[x,z])
   }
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
   const hidden=get('主卫改儿童房 · 隐形门'),face=get('主卫改儿童房 · 北侧墙板')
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
   check(!a4.allowed(6640,6100)&&!a4.allowed(6930,4800)&&!a4.allowed(7750,4210),'封门、隔墙或竖井碰撞缺失')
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
   check(document.querySelectorAll('figure img[alt^="主卫改儿童房"]').length===3,'主卫改儿童房 图纸不全')
   for(const sheet of ['全屋布置','改门移冰箱','冰箱朝北','儿童房空房尺寸']){
    const src=sheets['主卫改儿童房 · '+sheet+'.svg']
    const svg=new TextDecoder().decode(Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)))
    const doc=new DOMParser().parseFromString(svg,'image/svg+xml')
    if(sheet==='冰箱朝北')for(const i of [0,1])check(doc.getElementById('fridge-'+i).getAttribute('transform')==='translate('+(5365-i*600)+' 5925) rotate(180)','平面冰箱转向错误')
    check(doc.getElementById('opening-south')?.dataset.widthMm==='780'&&doc.getElementById('swing-south')?.dataset.leafMm==='704'&&doc.getElementById('B-mini-basin')?.getAttribute('transform').startsWith('translate(0 740)'),'厕间门或盆位置错误 '+sheet)
    check(!doc.getElementById('child-furniture')&&!/单人床|书桌|书柜|座椅|床尾/.test(doc.rootElement.textContent),'图纸仍有家具 '+sheet)
    const dims={'north-width':2450,'south-width':1405,'total-depth':3700,'alcove-width':895,'alcove-depth':1560}
    if(sheet==='儿童房空房尺寸')Object.assign(dims,{'north-depth':1710,'south-depth':1990,entry:800,'east-window':980,'door-return':120,'entry-to-turn':790,'window-return':670,'window-gap':60,'shaft-depth':350,'shaft-width':840,turn:1045,partition:125})
    for(const [id,n] of Object.entries(dims)){
     const d=doc.getElementById('dim-'+id)
     check(d?.getAttribute('data-mm')===String(n)&&d.querySelector('text')?.textContent===String(n),sheet+' 尺寸标注错误 '+id)
    }
   }
   click('#size')
   check(['2450 × 1710','1405 × 1990','895 × 1560','6.99 ㎡'].every(t=>document.querySelector('#contents').textContent.includes(t)),'尺寸表缺失')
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
   check(document.querySelector('figure img[alt="主卫改儿童房 · 改门移冰箱"]'),'新平面缺失')
   const west=a4.home
   click('[data-east-layout="2"]')
   check(a4.eastLayout===2&&!west.visible&&a4.home.visible&&document.querySelector('figure img[alt="主卫改儿童房 · 冰箱朝北"]'),'朝北版切换失败')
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
   check(a4.home===original&&original.visible&&document.querySelector('figure img[alt="主卫改儿童房 · 全屋布置"]'),'原布局未恢复')
   a4.switchMode('bird',0)
   // 同一扇门在三种冰箱布局中均可试开；切换时检查门板、通行、图层和动画。
   if(!document.querySelector('#drawer.review'))click('#variants')
   for(const layout of [0,1,2]){
    click('[data-east-layout="'+layout+'"]')
    click('[data-focus="39"]')
    const camera=a4.eye.position.clone()
    checkEmptyRoom()
    check(a4.allowed(camera.x*1000,camera.z*1000),'餐厅看门机位受阻 '+layout)
    for(const [style,name] of [['wood','儿童房 · 内开木门'],['ghost','主卫改儿童房 · 幽灵门'],['hidden','主卫改儿童房 · 隐形门']]){
     click('[data-child-style="'+style+'"]')
     const door=a4.doors,leaf=get(name)
     check(door.style===style&&camera.equals(a4.eye.position),'切换门款改变机位')
     check(a4.home.getObjectsByProperty('type','Group').filter(n=>n.userData.childDoor&&n.visible).length===1&&leaf.parent.parent.visible,'门款显示异常')
     move(2,0)
     check(!a4.allowed(style==='ghost'?5330:5450,2880),'可穿过关闭的儿童房门 '+style)
     if(style==='wood'){
      check(bounds(leaf).join()==='5483,12,2515,5525,2148,3245','普通门关闭位置不符')
      check(parts('普通门 · 执手').length===2&&parts('普通门 · 门套线').length===4,'普通门五金不全')
     }
     for(let step=0;step<=90;step++){
      move(2,step/90)
      const rect=bounds(leaf)
      if(style==='ghost'){
       check(rect.join()===[5315,12,2450+9*step,5353,2222,3310+9*step].join(),'幽灵门滑移异常')
       check(rect[5]<=4120&&rect[3]<5365&&rect[0]>4300,'幽灵门与墙面或餐桌干涉')
      }else{
       check(rect[2]>=2515&&rect[5]<=3247&&rect[3]<=6255,'平开门碰撞 '+style)
       if(style==='wood')for(const lever of parts('普通门 · 执手'))check(lever[2]>2360&&lever[5]<3247&&lever[3]<6255,'普通门执手干涉')
      }
     }
     for(let x=5150;x<=5750;x+=25)check(a4.allowed(x,2880),'儿童房入口不通 '+style)
     if(style==='ghost'&&layout){
      const bank=get('帝泽 · 双冰箱')
      const faces=layout===1?'18 mm 侧板':'冰箱门板'
      a4.motion.reset()
      const edge=Math.min(...bank.getObjectsByProperty('name',faces).map(m=>bounds(m)[2]))
      check(edge-bounds(leaf)[5]===(layout===1?605:1205),'幽灵门与冰箱柜间距异常')
     }
     const copy=a4.home.clone(true)
     door.prune(copy)
     const tracks=door.animation(copy).tracks
     check(copy.getObjectsByProperty('type','Group').filter(n=>n.userData.childDoor).length===1&&tracks[1].name.endsWith(style==='ghost'?'.position':'.quaternion'),'导出门款或动画错误')
     click('#showPlan')
     for(const img of [...document.querySelectorAll('figure img')].slice(0,2)){
      const doc=new DOMParser().parseFromString(decodeURIComponent(img.src.split(',').slice(1).join(',')),'image/svg+xml')
      const layers=[...doc.querySelectorAll('[data-child-door]')]
      check(layers.length&&layers.every(g=>g.dataset.childDoor===style&&!g.hasAttribute('display')),'图纸未切换门款 '+style)
      if(style==='ghost')check(doc.querySelector('[data-travel-mm="810"]'),'缺少幽灵门行程')
     }
     click('#variants');click('[data-focus="39"]')
    }
    click('[data-focus="52"]')
    check(a4.allowed(a4.eye.position.x*1000,a4.eye.position.z*1000),'房内看门机位受阻')
    click('[data-focus="53"]')
    check(a4.camera===a4.ortho,'门口俯视错误')
   }
   click('[data-east-layout="0"]')
   move(2,1)
   click('#base');check(a4.active===0&&a4.spaces[6].name==='主卫'&&document.querySelector('#eastModes').hidden,'精装切换失败')
   check(!a4.home.getObjectByName('岛台餐桌'),'精装现状不应增加岛台')
   checkFridgeFinish()
   click('#eastChild')
   check(a4.active===2&&!a4.eastMoved,'未返回儿童房原布局')
   a4.setRoomPlan('cross')
  }
  return [plans.length,Object.keys(photos).length]
 },{scopes})
 console.log('离线检查通过，图纸 %d，素材 %d，局部检查 %s',...report,scopes.join(' ')||'主卫改儿童房')
}

export async function previewAreas(page,scopes){
 mkdirSync('output/preview',{recursive:true})
 for(const scope of scopes){
  if(scope==='east'){
   for(const n of [0,38,54,55,40,41,43,44,45,39,'open']){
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
   await page.evaluate(()=>a4.setRoomPlan('original'))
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
   await page.evaluate(()=>{a4.setEastLayout(false);document.querySelector('#variants').click();a4.choose(0);a4.switchMode('bird',0)})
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
    ['master',0,4,[5.83,1.39,6.55],[6.1,1.27,9.53],60],
    ['vanity',0,6,[6.57,1.39,4.25],[6.3,1.21,2.36],72],
    ['terrace',0,9,[3.61,1.46,10.19],[.87,.71,11.13],66],
    ['skyline',0,9,[1.9,1.59,10.49],[2.3,1.45,21],54]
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
 }
}
