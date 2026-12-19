import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mats} from './finish.js'
import plan from './furniture.json' with {type:'json'}

// 西墙衣柜，原点为柜背靠卧室门的一端。X 向床，Z 向窗。所有长度用 mm。
export function buildWardrobe({group,layers,block}){
 const [x,z,d,w]=plan.wardrobe, bay=plan.entryBay,h=plan.wardrobeHeight
 const pitch=(w-bay)/4,leaf=pitch-4,skin=20
 const name='主卧 · 床尾衣柜'
 group(name)
 const cabinet=layers[name]
 cabinet.position.set(x/1000,0,z/1000)
 block(x,z,d,w)
 const paint=(name,color,roughness=.68,metalness=0)=>new T.MeshStandardMaterial({name,color,roughness,metalness})
 const cream=paint('奶油白哑光',0xf9f3e7),edge=paint('门边细线',0xeee6d7)
 const lining=paint('米灰柜内板',0xd5cabc),back=paint('开放格背衬',0xb9ab9a)
 const brass=paint('黄铜圆钮',0xe2ab59,.26,.42),black=paint('黑色挂杆',0x292525,.4,.25)
 const gray=paint('烟灰抽面',0x716e72),base=paint('内退底座',0x93806a)
 const walnut=paint('胡桃木端板',0x976f59)
 walnut.map=mats.wcOak.map
 const cube=new T.BoxGeometry(),circle=new T.CylinderGeometry(1,1,1,40)
 let root=cabinet
 function mesh(geo,mat,X,Y,Z,label){
  const a=new T.Mesh(geo,mat)
  a.position.set(X/1000,Y/1000,Z/1000)
  a.castShadow=a.receiveShadow=true
  a.name=label||mat.name
  root.add(a)
  return a
 }
 function board(X,Y,Z,D,H,W,mat,label,r=0){
  const geo=r?new RoundedBoxGeometry(D/1000,H/1000,W/1000,2,r/1000):cube
  const a=mesh(geo,mat,X+D/2,Y+H/2,Z+W/2,label)
  if(!r)a.scale.set(D/1000,H/1000,W/1000)
  return a
 }
 function rod(X,Y,Z,span,r,axis,mat,label){
  const a=mesh(circle,mat,X,Y,Z,label)
  a.scale.set(r/1000,span/1000,r/1000)
  if(axis==='z')a.rotation.x=Math.PI/2
  if(axis==='x')a.rotation.z=-Math.PI/2
 }
 // 入门端木隔板、两枚圆形装饰件。灰色双抽悬置，底部留空。
 board(0,0,1,d,h,21,walnut,'衣柜 · 胡桃木端板',1)
 for(const y of [1310,1740])rod(d*.54,y,.5,1,100,'z',mats.chrome,'端板圆饰')
 board(0,0,22,18,h,bay-22,back)
 board(18,h-24,22,d-18,24,bay-22,cream)
 board(18,260,22,d-50,431,bay-22,gray,'衣柜 · 悬空抽屉盒')
 board(18,691,22,d-23,12,bay-22,gray)
 for(const y of [260,480])board(d-32,y,24,25,213,bay-26,gray,'衣柜 · 烟灰抽面',2)
 for(const t of [39,bay-17])board(297,1900,t-7,22,h-1924,14,black)
 rod(308,1910,bay/2+11,bay-34,12,'z',black,'衣柜 · 临时挂杆')
 // 黑色细衣架，空柜状态展示挂衣区。
 for(const t of [148,229,316]){
  const line=new T.CatmullRomCurve3([[288,1901],[290,1927],[316,1932],[334,1914],[307,1862],[300,1832],[153,1774],[109,1740],[163,1731],[448,1731],[507,1740],[461,1774],[312,1832]].map(([a,b])=>new T.Vector3(a,b,t).multiplyScalar(.001)))
  mesh(new T.TubeGeometry(line,64,.0032,8,false),black,0,0,0,'衣柜 · 衣架')
 }
 // 两组对开门。中隔板两侧分别留长衣区与短衣、叠放区。
 board(0,0,bay,d-65,64,w-bay,base,'衣柜 · 踢脚')
 board(0,64,bay,12,h-64,w-bay,back)
 for(const Y of [64,h-22])board(12,Y,bay,d-36,22,w-bay,cream)
 for(const t of [bay,bay+2*pitch-10,w-20])board(12,86,t,d-36,h-108,20,cream)
 for(const [a,b,ys] of [[bay+20,bay+2*pitch-10,[288,2050]],[bay+2*pitch+10,w-20,[402,703,2050]]]){
  for(const y of ys)board(12,y,a,d-55,20,b-a,lining,'衣柜 · 层板')
  rod(294,1940,(a+b)/2,b-a,13,'z',black,'衣柜 · 内挂杆')
 }
 const pivots=[]
 for(let i=0;i<4;i++){
  const dir=i%2?-1:1
  root=new T.Group()
  root.name='衣柜门轴 '+(i+1)
  root.position.set(d/1000,0,(bay+pitch*(i+i%2)+dir*2)/1000)
  cabinet.add(root);pivots.push(root)
  const left=dir===1?0:-leaf
  board(-skin,66,left,skin-4,h-70,leaf,cream,'衣柜 · 奶白门扇',2)
  for(const t of [left+3,left+leaf-15])board(-4,69,t,4,h-76,12,edge,'衣柜 · 窄边线',1)
  const grip=dir*(leaf-37)
  rod(-2,1040,grip,4,16,'x',brass)
  rod(7,1040,grip,14,6,'x',brass)
  rod(18,1040,grip,10,15,'x',brass,'衣柜 · 黄铜拉手')
 }
 // 相邻门扇同开限位 85°，给相向的拉手留空。
 function apply(t){pivots.forEach((p,i)=>p.rotation.y=(i%2?-1:1)*85*Math.PI/180*t)}
 function blocks(X,Z,r){
  const dx=X-x-d
  return pivots.some((p,i)=>{
   const dz=Z-z-1000*p.position.z,c=Math.cos(p.rotation.y),s=Math.sin(p.rotation.y)
   const u=dx*c-dz*s,v=(i%2?-1:1)*(dx*s+dz*c)
   return Math.hypot(u-T.MathUtils.clamp(u,-skin,0),v-T.MathUtils.clamp(v,0,leaf))<r||
     Math.hypot(u-T.MathUtils.clamp(u,0,23),v-leaf+37)<r+15
  })
 }
 return {apply,blocks,pivots}
}
