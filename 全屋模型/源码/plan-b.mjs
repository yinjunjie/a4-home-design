import {drawShower} from './plan-shower.mjs'
import {fridgeGap,wallWest,wcWest,wcWidth,mainWC as wcX,nicheX,nicheWidth,nicheFront,nicheDepth,pipeWidth,opening,leaf,bathEntry as entry,depth,unitDepth,northFront as front,wallBack as back,wallFace as finish,unitWidth,width,left,right,serviceDepth,sideGap,clearance,openingSize,base} from './laundry.js'
import {writeFileSync} from 'node:fs'
const dark='#20383f', gray='#526f76', pale='#e6f0ef', teal='#0b7169',rust='#a34c1f', blue='#305f9d', white='#fff'
const title='双盆 B',basinX=6475
let a=[`<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="3770 1130 5700 6330" width="285mm" height="316.5mm" font-family="'Noto Sans CJK SC', 'Microsoft YaHei', 'PingFang SC', sans-serif" stroke-linejoin="round"><title>A4 局改平面图 · ${title}</title>
<desc>每单位一毫米。上北下南，坐标沿用现状平面图。玻璃与竖管西侧齐平由业主确认，定位尺寸待复测。图中墙体仅作空间推演。</desc>
<defs><pattern id="hatch" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="40" height="40" fill="#e1ebeb"/><path d="M0 0V40" stroke="#95abaf" stroke-width="9"/></pattern></defs>`]
function group(id,name){a.push(`<g id="${id}" inkscape:label="${name}" inkscape:groupmode="layer"><title>${name}</title>`)}
function end(){a.push('</g>')}
function box(x,y,w,h,c,s='none',t=0,r=0,id=''){a.push(`<rect ${id?'id="'+id+'"':''} x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${s}" stroke-width="${t}" rx="${r}"/>`)}
function path(d,s=gray,t=7,c='none',dash=''){a.push(`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${t}" stroke-dasharray="${dash||'none'}"/>`)}
function txt(x,y,v,size=80,c=dark,w=400,align='middle',rot=0){a.push(`<text x="${x}" y="${y}" ${rot?'transform="rotate('+rot+' '+x+' '+y+')"':''} fill="${c}" font-weight="${w}" font-size="${size}" text-anchor="${align}">${v}</text>`)}
function dot(x,y,r,c=teal){a.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`)}
function dim(x,y,z,vertical=false,comment='',offset=33){
 const n=vertical?z-y:z-x
 a.push(`<g transform="translate(${x} ${y}) rotate(${vertical?90:0})">`)
 path(`M-28 0H${n+28}M-22 28l44 -56M${n-22} 28l44 -56`,teal,6)
 if(vertical)txt(n/2,offset+54,comment||n,78,teal,600,'middle',180)
 else txt(n/2,-offset,comment||n,78,teal,600)
 end()
}
function sink(x,y,w,h){
 box(x,y,w,h,white,gray,8,19)
 box(x+45,y+64,w-90,h-98,pale,gray,5,30)
 dot(x+w/2,y+h*.60,10,gray)
 box(x+w/2-9,y+18,18,73,white,gray,6,6)
}
function toilet(x,y,north=false){
 a.push(`<g id="${north?'existing-toilet':'wall-hung'}" transform="translate(${x} ${y}) rotate(${north?180:0})">`)
 path('M-169 9H169L176 344A176 176 0 0 1 -176 344Z',gray,8,white)
 a.push('<ellipse cx="0" cy="301" rx="120" ry="157" fill="#eef4f4" stroke="#617d81" stroke-width="6"/>')
 path('M-133 83H133',gray,6)
 end()
}
group('paper','图名与底色')
box(3770,1130,5700,6330,white)
txt(4010,1430,'A4',175,teal,700,'start')
txt(4360,1430,'主卫与主卧厕间',150,dark,700,'start')
txt(9170,1424,title+'   /   局改平面图',96,teal,600,'end')
path('M4010 1560H9220',dark,9)
txt(4010,1745,'上北下南  ·  单位 mm  ·  尺寸待复测',80,gray,400,'start')
txt(9190,1745,'北 ↑',87,teal,700,'end')
end()
// 洗烘关门后的最前沿与竖管北侧对齐，机后单列管线空间。
const wall=100
const clear=5980-finish
const face=finish, axis=7550
group('floors','空间边界')
box(3990,2450,1410,3500,'#faf6ef')
box(4270,6180,3650,505,'#f6ecdf')
box(5550,2370,2370,2020,'#e8f3f1')
box(wcWest,finish,wcWidth,clear,'#e8f3f1')
box(5400,entry,150,opening,'#faf6ef')
box(6270,5980,780,200,'#f6ecdf')
end()
group('existing','保留墙体、管井与窗')
for(const q of [[5400,2190,2760,180],[5400,2370,150,entry-2370],[5400,entry+opening,150,4530-entry-opening],[5550,4390,nicheX-5550,140],[7180,4390,740,140],[7920,2370,240,660],[7920,4010,240,2675],[5400,5980,870,200],[7050,5980,870,200],[5260,5950,140,230],[4070,5950,280,230],[4070,6180,200,505]])box(...q,dark)
box(7920,3030,240,980,'#f4faff',gray,8)
box(8005,3030,70,980,'#bfd9dd',dark,8)
box(7180,4040,740,350,'url(#hatch)',dark,9,0,'shaft')
box(7400,4110,300,190,'#e3ebec')
txt(7550,4240,'竖管',85,dark,700)
end()
group('wet','主卫保留洁具 · 玻璃与竖管齐平')
drawShower({box,path,txt,dot})
sink(5580,2370,740,500);sink(6320,2370,740,500)
txt(6380,3130,'主卫',121,dark,700)
txt(6380,3290,'保留双盆及淋浴',76,gray)
end()
group('new-wall','拟建隔墙及预留设备空间')
box(wallWest,4530,wall,1450,teal)
const wallStart=wcWest
box(wallStart,4530,pipeWidth,back-4530,'url(#hatch)',rust,3,0,'pipe-space')
box(wallStart,back,7180-wallStart,wall,teal,'none',0,0,'washer-wall')
box(7180,4530,740,face-4530,'#d5e9e4',teal,4,0,'tank-zone')
for(const edge of [7180,7890])box(edge,4530,30,face-4530,teal)
box(7180,face-30,740,30,teal)
box(axis-250,4600,500,158,white,teal,7,10,'frame')
txt(axis,face-94,'半墙 1200',68,teal,600)
path('M7210 4530V4760H7890V4530',rust,8,'none','25 15')
const [nx,nz,nw,nd]=[nicheX,nicheFront,nicheWidth,nicheDepth]
box(nx,nz,nw,nd,'#fae7cc',rust,6,0,'niche')
txt(nx+nw/2,nz+125,'水电柜',75,rust,600)
txt(nx+nw/2,nz+223,'360 ↑',68,rust,600)
path('M'+(basinX-255)+' '+(finish-12)+'h510','#e4b35a',12)
end()
group('appliances','双冰箱、洗烘与两个马桶')
// 餐厅东侧完成面与柜门在同一条线上。
for(const [z,end] of [[2370,entry],[entry+opening,4530]])box(5365,z,35,end-z,'#bdb6ab')
for(let k=0;k<2;k++){
 let y=4530+k*600
 box(5365,y,600,600,'#ddeafb',blue,10,10,'fridge-'+k)
 path(`M5415 ${y}v600M5390 ${y+100}v155`,blue,9)
 txt(5695,y+287,'冰箱 '+(k?'B':'A'),85,blue,700)
 txt(5695,y+405,'← 朝餐厅',66,blue)
}
box(5365,5730,600,250,'#b7cce6',blue,6,0,'side-module')
txt(5665,5883,'窄拉篮 250',80,dark,600)
box(5965,4530,fridgeGap,1450,'#e1e8ee',gray,3)
box(left,front+depth,width,serviceDepth,pale,gray,3,0,'laundry-service')
box(left,front,width,depth,'#fae6d6',rust,5,0,'laundry')
box(left+sideGap,front,unitWidth,unitDepth,'none',rust,3,20,'washer-body')
path('M6610 4080H7100',rust,12)
txt(6855,front+194,'↑ 朝北',74,rust)
txt(6855,front+330,'洗烘叠放',92,rust,700)
txt(6855,front+450,'净 '+width+' × '+depth,71,rust)
txt(6855,front+555,'柜底 '+base,70,rust,600)
toilet(wcX,4260,true)
box(wcX-190,4216,380,174,white,gray,8,18)
dot(wcX,4310,33,gray)

toilet(axis,face)
txt(axis,face+342,'↓',95,teal,700)
sink(basinX-225,finish,450,280)
txt(basinX,finish+400,'小洗手盆',72,teal,600)
txt(7430,5560,'主卧厕间',94,dark,700)
txt(7430,5690,'仅从主卧进入',75,gray)
end()
group('doors','餐厅移门与主卧内开门')
box(5311,entry+opening,38,leaf,'#cbe5df',teal,9)
path(`M5330 ${entry-25}V${entry+opening}`,teal,9,'none','36 20')
path('M5220 3450V4125l-42 -70m42 70l42 -70',teal,9)
txt(5090,3788,'向南移',72,teal,500,'middle',-90)
// 从主卧向北看，左铰为新方案，原右铰内开作为对照。
for(const x of [6270,7015])box(x,5970,35,220,dark)
for(const side of ['left','right']){
 const leftHinge=side==='left'
 a.push(`<g data-wc-side="${side}"${leftHinge?'':' display="none"'}>`)
 path(leftHinge?'M7012 5980A704 704 0 0 0 6308 5276':'M6308 5980A704 704 0 0 1 7012 5276',teal,8,'none','30 22')
 box(leftHinge?6308:6972,5276,40,704,'#cbe5df',teal,8,0,'wc-leaf-'+side)
 path(leftHinge?'M6350 5380h49v94':'M6970 5380h-49v94',dark,9)
 dot(leftHinge?6308:7012,5980,16,teal)
 txt(6810,6420,leftHinge?'主卧厕间 · 左铰内开':'主卧厕间 · 原右铰内开',83,teal,600)
 end()
}
txt(4690,entry+opening/2+30,'门净宽 '+opening,93,teal,600)
path(`M4990 ${entry+opening/2}H5620l-90 -48m90 48l-90 48`,teal,9)
txt(4640,4170,'餐厅',128,dark,700)
txt(4640,4350,'冰箱原位腾空',80,gray)
txt(5180,6510,'主卧',115,dark,700)
txt(6660,6115,'原洞 780',76,teal,600)
end()
group('dims','推算尺寸与对齐关系')
for(const x of [5550,6530,7180,7920])path(`M${x} 1980V2180`,gray,5)
dim(5550,2050,6530,false,'马桶区 980')
dim(left,2050,right,false,'机位净宽 '+width)
dim(7180,2050,7920,false,'竖管侧 740')
dim(7820,face+520,5980,true,'约 '+(clear-520))
dim(4870,4530,5980,true,'原进深 1450')
path('M4830 4530H5370M4830 5980H5220',gray,4)
txt(7430,5880,'净宽 '+wcWidth,74,teal,600)
path('M8180 '+face+'H8520M8180 5980H8520',gray,6)
dim(8450,face,5980,true,'厕间净深 '+clear)
path('M6520 4040H8280L8510 3810H9200',rust,9,'none','34 15')
dot(7180,4040,20,rust)
txt(8850,3310,'洗烘位置保留',87,rust,700)
txt(8850,3500,'与竖管北边齐平',78,dark)
txt(8850,3660,'避开淋浴区',78,dark)
txt(6870,3750,'门前约 1170',71,gray)
path('M6855 3810V3990l-40 -58m40 58l40 -58',rust,9)
path('M7860 '+face+'H8250L8490 4560H9200',teal,7)
dot(7860,face,20)
txt(8830,4210,'水箱半墙高 1200',86,teal,700)
txt(8830,4380,'到顶吊柜 680 × 230',78,dark)
txt(8830,4502,'底高 1440 · 顶高 2540',69,gray)
txt(8890,5170,'马桶前方',76,gray)
txt(8890,5330,'约 '+(clear-520),99,teal,700)
txt(8890,5620,'壁挂马桶',76,gray)
txt(8890,5760,'暂按深 520',75,dark)
txt(8840,2290,'洗烘预留',92,rust,700)
txt(8840,2460,'宽 × 深 × 高',75,gray)
txt(8840,2630,openingSize,80,dark,600)
txt(8840,2790,'左右各 '+sideGap+' · 顶部 '+clearance,73,gray)
txt(8840,2950,'机后另留 '+serviceDepth,73,gray)
end()
group('notes','图例与限制')
path('M4000 6770H9220',dark,8)
let x=4020
for(let [col,t] of [[dark,'保留墙体'],[teal,'拟建墙体'],[blue,'双冰箱'],[rust,'洗烘预留']]){
 box(x,6910,135,62,col);txt(x+185,6975,t,80,dark,500,'start');x+=1050
}
txt(9200,6975,'原大 1∶20',79,gray,500,'end')
txt(4020,7175,'冰箱柜后 30 · 单墙 100 · 管线位 75 · 水电柜 360 × 300 · 马桶中心距西墙 390',78,gray,400,'start')
txt(4020,7320,'仅作布局讨论。须先核实衣帽间改厕的合规性、墙体结构、排污接管、防水、通风及用电条件。',78,gray,400,'start')
end()
a.push('</svg>')
writeFileSync(new URL('../双盆版/双盆B-主卫原外移门局部平面.svg',import.meta.url),a.join('\n'))
