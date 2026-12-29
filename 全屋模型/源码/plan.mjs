// 由原始模型数据生成 01 精装现状。二维 x,y 对应三维 x,z，单位 mm。
import { writeFileSync } from 'node:fs'
import { walls, floors, spaces, bedroomDoor, windowStyles, balconyPanels, utilityBasin, southRail } from './data.js'
import { definitions, names, sections, wallFill } from './wall-structure.mjs'

// 局改图沿用未分类的底图，避免把原始结构的图例套在改动后的墙段上。
const structure = !process.argv.includes('--layout')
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
function segment(kind,x,y,w,h,id){
  const edge=kind==='review'?'#b3681e':ink
  rect(x,y,w,h,wallFill(kind),edge,kind==='review'?26:16,`id="${id}" data-wall-type="${kind}" inkscape:label="${names[kind]}"`)
}
emit(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"
 width="310mm" height="326mm" viewBox="-5600 -2650 15500 16300" xml:lang="zh-CN"
 font-family="'Noto Sans CJK SC','Microsoft YaHei','PingFang SC','Source Han Sans SC',sans-serif" stroke-linejoin="round">
<title>A4 原始户型平面图 · 精装现状${structure?' · 墙体结构':''}</title>
<desc>上北下南。每单位一毫米，原大打印 1:50。按 A4侯工户型图.jpg、A4开发商户型图.png、实景及全屋模型整理。${structure?'墙段按《住宅承重结构》照片比对，分界为估位。工作阳台东侧 L 形墙疑为剪力墙，须查原结构图。不得据此拆改。':'尺寸与面积未经现场复测，墙色不代表承重属性。'}</desc>
<defs>
  <pattern id="shaft-lines" width="84" height="84" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="84" height="84" fill="#e4ebea"/><path d="M0 0V84" stroke="#708588" stroke-width="20"/>
  </pattern>${structure?'\n'+definitions():''}
</defs>`)

layer('paper','图纸背景')
rect(-5600,-2650,15500,16300,paper)
end()

// 公区及窗外平台按 A4开发商户型图.png 比例估绘，锚定次卧西墙、厨房西墙和入户门。
// 仅用于两张全屋平面，不计入套内面积，也不改变模型中的门窗洞口。
const outline = (x,y,w,h) => rect(x,y,w,h,paper,grey,16)
const arc = d => line(d,fine,14,'stroke-dasharray="64 40"')
layer('common','楼梯间与电梯厅 · 按户型图估绘')
group('stairs','双跑楼梯、北窗与南侧平台')
rect(-3890,-240,210,3900,ink)
rect(-3680,-240,500,240,ink)
rect(-1700,-240,710,240,ink)
rect(-3180,-240,1480,240,'#f4fbfc',grey,14)
rect(-3180,-157,1480,74,'#c0d9db',ink,13)
rect(-1200,0,210,1950,ink)
outline(-1200,1950,210,1710)
if(structure){
  segment('shear',-3890,4860,500,240,'stair-sw')
  segment('pc',-3390,4860,2050,240,'stair-south')
  segment('shear',-1340,4860,350,240,'stair-se')
}else rect(-3890,4860,2900,240,ink)
// 两跑各八级，剖断线穿过右跑，箭头标注上下行。
for(let n=0;n<=8;n++) {
  const y=1390+n*260
  line(`M-3680 ${y}H-2550M-2330 ${y}H-1200`,grey,14)
}
outline(-2550,1330,220,2200)
line('M-2490 3470V1390H-2390V3470Z',grey,14)
emit(`<path d="M-2390 1900L-1830 2215L-1865 2330L-1675 2185L-1700 2290L-1200 2570V2690L-1760 2375L-1730 2265L-1925 2410L-1890 2300L-2390 2020Z" fill="${paper}" stroke="${grey}" stroke-width="16"/>`)
line('M-3090 3470V610H-1790V1840M-1790 3470V2590',grey,16)
emit(`<path d="M-1834 1740h88l-44 258ZM-1834 2680h88l-44 -250Z" fill="${ink}"/>`)
label(-2440,1080,'楼梯',185,grey,500)
end()
group('stair-doors','楼梯间两侧门 · 向南侧平台开启')
for(const [x,sign] of [[-3785,1],[-1095,-1]]){
  group(sign>0?'stair-west':'stair-east',sign>0?'楼梯西门':'楼梯东门',`transform="translate(${x} 4780) scale(${sign} 1)"`)
  outline(-105,-1120,210,45)
  outline(-105,35,210,45)
  outline(0,-25,1050,50)
  arc('M0 -1050A1050 1050 0 0 1 1050 0')
  end()
}
end()
group('lift','电梯井、轿厢及南向层门')
if(structure)segment('shear',-990,-240,2310,240,'lift-north')
else outline(-990,-240,2310,240)
outline(-565,105,1480,1490)
line('M-565 188H915M-510 242H860V1450H575V1542H-225V1450H-349L-510 1289ZM-510 242L860 1450M860 242L-434 1365',grey,16)
outline(-735,410,118,620)
outline(-300,1542,950,53)
line('M175 1542V1595M-990 1660H1320',grey,16)
for(const [x,w] of [[-990,740],[600,720]])outline(x,1660,w,94)
if(structure){
  segment('shear',-990,1754,700,196,'lift-sw')
  segment('shear',640,1754,680,196,'lift-se')
}
line('M-990 1950H-295L-269 1754M619 1754L645 1950H1320',grey,20)
rect(-105,695,560,300,paper)
label(175,918,'电梯',180,grey,500)
end()
group('lift-lobby','电梯厅、厨房外侧凹位及南侧围护')
line('M-990 4860H-250M-990 5100H-250',grey,16)
line('M-3890 5100V5835H-3650V5100M-3650 5835L-3520 5230L-250 5100M-250 5100V5835',grey,15)
line('M1320 2500H1870M1320 2500V3880H1870M1320 3690H1420M1420 2500V3780H1870M1420 3690L1530 2650L1870 2500',grey,17)
if(structure){
  segment('enclosure',-990,4860,740,240,'lobby-south')
  segment('enclosure',-3890,5100,240,735,'lobby-west')
  line('M1420 2500L1870 3690M1870 2500L1420 3690M1660 3880V4860L1870 4860V3880ZM1660 3880L1870 4860',grey,13)
}
label(120,2980,'电梯厅',210,grey,500)
end()
end()

layer('equipment-platform','主卫东侧 · 外挑设备平台及外机（按户型图估绘）')
rect(8160,2120,800,2090,'#f5f8f8',grey,18)
rect(8160,2370,600,1640,paper,grey,15)
if(structure){
  label(8460,2640,'设备',157,grey,500)
  label(8460,2850,'平台',157,grey,500)
}
group('outdoor-unit','室外机示意 · 型号与尺寸待核')
rect(8240,3080,345,870,'#e5efef',ink,17,'rx="38"')
rect(8280,3130,257,767,paper,grey,14,'rx="26"')
for(const y of [3160,3720]){
  rect(8215,y,51,132,paper,grey,14)
  rect(8560,y,51,132,paper,grey,14)
}
line('M8440 3400v155m0 -80h40M8160 3975h175v-25',grey,16)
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
layer('walls',structure?'墙体结构 · 按照片分段估绘':'原始墙体 · 不区分承重属性')
for(const [i,[axis,a,b,start,stop,holes]] of walls.entries()) {
  const horizontal = axis==='x'
  group('wall-'+i,`墙 ${i+1} · 厚 ${b-a} mm`,`data-axis="${axis}"`)
  let pos=start
  function piece(to) {
    if(to<pos) throw Error('墙体洞口相交或越界')
    if(to===pos) return
    if(structure){
      for(const [lo,hi,kind] of sections(i,pos,to)){
        const box=horizontal?[lo,a,hi-lo,b-a]:[a,lo,b-a,hi-lo]
        segment(kind,...box,`wall-${i}-from-${lo}`)
      }
      return
    }
    const xywh=horizontal?[pos,a,to-pos,b-a]:[a,pos,b-a,to-pos]
    // 原图中的薄线围护与实墙分段绘制，保留室内侧墙线。
    const id=`id="wall-${i}-from-${pos}"`
    if(i===4 && pos===2500) {
      outline(a,pos,b-a,3450-pos)
      rect(a,3450,b-a,to-3450,ink,ink,2,id)
    } else if(i===10 && to===3030) {
      rect(a,pos,b-a,2370-pos,ink,ink,2,id)
      outline(a,2370,b-a,to-2370)
    } else if(i===5 && pos===-250) {
      line(`M${pos} ${a}H${to}V${b}H${pos}`,grey,16,id)
    } else rect(...xywh,ink,ink,2,id)
  }
  for(const [p,q,sill,top,kind,name] of holes) {
    piece(p)
    openings.push({horizontal,a,b,p,q,sill,top,kind,name})
    pos=q
  }
  piece(stop)
  end()
}
if(structure){
  // 多功能房西侧内衬按照片示意，画在墙线内，不另扣房间净距。
  segment('acoustic',-3730,6075,80,3050,'west-lining')
}
end()
layer('shafts','管井 · 按模型估位')
for(const [i,box] of [[1550,2020,470,300],[3620,0,400,435],[7180,4040,740,350],[5960,0,820,410]].entries())
  rect(...box,'url(#shaft-lines)',ink,20,`id="shaft-${i}"`)
if(structure){
  group('shaft-names','烟井及水井')
  for(const [x,y,title] of [[1785,2220,'烟井'],[3820,270,'管井'],[7550,4260,'水井'],[6370,255,'水井']]){
    rect(x-160,y-142,320,178,'#f8fcfc',grey,8)
    label(x,y,title,124,ink,500)
  }
  end()
}
end()

layer('openings','门窗、门套及阳台栏杆')
for(const [i,{horizontal,a,b,p,q,sill,top,kind,name}] of openings.entries()) {
  const w=q-p, t=b-a
  group('opening-'+i,`${name} · ${kind}洞 ${w} × ${top-sill} mm（暂估）`,
    (horizontal?at(p,a):at(b,p,90))+` data-width-mm="${w}" data-sill-mm="${sill}" data-head-mm="${top}"`)
  if(kind==='窗') {
    rect(0,0,w,t,'#f4fbfc',grey,14)
    rect(0,t/2-37,w,74,'#c0d9db',ink,13)
    const {split}=windowStyles[name]
    for(const pos of [0,...(split?[Math.round(w*split)-18]:[]),w-36])rect(pos,t/2-54,36,108,ink)
  } else {
    rect(0,0,w,t,'#f1f1ea')
    for(const x of [0,w-35]) rect(x,-10,35,t+20,ink)
    if(name==='南阳台') {
      for(const [l,r,track] of balconyPanels(w)){
        line(`M35 ${t/2+track}H${w-35}`,fine,9)
        rect(l,t/2+track-23,r-l,46,'#c5dcde',ink,12)
      }
    }
  }
  end()
}
group('south-rail','南阳台栏杆')
line('M18 9800V11028H4032V9800',ink,46)
const {curb,posts,drain:[dx,dz]}=southRail
line(`M${curb} 9800V${11050-curb}H${4050-curb}V9800`,fine,12)
for(const x of posts) rect(x-37,10989,74,72,ink)
rect(dx-48,dz-48,96,96,grey,ink,8)
circle(dx,dz-120,32,grey,ink,8)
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
const pool=utilityBasin
group('utility-sink','北阳台 · 深池及上方壁挂热水器',at(pool.x,pool.z+pool.d,-90))
rect(pool.z+pool.d-150,0,150,150,'url(#shaft-lines)',ink,14)
unit(0,0,pool.d,pool.w)
sink(32,48,pool.d-64,pool.w-80)
rect(66,0,pool.d-132,164,'none',grey,12,'stroke-dasharray="30 20"')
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
  if(name==='入户') {
    // 西侧小扇、东侧大扇，均向电梯厅开。以 1230 洞宽扣两侧门套。
    group('swing-'+i,'入户子母门 · 外开示意',at(p+35,a))
    const clear=q-p-70, small=285, large=clear-small
    for(const [x,sign,w] of [[0,1,small],[clear,-1,large]]){
      arc(`M${small} 0A${w} ${w} 0 0 ${sign<0?1:0} ${x} ${-w}`)
      rect(x-22,-w,44,w,'#f6eee3',ink,15)
    }
    end()
    continue
  }
  if(!swing[name]) continue
  const [reverse,far,side]=swing[name]
  const along=reverse?q-35:p+35, across=far?b:a
  const w=name==='主卧'?bedroomDoor.leaf:q-p-70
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
  const title=structure?({7:'多功能房',10:'工作阳台'}[i]??name):name
  label(x,y,title,size,ink,700)
  if(area) {
    const font=Math.min(185,size-15)
    label(x,y+Math.max(size+42,Math.ceil(font*1.48)),(structure&&i===7?'次卧 · ':'')+measure.replace('㎡','m²'),font,grey)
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
room(10,5285,381,structure?168:180)
room(11,4835,2260,165)
label(745,3510,'入户',174,teal,500)
emit(`<path d="M627 3650h236l-118 187Z" fill="${teal}"/>`)
end()

layer('dimensions','尺寸 · 原图推算净距（mm）')
// 水平尺寸的标注线在 y 处，竖向尺寸旋转为从下到上阅读。
// 外侧延长线在墙边留白。窄间距不标墙厚。
function dim(id,start,stop,offset,from,vertical=false) {
  const len=stop-start
  group('dim-'+id,`${id} · ${len} mm`,vertical?at(offset,stop,-90):at(start,offset))
  line(`M-85 0H${len+85}`,teal,10)
  for(const x of [0,len]){
    // 竖向标注从下往上绘制，平台上下两端的尺寸界线各自避开平台。
    const edge=Array.isArray(from)?from[(x===0)===vertical?1:0]:from
    const delta=edge==null?0:edge-offset
    const ext=delta-Math.sign(delta)*60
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
floorDim(3,true,1190,1320)
floorDim(7,true,-4470,-3890)
floorDim(8,true,9410,[8160,8960])
floorDim(6,true,9410,[8960,8160])
for(const i of [5,4]) floorDim(i,true,9410,8160)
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
label(r,-1910,structure?'精装交付现状    /    墙体结构':'精装交付现状     /     两室两厅两卫',222,ink,500,'end')
line(`M${l} -1540H${r}`,ink,22)
label(l,-805,'建筑面积约 120 m²',211,grey,400,'start')
if(structure){
  label(l,-465,'墙体按《住宅承重结构》照片标注',182,grey,400,'start')
  const amber='#a65b19'
  label(7750,-1030,'工作阳台 L 形墙待核',187,amber,700,'end')
  line('M7760 -875H6160V-550L5890 -255V-120',amber,15)
  circle(5890,-120,43,amber,paper,12)
}
group('north','指北针',at(8840,-815))
circle(0,0,310,'none',fine,14)
emit(`<path d="M0 -280L149 182L0 94L-149 182Z" fill="${teal}"/>`)
line('M0 -220V86',paper,12)
label(-540,59,'北',195,teal,700)
end()
line(`M${l} 12260H${r}`,ink,20)
if(structure){
  group('structure-key','墙体图例 · 砖墙仅列图例')
  const keys=[['shear','pc','block','acoustic','brick'],['review','enclosure','unit','unknown','shaft']]
  for(const [row,types] of keys.entries())for(const [col,kind] of types.entries()){
    const x=l+[0,2300,4600,6720,8840][col],y=12490+row*373
    const pipe=kind==='shaft'
    rect(x,y,399,174,pipe?'url(#shaft-lines)':wallFill(kind),kind==='review'?'#b3681e':ink,18)
    const text=pipe?'管井':kind==='review'?'疑似剪力墙（待核）':names[kind]
    label(x+510,y+154,text,178,kind==='review'?'#a65b19':ink,500,'start')
  }
  end()
  label(l,13425,'单位 mm，尺寸沿用户型图。墙段分界按照片估绘，砖墙仅列图例。拆改前须核对结构施工图并经专业复核。',166,grey,400,'start')
}else{
  rect(l,12620,330,142,ink)
  label(l+442,12764,'现状墙体',187,ink,500,'start')
  rect(l+1600,12620,330,142,'url(#shaft-lines)',ink,15)
  label(l+2042,12764,'管井',187,ink,500,'start')
  line('M-2100 12690h430M-2060 12755l95 -130M-1810 12755l95 -130',teal,17)
  label(-1535,12764,'图示净距（mm）',187,teal,500,'start')
  line('M190 12700h405',fine,15,'stroke-dasharray="60 40"')
  label(718,12764,'门扇开启示意',187,ink,500,'start')
  label(l,13265,'尺寸及面积为图纸推算值，门窗、管井和设备位置待复测。墙体承重属性需另行核实。',172,grey,400,'start')
}
group('scale','图形比例尺 · 3 m',at(6070,12652))
for(let i=0;i<3;i++) rect(i*1000,0,1000,98,i%2?paper:ink,ink,14)
for(let i=0;i<=3;i++) label(i*1000,-100,i===3?'3 m':i,160,ink,500)
label(1500,577,'原大打印  1 : 50',178,grey,500)
end()
end()
emit('</svg>')
const svg=out.join('\n')+'\n'
if(structure)writeFileSync(new URL('../A4原始户型.svg',import.meta.url),svg)
else process.stdout.write(svg)
