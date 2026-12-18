// 直接从离线入口捕获场景，统一主卫、儿童房与餐厅的机位。
import {launchBrowser,openModel,renderTimeout} from './browser.mjs'
import fs from 'node:fs'
const browser=await launchBrowser()
try{
 const page=await browser.newPage({viewport:{width:1280,height:940},offline:true})
 page.setDefaultTimeout(renderTimeout(9000))
 page.on('pageerror',console.error)
 await openModel(page)
 await page.waitForFunction(()=>!!window.a4)
 async function capture(file,view,{closed=false,open=false,niche=false,side=0,actions=[]}={}){
  const data=await page.evaluate(({view,closed,open,niche,side,actions})=>{
   a4.setSide(side);a4.motion.reset()
   for(const a of a4.motion.actions)if(actions.includes(a.id))a.target=1
   a4.motion.advance(1)
   if(a4.doors){
    if(a4.fittings.nicheDoors)a4.doors.targets[5]=+niche
    a4.doors.targets.splice(0,5,+!closed,1,1,+open,+open)
    a4.doors.advance(1)
   }
   if(view===-1)a4.switchMode('bird')
   else a4.viewDetail(view)
   const camera=a4.camera
   camera.clearViewOffset()
   if(camera.isOrthographicCamera){
    const height=view===-1?15.3:view===3?5.35:6.5
    camera.top=height/2;camera.bottom=-height/2
    camera.right=height/2*a4.eye.aspect;camera.left=-camera.right;camera.zoom=1
   }
   if(view===6)camera.fov=54
   if(view===7&&a4.doors){
    a4.doors.targets[0]=0;a4.doors.advance(1)
   }
   camera.updateProjectionMatrix()
   a4.paint()
   return document.querySelector('canvas').toDataURL().split(',')[1]
  },{view,closed,open,niche,side,actions})
  fs.writeFileSync(file+'.png',Buffer.from(data,'base64'))
  console.log(file)
 }
 const common='../局改预览/'
 if(!process.argv.includes('--shower')){
  for(const id of [1,4]){
   await page.evaluate(i=>a4.choose(i),id)
   const prefix=id===1?'../双盆版/双盆A':'../双盆版/双盆B'
   await capture(prefix+'嵌入柜开门',id===1?7:5,{niche:true})
   if(id===4){
    await capture(prefix+'主卫南墙',5)
    await capture(prefix+'主卧厕间',7)
    await capture(prefix+'俯视',3)
   }
  }
 }
 for(const id of process.argv.includes('--double')?[1]:[3,2,1]){
  await page.evaluate(i=>a4.choose(i),id)
  const dir=id===1?'../双盆版/':id===2?'../单盆版/':'../单盆互换版/'
  await capture(dir+'淋浴间',12)
  await capture(dir+'北墙花洒',13)
  if(process.argv.includes('--shower'))continue
  const names=['主卫北墙','俯视','主卧看门','主卧厕间',id===1?'主卫洗烘':'主卫南墙','餐厅','全屋','局部鸟瞰']
  for(const [i,v] of [4,3,2,7,5,6,-1,10].entries()){
   if(id!==3||[4,3,5,10].includes(v))await capture(dir+names[i],v)
  }
  if(id!==3)await capture(dir+'关门',2,{closed:true})
  await capture(dir+'吊柜与洗衣机开门',id===1?5:4,{open:true})
  await capture(dir+'洗衣机开门俯视',3,{open:true})
  if(id===1&&!process.argv.includes('--double')){
   await capture(common+'儿童房全景',8)
   await capture(common+'书桌与床',9)
   await capture(common+'儿童房床头',14)
   await capture(common+'儿童房入口',11)
   await capture(common+'窄拉篮',0,{actions:['P0','P1']})
   await capture(common+'冰箱开门',0,{actions:['A1','B2']})
  }
 }
}finally{await browser.close()}
