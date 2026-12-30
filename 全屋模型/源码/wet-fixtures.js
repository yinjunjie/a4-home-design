import * as T from 'three'
import {utilityBasin} from './data.js'

// 在实体台面开孔，侧壁向内收分，曲面底与落水口相接。全部采用本地毫米坐标。
export function counter({add,round},x,z,w,d,y,thickness,key,label,holes){
 const outer=new T.Shape()
 outer.moveTo(0,0);outer.lineTo(w,0);outer.lineTo(w,-d);outer.lineTo(0,-d);outer.closePath()
 for(const [u,v,a,b,h,finish] of holes){
  const r=Math.min(26,a/12,b/12)
  const path=new T.Path()
  path.moveTo(u+r,-v);path.lineTo(u+a-r,-v)
  path.quadraticCurveTo(u+a,-v,u+a,-v-r)
  path.lineTo(u+a,-v-b+r);path.quadraticCurveTo(u+a,-v-b,u+a-r,-v-b)
  path.lineTo(u+r,-v-b);path.quadraticCurveTo(u,-v-b,u,-v-b+r)
  path.lineTo(u,-v-r);path.quadraticCurveTo(u,-v,u+r,-v)
  outer.holes.push(path)
  const outline=path.getPoints(6).slice(0,-1),count=outline.length
  const cx=u+a/2,cz=v+b/2,positions=[],indices=[]
  const taper=finish==='graphite'?.03:.16
  for(const [depth,s] of [[0,0],[.07,.09],[.74,.52],[.9,.7],[.977,1],[1,1.45]]){
   const start=positions.length/3
   outline.forEach(({x:px,y:py},i)=>{
    const k=1-s*taper
    positions.push((cx+(px-cx)*k)/1000,-depth*h/1000,(cz+(-py-cz)*k)/1000)
    if(start){
     const j=start+i,n=start+(i+1)%count
     indices.push(j-count,j,n-count,n-count,j,n)
    }
   })
  }
  const last=positions.length/3
  positions.push(cx/1000,-h/1000,cz/1000)
  for(let i=0;i<count;i++)indices.push(last-count+(i+1)%count,last-count+i,last)
  const bowl=new T.BufferGeometry()
  bowl.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  bowl.setIndex(indices);bowl.computeVertexNormals()
  add(bowl,finish,x,y,z,label+' · 盆内壁')
  round(x+cx,z+cz,y-h,27,4,'chrome').name=label+' · 落水口'
  round(x+cx,z+cz,y-h+4,19,1,finish==='graphite'?'black':'steel')
 }
 const shell=new T.ExtrudeGeometry(outer,{depth:thickness,bevelEnabled:false,curveSegments:6})
 shell.scale(.001,.001,.001).rotateX(-Math.PI/2)
 add(shell,key,x,y-thickness,z,label)
}

export function kitchenSink(api){
 const {box,tap}=api
 counter(api,1550,0,2070,575,886,42,'counter','厨房 · 窗下台面',[[780,108,750,384,196,'graphite']])
 box(1550,12,2070,15,886,66,'counter','厨房 · 后挡水')
 for(const [x,z,d] of [[1562,27,1980],[3993,435,1192]])box(x,z,15,d,886,66,'counter','厨房 · 侧挡水')
 tap(2705,66,886,1,'graphite')
 for(const [x,z,w,d,h,start] of [[1550,0,2070,10,70,886],[1550,0,500,10,1580,956],
  [3530,0,90,10,1580,956],[2050,0,1480,10,264,2270],[1550,10,10,2010,1650,886],
  [4010,435,10,1200,1650,886],[3620,435,400,10,1650,886]]){
  box(x,z,w,d,start,h,'backsplash','厨房 · 白色石纹墙')
 }
 for(const x of [1820,3560])box(x-39,11,78,9,1050,78,'sill','厨房 · 插座')
 box(1559,27,134,126,952,664,'graphite','厨房 · 转角收口')
}

