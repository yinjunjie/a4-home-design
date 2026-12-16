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
  if(wood){
   let board=Math.floor(y/64),u=(x+Math.floor(542*n(board,28)))%512
   let v=y+5*n(x/97,y/54)+2*n(x/29,y/18)
   d=17*n(x/89,v/2)+12*n(x/162,v/7)+10*rand()-22+24*(n(board,Math.floor((x+Math.floor(542*n(board,28)))/512))-.5)
   if(y%64<1||u<1)d-=36
   col=[199,163,131]
  }else{
   let u=x+Math.floor(x/256)*627,v=y+Math.floor(y/(bath?128:256))*729
   let a=n(u/110,v/94)*.52+n(u/37,v/47)*.25+n(u/17,v/13)*.13+n(u/5,v/8)*.07+n(u/2,v/3)*.03
   let t=Math.abs(n((u*.65+v*.77)/154,a*1.8+(v-u)/260)-.53)
   d=(a-.5)*(bath?45:64)+rand()*6-3+(bath?6:32)*Math.exp(-t*90)+10*Math.exp(-t*18)
   if(y%(bath?128:256)<1||x%256<1)d-=34
   col=bath?[165,161,154]:[181,173,165]
  }
  for(let k=0;k<3;k++)img.data[i+k]=col[k]+d
  img.data[i+3]=255
 }
 ctx.putImageData(img,0,0)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
export const maps={stone:3200,bath:2400,oak:2880}
export const mats={}
for(let [name,color] of Object.entries({
 plaster:0xe5e0d6,ivory:0xf6f4ef,ash:0xafa195,oat:0xc5bbae,trim:0x78675b,wood:0x927967,shadow:0x4d4843,
 steel:0x9c9a94,brass:0xb7a083,coal:0x302f2e,black:0x1c2024,screen:0x333c40,sill:0xd6d1c6,
 white:0xfdfbf5,door:0x8f8174,gray:0x76767a,quartz:0xf3f0e9,kitchen:0xd3d1c9,taupe:0xb8b2a8,
 basin:0xe1dfd9,chrome:0xbebebe,glass:0x96c1c4,mirror:0xb7c6c8,light:0xffefce,
 cap:0x514e48,base:0xb2a99a,stone:0xffffff,bath:0xffffff,oak:0xffffff
})){
 const m=mats[name]=new T.MeshStandardMaterial({color,roughness:.78,metalness:0})
 if(maps[name]){m.map=texture(name);m.roughness=name==='oak'?.55:.32}
 if(['steel','chrome','brass','black'].includes(name)){m.roughness=.28;m.metalness=.35}
 if(name==='light'){m.emissive.setHex(0xffedcd);m.emissiveIntensity=1.4}
 if(name==='glass'){m.transparent=true;m.opacity=.19;m.depthWrite=false;m.roughness=.18}
 m.name=name
}
