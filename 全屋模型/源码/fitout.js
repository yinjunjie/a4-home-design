import * as T from 'three'
import {mats} from './finish.js'
export const schemes=['精装现状','双冰箱＋窄拉篮','双冰箱＋开放格']
const cube=new T.BoxGeometry()
const colors={face:0x78797b,edge:0x414344,case:0xbfc6c5,bin:0xbed2d3,seal:0x515b61,
 timber:0xba9065,veneer2:0xd4af86,linen:0xddd6c9,sage:0x849388,clay:0xac6245,
 navy:0x424e59,honey:0xc99047,blue:0x607887,duct:0x648786}
const palette={...mats}
for(const [k,color] of Object.entries(colors))palette[k]=new T.MeshStandardMaterial({color,name:k,roughness:k==='face'?.38:.7})
function part(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x/1000,y/1000,z/1000);parent.add(g);return g
}
// 立面局部坐标，X 向右，Y 向上，Z 朝使用者。正面为 Z=0。
function box(g,name,x,y,z,w,h,d,k){
 const m=new T.Mesh(cube,palette[k]);m.name=name
 m.scale.set(w/1000,h/1000,d/1000)
 m.position.set((x+w/2)/1000,(y+h/2)/1000,(z+d/2)/1000)
 m.castShadow=k!=='glass'&&k!=='light';m.receiveShadow=true;g.add(m);return m
}
function rod(g,name,x,y,z,r,h,k,axis='y'){
 const m=new T.Mesh(new T.CylinderGeometry(r/1000,r/1000,h/1000,20),palette[k])
 m.name=name;m.position.set(x/1000,y/1000,z/1000)
 if(axis==='x')m.rotation.z=Math.PI/2
 if(axis==='z')m.rotation.x=Math.PI/2
 g.add(m);m.castShadow=true;return m
}
function grip(g,x,y,w){
 for(const a of [x+4,x+w-10])box(g,'拉手支座',a,y,0,7,10,19,'steel')
 box(g,'拉手',x,y,16,w,10,9,'chrome')
}
function grille(g,y,name){
 // 500 × 62，5 根 3 mm 横条。仅表达格栅几何，不包含背网、风阻和安装遮挡。
 box(g,name,50,y,-25,500,62,5,'black')
 for(let i=1;i<=5;i++)box(g,'百叶',50,y+i*10-1,-21,500,3,12,'edge')
}
function appliance(bank,i,actions){
 let side=i===0?1:-1,letter=i?'B':'A'
 const g=part(bank,'独立柜 '+letter,600*i)
 for(const x of [0,582])box(g,'18 mm 侧板',x,0,-600,18,2510,580,'edge')
 box(g,'承托底板',18,112,-600,564,18,580,'edge')
 box(g,'踢脚上沿',18,94,-58,564,18,38,'face')
 box(g,'踢脚下沿',18,0,-58,564,32,38,'face')
 for(const x of [18,550])box(g,'进风收口',x,32,-58,32,62,38,'face')
 grille(g,32,'底部进风 '+letter)
 const body=part(g,'DRP930JEC '+letter,22.5,130,-565)
 body.userData={model:'De Dietrich DRP930JEC',capacityL:248,outerMM:[555,1772,545]}
 box(body,'内胆背板',0,0,0,555,1772,33,'case')
 for(const x of [0,531])box(body,'保温层',x,0,33,24,1772,512,'white')
 for(const h of [0,684,1748])box(body,'隔板',24,h,33,507,24,512,'white')
 box(body,'内灯',29,1707,430,497,18,44,'light')
 for(const y of [1000,1238,1476]){
  box(body,'玻璃搁板',24,y,40,507,12,372,'glass')
  box(body,'搁板包边',24,y,411,507,15,13,'steel')
 }
 for(const y of [38,253,468,733]){
  box(body,'储物抽屉',34,y,54,487,191,y>700?360:431,'bin')
  box(body,'抽屉边框',34,y+171,y>700?413:484,487,18,12,'white')
  box(body,'凹槽',182,y+153,y>700?416:487,191,14,10,'steel')
 }
 // 正面通长封板。顶柜后方保留空腔，排风出口待安装方深化。
 box(g,'顶柜下板',18,1906,-493,564,18,473,'shadow')
 box(g,'顶柜',3,1911,-493,594,552,493,'face')
 grip(g,205,1950,190)
 g.userData.topOutlet='正面整板，顶部隐蔽排风通路待设备安装方确认'
 for(const [zone,y,h] of [['冷藏',824,1081],['冷冻',130,688]]){
  const pivot=part(g,letter+' · '+zone+'门',i?598:2,y,0)
  const start=i?-596:0
  box(pivot,'冰箱门板',start,0,-20,596,h,20,'face')
  box(pivot,'门封',start+26,21,-32,544,h-42,12,'seal')
  box(pivot,'门内衬',start+37,31,-39,522,h-62,7,'ivory')
  if(zone==='冷藏')for(const v of [84,430,772]){
   box(pivot,'门架',start+60,v,-117,476,12,78,'white')
   box(pivot,'门架挡板',start+60,v,-117,476,74,8,'bin')
  }
  grip(pivot,start+198,zone==='冷藏'?52:h-55,200)
  actions.push({id:letter+(zone==='冷藏'?'1':'2'),label:letter+' '+zone,node:pivot,side,hinge:i?1198:2})
 }
}
function storage(bank,id,actions){
 const g=part(bank,id===1?'双层窄拉篮':'木饰开放格',1200)
 const wood=id===2?'timber':'edge'
 for(let x of [0,135])box(g,'侧板',x,0,-600,15,2510,580,wood)
 box(g,'背板',15,0,-600,120,2510,16,wood)
 box(g,'顶柜',2,1911,-560,146,595,560,id===2?'veneer2':'face')
 box(g,'底座',1,0,-579,148,123,550,wood)
 if(id===1){
  for(let j=0;j<2;j++){
   const y=j?1019:130
   const bin=part(g,j?'上拉篮':'下拉篮',0,y)
   box(bin,'门板',2,0,-20,146,883,20,'face')
   box(bin,'拉手',49,j?54:802,0,52,12,19,'brass')
   for(let x of [26,111])box(bin,'导轨',x,14,-545,13,22,524,'steel')
   for(let h of [47,323,600]){
    box(bin,'篮底',21,h,-533,108,10,510,'steel')
    for(let x of [22,124])for(let y of [44,87])rod(bin,'拉篮护栏',x,h+y,-278,3,510,'chrome','z')
    for(let k=0;k<4;k++)jar(bin,75,h+10,-94-k*113,k)
   }
   for(let x of [23,126])box(bin,'支架',x,32,-531,4,777,6,'steel')
   actions.push({id:'P'+j,label:j?'上拉篮':'下拉篮',node:bin,slide:true})
  }
 }else{
  box(g,'浅格背衬',15,123,-238,120,1788,18,'veneer2')
  for(let i=0;i<=5;i++){
   let y=123+i*354
   box(g,'木层板',14,y,-240,122,18,236,'timber')
   if(i>0)box(g,'暖光灯条',18,y-5,-38,113,5,13,'cove')
   if(i<5)jar(g,75,y+18,-111,i)
  }
  box(g,'竖向灯带',15,141,-206,4,1750,7,'light')
 }
}
function jar(g,x,y,z,i){
 let h=[153,187,132,175,144][i],k=['sage','ivory','clay','honey','blue'][i]
 rod(g,'收纳罐',x,y+h/2,z,39,h,k)
 rod(g,'木盖',x,y+h+6,z,40,12,'wood')
 rod(g,'标签',x,y+h*.55,z,39.6,42,'linen')
}
function wardrobe(home){
 let g=part(home,'衣帽间 · 东柜',7920,0,4530)
 g.rotation.y=-Math.PI/2
 // 此处局部 Z 从东侧背板朝西延展 600 mm
 box(g,'木饰背板',0,0,0,1450,2500,18,'timber')
 for(let x of [0,718,1432])box(g,'衣柜立板',x,0,18,18,2500,582,'veneer2')
 for(let y of [75,2040,2482])box(g,'衣柜层板',18,y,18,1414,18,582,'veneer2')
 box(g,'踢脚',18,0,515,1414,75,18,'wood')
 for(let [x,w] of [[18,700],[736,696]]){
  box(g,'感应灯带',x,2030,525,w,10,15,'light')
  rod(g,'挂衣杆',x+w/2,1920,303,13,w,'brass','x')
  for(let j=0;j<2;j++){
   box(g,'顶层收纳箱',x+31+j*327,2058,90,302,298,448,j?'linen':'oat')
   box(g,'手扣',x+144+j*327,2241,538,78,22,4,'trim')
  }
 }
 for(let i=0;i<3;i++){
  box(g,'抽屉',21,96+230*i,20,694,225,574,'oat')
  box(g,'抽屉拉手',268,282+230*i,594,200,9,6,'brass')
 }
 box(g,'短衣区层板',18,790,18,700,18,582,'veneer2')
 for(let n=0;n<2;n++)for(let j=0;j<(n?4:6);j++){
  let x=108+n*720+j*94,drop=n?1390:849
  const tone=['ivory','linen','sage','navy','oat','ivory'][j]
  rod(g,'挂钩',x,1878,302,4,90,'brass')
  const shape=new T.Shape()
  for(let [k,[z,y]] of [[-66,0],[-204,-65],[-236,-268],[-183,-300],[-205,-drop],[212,-drop],[181,-305],[239,-268],[207,-65],[62,0],[0,-42]].entries()){
   if(k===0)shape.moveTo(z/1000,y/1000);else shape.lineTo(z/1000,y/1000)
  }
  shape.closePath()
  let m=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.038,bevelSegments:3,bevelSize:.012,bevelThickness:.012}),palette[tone])
  m.name=n?'长衣示意':'短衣示意';m.rotation.y=-Math.PI/2;m.position.set(x/1000,1.841,.305);m.castShadow=true;g.add(m)
 }
}
export function createFitout(id,home,block,custom=null){
 const bank=part(home,'帝泽 · 双冰箱',id?5400:3080,0,custom?.start??(id?4565:3200))
 bank.rotation.y=id?-Math.PI/2:0
 const actions=[]
 appliance(bank,0,actions);appliance(bank,1,actions)
 box(bank,'柜顶通长封板',0,2463,-20,1200,47,20,'face')
 if(custom)custom.build({bank,box,block})
 else if(id){
  storage(bank,id,actions)
  for(let [x,w] of [[-35,35],[1350,35]])box(bank,'侧收口',x,0,-600,w,2510,595,'ash')
  box(bank,'南侧封板',1385,0,-650,30,2510,650,'ash')
  box(bank,'过门封板',-35,2510,-650,1450,190,645,'plaster')
  const rear=part(home,'通风与新墙 · 设计示意')
  for(let z of [4530,5162,5765])box(rear,'独立风道侧界',6000,0,z,50,2500,4,'duct')
  // 镜子嵌平隔墙完成面，主卫门洞与背墙净差 90 mm。
  box(rear,'镜框',6150,105,4650,1,2280,1200,'brass')
  box(rear,'镜面',6151,117,4662,1,2256,1176,'mirror')
  block(5400,4530,650,1450);block(7320,4530,600,1450)
  wardrobe(home)
 }else block(3080,2600,1200,600)
 function update(a){
  if(a.slide)a.node.position.z=.465*a.progress
  else a.node.rotation.y=-a.side*a.progress*Math.PI/2
 }
 function reset(){for(let a of actions){a.target=0;a.progress=0;update(a)}}
 reset()
 function advance(dt){
  let moved=false
  for(let a of actions)if(a.progress!==a.target){
   if(a.target&&(a.slide||a.id[0]==='B')&&actions.some(o=>o.progress>0&&(a.slide?o.id[0]==='B':o.slide)))continue
   let step=dt*1.7
   a.progress=a.target?Math.min(1,a.progress+step):Math.max(0,a.progress-step)
   update(a);moved=true
  }
  return moved
 }
 // 从房屋坐标转到柜面坐标，然后计算门扇与人体的最近距离。
 function obstructs(x,z,r=145){
  const u=id?z-(custom?.start??4565):x-3080,v=id?5400-x:z-3200
  return actions.some(a=>{
   if(!a.progress)return false
   if(a.slide)return u>1200-r&&u<1350+r&&v>-r&&v<465*a.progress+r+20
   let angle=a.progress*Math.PI/2,dx=(u-a.hinge)*a.side
   let along=dx*Math.cos(angle)+v*Math.sin(angle),across=v*Math.cos(angle)-dx*Math.sin(angle)
   return along>-r&&along<596+r&&across>-119-r&&across<r+26
  })
 }
 return {actions,reset,advance,obstructs}
}