export function utility(api){
 const {box,round,block,add}=api
 const {x,z,w,d}=utilityBasin
 block(x,z,w,d)
 box(x+22,z+56,205,d-112,0,206,'white','北阳台 · 池座')
 box(x,z,w,d,190,22,'white','北阳台 · 盆底')
 for(const u of [x,x+w-24])box(u,z,24,d,212,272,'white')
 for(const v of [z,z+d-24])box(x+24,v,w-48,24,212,272,'white')
 counter(api,x,z,w,d,508,24,'white','北阳台 · 深池',[[48,32,w-80,d-64,294,'basin']])
 const c=z+d/2
 round(x+85,c,700,15,170,'chrome','x')
 round(x+167,c,654,13,46,'chrome')
 round(x+69,c,716,9,44,'steel')
 round(x+100,c,760,7,70,'chrome','x')
 box(x+14,c-177,183,354,1350,606,'ivory','北阳台 · 壁挂热水器')
 box(x+197,c-161,7,322,1368,570,'white')
 box(x+204,c-58,4,116,1495,48,'screen')
 for(const v of [-34,-12,10,32])box(x+208,c+v,2,7,1511,9,'sill')
 for(let i=0;i<10;i++)box(x+204,c-114+i*24,2,14,1882,8,'steel','北阳台 · 散热口')
 round(x+95,c,1956,43,584,'steel').name='北阳台 · 排气管'
 for(const [dz,key] of [[-103,'steel'],[0,'chrome'],[103,'gas']]){
  round(x+98,c+dz,1300,16,50,'brass')
  const curve=[[98,1302],[98,1155],[44,1108],[12,1130]].map(([a,b])=>new T.Vector3(a/1000,b/1000,0))
  add(new T.TubeGeometry(new T.CatmullRomCurve3(curve),14,.011,8,false),key,x,0,c+dz,'北阳台 · 设备接管')
 }
 for(const u of [4770,5620]){
  box(u,115,92,92,0,4,'coal','北阳台 · 地漏')
  for(let k=0;k<6;k++)box(u+6,123+k*14,80,5,4,1,'steel')
 }
 box(4270,0,150,150,0,2540,'bath','北阳台 · 排水竖井')
 block(4270,0,150,150)
}

export function vanity(api,x,z,w,n){
 const {box,tap,block}=api
 const name=n===2?'主卫':'客卫'
 block(x,z,w,510)
 box(x,z,w,26,185,536,'coal','悬空浴室柜')
 for(const l of [x,x+w-21])box(l,z+26,21,466,185,536,'vanity')
 box(x+21,z+26,w-42,460,185,197,'coal')
 for(let j=0;j<2;j++)box(x+22+j*(w/2-21),z+485,w/2-23,10,185,195,'vanity',name+' · 下抽屉')
 box(x+21,z+26,w-42,466,382,18,'vanity',name+' · 开放格')
 box(x,z,w,500,705,28,'white',name+' · 台盆底板')
 const holes=[]
 for(let i=0;i<n;i++){
  const a=n===2?580:615,c=(i+.5)*w/n
  holes.push([c-a/2,110,a,330,155,'basin'])
  tap(x+c,z+63,906)
 }
 counter(api,x,z,w,510,906,173,'white',name+' · 台盆',holes)
 const l=x+65,width=w-130
 box(l,z,width,111,1110,1100,'coal',name+' · 镜柜')
 box(l+10,z+111,width-20,14,1110,182,'black',name+' · 镜下黑框')
 box(l+12,z+67,width-24,33,1104,6,'light',name+' · 柜底灯')
 const wash=api.add(new T.PlaneGeometry(w/1000,.204),'wash',x+w/2,1008,z+11,name+' · 镜下暖光')
 wash.castShadow=wash.receiveShadow=false
 for(const side of [l+6,l+width-18])box(side,z+111,12,16,1292,911,'light',name+' · 镜灯')
 box(l+18,z+111,width-36,16,1292,911,'mirror',name+' · 镜面')
 for(let i=1;i<n+1;i++)box(l+18+(width-36)*i/(n+1),z+127,3,3,1292,911,'shadow',name+' · 镜门分缝')
}

export function handShower({round,add},x,z){
 round(x-55,z,1450,13,110,'chrome','x')
 round(x-110,z,1310,13,187,'chrome')
 round(x-110,z,1524,50,25,'chrome','x').name='手持花洒'
 round(x-124,z,1524,43,4,'gray','x')
 const path=[[0,933,48],[-64,568,63],[-118,517,0],[-147,650,-22],[-110,1310,0]]
  .map(([u,y,v])=>new T.Vector3(u/1000,y/1000,v/1000))
 add(new T.TubeGeometry(new T.CatmullRomCurve3(path),32,.007,8,false),'steel',x,0,z,'手持花洒软管')
}
