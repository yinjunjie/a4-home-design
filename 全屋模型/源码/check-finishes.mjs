import {renderTimeout,launchBrowser,openModel,waitForMotion} from './browser.mjs'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const browser=await launchBrowser(process.argv[2])
const errors=[],out='../局改预览/'
fs.mkdirSync(out,{recursive:true})
fs.mkdirSync('output/playwright',{recursive:true})
try{
 const p=await browser.newPage({viewport:{width:1480,height:940},offline:true,deviceScaleFactor:Number(process.env.A4_TEST_DPR||1)})
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.setDefaultTimeout(renderTimeout(10000))
 await openModel(p)
 await p.waitForFunction(()=>!!window.a4)
 // 检查每种布局的封板、饰面边界、门洞两侧碰撞与动线。
 for(const id of [0,1]){
  const result=await p.evaluate(id=>{
   a4.choose(id)
   const caps=[],ends=[]
   a4.home.traverse(m=>{
    if(m.name==='柜顶通长封板')caps.push([m.scale.x,m.scale.y,m.position.x,m.position.y,m.position.z].map(v=>Math.round(v*1000)))
    if(m.name==='主卧 · 北墙饰面'){
     m.geometry.computeBoundingBox()
     ends.push(Math.round(1000*(m.position.x+m.geometry.boundingBox.max.x*m.scale.x)))
    }
   })
   const line=[6460,6660,6830].every(x=>Array.from({length:37},(_,i)=>a4.allowed(x,5750+20*i)).every(Boolean))
   return [caps,Math.max(...ends),line,a4.allowed(6440,6080),a4.allowed(6880,6080)]
  },id)
  console.log('door & cap',id,result)
  assert.deepEqual(result,[[[1200,47,600,2487,-10]],6270,true,false,false])
 }
 const click=s=>p.locator(s).click()
 const snap=async n=>{await p.evaluate(()=>a4.paint());await p.screenshot({path:'output/playwright/'+n+'.jpg',quality:92})}
 await click('#trial')
 const tone=i=>click('[data-tone="'+i+'"]')
 const scheme=i=>click('[data-plan="'+i+'"]')
 const wait=()=>waitForMotion(p)
 for(const id of [1]){
  await scheme(id)
  for(const k of [0,1]){
   await tone(k)
   await snap('design'+id+k)
   let info=await p.evaluate(()=>{
    let tops=0,bottom=0,doors=0,panels=0,mats=new Set()
    a4.home.traverse(m=>{
     if(m.name.startsWith('顶部排风'))tops++
     if(m.name.startsWith('底部进风'))bottom++
     if(m.name==='主卫 · 内移门')mats.add(m.material.name)
     if(m.name==='餐厅东墙护墙板'){panels++;mats.add(m.material.name)}
     if(m.name==='冰箱门板')doors++
    })
    const bank=a4.home.getObjectByName('帝泽 · 双冰箱')
    const wall=a4.home.getObjectByName('餐厅东墙护墙板').material
    const basket=bank.getObjectByName('双层窄拉篮')
    if(bank.getObjectByName('侧收口'))throw Error('北端仍有收口板')
    const matching=[bank.getObjectByName('过门封板')]
    matching.push(basket.getObjectByName('顶柜'),...basket.getObjectsByProperty('name','门板'))
    if(matching.length!==4||matching.some(({material:m})=>m.map!==wall.map||!m.color.equals(wall.color)||m.roughness!==wall.roughness))throw Error('拉篮或收口与墙面材质不一致')
    return [a4.tone,tops,bottom,doors,panels,...mats]
   })
   console.log(id,info)
   assert.deepEqual(info,[k,0,2,4,5,k?'原木色 · 浅木竖纹':'墙面同色 · 暖灰米色'])
  }
  await click('[data-move="A1"]');await wait()
  await tone(0);assert.equal(await p.evaluate(()=>a4.motion.actions.find(a=>a.id==='A1').progress),1)
  await click('#shut');await wait()
 }
 await p.setViewportSize({width:390,height:844});await scheme(1);await tone(1);await snap('mobile-tone')
 await click('[data-move="P1"]');await wait();await tone(0)
 assert.equal(await p.evaluate(()=>a4.motion.actions.at(-1).progress),1)
 if(!process.argv[2]){
  await p.setViewportSize({width:1520,height:1050})
  await p.addStyleTag({content:'main > :not(canvas){visibility:hidden}'})
  await p.evaluate(()=>{
   a4.choose(1);a4.motion.reset();a4.doors.targets[0]=1;a4.doors.advance(1);a4.viewDetail(2)
   a4.eye.clearViewOffset();a4.eye.fov=63
   a4.eye.position.set(5.33,1.32,8.42)
   a4.eye.lookAt(6.66,1.13,6.08)
   a4.eye.updateProjectionMatrix();a4.paint()
  })
  await p.locator('#stage').screenshot({path:out+'主卧看向厕间.png'})
  const images=[]
  for(const k of [0,1]){
   const label='窄拉篮-'+(k?'浅橡木竖纹':'暖灰米色')
   await p.evaluate(k=>{
    a4.choose(1);a4.motion.reset();a4.doors.targets[1]=0;a4.doors.advance(1);a4.setTone(k);a4.viewDetail(6)
    a4.eye.clearViewOffset();a4.eye.fov=51;a4.eye.position.set(2.315,1.26,4.00)
    a4.eye.rotation.set(0,-Math.PI/2,0,'YXZ');a4.eye.updateProjectionMatrix()
    a4.paint()
   },k)
   const data=await p.locator('#stage').screenshot({path:out+label+'.png'})
   images.push(data.toString('base64'))
  }
  await p.setViewportSize({width:1660,height:660})
  await p.setContent('<!doctype html><style>body{margin:0;padding:30px 40px;background:#f7f5ef;color:#264739;font:18px Microsoft YaHei}header,article{display:flex;align-items:center;justify-content:space-between}header{margin-bottom:16px}b{font-weight:600;font-size:25px}img{width:100%;border-radius:8px;display:block}main{display:grid;grid-template-columns:1fr 1fr;gap:19px 20px}span{font-size:18px;color:#63716a}figure{margin:0}figcaption{padding:8px 0 0;font-size:17px}</style><header><b>餐厅东墙　/　饰面对比</b><span>双冰箱柜沿用精装灰　 /　 250 mm 窄拉篮随墙面换色</span></header><main>'+images.map((v,i)=>'<figure><img src="data:image/png;base64,'+v+'"><figcaption>'+(i?'浅橡木竖纹':'暖灰米色')+'</figcaption></figure>').join('')+'</main>')
  await p.screenshot({path:out+'餐厅饰面对比.png',fullPage:true})
 }
 console.log('Errors',errors);assert.deepEqual(errors,[])
}finally{await browser.close()}
