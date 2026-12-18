import {CatmullRomCurve3,TubeGeometry,Vector3} from 'three'

// 主卫西侧双轨。固定扇靠北，内轨活动扇向北收起，南端靠竖井进出。
// 尺寸为对照实景后的示意值，Z 向南。平面与漫游碰撞共用门扇范围。
export const screen={x:7180,north:2370,south:4040,fixedEnd:3200,slideEnd:3310,jamb:20}
export function showerOpen({group,box,round,block,add}){
 const {x,north,south,fixedEnd,slideEnd,jamb}=screen
 const length=south-north
 group('主卫 · 淋浴移门')
 box(x,north,735,length,1,24,'sill','淋浴底盘')
 box(x,north,50,length,25,27,'black','挡水条')
 box(x,north,50,length,2090,36,'black','双轨上梁')
 for(const dx of [7,33])box(x+dx,north,10,length,52,5,'steel','下导轨')
 for(const z of [north,south-jamb])box(x,z,50,jamb,52,2038,'black','淋浴门框')
 function panel(dx,start,end,name){
  box(x+dx+4,start+8,8,end-start-16,65,2010,'glass',name)
  for(const z of [start,end-16])box(x+dx,z,16,16,58,2032,'black',name+'边框')
  for(const y of [58,2075])box(x+dx,start+16,16,end-start-32,y,15,'black',name+'横档')
 }
 panel(4,north+jamb,fixedEnd,'淋浴固定玻璃')
 panel(30,slideEnd-850,slideEnd,'淋浴活动玻璃')
 for(const y of [875,1235])round(x+6,slideEnd-60,y,10,66,'black','x')
 round(x-27,slideEnd-60,855,10,400,'black').name='移门拉手'
 block(x,north,50,slideEnd-north,false)
 block(x,south-jamb,50,jamb,false)
 block(x-37,slideEnd-70,68,20,false)

 // 北墙混水阀、升降杆、顶喷和手持花洒。墙座嵌至墙砖完成面。
 group('主卫 · 北墙花洒')
 const cx=7575,z=north+90
 for(const dx of [-75,75]){
  round(cx+dx,north+7,995,31,14,'chrome','z')
  round(cx+dx,north+45,995,16,82,'steel','z')
 }
 round(cx,z,995,30,286,'chrome','x').name='恒温混水阀'
 for(const dx of [-100,100])round(cx+dx,z,995,31,5,'coal','x')
 round(cx,z,1010,12,1060,'chrome').name='花洒立杆'
 round(cx,north+45,1900,10,90,'steel','z')
 round(cx,north+10,1900,26,18,'chrome','z')
 round(cx,north+250,2070,12,340,'chrome','z')
 round(cx,north+410,2020,13,50,'chrome')
 round(cx,north+410,2007,115,18,'chrome').name='北墙顶喷'
 round(cx,north+410,2004,107,4,'gray')
 round(cx+56,z,1470,14,115,'steel','x')
 round(cx+112,z,1330,14,208,'chrome')
 round(cx+112,z,1570,52,24,'chrome','z').name='手持花洒'
 round(cx+112,z+13,1570,46,4,'gray','z')
 const hose=[[40,975,0],[15,600,65],[100,520,75],[160,660,50],[112,1330,0]]
  .map(([a,b,c])=>new Vector3(a/1000,b/1000,c/1000))
 add(new TubeGeometry(new CatmullRomCurve3(hose),48,.007,8,false),'steel',cx,0,z,'花洒软管')
 round(x+210,north+210,25,46,5,'steel')
 block(cx-150,north,330,125,false)
}
