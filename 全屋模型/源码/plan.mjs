// 由原始模型数据生成 01 精装现状。二维 x,y 对应三维 x,z，单位 mm。
import { writeFileSync } from 'node:fs'
import { walls, floors, spaces } from './data.js'

const out = []
const emit = s => out.push(s)
const ink = '#20353c', teal = '#126962', grey = '#556c73', fine = '#739094'
const paper = '#ffffff', fixture = '#f9fcfc'
const line = (d, color=grey, width=14, extra='') =>
  emit(`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" ${extra}/>`)
function rect(x,y,w,h,fill,stroke='none',width=0,extra='') {
  emit(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`)
}
function circle(x,y,r,fill=paper,stroke=grey,width=12) {
  emit(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`)
}
function label(x,y,value,size=185,fill=ink,weight=400,anchor='middle',extra='') {
  emit(`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" ${extra}>${value}</text>`)
}
function group(id,title,extra='') {
  emit(`<g id="${id}" inkscape:label="${title}" ${extra}><title>${title}</title>`)
}
const end = () => emit('</g>')
const layer = (id,title,extra='') => group(id,title,'inkscape:groupmode="layer" '+extra)
const at = (x,y,angle=0) => `transform="translate(${x} ${y}) rotate(${angle})"`
emit(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"
 width="310mm" height="326mm" viewBox="-5600 -2650 15500 16300" xml:lang="zh-CN"
 font-family="'Noto Sans CJK SC','Microsoft YaHei','PingFang SC','Source Han Sans SC',sans-serif" stroke-linejoin="round">
<title>A4 原始户型平面图 · 精装现状</title>
<desc>上北下南。每单位一毫米，原大打印 1:50。按 A4户型.jpg、A4户型图.png、实景及全屋模型整理。尺寸与面积未经现场复测，墙色不代表承重属性。</desc>
<defs>
  <pattern id="shaft-lines" width="84" height="84" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="84" height="84" fill="#e4ebea"/><path d="M0 0V84" stroke="#708588" stroke-width="20"/>
  </pattern>
</defs>`)

layer('paper','图纸背景')
rect(-5600,-2650,15500,16300,paper)
end()

// 公区仅提供方位参照。按宣传图近似定位，不纳入住宅尺寸。
layer('common','户外公区示意 · 待核')
group('stairs','公共楼梯')
const pale = '#b5c2c5'
rect(-3880,-240,2900,3970,'#f6f8f8')
line('M-3780 3670V-130H-1080V1990M-1050 3460V3690M-3770 4780V4970H-250V4860',pale,190)
line('M-3720 1350H-1140M-2500 1330V3400H-2360V1330ZM-3650 3680H-1100',pale,24)
for(let n=1;n<=7;n++) {
  const y=1350+n*285
  line(`M-3680 ${y}H-2500M-2360 ${y}H-1170`,pale,12)
}
line('M-3020 3170V665H-1800V1810M-1890 1650L-1800 1810L-1710 1650',fine,16)
label(-2420,1040,'楼梯',185,fine)
end()
group('lift','电梯及电梯厅')
line('M-970 -140H1320M520 -95V1900M-980 1900H-390M405 1900H520',pale,170)
rect(-750,120,1120,1570,'#f7f9f9',pale,26)
line('M-750 120L370 1690M-750 1690L370 120',pale,14)
rect(-480,730,580,330,'#f7f9f9')
label(-190,967,'电梯',180,fine)
line('M-3770 4820H-2750M-1040 4820H-2050M-1010 3630V2080M-3880 4860H-250',pale,23)
line('M-3770 3720Q-2750 3720 -2750 4820M-1040 3720Q-2050 3720 -2050 4820',pale,15,'stroke-dasharray="58 44"')
label(100,3040,'电梯厅',210,fine)
label(-2190,5500,'公区示意',165,fine)
end()
end()

layer('floors','房间地面')
const colors={stone:'#faf7f0',oak:'#f5ecdf',bath:'#e6f1ee'}
for(const [i,[x,y,r,b,room,material]] of floors.entries()) {
  rect(x,y,r-x,b-y,room===9?'#e6f1ee':colors[material],'none',0,
    `id="floor-${i}" inkscape:label="${room===2?'入户区':spaces[room].name}"`)
}
end()

// 洞口直接从墙中分段扣除，隐藏门窗图层后仍保留净空。
const openings = []
layer('walls','原始墙体 · 不区分承重属性')
for(const [i,[axis,a,b,start,stop,holes]] of walls.entries()) {
  const horizontal = axis==='x'
  group('wall-'+i,`墙 ${i+1} · 厚 ${b-a} mm`,`data-axis="${axis}"`)
  let pos=start
  function piece(to) {
    if(to<pos) throw Error('墙体洞口相交或越界')
    if(to===pos) return
    const xywh=horizontal?[pos,a,to-pos,b-a]:[a,pos,b-a,to-pos]
    rect(...xywh,ink,ink,2,`id="wall-${i}-from-${pos}"`)
  }
  for(const [p,q,sill,top,kind,name] of holes) {
    piece(p)
    openings.push({horizontal,a,b,p,q,sill,top,kind,name})
    pos=q
  }
  piece(stop)
  end()
}
end()
layer('shafts','管井 · 按模型估位')
for(const [i,box] of [[1550,2020,470,300],[3620,0,400,435],[7180,4040,740,350],[5960,0,820,410]].entries())
  rect(...box,'url(#shaft-lines)',ink,20,`id="shaft-${i}"`)
end()

layer('openings','门窗、门套及阳台栏杆')
for(const [i,{horizontal,a,b,p,q,sill,top,kind,name}] of openings.entries()) {
  const w=q-p, t=b-a
  group('opening-'+i,`${name} · ${kind}洞 ${w} × ${top-sill} mm（暂估）`,
    (horizontal?at(p,a):at(b,p,90))+` data-width-mm="${w}" data-sill-mm="${sill}" data-head-mm="${top}"`)
  if(kind==='窗') {
    rect(0,0,w,t,'#f4fbfc',grey,14)
    rect(0,t/2-37,w,74,'#c0d9db',ink,13)
    const count=w>2400?3:w>1100?2:1
    for(let j=0;j<=count;j++) rect(Math.max(0,Math.min(w-36,Math.round(w*j/count)-18)),t/2-54,36,108,ink)
  } else {
    rect(0,0,w,t,'#f1f1ea')
    for(const x of [0,w-35]) rect(x,-10,35,t+20,ink)
    if(name==='南阳台') {
      line(`M0 38H${w}M0 212H${w}`,fine,14)
      for(let j=0;j<3;j++) rect(Math.round(j*(w-35)/3),j===1?130:66,Math.ceil((w-35)/3)+35,52,'#c5dcde',ink,15)
    }
    if(name==='入户') {
      rect(35,25,w-70,64,'#e6d9c7',ink,18)
      line(`M${w-355} 25v64`,ink,16)
    }
  }
  end()
}
group('south-rail','南阳台栏杆')
line('M18 9800V11028H4032V9800',ink,46)
line('M75 9800V10970H3975V9800',fine,12)
for(const x of [18,1350,2700,4032]) rect(x-37,10989,74,72,ink)
end()
end()

layer('fixed','固定设施 · 位置与尺寸待复测')
const unit = (...box) => rect(...box,fixture,grey,15)
function sink(x,y,w,h) {
  rect(x,y,w,h,'#e5efef',grey,12,'rx="50"')
  circle(x+w/2,y+h*.60,20,grey,grey,5)
  rect(x+w/2-15,y-44,30,110,paper,grey,12,'rx="12"')
}
group('kitchen','厨房 · 地柜、水槽、灶具与电器高柜')
unit(1565,0,2040,565)
unit(1565,575,530,1430)
unit(3425,575,580,1050)
sink(2330,108,750,384)
unit(1610,785,445,775)
for(const y of [986,1368]){
  circle(1810,y,136)
  circle(1810,y,78,'none')
  line(`M1655 ${y}h310M1810 ${y-155}v310`,grey,13)
  circle(2005,y,19,grey)
}
unit(3415,1638,605,682)
line('M3415 1638L4020 2320M3415 2320L4020 1638',fine,12)
end()
group('fridges','厨房门旁 · 原位双冰箱柜（每组暂按 600 × 600 mm）')
for(let i=0;i<2;i++){
  // 厨房门洞右沿 3050，墙外沿 4270。两侧各留 10 mm，含 9 mm 半线宽。
  const x=3060+600*i
  group('fridge-'+i,'冰箱 '+(i?'B':'A'),at(x,2600))
  rect(0,0,600,600,'#d7e0e1',ink,18)
  line('M18 535H582M52 565H210',ink,18)
  label(300,327,'冰箱',157,ink,500)
  end()
}
end()
function wc(id,x,y,angle) {
  group(id,'坐便器',at(x,y,angle))
  emit(`<path d="M148 12H442A184 178 0 0 1 442 368H148Z" fill="${paper}" stroke="${grey}" stroke-width="15"/>
  <ellipse cx="395" cy="190" rx="164" ry="119" fill="#eef5f4" stroke="${fine}" stroke-width="12"/>`)
  rect(0,0,175,380,paper,grey,14,'rx="30"')
  circle(85,190,24)
  end()
}
wc('master-wc',5550,3270,0)
wc('guest-wc',6550,420,90)
group('master-vanity','主卫 · 双台盆')
unit(5580,2370,1480,500)
for(const x of [5660,6400]) sink(x,2480,580,330)
end()
group('guest-vanity','客卫 · 台盆',at(7920,1040,90))
unit(0,0,1050,500)
sink(217,110,615,330)
end()
function shower(id,d,x,y){
  group(id,'淋浴区')
  emit(`<path d="${d}" fill="#d5e7e7" stroke="${grey}" stroke-width="22"/>`)
  line(`M7900 ${y}H${x}`,grey,21)
  circle(x,y,110)
  circle(x,y,40,'#d5e7e7',fine)
  end()
}
shower('master-shower','M7915 4040H7080V2375H7915',7580,3274)
shower('guest-shower','M6790 0V580L7250 1010H7910V0',7550,460)
group('utility-sink','北阳台 · 家政池占位',at(4745,15,90))
unit(0,0,675,475)
sink(104,90,420,320)
end()
end()

// 在局部门轴坐标中，从 +x 方向转到 ±y 方向。门扇按门套内净宽示意。
layer('swings','门扇与开启范围 · 待复核')
const swing={
  // 轴在洞口末端、轴在墙厚末端、旋转方向
  '厨房':[false,false,-1], '主卧':[false,true,1], '次卧':[false,false,1],
  '衣帽间':[true,false,1], '主卫':[true,false,1], '客卫':[true,true,1], '北阳台':[false,true,1]
}
for(const [i,{horizontal,a,b,p,q,name}] of openings.entries()){
  if(!swing[name]) continue
  const [reverse,far,side]=swing[name]
  const along=reverse?q-35:p+35, across=far?b:a
  const w=q-p-70
  const [x,y]=horizontal?[along,across]:[across,along]
  group('swing-'+i,name+' · 开门示意',at(x,y,(horizontal?0:90)+(reverse?180:0))+` data-leaf-mm="${w}"`)
  line(`M${w} 0A${w} ${w} 0 0 ${side>0?1:0} 0 ${w*side}`,fine,13,'stroke-dasharray="58 36"')
  rect(-15,side>0?0:-w,38,w,name==='北阳台'?'#c3e0df':'#f6eee3',ink,14)
  line(`M22 ${(w-112)*side}h41v${-side*88}`,grey,16)
  end()
}
end()

layer('rooms','房间名称及图示面积')
function room(i,x,y,size=235,area=true){
  const {name,area:measure}=spaces[i]
  group('label-'+i,name+' · '+measure)
  label(x,y,name,size,ink,700)
  if(area) {
    const font=Math.min(185,size-15)
    label(x,y+Math.max(size+42,Math.ceil(font*1.48)),measure.replace('㎡','m²'),font,grey)
  }
  end()
}
room(0,1850,7670,260)
room(1,3710,4180,248,false)
room(3,2780,1110,201)
room(4,6100,7770,260)
room(5,6250,4980,220)
room(6,6560,3120,186)
room(7,-1950,7520,252)
room(8,6840,1365,195)
room(9,2025,10370,220)
room(10,5285,381,180)
room(11,4835,2260,165)
label(745,4310,'入户',174,teal,500)
emit(`<path d="M627 4470h236l-118 187Z" fill="${teal}"/>`)
end()

layer('dimensions','尺寸 · 原图推算净距（mm）')
// 水平尺寸的标注线在 y 处，竖向尺寸旋转为从下到上阅读。
// 外侧延长线在墙边留白。窄间距不标墙厚。
function dim(id,start,stop,offset,from,vertical=false) {
  const len=stop-start
  const delta=from==null?0:from-offset
  const ext=delta-Math.sign(delta)*60
  group('dim-'+id,`${id} · ${len} mm`,vertical?at(offset,stop,-90):at(start,offset))
  line(`M-85 0H${len+85}`,teal,10)
  for(const x of [0,len]){
    line(`M${x} ${Math.min(-90,ext)}V${Math.max(90,ext)}`,fine,9)
    line(`M${x-52} 62l104 -124`,teal,20)
  }
  label(len/2,-69,len,198,teal,600)
  end()
}
// 客卫由两块地面组成，外包尺寸取并集。
function bounds(i) {
  const blocks=floors.filter(f=>f[4]===i)
  return [Math.min(...blocks.map(f=>f[0])),Math.min(...blocks.map(f=>f[1])),
          Math.max(...blocks.map(f=>f[2])),Math.max(...blocks.map(f=>f[3]))]
}
function floorDim(n,vertical,offset,from){
  const [x,y,r,b]=bounds(n)
  dim(spaces[n].name+(vertical?'进深':'净宽'),vertical?y:x,vertical?b:r,offset,from,vertical)
}
floorDim(3,false,-810,-240)
floorDim(10,false,-810,-240)
floorDim(3,true,930,1320)
floorDim(7,true,-4470,-3890)
for(const i of [8,6,5,4]) floorDim(i,true,8810,8160)
floorDim(9,true,4760,4050)
for(const [i,edge] of [[7,9365],[9,11050],[4,9770]]) floorDim(i,false,11720,edge)
floorDim(0,false,8970)
floorDim(0,true,3620)
floorDim(1,false,4830)
floorDim(1,true,2530)
label(7480,5240,'净宽 2400',151,teal,600)
for(const [n,x,y] of [[6,6560,3620],[8,6840,1890]]) {
  const [left,,right]=bounds(n)
  label(x,y,'净宽 '+(right-left),158,teal,600)
}
label(5285,850,'进深 '+(bounds(10)[3]-bounds(10)[1]),150,teal,600)
dim('餐厅南侧开间',bounds(0)[2],bounds(1)[2],5590)
end()

layer('opening-widths','门窗洞宽 · 模型暂估（默认隐藏）','style="display:none"')
for(const [i,{horizontal,a,b,p,q,name}] of openings.entries()) {
  const x=horizontal?(p+q)/2:(a+b)/2,y=horizontal?(a+b)/2:(p+q)/2
  group('opening-width-'+i,name+' · 暂估洞宽',at(x,y,horizontal?0:-90))
  rect(-308,-115,616,230,'#fff6eb','#b77a43',9,'rx="28"')
  label(0,58,'≈'+(q-p),168,'#8b5022',600)
  end()
}
end()

layer('sheet','图名、图例与比例尺')
const l=-4940, r=9240
label(l,-1880,'A4',530,teal,700,'start')
label(l+1040,-1880,'原始户型平面图',424,ink,700,'start')
label(r,-1910,'精装交付现状     /     两室两厅两卫',222,ink,500,'end')
line(`M${l} -1540H${r}`,ink,22)
label(l,-805,'建筑面积约 120 m²',211,grey,400,'start')
group('north','指北针',at(8840,-815))
circle(0,0,310,'none',fine,14)
emit(`<path d="M0 -280L149 182L0 94L-149 182Z" fill="${teal}"/>`)
line('M0 -220V86',paper,12)
label(-540,59,'北',195,teal,700)
end()
line(`M${l} 12260H${r}`,ink,20)
rect(l,12620,330,142,ink)
label(l+442,12764,'现状墙体',187,ink,500,'start')
rect(l+1600,12620,330,142,'url(#shaft-lines)',ink,15)
label(l+2042,12764,'管井',187,ink,500,'start')
line('M-2100 12690h430M-2060 12755l95 -130M-1810 12755l95 -130',teal,17)
label(-1535,12764,'图示净距（mm）',187,teal,500,'start')
line('M190 12700h405',fine,15,'stroke-dasharray="60 40"')
label(718,12764,'门扇开启示意',187,ink,500,'start')
label(l,13265,'尺寸及面积为图纸推算值，门窗、管井和设备位置待复测。墙体承重属性需另行核实。',172,grey,400,'start')
group('scale','图形比例尺 · 3 m',at(6070,12652))
for(let i=0;i<3;i++) rect(i*1000,0,1000,98,i%2?paper:ink,ink,14)
for(let i=0;i<=3;i++) label(i*1000,-100,i===3?'3 m':i,160,ink,500)
label(1500,577,'原大打印  1 : 50',178,grey,500)
end()
end()
emit('</svg>')
writeFileSync(new URL('../A4原始户型.svg',import.meta.url),out.join('\n')+'\n')
