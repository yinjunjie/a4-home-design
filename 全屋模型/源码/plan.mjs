import {plans} from './drawing-paths.mjs'
// 由原始模型数据生成 01 精装现状。二维 x,y 对应三维 x,z，单位 mm。
import { writeFileSync } from 'node:fs'
import { walls as modelWalls, floors as modelFloors, spaces, bedroomDoor, windowStyles, balconyPanels, utilityBasin, southRail } from './data.js'
import { definitions, names, sections, wallFill, originalWalls, originalFloors } from './wall-structure.mjs'

// 局改图沿用未分类的底图，避免把原始结构的图例套在改动后的墙段上。
const structure = !process.argv.includes('--layout')
const walls=structure?originalWalls(modelWalls):modelWalls
const floors=structure?originalFloors(modelFloors):modelFloors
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
  rect(x,y,w,h,wallFill(kind),ink,16,`id="${id}" data-wall-type="${kind}" inkscape:label="${names[kind]}"`)
}
emit(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"
 width="310mm" height="326mm" viewBox="-5600 -2650 15500 16300" xml:lang="zh-CN"
 font-family="'Noto Sans CJK SC','Microsoft YaHei','PingFang SC','Source Han Sans SC',sans-serif" stroke-linejoin="round">
<title>A4 原始户型平面图 · 精装现状${structure?' · 墙体结构':''}</title>
<desc>上北下南。每单位一毫米，原大打印 1:50。按 A4侯工户型图.jpg、A4开发商户型图.png、实景及全屋模型整理。${structure?'墙段按《住宅承重结构》照片比对，分界为估位。工作阳台北窗两侧短墙及与客卫之间的 L 形墙按业主确认为剪力墙。不得据此拆改。':'尺寸与面积未经现场复测，墙色不代表承重属性。'}</desc>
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
const west=walls[20][1], side=structure?200:210, north=walls[0][2], right=-990-side
rect(west,-240,side,3900,ink)
rect(west+side,-240,-3180-west-side,240+north,ink)
rect(-1700,-240,710,240+north,ink)
rect(-3180,-240,1480,240+north,'#f4fbfc',grey,14)
rect(-3180,-157+north/2,1480,74,'#c0d9db',ink,13)
rect(right,north,side,1950-north,ink)
outline(right,1950,side,1710)
if(structure){
  segment('shear',west,4860,-3390-west,200,'stair-sw')
  segment('pc',-3390,4860,2050,200,'stair-south')
  segment('shear',-1340,4860,350,200,'stair-se')
}else rect(-3890,4860,2900,240,ink)
// 两跑各八级，剖断线穿过右跑，箭头标注上下行。
for(let n=0;n<=8;n++) {
  const y=1390+n*260
  line(`M${west+side} ${y}H-2550M-2330 ${y}H${right}`,grey,14)
}
outline(-2550,1330,220,2200)
line('M-2490 3470V1390H-2390V3470Z',grey,14)
emit(`<path d="M-2390 1900L-1830 2215L-1865 2330L-1675 2185L-1700 2290L-1200 2570V2690L-1760 2375L-1730 2265L-1925 2410L-1890 2300L-2390 2020Z" fill="${paper}" stroke="${grey}" stroke-width="16"/>`)
line('M-3090 3470V610H-1790V1840M-1790 3470V2590',grey,16)
emit(`<path d="M-1834 1740h88l-44 258ZM-1834 2680h88l-44 -250Z" fill="${ink}"/>`)
label(-2440,1080,'楼梯',185,grey,500)
end()
group('stair-doors','楼梯间两侧门 · 向南侧平台开启')
for(const [x,sign] of [[west+side/2,1],[right+side/2,-1]]){
  group(sign>0?'stair-west':'stair-east',sign>0?'楼梯西门':'楼梯东门',`transform="translate(${x} 4780) scale(${sign} 1)"`)
  outline(-side/2,-1120,side,45)
  outline(-side/2,35,side,45)
  outline(0,-25,1050,50)
  arc('M0 -1050A1050 1050 0 0 1 1050 0')
  end()
}
end()
group('lift','电梯井、轿厢及南向层门')
if(structure)segment('shear',-990,-240,2315,200,'lift-north')
else outline(-990,-240,2310,240)
outline(-565,105,1480,1490)
line('M-565 188H915M-510 242H860V1450H575V1542H-225V1450H-349L-510 1289ZM-510 242L860 1450M860 242L-434 1365',grey,16)
outline(-735,410,118,620)
outline(-300,1542,950,53)
line('M175 1542V1595M-990 1660H1320',grey,16)
for(const [x,w] of [[-990,740],[600,720]])outline(x,1660,w,94)
if(structure){
  segment('shear',-990,1750,700,200,'lift-sw')
  segment('shear',640,1750,685,200,'lift-se')
}
line('M-990 1950H-295L-269 1754M619 1754L645 1950H1320',grey,20)
rect(-105,695,560,300,paper)
label(175,918,'电梯',180,grey,500)
end()
group('lift-lobby','电梯厅、厨房外侧凹位及南侧围护')
if(structure){
  segment('enclosure',-990,4860,765,200,'lobby-south')
  segment('enclosure',west,5060,200,800,'lobby-west')
  line('M-3825 5860L-3520 5230L-225 5060M1325 2560V3880H1875M1325 3690H1420M1420 2560V3780H1875',grey,16)
  line('M1420 2560L1875 3690M1875 2560L1420 3690M1675 3880V4860H1875V3880ZM1675 3880L1875 4860',grey,13)
}else{
  line('M-990 4860H-250M-990 5100H-250',grey,16)
  line('M-3890 5100V5835H-3650V5100M-3650 5835L-3520 5230L-250 5100M-250 5100V5835',grey,15)
  line('M1320 2500H1870M1320 2500V3880H1870M1320 3690H1420M1420 2500V3780H1870M1420 3690L1530 2650L1870 2500',grey,17)
}
label(120,2980,'电梯厅',210,grey,500)
end()
end()

layer('equipment-platform','主卫东侧 · 外挑设备平台及外机（按户型图估绘）',structure?at(15,0):'')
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
const finishes=[]
const finishColor='#93acac'
function facing(horizontal,a,b,pos,to,runs){
  for(const [j,[start,minus,plus]] of runs.entries()){
    const lo=Math.max(start,pos),hi=Math.min(to,runs[j+1]?.[0]??to)
    if(hi<=lo)continue
    for(const [edge,depth] of [[a-minus,minus],[b,plus]]){
      if(depth)finishes.push(horizontal?[lo,edge,hi-lo,depth]:[edge,lo,depth,hi-lo])
    }
  }
}
const beforeWalls=out.length
layer('walls',structure?'墙体结构 · 按照片分段估绘':'原始墙体 · 不区分承重属性')
for(const [i,[axis,a,b,start,stop,holes,name,faces]] of walls.entries()) {
  const horizontal = axis==='x'
  const title=structure?`${name} · 墙身 ${b-a} mm`:`墙 ${i+1} · 厚 ${b-a} mm`
  group('wall-'+i,title,`data-axis="${axis}"`+(structure?` data-core-mm="${b-a}"`:''))
  let pos=start
  function piece(to) {
    if(to<pos) throw Error('墙体洞口相交或越界')
    if(to===pos) return
    if(structure){
      facing(horizontal,a,b,pos,to,faces)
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
    // 门窗套跨越两侧饰面，洞宽保持模型原值。
    const [,minus,plus]=structure?faces.findLast(([start])=>start<=p):[0,0,0]
    openings.push({horizontal,a:a-minus,b:b+plus,p,q,sill,top,kind,name})
    pos=q
  }
  piece(stop)
  end()
}
if(structure){
  // 次卧 3800 轴距扣掉 3400 净宽、两边半墙和粉刷，余 150。
  segment('acoustic',-3825,6085,150,3050,'west-lining')
}
end()
if(structure){
  // 饰层放在墙身下方，交接处由墙身遮盖。补齐外凸阳角和内衬粉刷。
  const body=out.splice(beforeWalls)
  layer('wall-finishes','墙面饰层 · 厨卫每面 40，其他每面 25 mm（估算）')
  finishes.push([-3675,6085,25,3050],[4275,2560,25,25],[2075,5060,25,25],
    [4050,5935,25,225],[4075,6160,200,25],[5425,6160,100,25],[4050,9760,25,25])
  for(const box of finishes)rect(...box,finishColor)
  end()
  out.push(...body)
}
layer('shafts','管井 · 按模型估位')
const shafts=structure?[[1565,2020,470,300],[3635,0,400,435],[7135,4070,800,350],[6115,0,820,410]]
  :[[1550,2020,470,300],[3620,0,400,435],[7180,4040,740,350],[5960,0,820,410]]
for(const [i,box] of shafts.entries())
  rect(...box,'url(#shaft-lines)',ink,20,`id="shaft-${i}"`)
if(structure){
  group('shaft-names','烟井及水井')
  for(const [i,[left,top,w,h]] of shafts.entries()){
    const x=left+w/2,y=top+h/2+50,title=['烟井','管井','水井','水井'][i]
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
group('south-rail','南阳台栏杆',structure?at(0,-15):'')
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
group('kitchen','厨房 · 地柜、水槽、灶具与电器高柜',structure?at(15,0):'')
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
  // 沿用厨房门洞右沿 3050，冰箱柜与门洞之间留 10 mm。
  const x=3060+600*i
  group('fridge-'+i,'冰箱 '+(i?'B':'A'),at(x,bounds(1)[1]))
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
wc('master-wc',bounds(6)[0],3270,0)
wc('guest-wc',structure?6705:6550,420,90)
group('master-vanity','主卫 · 双台盆',structure?at(15,30):'')
unit(5580,2370,1480,500)
for(const x of [5660,6400]) sink(x,2480,580,330)
end()
group('guest-vanity','客卫 · 台盆',at(bounds(8)[2],1040,90))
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
shower('master-shower',structure?'M7930 4070H7095V2405H7930':'M7915 4040H7080V2375H7915',7580,3274)
shower('guest-shower',structure?'M6935 0V580L7395 1010H7925V0':'M6790 0V580L7250 1010H7910V0',7550,460)
const pool=utilityBasin
group('utility-sink','北阳台 · 深池及上方壁挂热水器',at(bounds(10)[0],pool.z+pool.d+bounds(10)[1],-90))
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
room(6,structure?6625:6560,structure?3135:3120,186)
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
const east=walls[10][2]
floorDim(3,true,1190,walls[1][1])
floorDim(7,true,-4470,west)
floorDim(8,true,9410,[east,east+800])
floorDim(6,true,9410,[east+800,east])
for(const i of [5,4]) floorDim(i,true,9410,east)
floorDim(9,true,4760,4050)
for(const [i,edge] of [[7,walls[21][2]],[9,bounds(9)[3]],[4,walls[16][2]]]) floorDim(i,false,11720,edge)
floorDim(0,false,8970)
floorDim(0,true,3620)
floorDim(1,false,4830)
floorDim(1,true,2530)
label(7480,5240,'净宽 2400',151,teal,600)
for(const [n,x,y] of [[6,structure?6625:6560,3620],[8,6840,1890]]) {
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
  label(l,-465,'墙体类别参照《住宅承重结构》照片',182,grey,400,'start')
  group('wall-schedule','墙身与单面饰层厚度估算 · mm')
  label(-1110,-1260,'墙厚推算（mm）',182,ink,600,'start')
  for(const [y,h,title] of [[-975,200,'厚墙 200'],[-695,100,'薄隔墙 100'],[-460,40,'单面饰层 25 或 40']]){
    rect(-1110,y-h/2,340,h,h===40?finishColor:paper,h===40?finishColor:ink,12)
    label(-645,y+60,title,164,ink,500,'start')
  }
  end()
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
  const keys=[['shear','pc','block','acoustic'],['enclosure','unit','brick','shaft']]
  for(const [row,types] of keys.entries())for(const [col,kind] of types.entries()){
    const x=l+col*2750,y=12490+row*373
    const pipe=kind==='shaft'
    rect(x,y,399,174,pipe?'url(#shaft-lines)':wallFill(kind),ink,18)
    const text=pipe?'管井':kind==='brick'?'砖墙（仅图例）':names[kind]
    label(x+510,y+154,text,178,ink,500,'start')
  }
  end()
  label(l,13425,'单位 mm。墙身不含饰面，厨卫单面按 40、其余按 25 估算。次卧西侧另计约 150 隔音层。拆改前须核对结构施工图并经专业复核。',166,grey,400,'start')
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
if(structure)writeFileSync(new URL(plans+'A4原始户型.svg',import.meta.url),svg)
else process.stdout.write(svg)
