import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import plan from './furniture.json' with {type:'json'}

// 160 mm 无缝皮纹。用相邻颗粒的距离差做浅沟，同时生成底色与切线空间法线。
function grain(){
 const n=512, count=48, height=new Float32Array(n*n)
 let seed=425
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const sites=Array.from({length:count*count},()=>[.08+.84*rand(),.08+.84*rand()])
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.85*Math.sin(y*Math.PI/8)+.6*rand())*count/n
  const v=(y+.65*Math.sin(x*Math.PI/16)+.6*rand())*count/n
  let a=9,b=9
  for(let t=Math.floor(v)-1;t<=Math.floor(v)+1;t++)for(let s=Math.floor(u)-1;s<=Math.floor(u)+1;s++){
   const p=sites[((t+count)%count)*count+(s+count)%count]
   const d=(s+p[0]-u)**2+(t+p[1]-v)**2
   if(d<a){b=a;a=d}else if(d<b)b=d
  }
  height[y*n+x]=1-Math.exp(-6*(Math.sqrt(b)-Math.sqrt(a)))+.14*rand()
 }
 function texture(normal){
  const c=document.createElement('canvas');c.width=c.height=n
  const ctx=c.getContext('2d'),im=ctx.createImageData(n,n)
  const at=(x,y)=>height[((y+n)%n)*n+(x+n)%n]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x,k=i*4
   if(normal){
    const dx=(at(x-1,y)-at(x+1,y))*.36,dy=(at(x,y+1)-at(x,y-1))*.36
    const f=127/Math.sqrt(1+dx*dx+dy*dy)
    im.data[k]=128+dx*f;im.data[k+1]=128+dy*f;im.data[k+2]=128+f
   }else im.data[k]=im.data[k+1]=im.data[k+2]=224+28*height[i]
   im.data[k+3]=255
  }
  ctx.putImageData(im,0,0)
  const map=new T.CanvasTexture(c)
  if(!normal)map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  return map
 }
 return new T.MeshStandardMaterial({name:'荔枝皮纹 · Latte',color:0xead7be,map:texture(false),normalMap:texture(true),roughness:.69})
}

// 两间卧室共用同一立面。柜体局部 +X 为正面，次卧转向南，门轴从东向西排列。
export function buildWardrobe({group,layers,block}){
 const leather=grain(),h=plan.wardrobeHeight
 const metal=new T.MeshStandardMaterial({name:'哑光香槟金',color:0xc6ab87,roughness:.38,metalness:.44})
 const side=new T.MeshStandardMaterial({name:'暖灰侧封板',color:0xc1ae98,roughness:.72})
 const base=new T.MeshStandardMaterial({name:'内退底座',color:0x63554b})
 const cube=new T.BoxGeometry(),skin=24
 function build(guest){
  const [x,z,dx,dz]=guest?plan.guestWardrobe:plan.wardrobe
  const w=guest?dx:dz,d=guest?dz:dx,pitch=w/4,leaf=pitch-4
  const name=guest?'次卧 · 西北角衣柜':'主卧 · 床尾衣柜'
  group(name)
  const cabinet=layers[name]
  cabinet.position.set((guest?x+w:x)/1000,0,z/1000)
  if(guest)cabinet.rotation.y=-Math.PI/2
  block(x,z,dx,dz)
  let root=cabinet
  function board(X,Y,Z,D,H,W,mat,label,r=0){
   const geo=r?new RoundedBoxGeometry(D/1000,H/1000,W/1000,2,r/1000):cube
   if(mat===leather){
    // 按实长铺纹，拉手与柜门的颗粒尺度一致。
    const {position:p,uv}=geo.attributes
    for(let i=0;i<p.count;i++)uv.setXY(i,(p.getZ(i)+Z/1000+p.getX(i)*.5)/.16,(p.getY(i)+Y/1000)/.16)
   }
   const m=new T.Mesh(geo,mat)
   m.name=label;m.castShadow=m.receiveShadow=true
   m.position.set((X+D/2)/1000,(Y+H/2)/1000,(Z+W/2)/1000)
   if(!r)m.scale.set(D/1000,H/1000,W/1000)
   root.add(m)
  }
  // 仅保留空壳，柜内分区待定。
  board(0,0,0,d-65,48,w,base,'衣柜 · 内退踢脚')
  board(0,48,0,12,h-48,w,side,'衣柜 · 背板')
  for(const y of [48,h-18])board(12,y,0,d-38,18,w,side,'衣柜 · 上下封板')
  for(const t of [0,w-18])board(12,66,t,d-38,h-84,18,side,'衣柜 · 侧封板')
  const pivots=[]
  for(let i=0;i<4;i++){
   const dir=i%2?-1:1,left=dir===1?0:-leaf
   root=new T.Group()
   root.name=(guest?'次卧':'主卧')+'衣柜门轴 '+(i+1)
   root.position.set(d/1000,0,(pitch*(i+i%2)+dir*2)/1000)
   cabinet.add(root);pivots.push(root)
   // 参考 Senzafine Cover，横缝与包覆拉手上下端齐平。
   board(-skin,50,left,19,h-54,leaf,metal,'衣柜 · 香槟金门框',1.5)
   for(const [y,top] of [[54,798],[802,988],[992,h-8]])
    board(-6,y,left+4,6,top-y,leaf-8,leather,'衣柜 · 荔枝纹门面',2.3)
   const grip=dir*(leaf-24)
   board(0,800,grip+dir*12-3,22,190,6,metal,'衣柜 · 拉手支座')
   board(20,800,grip-19,7,190,38,metal,'衣柜 · 拉手包边',1)
   board(21,802,grip-18,7,186,36,leather,'衣柜 · 皮纹拉手',2.5)
  }
  function apply(t){pivots.forEach((p,i)=>p.rotation.y=(i%2?-1:1)*85*Math.PI/180*t)}
  function blocks(X,Z,r){
   const front=(guest?Z-z:X-x)-d,across=guest?x+w-X:Z-z
   return pivots.some((p,i)=>{
    const offset=across-1000*p.position.z,c=Math.cos(p.rotation.y),s=Math.sin(p.rotation.y)
    const u=front*c-offset*s,v=(i%2?-1:1)*(front*s+offset*c)
    return Math.hypot(u-T.MathUtils.clamp(u,-skin,0),v-T.MathUtils.clamp(v,0,leaf))<r||
      Math.hypot(u-T.MathUtils.clamp(u,0,28),v-T.MathUtils.clamp(v,leaf-43,leaf-5))<r
   })
  }
  return {apply,blocks,pivots}
 }
 const main=build(false),guest=build(true)
 return {...main,guest,blocks:(...args)=>main.blocks(...args)||guest.blocks(...args)}
}
