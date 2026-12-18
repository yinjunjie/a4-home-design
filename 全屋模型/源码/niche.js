import * as T from 'three'

// 柜口为局部 Z=0，正 Z 朝使用者。两版均将门轴放在面对柜体的左侧。
export function buildNiche({group,box,round,layers,block},mainBath){
 const width=mainBath?290:280
 const depth=mainBath?300:260
 const x=mainBath?6240:6150
 const back=mainBath?4390:4530
 const name='嵌入柜'
 group(name)
 const cabinet=layers[name]
 cabinet.position.set((mainBath?x+width:x)/1000,0,(mainBath?back:back+depth)/1000)
 if(mainBath)cabinet.rotation.y=Math.PI
 block(x,back,width,depth)
 const inner=width-36
 const hinges=[]
 for(const side of [0,width-18])box(side,-depth,18,depth-20,0,2540,'maple','嵌入柜侧板')
 box(18,-depth,inner,10,0,2540,'maple','嵌入柜背板')
 for(const y of [0,414,852,1162,1472,1782,2142,2522]){
  box(18,10-depth,inner,depth-30,y,18,'maple','嵌入柜层板')
 }
 for(const [label,bottom,top] of [['下',3,867],['上',1785,2537]]){
  const hinge=new T.Group()
  hinge.name='嵌入柜'+label+'门轴'
  hinge.position.set(.018,0,0)
  cabinet.add(hinge)
  const door=box(0,-18,width-36,18,bottom,top-bottom,'maple','嵌入柜'+label+'门')
  hinge.add(door)
  hinges.push(hinge)
 }
 // 三层暖光开放格，深色内衬与灯带在离线网页和 GLB 中共用。
 for(const y of [870,1180,1490]){
  const liner=box(18,10-depth,inner,3,y,292,'maple','开放格背衬')
  liner.material=liner.material.clone()
  liner.material.emissive.setHex(0x683810)
  box(19,-51,inner-2,20,y+285,7,'light','开放格灯带')
 }
 const mid=width/2
 for(const [cx,cy] of [[mid-55,920],[mid+55,920],[mid,1005]]){
  round(cx,-128,cy,50,166,'ivory','z').name='卷巾'
  for(const radius of [32,17]){
   round(cx,-44,cy,radius,2,'oat','z')
   round(cx,-42,cy,radius-4,2,'ivory','z')
  }
 }
 for(const cx of [mid-49,mid+49]){
  round(cx,-101,1180,36,148,'wood').name='洗护瓶'
  round(cx,-101,1328,16,19,'coal')
  round(cx,-101,1347,6,13,'steel')
  box(cx-8,-109,48,16,1360,7,'coal')
 }
 round(mid,-111,1490,68,128,'paper').name='收纳罐'
 round(mid,-111,1618,70,12,'brass')
 round(mid,-111,1630,11,10,'brass')
 return hinges
}
