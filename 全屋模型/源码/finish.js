import * as T from 'three'
let seed=35941
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const noise=Array.from({length:65536},rand)
function n(x,y){
 let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
 a*=a*(3-2*a);b*=b*(3-2*b)
 const get=(u,v)=>noise[(u&255)+256*(v&255)]
 return ((1-a)*get(i,j)+a*get(i+1,j))*(1-b)+((1-a)*get(i,j+1)+a*get(i+1,j+1))*b
}
function texture(kind){
 let wood=kind==='oak',bath=kind==='bath',s=1024
 let c=document.createElement('canvas');c.width=c.height=s
 let ctx=c.getContext('2d'),img=ctx.createImageData(s,s)
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){
  let i=(y*s+x)*4,col,d
  if(kind==='wcOak'){
   // 按浅米色木样模拟疏密不一的年轮与细木孔，保留盆柜抽面的横向排纹。
   const u=x+34*n(x/152,y/325)+5*n(x/52,y/184)+.8*n(x/8,y/35)
   const ring=u/10+2*n(u/52,y/273)
   col=[218,197,177]
   d=16*(n(u/57,y/400)-.5)+12*(n(u/3,y/105)-.5)+15*(rand()-.5)
     -(8+28*n(u/13,y/38))*Math.pow(Math.abs(Math.cos(ring)),20)
     +9*n(u/12,y/130)-5*n(u/1.6,y/9)
  }else if(kind==='wcStone'){
   // 暖米色石纹，浅色细缝。与主卫原有的灰砖使用独立材质。
   const u=x+Math.floor(x/512)*109,v=y+Math.floor(y/256)*329
   const vein=v-.46*u+40*n(u/180,v/140)+10*n(u/38,v/45)+3*n(u/7,v/6)
   const r=Math.abs((vein+1200)%235-117)
   col=[218,193,167]
   d=18*(n(u/106,v/103)-.5)+8*(n(u/21,v/16)-.5)+11*(n(u/4,v/3)-.5)+8*(rand()-.5)
     +(16*Math.exp(-r/1.35)+4*Math.exp(-r/11))*n(u/98,v/72)
   if(y%256===0||x%512===0)d-=16
  }else if(kind==='maple'){col=[223,184,139];d=14*n(x/133,y/4)+8*n(x/112,y/11)+6*rand()-14}
  else if(kind==='marble'){
   let s=x-y*.62+56*n(x/240,y/189)+24*n(x/70,y/43)+9*n(x/19,y/16)+3*n(x/4,y/4)
   let r=Math.abs((s+1400)%355-176)
   d=6*(n(x/80,y/92)-.5)+3*(rand()-.5)-(62*Math.exp(-r/4)+18*Math.exp(-r/24))*(.23+n(x/111,y/160))
   col=[239,235,230]
  }else if(wood){
   let board=Math.floor(y/64),u=(x+Math.floor(542*n(board,28)))%512
   let v=y+5*n(x/97,y/54)+2*n(x/29,y/18)
   d=17*n(x/89,v/2)+12*n(x/162,v/7)+10*rand()-22+24*(n(board,Math.floor((x+Math.floor(542*n(board,28)))/512))-.5)
   if(y%64<1||u<1)d-=36
   col=[199,163,131]
  }else{
   let u=x+Math.floor(x/256)*627,v=y+Math.floor(y/(bath?128:256))*729
   let a=n(u/110,v/94)*.52+n(u/37,v/47)*.25+n(u/17,v/13)*.13+n(u/5,v/8)*.07+n(u/2,v/3)*.03
   let t=Math.abs(n((u*.65+v*.77)/154,a*1.8+(v-u)/260)-.53)
   d=(a-.5)*(bath?45:53)+rand()*8-4+(bath?6:51)*Math.exp(-t*215)+6*Math.exp(-t*26)
   if(y%(bath?128:256)<1||x%256<1)d-=34
   col=bath?[165,161,154]:[159,147,138]
  }
  for(let k=0;k<3;k++)img.data[i+k]=col[k]+d
  img.data[i+3]=255
 }
 ctx.putImageData(img,0,0)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
export const maps={wcOak:1060,maple:1250,stone:3200,bath:2400,oak:2880,marble:2630,wcStone:2400}
export const mats={}
for(let [name,color] of Object.entries({
 wcOak:0xffffff,maple:0xffffff,gypsum:0xffffff,indigo:0x34556a,sage:0x9fb6aa,clay:0xc47449,paper:0xfff7e7,plaster:0xe5e0d6,ivory:0xf6f4ef,ash:0xafa195,oat:0xc5bbae,trim:0x78675b,wood:0x927967,shadow:0x4d4843,
 steel:0x9c9a94,brass:0xb7a083,coal:0x302f2e,black:0x1c2024,screen:0x333c40,sill:0xd6d1c6,
 white:0xfdfbf5,door:0x8f8174,gray:0x76767a,quartz:0xf3f0e9,kitchen:0xd3d1c9,taupe:0xb8b2a8,
 basin:0xe1dfd9,chrome:0xbebebe,glass:0x96c1c4,mirror:0xb7c6c8,light:0xffefce,
 marble:0xffffff,cove:0xffefcf,veneer:0xb3997b,entry:0x544036,pearl:0xd5d2ca,cap:0x514e48,base:0xb2a99a,stone:0xffffff,bath:0xffffff,oak:0xffffff,
 wcStone:0xffffff,wcMetal:0xb29c82,wcButton:0xc1ab90,wcTop:0xead5bc,wcCeiling:0xebd6c1,wcMirror:0xffffff
})){
 const m=mats[name]=new T.MeshStandardMaterial({color,roughness:.78,metalness:0})
 if(maps[name]){m.map=texture(name);m.roughness=name==='wcOak'?.69:name==='oak'?.55:.32}
 if(name==='wcStone')m.roughness=.72
 if(name==='wcMetal'||name==='wcButton'){m.roughness=.34;m.metalness=.39}
 if(name==='wcButton'){
  // 双档按钮的深色边缘表现面板上的圆形分缝。
  const c=document.createElement('canvas');c.width=c.height=256
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(128,128,0,128,128,128)
  g.addColorStop(0,'#fff');g.addColorStop(.93,'#f6f6f6');g.addColorStop(.96,'#5d534a')
  ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
  m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace
 }
 if(name==='wcMirror'){
  // 镜面用暖灰渐变模拟顶灯反光，网页和离线 GLB 共用。
  const c=document.createElement('canvas');c.width=128;c.height=256
  const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,256)
  for(const [t,tint] of [[0,'#ead7bd'],[.22,'#a4907c'],[.24,'#b6a591'],[1,'#d7c6ad']])g.addColorStop(t,tint)
  ctx.fillStyle=g;ctx.fillRect(0,0,128,256)
  m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.roughness=.27
 }
 if(['steel','chrome','brass','black'].includes(name)){m.roughness=.28;m.metalness=.35}
 if(name==='cove'){m.emissive.setHex(0xffd49b);m.emissiveIntensity=.62}
 if(name==='light'){m.emissive.setHex(0xffedcd);m.emissiveIntensity=1.4}
 if(name==='glass'){m.transparent=true;m.opacity=.19;m.depthWrite=false;m.roughness=.18}
 m.name=name
}
