import * as T from 'three'

// 三个全屋方案沿用初版的低对比度远景，仅在室内漫游时显示。
export function outlook(){
 const outside=new T.Group()
 const sky=new T.Mesh(new T.SphereGeometry(80,48,24),new T.ShaderMaterial({side:T.BackSide,
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;void main(){float h=normalize(p).y; vec3 c=mix(vec3(.80,.85,.84),vec3(.47,.72,.92),smoothstep(.0,.6,h));gl_FragColor=vec4(mix(vec3(.63,.72,.60),c,smoothstep(-.45,.0,h)),1.);}'
 }))
 outside.add(sky)
 // 仅用于判断室内视野的示意天际线，无实景定位数据。
 function tower(color,glass){
  let c=document.createElement('canvas');c.width=256;c.height=1024
  let g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,256,1024)
  for(let j=0;j<32;j++)for(let i=0;i<8;i++){
   g.fillStyle=(i+j*11)%7===1?'#ced5d4':glass
   g.fillRect(i*32+4,j*32+6,23,22)
   g.fillStyle='#ffffff55';g.fillRect(i*32+15,j*32+6,1,22)
  }
  let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map:t})
 }
 const facades=[tower('#d2c6b8','#9aa9a9'),tower('#e1dbd3','#9daeb6'),tower('#d2d9da','#abbdc3')]
 for(let i=0;i<45;i++){
  let angle=i*2.4,r=33+i%5*6,h=31+Math.sin(i*18)*7
  let b=new T.Mesh(new T.BoxGeometry(7,h,7),facades[i%3])
  b.position.set(Math.cos(angle)*r,-31+h/2,Math.sin(angle)*r);outside.add(b)
 }
 let park=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshBasicMaterial({color:0x9eaf8a}))
 park.rotation.x=-Math.PI/2;park.position.y=-15;outside.add(park)
 for(let i=0;i<102;i++){
  let t=i*2.4,r=17+i%7*2
  let m=new T.Mesh(new T.IcosahedronGeometry(2+i%5*.46,1),new T.MeshBasicMaterial({color:[0x879f77,0x738e67,0x99b088][i%3]}))
  m.position.set(2+Math.cos(t)*r,-11+i%4,5+Math.sin(t)*r);outside.add(m)
 }
 return outside
}
