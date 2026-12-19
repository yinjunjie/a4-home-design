import {renderTimeout,launchBrowser,openModel,waitForMotion} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await launchBrowser(process.argv[2]),errors=[]
fs.mkdirSync('output/playwright',{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:1140,height:800},offline:true})
 p.setDefaultTimeout(renderTimeout(10000))
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await openModel(p)
 await p.waitForFunction(()=>!!window.a4)
 const click=s=>p.locator(s).click(),settle=()=>p.waitForFunction(()=>a4.doors.values.every((v,i)=>v===a4.doors.targets[i]))
 assert.equal(await p.evaluate(()=>a4.active),1)
 assert.deepEqual(await p.locator('[data-plan]').allTextContents(),['精装现状','双盆 B'])
 const reports=await p.evaluate(async()=>{
  if(Object.keys(sheets).some(k=>/双盆 A|单盆|方案 A/.test(k))||!sheets['主卧厕间 · 北墙立面.svg'])throw Error('图纸版本不符')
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
   if(!!a4.home.getObjectByName('主卧 · 床尾衣柜')!==!!i || !!a4.home.getObjectByName('客厅 · 三人沙发')!==!!i)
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
    for(const [x,z] of [[5300,8450],[5300,7400],[5300,9200],[2800,8250],[7000,9250],[2050,9400]]){
     if(!seen.has(x+','+z))throw Error('家具堵塞动线 '+x+','+z)
    }
    for(const [x,z] of [[4700,8000],[6900,8100],[3400,7800],[2300,8000],[1600,6300]]){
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
 const states=await p.evaluate(()=>{
  const report=[]
  for(const id of [1])for(const side of [0,1])for(const tone of [0,1]){
   a4.choose(id);a4.setSide(side);a4.setTone(tone)
   const g=n=>a4.home.getObjectByName(n)
   document.querySelector('#drawing').click()
   const src=document.querySelector('figure img').src
   const svg=Object.keys(sheets).find(k=>sheets[k]===src)
   document.querySelector('#close').click()
   report.push([a4.active,a4.side,a4.tone,g('双层窄拉篮').visible,g('固定侧封板').visible,
    g('冰箱门板').material.name,g('洗烘吊柜门').material.color.getHex()===g('干衣机').material.color.getHex(),svg])
  }
  return report
 })
 for(const [id,s,t,...v] of states)assert.deepEqual(v,[!s,!!s,t?'原木色 · 浅木竖纹':'墙面同色 · 暖灰米色',true,'双盆 B'+'全屋平面 · '+(s?'侧封板':'窄拉篮')+'.svg'])
 console.log('All 4 renovation combinations + original OK')
 await click('#doubleB');await click('#trial')
 assert.equal(await p.locator('[data-move=P0]').count(),0)
 await click('#basket')
 const operate=async id=>{await click('[data-move='+id+']');await waitForMotion(p)}
 await operate('P0');await operate('P1')
 assert.equal(await p.evaluate(()=>a4.allowed(5130,5840)),false)
 await operate('B1')
 assert.deepEqual(await p.evaluate(()=>a4.motion.actions.filter(a=>a.progress).map(a=>a.id)),['B1'])
 await operate('P0')
 assert.deepEqual(await p.evaluate(()=>a4.motion.actions.filter(a=>a.progress).map(a=>a.id)),['P0'])
 await click('#cover')
 assert.equal(await p.evaluate(()=>a4.motion.actions.some(a=>a.progress)),false)
 await click('[data-door=upper]');await settle()
 const camera=()=>p.evaluate(()=>[...a4.eye.position.toArray(),...a4.eye.quaternion.toArray(),a4.eye.fov,a4.tone,a4.side,...a4.doors.values])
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
 for(const view of [12,13,15,16,17,18]){
  await click('[data-focus="'+view+'"]')
  assert(await p.evaluate(()=>a4.allowed(a4.eye.position.x*1000,a4.eye.position.z*1000)))
 }
 await click('[data-door=wardrobe]');await settle()
 assert.equal(await p.evaluate(()=>a4.fittings.wardrobe.position.z),1.03)
 await click('#shut');await settle()
 assert.equal(await p.evaluate(()=>a4.fittings.wardrobe.position.z),0)
 for(const id of ['hinge','slider','child']){
  await click('[data-door='+id+']');await settle()
 }
 assert.deepEqual(await p.evaluate(()=>a4.doors.values),[1,1,1,0,0,0,0,0])
 await p.setViewportSize({width:390,height:844})
 await click('#doubleB');await click('#basket')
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
  }),[key==='C'?800:830,key==='C'?4435:4420,false,0])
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
 await click('#showPlan')
 await p.locator('figure img').first().click()
 assert(await p.locator('#zoom').isVisible())
 assert.deepEqual(errors,[])
 console.log('Interlock, view retention, doors, mobile, SVG OK')
}finally{await browser.close()}
