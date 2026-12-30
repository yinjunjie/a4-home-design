// 直接从离线入口捕获场景，统一主卫、儿童房与餐厅的机位。
import {launchBrowser,openModel,renderTimeout} from './browser.mjs'
import fs from 'node:fs'
import {diningViews,diningSheet,childDoorSheet} from './dining-review.mjs'
import {busTurn} from './bath-entry.js'
const browser=await launchBrowser()
try{
 const page=await browser.newPage({viewport:process.argv.includes('--shower')?{width:1280,height:940}:{width:1128,height:1200},offline:true})
 page.setDefaultTimeout(renderTimeout(9000))
 page.on('pageerror',console.error)
 await openModel(page)
 await page.waitForFunction(()=>!!window.a4)
 await page.evaluate(()=>a4.choose(1))
 async function capture(file,view,{closed=false,open=false,niche=false,storage=false,wardrobe=false,service=false,actions=[],doorStyle=null,bath=null,bathOpen=false}={}){
  const data=await page.evaluate(({view,closed,open,niche,storage,wardrobe,service,actions,doorStyle,bath,bathOpen})=>{
   if(bath)a4.setBathStyle(bath)
   if(doorStyle)a4.setChildStyle(doorStyle)
   a4.motion.reset()
   for(const a of a4.motion.actions)if(actions.includes(a.id))a.target=1
   a4.motion.advance(1)
   if(a4.doors){
    a4.doors.targets[7]=+wardrobe
    a4.doors.targets[5]=+niche
    a4.doors.targets[6]=+storage
    a4.doors.targets.splice(0,5,+!closed,+!doorStyle,+!doorStyle,+open,+open)
    if(bath)a4.doors.targets.splice(1,2,+bathOpen,0)
    a4.doors.advance(2)
   }
   if(view===-1)a4.switchMode('bird')
   else a4.viewDetail(view)
   const camera=a4.camera
   camera.clearViewOffset()
   if(camera.isOrthographicCamera){
    if(service){camera.position.x=6.48;camera.position.z+=.68}
    const height=service?3.1:view===22?3.25:view===-1?15.3:view===3?5.35:6.5
    camera.top=height/2;camera.bottom=-height/2
    camera.right=height/2*a4.eye.aspect;camera.left=-camera.right;camera.zoom=1
   }
   if(view===25)camera.fov=62
   if(view===18)camera.fov=65
   if(view===23)camera.fov=74
   if(view===6)camera.fov=54
   if(view===15)camera.fov=47
   if(view===16)camera.fov=44
   if(view===7&&a4.doors){
    a4.doors.targets[0]=0;a4.doors.advance(2)
   }
   camera.updateProjectionMatrix()
   a4.paint()
   return document.querySelector('canvas').toDataURL().split(',')[1]
  },{view,closed,open,niche,storage,wardrobe,service,actions,doorStyle,bath,bathOpen})
  fs.writeFileSync(file+'.png',Buffer.from(data,'base64'))
  console.log(file)
 }
 const common='../局改预览/'
 const dir='../双盆版/'
 if(!process.argv.includes('--wc')&&!process.argv.includes('--shower')){
  const bathDir=common+'主卫门/'
  fs.mkdirSync(bathDir,{recursive:true})
  for(const [bath,name] of [['swing','隐形门'],['inside','内移门'],['bus','巴士移门'],['ghost','幽灵门'],['barn','谷仓门']]){
   for(const [tag,view,bathOpen] of [['餐厅关门',20,false],['餐厅开门',20,true],['主卫内看',21,true],['开门俯视',22,true]]){
    await capture(bathDir+name+'-'+tag,view,{bath,bathOpen})
   }
  }
  await capture(bathDir+'巴士移门-向餐厅移出',20,{bath:'bus',bathOpen:busTurn})
  await page.evaluate(()=>a4.setTone(1))
  await capture(bathDir+'巴士移门-浅橡木关门',20,{bath:'bus'})
  await page.evaluate(()=>a4.setTone(0))
  await import('./bath-comparison.mjs')
  await page.evaluate(()=>a4.setBathStyle('inside'))
  const dest=common+'儿童房门/'
  fs.mkdirSync(dest,{recursive:true})
  for(const [doorStyle,label] of [['wood','原木门'],['C','方案C']]){
   for(const [name,view] of [['入口',11],['餐厅',19],['房内',28]])await capture(dest+'3D-'+label+'-'+name,view,{doorStyle})
  }
  await page.evaluate(()=>a4.setChildStyle('wood'))
 }
 if(!process.argv.includes('--shower')){
  await capture(dir+'双盆B主卧厕间',7)
  await capture(dir+'双盆B浅柜开门',7,{storage:true})
  if(!process.argv.includes('--wc')){
   await page.setViewportSize({width:1280,height:940})
   await page.waitForFunction(()=>document.querySelector('#stage').width===1280)
   await capture(dir+'双盆B嵌入柜开门',5,{niche:true})
   await capture(dir+'双盆B主卫南墙',5)
   await capture(dir+'洗烘水电检修柜',25,{niche:true})
   await capture(dir+'洗烘水电柜局部俯视',3,{service:true})
   await capture(dir+'双盆B俯视',3)
   for(const [name,v] of [['主卫北墙',4],['主卧看门',2],['餐厅',6],['全屋',-1],['局部鸟瞰',10]])await capture(dir+name,v)
   await capture(dir+'关门',2,{closed:true})
   await capture(dir+'吊柜与洗衣机开门',5,{open:true})
   await capture(dir+'洗衣机开门俯视',3,{open:true})
   for(const [name,n] of [['客厅看电视',15],['电视柜近景',16],['主卧看东墙',17],['主卧看西墙',18],['入门看衣柜',23],['次卧衣柜',26],['衣柜皮纹与拉手',27]])await capture(common+name,n)
   await capture(common+'床尾衣柜展开',18,{wardrobe:true})
   await capture(common+'儿童房全景',8)
   await capture(common+'书桌与床',9)
   await capture(common+'儿童房床头',14)
   await capture(common+'儿童房入口',11)
   await capture(common+'窄拉篮',0,{actions:['P0','P1']})
   await capture(common+'冰箱开门',0,{actions:['A1','B2']})
  }
 }
 if(!process.argv.includes('--wc')){
  await capture(dir+'淋浴间',12)
  await capture(dir+'北墙花洒',13)
 }
 if(!process.argv.includes('--wc')&&!process.argv.includes('--shower')){
  // 对照侧板标注的方向，展示机器外壳、连接架和邻近的开放格。
  await page.setViewportSize({width:984,height:1250})
  const sideView=await page.evaluate(()=>{
   a4.motion.reset()
   a4.viewDetail(5)
   a4.doors.targets.fill(0);a4.doors.advance(2)
   const cam=a4.eye
   cam.clearViewOffset();cam.fov=83
   cam.position.set(6.01,1.37,3.2);cam.lookAt(6.7,.94,4.18);cam.updateProjectionMatrix();a4.paint()
   return document.querySelector('canvas').toDataURL().split(',')[1]
  })
  fs.writeFileSync(dir+'洗烘叠放侧视.png',Buffer.from(sideView,'base64'))
  await page.setViewportSize({width:960,height:680})
  const images=[]
  for(const [,from,to,fov] of diningViews){
   images.push(await page.evaluate(({from,to,fov})=>{
    a4.motion.reset()
    a4.viewDetail(6)
    a4.doors.targets[1]=a4.doors.targets[2]=1
    a4.doors.advance(1)
    const cam=a4.eye
    cam.clearViewOffset();cam.fov=fov
    cam.position.set(...from);cam.lookAt(...to);cam.updateProjectionMatrix();a4.paint()
    return document.querySelector('canvas').toDataURL().split(',')[1]
   },{from,to,fov}))
  }
  await diningSheet(page,images)
  await childDoorSheet(page,['原木门','方案C'].map(label=>fs.readFileSync(common+'儿童房门/3D-'+label+'-餐厅.png','base64')))
 }
}finally{await browser.close()}
