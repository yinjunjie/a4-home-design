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
 let wood=kind==='oak',bath=kind==='bath',s=kind==='terrace'||kind==='backsplash'?512:1024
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
  else if(kind==='terrace'){
   const u=x+Math.floor(x/256)*315,v=y+Math.floor(y/256)*515
   d=15*(n(u/61,v/57)-.5)+14*(n(u/15,v/15)-.5)+14*(n(u/3,v/3)-.5)+17*(rand()-.5)
   if(x%256===0||y%256===0)d-=30
   col=[176,174,170]
  }else if(kind==='marble'||kind==='backsplash'){
   let s=x+y*.68+96*n(x/240,y/189)+30*n(x/70,y/43)+11*n(x/19,y/16)+5*n(x/4,y/4)
   let r=Math.abs((s+1460)%521-260)
   const branch=Math.abs(r-72*n(x/115,y/93)-11*n(x/13,y/16))
   const main=31+63*n(x/123,y/90)
   d=6*(n(x/80,y/92)-.5)+3*(rand()-.5)-(main*Math.exp(-r/7)+27*Math.exp(-r/34))*(.3+n(x/111,y/160))
     -47*Math.exp(-branch/3)*n(x/75,y/77)
   if(kind==='backsplash')d*=.5
   col=[240,239,237]
  }else if(wood){
   let board=Math.floor(y/64),u=(x+Math.floor(542*n(board,28)))%512
   let v=y+5*n(x/97,y/54)+2*n(x/29,y/18)
   d=12*n(x/89,v/2)+9*n(x/162,v/7)+9*rand()-15+13*(n(board,Math.floor((x+Math.floor(542*n(board,28)))/512))-.5)
   if(y%64<1||u<1)d-=14
   col=[189,162,147]
  }else{
   let u=x+Math.floor(x/256)*627,v=y+Math.floor(y/(bath?128:256))*729
   let a=n(u/110,v/94)*.52+n(u/37,v/47)*.25+n(u/17,v/13)*.13+n(u/5,v/8)*.07+n(u/2,v/3)*.03
   let t=Math.abs(n((u*.65+v*.77)/154,a*1.8+(v-u)/260)-.53)
   const streak=Math.abs(n((u*.8+v*.72)/83,a*.6+(u-v)/397)-.48)
   d=(a-.5)*(bath?52:62)+rand()*9-4+(bath?6:58)*Math.exp(-t*222)+8*Math.exp(-t*30)
   if(!bath)d+=31*Math.exp(-streak*318)+6*(n(u/3,v/3)-.5)
   if(y%(bath?128:256)<1||x%256<1)d-=34
   col=bath?[163,161,158]:[149,135,125]
  }
  for(let k=0;k<3;k++)img.data[i+k]=col[k]+d
  img.data[i+3]=255
 }
 ctx.putImageData(img,0,0)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
export const maps={terrace:1600,backsplash:1530,wcOak:1060,maple:1250,stone:3200,bath:2400,oak:2880,marble:2630,wcStone:2400}
export const mats={}
for(let [name,color] of Object.entries({
 wcOak:0xffffff,maple:0xffffff,gypsum:0xffffff,indigo:0x34556a,sage:0x9fb6aa,clay:0xc47449,paper:0xfff7e7,plaster:0xe5e0d6,ivory:0xf6f4ef,ash:0xafa195,oat:0xc5bbae,trim:0x78675b,wood:0x927967,shadow:0x4d4843,
 steel:0x9c9a94,brass:0xb7a083,coal:0x302f2e,black:0x1c2024,screen:0x333c40,sill:0xd6d1c6,
 cabinetWhite:0xffffff,white:0xfdfbf5,door:0x8f8174,gray:0x76767a,quartz:0xf3f0e9,kitchen:0xbbbcc0,taupe:0xb8b2a8,
 wash:0xffffff,track:0xffffff,terrace:0xffffff,edgeStone:0x797777,bronze:0xb3957a,aluminium:0x9c9d9f,gas:0xdea540,
 backsplash:0xffffff,counter:0x535459,graphite:0x23272b,vanity:0x45474a,frost:0xd9e1e6,
 basin:0xe1dfd9,chrome:0xbebebe,glass:0xaebcc5,mirror:0xa4aab0,light:0xffefce,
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
 if(['basin','white','counter','kitchen','marble'].includes(name))m.roughness=.27
 if(name==='graphite')m.roughness=.43
 if(name==='coal'||name==='black')m.roughness=.66
 if(name==='frost'){m.emissive.setHex(0xe2f2ff);m.emissiveIntensity=.43}
 if(['bronze','steel','chrome','brass','black'].includes(name)){m.roughness=.28;m.metalness=.35}
 if(name==='cove'){m.emissive.setHex(0xffd49b);m.emissiveIntensity=.62}
 if(name==='light'){m.emissive.setHex(0xffedcd);m.emissiveIntensity=1.4}
 if(name==='wash'){
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d')
  for(let i=0;i<128;i++){
   const t=i/127
   ctx.fillStyle='rgba(255,207,135,'+(.25+.55*Math.exp(-3*t))+')'
   ctx.fillRect(0,i,128,1)
  }
  m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace
  m.emissive.setHex(0xffc582);m.emissiveIntensity=.46;m.roughness=1
  m.transparent=true;m.depthWrite=false
 }
 if(name==='track'){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#151516';ctx.fillRect(0,0,256,256)
  ctx.fillStyle='#ffefd9'
  for(let i=0;i<10;i++){
   ctx.beginPath();ctx.ellipse(12.8+i*25.6,128,6,68,0,0,2*Math.PI);ctx.fill()
  }
  m.map=m.emissiveMap=new T.CanvasTexture(canvas)
  m.map.colorSpace=T.SRGBColorSpace
  m.emissive.setHex(0xffefda)
 }
 if(name==='glass'){m.transparent=true;m.opacity=.11;m.depthWrite=false;m.roughness=.18}
 m.name=name
}
