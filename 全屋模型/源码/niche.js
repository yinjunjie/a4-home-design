import * as T from 'three'
import {mats} from './finish.js'
import {nicheX as x,nicheWidth as width,nicheFront as back,nicheDepth as depth,pipeWidth} from './laundry.js'

// 柜口为局部 Z=0，正 Z 朝使用者。门轴位于面对柜体的左侧。
export function buildNiche({group,box,round,layers,block}){
 const name='嵌入柜'
 group(name)
 const cabinet=layers[name]
 cabinet.position.set((x+width)/1000,0,back/1000)
 cabinet.rotation.y=Math.PI
 block(x,back,width,depth)
 const inner=width-36
 const hinges=[]
 serviceBay({group,box,round,layers},cabinet)
 group(name)
 // 侧板下部在后侧留穿线口，机后 50 mm 通道接至左侧，右后方接管线位。
 for(const side of [0,width-18]){
  box(side,-depth,18,depth-20,852,2540-852,'maple','嵌入柜侧板')
  box(side,-depth+80,18,depth-100,0,852,'maple','检修柜侧板')
 }
 box(18,-depth,inner,10,0,2540,'maple','嵌入柜背板')
 for(const y of [0,852,1162,1472,1782,2142,2522]){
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


// 面向南墙，局部左侧通洗烘，右侧通 75 mm 管线位。仅表达检修关系。
function serviceBay({group,box,round,layers},cabinet){
 const z=10-depth
 box(18,z,width-36,5,18,834,'ivory','检修柜内衬')
 box(18,z+5,width-36,204,470,12,'maple','水电分区挡板')
 // 上部两个独立面板及防溅罩，插孔保持可见。
 for(const [i,cx] of [104,256].entries()){
  const y=675
  box(cx-52,z+5,104,12,y-52,104,'sill','电源底盒')
  box(cx-46,z+17,92,8,y-46,92,'white',i?'干衣机电源位':'洗衣机电源位')
  for(const [dx,dy,a] of [[0,16,0],[-16,-12,-33],[16,-12,33]]){
   const hole=box(cx+dx-2.5,z+25,5,2,y+dy-8,16,'coal','插孔')
   hole.rotation.z=a*Math.PI/180
  }
  for(const dx of [-55,50])box(cx+dx,z+5,5,58,y-52,111,'sill','防溅罩侧翼')
  box(cx-55,z+5,110,63,y+59,6,'white','防溅罩')
  box(cx-53,z+58,106,6,y+57,9,'indigo','防溅罩边条')
 }
 // 下方蓝色阀柄为进水，灰色带存水弯的立管为排水。
 function fitting(name,cx,cy,cz,r,h,k){
  round(cx,cz,cy,r,h,k,'z').name=name
 }
 fitting('进水口法兰',252,319,z+12,34,15,'steel')
 fitting('洗烘进水阀',252,319,-230,17,100,'brass')
 round(252,-204,255,15,64,'chrome').name='进水接头'
 round(252,-204,269,20,14,'steel')
 fitting('阀芯',252,319,-177,12,26,'chrome')
 box(214,-166,76,16,311,16,'indigo','进水阀柄')
 round(116,-200,371,33,28,'sill').name='洗烘排水口'
 round(116,-200,398,26,2,'shadow')
 round(116,-200,158,24,213,'ivory').name='排水立管'
 for(const y of [172,344])round(116,-200,y,28,14,'sill')
 function line(name,points,r,k){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p).multiplyScalar(.001)))
  const tube=new T.Mesh(new T.TubeGeometry(curve,48,r/1000,12,false),mats[k])
  tube.name=name;tube.castShadow=tube.receiveShadow=true;pipes.add(tube)
 }
 group('检修管线')
 const pipes=layers['检修管线']
 pipes.position.copy(cabinet.position)
 pipes.rotation.copy(cabinet.rotation)
 const chase=width+pipeWidth/2
 line('排水存水弯',[[116,158,-200],[116,104,-200],[147,77,-200],[196,82,-200],[223,140,-202],[260,157,-240],[chase-30,157,-240],[chase,128,-240],[chase,0,-240]],21,'sill')
 line('供水管',[[252,319,-245],[300,319,-265],[chase-24,319,-246],[chase,305,-188],[chase,254,-184],[chase,0,-184]],10,'steel')
 line('洗衣机进水软管',[[252,257,-204],[236,220,-172],[155,218,-141],[61,225,-181],[22,240,-248],[0,240,-262],[-98,240,-262],[-130,280,-262],[-130,631,-262],[-130,654,-262],[-130,667,-250]],9,'indigo')
 line('洗衣机排水软管',[[116,391,-200],[106,426,-200],[57,428,-228],[25,395,-268],[0,355,-284],[-64,304,-284],[-80,260,-284],[-80,136,-284],[-80,113,-270],[-80,113,-250]],12,'gray')
}
