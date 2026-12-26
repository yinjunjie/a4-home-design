import * as T from 'three'

// 仅使用视频中街景的层次、色调和相对高度。楼栋按固定种子生成，不含真实位置。
export function outlook(){
 const scene=new T.Group()
 scene.name='窗外 · 示意街景'
 let seed=7315
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sky=new T.Mesh(new T.SphereGeometry(124,48,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec3 p;
   float hash(vec2 p){return fract(sin(dot(p,vec2(77.13,13.87)))*4375.21);}
   float noise(vec2 v){
    vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
   }
   void main(){
    vec3 ray=normalize(p);float h=ray.y;
    vec2 uv=ray.xz/(.32+max(h,0.))*3.;
    float cloud=.58*noise(uv)+.3*noise(uv*2.4)+.12*noise(uv*5.);
    vec3 tint=mix(vec3(.96,.975,.99),vec3(.68,.75,.82),smoothstep(.0,.8,h));
    gl_FragColor=vec4(tint+(.5-cloud)*.13,1.);
   }`
 }))
 sky.renderOrder=-10
 scene.add(sky)
 const block=new T.BoxGeometry(),tile=new T.PlaneGeometry()
 const ground=new T.Mesh(tile,new T.MeshBasicMaterial({color:0x95a592}))
 ground.rotation.x=-Math.PI/2;ground.scale.set(206,206,1);ground.position.y=-20
 scene.add(ground)

 function facade(cols,rows,high){
  const c=document.createElement('canvas');c.width=cols*32;c.height=rows*34
  const g=c.getContext('2d')
  g.fillStyle=high?'#e2e2de':'#e9e2d8';g.fillRect(0,0,c.width,c.height)
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const x=i*32,y=j*34
   g.fillStyle=high?'#b7babd':'#c1b7ac';g.fillRect(x,y+31,32,3)
   g.fillStyle=['#8b9aa3','#a1adb3','#c2cbd0','#808e95'][Math.floor(rand()*4)]
   g.fillRect(x+4,y+5,high?26:21,high?24:19)
   g.fillStyle='#ffffff69';g.fillRect(x+14,y+5,1,20)
   if(high&&i%4===0)g.fillRect(x,y,4,34)
  }
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
 }
 function roofTiles(){
  const c=document.createElement('canvas');c.width=512;c.height=160
  const ctx=c.getContext('2d')
  for(let i=0;i<64;i++)for(let j=0;j<14;j++){
   const y=j*12,x=i*8
   ctx.fillStyle='hsl(15,8%,'+(81+rand()*13)+'%)'
   ctx.fillRect(x,y,8,12)
   ctx.fillStyle='#37170861';ctx.fillRect(x,y+11,8,1);ctx.fillRect(x,y,2,11)
   ctx.fillStyle='#ffffff51';ctx.fillRect(x+3,y,1,11)
  }
  const texture=new T.CanvasTexture(c)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  return texture
 }
 function instances(name,geometry,items,map=null){
  const geo=geometry.clone(),n=geo.attributes.normal
  const m=new T.InstancedMesh(geo,new T.MeshBasicMaterial({map,vertexColors:!!n}),items.length)
  // 预烘焙朝向明暗，室内的灯光和阴影贴图不参与远景绘制。
  if(n){
   const rgb=[]
   for(let i=0;i<n.count;i++){
    const value=items===trees?.69+.42*n.getY(i)+.18*(rand()-.5):.74+.23*n.getY(i)+.17*n.getX(i)-.1*n.getZ(i)
    rgb.push(value,value,value)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  }
  m.name=name
  const t=new T.Object3D()
  items.forEach(([x,y,z,w,h,d,yaw,pitch,color],i)=>{
   t.position.set(x,y,z);t.scale.set(w,h,d);t.rotation.set(pitch,yaw,0,'YXZ')
   t.updateMatrix();m.setMatrixAt(i,t.matrix);m.setColorAt(i,new T.Color(color))
  })
  scene.add(m)
 }
 const towers=[],homes=[],roofs=[],trees=[],lines=[],gables=[]
 for(let ring=0;ring<2;ring++){
  const count=ring?28:17
  for(let i=0;i<count;i++){
   const angle=(i+.28)*2*Math.PI/count+.14*ring,radius=ring?97:62+rand()*7
   const height=26+rand()*25+ring*7,x=Math.sin(angle)*radius,z=Math.cos(angle)*radius
   const tone=[0xc9dbeb,0xe3c2b3,0xe4e7eb,0xedbda7][i%4]
   const width=8+rand()*5,yaw=angle+.42
   towers.push([x,height/2-20,z,width,height,10,yaw,0,tone])
   lines.push([x,height-20,z,width+.4,.6,10.3,yaw,0,0xc1c6c9])
   lines.push([x,height-19,z,width*.67,1.7,7,yaw,0,0xb1bdc4])
  }
 }
 // 低层屋顶在视平线下方，近处保留树冠和楼间空隙。
 for(const side of [-1,1])for(let row=0;row<2;row++)for(let i=-3;i<=3;i++){
  const x=i*17+row*6,z=side*(row*19+25)+6,h=10.5+rand()*2,base=h-20
  const color=[0xbe8073,0xc78d7e,0xad7066][(i+3+row)%3]
  homes.push([x,h/2-20,z,15,h,8,0,0,0xf5e5d8])
  for(const sign of [-1,1]){
   roofs.push([x,base+.93,z+sign*2.12,15.6,.18,4.68,0,sign*.418,color])
   gables.push([x+sign*7.48,base,z,.15,1.88,4,0,0,0xe5d6ce])
  }
  lines.push([x,base+1.92,z,15.7,.18,.22,0,0,0x814e44])
 }
 for(let i=0;i<148;i++){
  const a=rand()*Math.PI*2,r=13+rand()*44,x=2+Math.cos(a)*r,z=6+Math.sin(a)*r
  if([25,44].some(v=>Math.abs(Math.abs(z-6)-v)<5))continue
  const h=-15+rand()*5
  for(let j=0;j<5;j++)trees.push([x+rand()*3,h+rand()*2,z+rand()*3,1.7+rand(),1.6+rand(),1.9+rand(),a,0,
   [0x78905d,0x597755,0x789566,0x89a165][Math.floor(rand()*4)]])
 }
 for(const side of [-1,1])for(let j=0;j<70;j++){
  const x=rand()*80-40,z=side*(34+rand()*4)+6,h=-9.1+rand()*3.3
  for(let k=0;k<5;k++)trees.push([x+rand()*4,h+rand()*2,z+rand()*2,1.5,1.2+rand(),1.65,x,0,[0x719858,0x80a955,0x527958,0x97a966][k%4]])
 }
 const end=new T.BufferGeometry()
 end.setAttribute('position',new T.Float32BufferAttribute([0,0,-1,0,1,0,0,0,1,0,0,1,0,1,0,0,0,-1],3))
 instances('远景 · 高层',block,towers,facade(6,18,true))
 instances('近景 · 住宅',block,homes,facade(9,5,false))
 instances('近景 · 坡屋顶',block,roofs,roofTiles())
 instances('近景 · 山墙',end,gables)
 instances('屋脊与檐口',block,lines)
 instances('树冠',new T.IcosahedronGeometry(1,1),trees)
 return scene
}
