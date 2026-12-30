import {windowStyles,balconyPanels,southRail} from './data.js'

// run 的前两项沿墙递增，后两项沿墙厚递增。朝向室内的一侧放压条、执手和护栏。
export function glazing({run,rect,block},p,q,y,top,mid,name){
 const frame=(l,r,k,h,depth=0,thick=64,finish='coal',part='窗框')=>
  run(l,r,k,h,finish,mid+depth-thick/2,mid+depth+thick/2,name+' · '+part)
 const surround=(l,r,b,t,w,offset,d,material='coal')=>{
  for(const a of [l,r-w])frame(a,a+w,b,t-b,offset,d,material)
  for(const k of [b,t-w])frame(l+w,r-w,k,w,offset,d,material)
 }
 if(name==='南阳台'){
  surround(p,q,0,top,36,0,136)
  for(const u of [-33,33])frame(p+36,q-36,36,10,u,14,'steel','地轨')
  for(const [l,r,track] of balconyPanels(q-p)){
   const a=p+l,b=p+r,inner=track<0,x=inner?a+28:b-28
   surround(a,b,46,top-38,54,track,50,inner?'coal':'aluminium')
   frame(a+54,b-54,100,top-192,track,10,'glass','玻璃门扇')
   frame(x-13,x+13,902,176,track-29,9,'steel','锁座')
   if(inner){
    frame(x-10,x+10,973,28,track-61,58,'chrome','执手座')
    frame(x-10,x+10,867,135,track-94,22,'chrome','执手')
   }
   frame(x-15,x+15,912,135,track+26,4,'sill','外拉手')
   frame(x-10,x+10,924,111,track+29,3,'gray','暗槽')
   block(...rect(a,b,mid+track-25,mid+track+25),false)
  }
  return
 }
 const {split,upper,bar}=windowStyles[name]
 const east=name==='主卫窗'||name==='儿童房东侧窗'
 const face=bar||east?-1:1
 surround(p,q,y+35,top,53,0,84)
 const m=split?p+Math.round((q-p)*split):0
 if(m)frame(m-30,m+30,y+88,top-y-141,0,76,'coal','中梃')
 // 北侧双窗的玻璃在同一平面，共用一个贯穿洞口的玻璃网格，分格由窗框遮挡。
 if(split&&!bar)run(p,q,y,top-y,'glass',mid-5,mid+5,name)
 const panes=m?[[p+53,m-30],[m+30,q-53]]:[[p+53,q-53]]
 for(const [i,[l,r]] of panes.entries()){
  const opens=upper===undefined||i===upper
  const pane=(b,t,casement)=>{
   const w=casement?41:0
   if(casement){
    surround(l,r,b,t,w,face*12,78)
    const onLeft=east||i===1,x=onLeft?l+24:r-24
    const k=bar?b+167:b+(t-b)*.4
    frame(x-12,x+12,k,80,face*56,12,'black','执手座')
    frame(x-10,x+10,k+27,23,face*77,37,'black','执手座')
    frame(x-9,x+9,k-68,120,face*98,19,'coal','窗执手')
   }
   const key=east||name==='客卫窗'?'frost':'glass'
   if(!split||bar)frame(l+w,r-w,b+w,t-b-2*w,w?face*12:0,10,key,'玻璃')
  }
  if(bar&&opens){
   frame(l,r,y+bar-33,66)
   pane(y+88,y+bar-33,false)
   pane(y+bar+33,top-53,true)
  }else pane(y+88,top-53,opens)
 }
 if(bar){
  frame(p+11,q-11,y+bar-17,34,face*84,42,'coal','防护横杆')
  for(const l of [p+10,q-46])frame(l,l+36,y+bar-25,50,face*63,56,'coal','护栏座')
 }
}

// 精装门按平面图开向展示，双盆 B 改动区域由各自的交互门接管。
export function openLeaf({box,round,block},name,a,b,p,q){
 const glass=name==='北阳台'||name==='厨房'
 const length=q-p-70
 // 局部坐标沿已打开的门扇，起点为铰链，正法向朝执手。
 const pivot={
  '次卧':[a,p+35,-1,0,0,1], '客卫':[b,q-35,1,0,0,-1],
  '北阳台':[p+35,b,0,1,1,0], '厨房':[p+35,a,0,-1,1,0],
  '主卫':[q-35,a,0,-1,-1,0], '衣帽间':[q-35,a,0,-1,-1,0]
 }[name]
 if(!pivot)return
 const [x,z,dx,dz,nx,nz]=pivot
 function rect(u,v,w,d){
  let ax=x+dx*u+nx*v,az=z+dz*u+nz*v,wx=dx*w+nx*d,wz=dz*w+nz*d
  return [Math.min(ax,ax+wx),Math.min(az,az+wz),Math.abs(wx),Math.abs(wz)]
 }
 function part(u,v,w,d,y,h,key,label){
  box(...rect(u,v,w,d),y,h,key,name+' · '+label)
 }
 const height=name==='次卧'?2198:glass?2156:2136
 if(glass){
  for(const u of [0,length-45])part(u,-19,45,38,12,height,'coal','玻璃门框')
  for(const y of [12,height-33])part(45,-19,length-90,38,y,45,'coal','玻璃门框')
  part(45,-5,length-90,10,57,height-90,'glass','玻璃门扇')
 }else part(0,-19,length,38,12,height,'pearl','内开门')
 for(const k of [220,1050,1850])round(x,z,k,12,104,'black').name=name+' · 合页'
 const lock=length-(glass?25:55)
 part(lock-17,18,34,48,966,36,'coal','锁座')
 part(lock-115,64,132,22,974,20,'black','把手')
 block(...rect(0,-19,length,38),false)
}

export function balcony({box,round,block}){
 const {curb,posts,drain:[x,z]}=southRail
 for(const [l,t,w,d] of [[0,11050-curb,4050,curb],[0,9800,curb,1250-curb],[4050-curb,9800,curb,1250-curb]]){
  box(l,t,w,d,0,128,'edgeStone','阳台 · 挡水台')
  box(l,t,w,d,128,22,'sill','阳台 · 石材压顶')
  block(l,t,w,d,false)
 }
 for(const l of posts)box(l-19,11005,38,40,150,994,'bronze','阳台 · 金属立柱')
 for(let i=1;i<posts.length;i++)box(posts[i-1]+20,11019,posts[i]-posts[i-1]-40,12,163,980,'glass','阳台 · 正面玻璃')
 box(0,11001,4050,48,1144,41,'bronze','阳台 · 栏杆扶手')
 for(const l of [26,4024]){
  box(l-6,9840,12,1165,163,980,'glass','阳台 · 侧玻璃')
  box(l-24,9800,48,1201,1144,41,'bronze','阳台 · 栏杆扶手')
  box(l-19,9800,38,40,150,994,'bronze','阳台 · 金属立柱')
 }
 for(const [u,w] of [[0,760],[3570,480]]){
  box(u,9800,w,38,0,2590,'aluminium','阳台 · 外墙包板')
  for(const end of [u,u+w-60])box(end,9838,60,105,0,2590,'aluminium','阳台 · 收边柱')
  block(u,9800,w,143,false)
 }
 box(245,9838,285,6,665,360,'steel','阳台 · 检修口')
 box(256,9844,263,4,676,338,'aluminium','阳台 · 检修盖')
 box(x-48,z-48,96,96,1,4,'steel','阳台 · 地漏')
 for(let j=-3;j<=3;j++)box(x-36,z+j*11,72,5,5,1,'coal')
 round(x,z-120,0,38,6,'coal').name='阳台 · 排水口'
 round(x,z-120,6,29,2,'black')
}
