import {renderTimeout,launchBrowser,openModel,waitForMotion} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await launchBrowser(process.argv[2]),errors=[]
fs.mkdirSync('output/playwright',{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:1140,height:800},offline:true,deviceScaleFactor:Number(process.env.A4_TEST_DPR||1)})
 p.setDefaultTimeout(renderTimeout(10000))
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await openModel(p)
 await p.waitForFunction(()=>!!window.a4)
 const click=s=>p.locator(s).click(),settle=()=>p.waitForFunction(()=>a4.doors.values.every((v,i)=>v===a4.doors.targets[i]))
 assert.deepEqual(await p.evaluate(()=>[a4.active,a4.eastMoved]),[2,false])
 await click('#doubleB')
 assert.equal(await p.evaluate(()=>a4.fittings.bathDoor.style),'inside')
 assert.deepEqual(await p.locator('[data-plan]').allTextContents(),['精装现状','双盆 B','儿童房 B'])
 const reports=await p.evaluate(async()=>{
  if(Object.keys(sheets).some(k=>/双盆 A|单盆|方案 A|侧封板/.test(k))||!sheets['洗烘机位尺寸.svg']||!sheets['主卧厕间 · 北墙立面.svg'])throw Error('图纸版本不符')
  for(const name of ['A4侯工户型图.jpg','A4开发商户型图.png']){
   if(!photos[name])throw Error('缺少图纸 '+name)
  }
  for(const src of Object.values(sheets)){
   const img=new Image();img.src=src;await img.decode()
   if(!img.naturalWidth)throw Error('平面图加载失败')
  }
  const results=[]
  for(let i=0;i<2;i++){
   a4.choose(i)
   if(!!a4.home.getObjectByName('主卧 · 床尾衣柜')!==!!i||!!a4.home.getObjectByName('次卧 · 西北角衣柜')!==!!i||a4.home.getObjectByName('客厅 · 三人沙发')||
      !!a4.home.getObjectByName('客厅 · 三联电视柜')!==!!i || !!a4.home.getObjectByName('客厅 · 75 英寸电视')!==!!i)
    throw Error('家具与方案不符')
   const trim=[]
   a4.home.updateMatrixWorld(true)
   a4.home.traverse(m=>{
    if(m.name!=='踢脚线')return
    m.geometry.computeBoundingBox()
    const b=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
    if(Math.abs(b.min.y)>.00001||Math.abs(b.max.y-.012)>.00001)throw Error('踢脚线高度错误 '+i)
    trim.push(m)
   })
   if(!trim.length)throw Error('缺少踢脚线 '+i)
   console.log('踢脚线',i,trim.length)
   const {allowed,spaces}=a4,q=[[600,5500]],seen=new Set()
   for(let k=0;k<q.length;k++){
    const [x,z]=q[k]
    for(const [u,v] of [[50,0],[-50,0],[0,50],[0,-50]]){
     const a=x+u,b=z+v,key=a+','+b
     if(!seen.has(key)&&allowed(a,b)){seen.add(key);q.push([a,b])}
    }
   }
   if(i){
    for(const [x,z] of [[5300,8450],[5300,7400],[5300,9200],[2800,8250],[7000,9250],[2050,9400],[6900,8100],[3400,7800],[2300,8000],[1600,6300],[650,8350]]){
     if(!seen.has(x+','+z))throw Error('家具堵塞动线 '+x+','+z)
    }
    for(const [x,z] of [[4700,8000],[4700,7250],[4700,9250],[400,7350],[400,8300],[400,9300]]){
     if(allowed(x,z))throw Error('缺少家具碰撞 '+x+','+z)
    }
   }
   const missing=spaces.filter(({view:[x,z]})=>!seen.has(Math.round(x/50)*50+','+Math.round(z/50)*50)).map(s=>s.name)
   if(i&&(!seen.has('7550,2800')||!allowed(7180,3650)||allowed(7180,3120)))throw Error('淋浴入口或玻璃碰撞错误 '+i)
   const room=a4.home.getObjectByName('儿童房 · 书桌')
   results.push([i,spaces.length,!!room,allowed(3700,2850),allowed(5900,5380),a4.motion.actions.length,missing])
  }
  return results
 })
 console.log('Rooms',JSON.stringify(reports))
 for(const [i,...result] of reports)assert.deepEqual(result,[i?10:12,!!i,!!i,!i,i?6:4,[]])
 assert.equal(await p.locator('[data-side]').count(),0)
 const states=await p.evaluate(()=>{
  const report=[]
  a4.choose(0)
  const gray=a4.home.getObjectByName('冰箱门板').material
  a4.choose(1)
  for(const tone of [0,1]){
   a4.setTone(tone)
   const g=n=>a4.home.getObjectByName(n)
   document.querySelector('#drawing').click()
   const src=document.querySelector('figure img').src
   const svg=Object.keys(sheets).find(k=>sheets[k]===src)
   document.querySelector('#close').click()
   const bank=g('帝泽 · 双冰箱')
   const grayParts=bank.getObjectsByProperty('name','冰箱门板')
   grayParts.push(g('柜顶通长封板'),...['A','B'].map(id=>g('独立柜 '+id).getObjectByName('顶柜')))
   if(grayParts.length!==7||grayParts.some(m=>m.material!==gray))throw Error('冰箱柜未沿用精装灰')
   report.push([g('双层窄拉篮').visible,!!g('固定侧封板'),g('洗烘吊柜门').material.color.getHex()===g('干衣机').material.color.getHex(),svg])
  }
  return report
 })
 for(const v of states)assert.deepEqual(v,[true,false,true,'双盆 B内移门全屋平面 · 窄拉篮.svg'])
 // 在离线网页中交叉验证 6 个主卫门 × 2 个儿童房门 × 2 种饰面 × 拉篮开合。
 const combinations=await p.evaluate(()=>{
  let count=0
  for(const bath of ['original','swing','inside','bus','ghost','barn'])for(const child of ['wood','C'])
  for(const tone of [0,1])for(const basket of [0,1]){
   const drawers=a4.motion.actions.filter(a=>a.slide)
   for(const a of drawers)a.target=basket
   a4.motion.advance(1)
   if(drawers.length!==2||drawers.some(a=>a.progress!==basket))throw Error('拉篮状态不符')
   a4.setTone(tone);a4.setChildStyle(child);a4.setBathStyle(bath)
   if(!basket&&!tone&&child==='wood'){
    const suffix={original:'',swing:'隐形门',inside:'内移门',bus:'巴士移门',ghost:'幽灵门',barn:'谷仓门'}[bath]
    document.querySelector('#drawing').click()
    const drawings=Array.from(document.querySelectorAll('figure img')).slice(0,2)
    const names=['全屋平面 · 窄拉篮','平面'].map(s=>'双盆 B'+suffix+s+'.svg')
    if(names.some((n,i)=>drawings[i]?.src!==sheets[n]))throw Error('主卫门图纸不符 '+bath)
    document.querySelector('#close').click()
   }
   const {bathDoor,childDoor}=a4.fittings
   if(childDoor.style!==child||bathDoor.style!==bath||!bathDoor.pivot.parent.visible)throw Error('门款联动异常')
   const finish=a4.home.getObjectByName('上拉篮').getObjectByName('门板').material.name
   if(!bathDoor.faces.every(face=>face.material.name===finish))throw Error('入口饰面未同步')
   a4.doors.targets[1]=0;a4.doors.advance(2)
   if(a4.allowed(bath==='inside'?5600:5380,3265))throw Error('关门穿越 '+bath)
   if(bath==='bus'){
    const position=()=>bathDoor.pivot.position.toArray().map(v=>Math.round(v*1000)).join()
    if(position()!=='5384,0,3265')throw Error('关门未齐平')
    const slab=bathDoor.pivot.getObjectByName('主卫 · 巴士移门')
    const {position:xyz,uv}=slab.geometry.attributes
    for(let i=0;i<xyz.count;i++){
     const y=xyz.getY(i)+1.096,z=xyz.getZ(i)+3.265,x=xyz.getX(i)+5.384
     if(Math.abs(uv.getX(i)-y/2.7)>1e-5||Math.abs(uv.getY(i)-(1-(z-1.645+(x-5.40)*.34)/4.8))>1e-5)
      throw Error('主卫门木纹未按关门位置对齐')
    }
    a4.doors.targets[1]=1;a4.doors.advance(.4)
    if(position()!=='5330,0,3265'||a4.allowed(5330,3265))throw Error('餐厅外移阶段异常')
    a4.doors.advance(.4)
    if(position()!=='5330,0,3610'||a4.allowed(5330,3610))throw Error('右滑阶段异常')
   }
   a4.doors.targets[1]=1;a4.doors.advance(2)
   for(let x=5150;x<=6200;x+=25)if(!a4.allowed(x,3265))throw Error('开门通行受阻 '+bath+' '+x)
   count++
  }
  a4.motion.reset()
  a4.setBathStyle('original');a4.setChildStyle('wood')
  return count
 })
 assert.equal(combinations,48)
 console.log('主卫与儿童房门、窄拉篮、饰面 48 组搭配通过')
 await click('#doubleB');await click('#trial')
 assert.equal(await p.locator('[data-move=P0]').count(),1)
 const laundryInfo=await p.locator('#detail').innerText()
 for(const value of ['600 × 600 × 1700','650 × 600 × 1705','左右各留 25，顶留 5，机后另留 50'])assert(laundryInfo.includes(value),value)
 const operate=async id=>{await click('[data-move='+id+']');await waitForMotion(p)}
 await operate('P0');await operate('P1')
 assert.equal(await p.evaluate(()=>a4.allowed(5130,5840)),false)
 await operate('B1')
 assert.deepEqual(await p.evaluate(()=>a4.motion.actions.filter(a=>a.progress).map(a=>a.id)),['B1'])
 await operate('P0')
 assert.deepEqual(await p.evaluate(()=>a4.motion.actions.filter(a=>a.progress).map(a=>a.id)),['P0'])
 await operate('P0')
 assert.equal(await p.evaluate(()=>a4.motion.actions.some(a=>a.progress)),false)
 await click('[data-door=upper]');await settle()
 const camera=()=>p.evaluate(()=>[...a4.eye.position.toArray(),...a4.eye.quaternion.toArray(),a4.eye.fov,a4.tone,...a4.doors.values])
 const before=await camera()
 await click('#doubleB')
 assert.deepEqual(await camera(),before)
 for(const [id,key,angles] of [['niche','nicheDoors',[-90,-90]],['storage','storageDoors',[-90,90]]]){
  await click('[data-door='+id+']');await settle()
  assert.deepEqual(await p.evaluate(k=>a4.fittings[k].map(m=>Math.round(m.rotation.y*180/Math.PI)),key),angles)
  await click('[data-door='+id+']');await settle()
 }
 await click('[data-door=drum]');await settle()
 assert.deepEqual(await p.evaluate(()=>[...a4.fittings.panels,a4.fittings.drum].map(m=>Math.round(m.rotation.y*180/Math.PI))),[90,-90,-90])
 for(const view of [12,13,15,16,17,18,23,26,27]){
  await click('[data-focus="'+view+'"]')
  assert(await p.evaluate(()=>a4.allowed(a4.eye.position.x*1000,a4.eye.position.z*1000)))
 }
 assert(await p.evaluate(()=>a4.allowed(5200,8230)))
 await click('[data-door=wardrobe]');await settle()
 assert.deepEqual(await p.evaluate(()=>a4.fittings.wardrobe.pivots.map(q=>Math.round(q.rotation.y*180/Math.PI))),[85,-85,85,-85])
 assert.equal(await p.evaluate(()=>a4.allowed(5200,8230)),false)
 await click('[data-focus="18"]')
 assert.equal(await p.evaluate(()=>a4.doors.values[7]),1)
 await click('[data-door=guestWardrobe]');await settle()
 assert.deepEqual(await p.evaluate(()=>a4.doors.values.slice(7)),[1,1])
 await click('#shut');await settle()
 for(const id of ['hinge','slider','child']){
  await click('[data-door='+id+']');await settle()
 }
 assert.deepEqual(await p.evaluate(()=>a4.doors.values),[1,1,1,0,0,0,0,0,0])
 await p.setViewportSize({width:390,height:844})
 await click('#doubleB')
 await click('[data-focus="8"]')
 await p.screenshot({path:'output/playwright/mobile-review.jpg'})
 assert(await p.evaluate(()=>Array.from(document.querySelectorAll('#schemebar button')).every(b=>{
  const r=b.getBoundingClientRect()
  return r.left>=0&&r.right<=innerWidth&&b.scrollWidth<=b.clientWidth+1
 })))
 // 手机上用两个门款按钮切换，检查关门对比、开门通行与餐厅机位保留。
 const compare=async key=>{
  await click('[data-child-style='+key+']');await settle()
  assert.equal(await p.locator('[data-child-style='+key+']').getAttribute('aria-pressed'),'true')
  assert.deepEqual(await p.evaluate(()=>{
   const c=a4.fittings.childDoor
   return [c.width,Math.round(c.pivot.position.x*1000),a4.allowed(4835,2170),a4.doors.values[1]]
  }),[827,4421,false,0])
 }
 await compare('C')
 await p.screenshot({path:'output/playwright/mobile-door.jpg'})
 await click('[data-focus="19"]')
 const dining=await camera()
 await compare('wood')
 assert.deepEqual(await camera(),dining)
 await compare('C')
 await click('[data-door=child]');await settle()
 assert(await p.evaluate(()=>a4.allowed(4835,2170)))
 assert.equal(await p.evaluate(()=>a4.eye.position.x),3.65)
 await click('[data-bath-style=swing]');await settle()
 assert.equal(await p.evaluate(()=>a4.doors.values[1]),0)
 await p.screenshot({path:'output/playwright/bath-mobile.jpg'})
 await click('[data-door=slider]');await settle()
 assert.equal(await p.evaluate(()=>a4.fittings.bathDoor.pivot.rotation.y),-Math.PI/2)
 await click('[data-focus="21"]')
 const bathroom=await camera()
 await click('[data-bath-style=inside]')
 assert.deepEqual(await camera(),bathroom)
 assert.equal(await p.evaluate(()=>a4.fittings.bathDoor.pivot.position.z),3.59)
 assert.equal(await p.evaluate(()=>a4.fittings.childDoor.style),'C')
 await click('[data-bath-style=bus]')
 assert.deepEqual(await camera(),bathroom)
 await click('[data-door=slider]');await settle()
 assert.deepEqual(await p.evaluate(()=>a4.fittings.bathDoor.pivot.position.toArray()),[5.384,0,3.265])
 await p.screenshot({path:'output/playwright/bus-mobile.jpg'})
 await click('[data-focus="22"]');await settle()
 assert.deepEqual(await p.evaluate(()=>a4.fittings.bathDoor.pivot.position.toArray()),[5.33,0,3.955])
 await p.screenshot({path:'output/playwright/bath-top.jpg'})
 assert(await p.evaluate(()=>a4.camera.isOrthographicCamera&&a4.fittings.bathDoor.guides.visible))
 await click('#showPlan')
 assert.deepEqual(await p.locator('figure figcaption').evaluateAll(ns=>ns.slice(0,2).map(n=>n.textContent.split(' · 点击')[0])),['双盆 B巴士移门全屋平面 · 窄拉篮','双盆 B巴士移门平面'])
 await p.locator('figure img').first().click()
 assert(await p.locator('#zoom').isVisible())
 assert.deepEqual(errors,[])
 console.log('Interlock, view retention, doors, mobile, SVG OK')
}finally{await browser.close()}
