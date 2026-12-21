import {writeFileSync} from 'node:fs'
import {unitWidth,unitDepth,top,connector,machineHeight,sideGap,clearance,base,ceiling,
 width,depth,serviceDepth,sidePanel,machineSize,openingSize,cabinetSize} from './laundry.js'

const ink='#203938',muted='#506662',green='#106d61',rust='#a04922',rule='#a8bcb6'
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 1260" width="1800" height="1260" font-family="Noto Sans CJK SC,Microsoft YaHei,sans-serif">
<title>双盆 B · 主卫洗烘机位尺寸</title><rect width="1800" height="1260" fill="#fcfbf7"/>`]
const text=(x,y,str,size=24,c=ink,weight=400,align='start',angle=0)=>svg.push(`<text x="${x}" y="${y}" fill="${c}" font-weight="${weight}" font-size="${size}" text-anchor="${align}" transform="rotate(${angle} ${x} ${y})">${str}</text>`)
const path=(d,c=rule,w=1.5)=>svg.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`)
const rect=(x,y,w,h,fill='#fff',line=muted,r=0)=>svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${line}" stroke-width="1.5"/>`)
const k=.32,Y=h=>1080-h*k,L=240,S=750
function horizontal(x,y,w,label){
 path(`M${x} ${y}h${w*k}m-6 7l12 -14M${x-6} ${y+7}l12 -14`,green)
 text(x+w*k/2,y-13,label,23,green,600,'middle')
}
function vertical(x,low,high,label){
 path(`M${x} ${Y(low)}V${Y(high)}m-6 7l12 -14M${x-6} ${Y(low)+7}l12 -14`,green)
 text(x-12,Y((low+high)/2),label,23,green,600,'middle',-90)
}
text(68,86,'主卫洗烘机位',49,ink,700)
text(446,84,'双盆 B　/　南墙',29,green,500)
text(1732,82,'宽 × 深 × 高　　单位 mm',24,muted,500,'end')
path('M68 122H1732',ink,2)
text(68,180,'01　正立面',31,green,700)
text(625,180,'02　侧剖面',31,green,700)
text(1110,180,'03　尺寸核对',31,green,700)
const cw=width*k,cd=depth*k
for(const x of [L,L+cw/2])rect(x,Y(ceiling),cw/2,(ceiling-base)*k,'#fff')
path(`M${L} ${Y(ceiling-40)}h${cw}`)
for(const x of [L-sidePanel*k,L+cw])rect(x,Y(ceiling),sidePanel*k,ceiling*k,'#d6dfdc')
rect(S+cd,Y(ceiling),serviceDepth*k,ceiling*k,'#d8eae5','none')
rect(S+cd+serviceDepth*k,Y(ceiling),28,ceiling*k,'#c1ceca')
rect(S,Y(ceiling),cd,(ceiling-base)*k)
for(const h of [base+18,(base+ceiling)/2,ceiling-58])rect(S+7,Y(h),cd-13,6,'#eef2ef')
text(S+cd/2,Y(base+180),'白色吊柜',22,muted,500,'middle')
for(const bottom of [0,machineHeight+connector]){
 const x=L+sideGap*k, y=Y(bottom+machineHeight)
 rect(x,y,unitWidth*k,machineHeight*k,'#f6f7f5',muted,6)
 rect(S,y,unitDepth*k,machineHeight*k,'#f0f3f2',muted,6)
 const cy=Y(bottom+412)
 for(const [r,color] of [[74,'#c1cccb'],[66,'#394b50'],[54,'#52666a']])
  svg.push(`<circle cx="${L+cw/2}" cy="${cy}" r="${r}" fill="${color}"/>`)
 rect(x+17,y+13,43,18,'#e6eae8',rule,2)
 rect(x+109,y+13,65,18,ink,ink,2)
 text(S+cd/2,cy+6,bottom?'干衣机':'洗衣机',24,muted,500,'middle')
}
for(const x of [L+sideGap*k,S])rect(x,Y(machineHeight+connector),unitWidth*k,connector*k,'#c2ceca')
path('M82 1080H565 M618 1080H1050',ink,3)
horizontal(L,241,width,'净宽 '+width)
horizontal(L+sideGap*k,1126,unitWidth,'机宽 '+unitWidth)
horizontal(S,1126,unitDepth,'机深 '+unitDepth)
vertical(150,0,base,'净高 '+base)
vertical(150,base,ceiling,'上柜 '+(ceiling-base))
vertical(503,0,top,'整组 '+top)
vertical(679,0,ceiling,'吊顶标高 '+ceiling)
path(`M${S+cd+serviceDepth*k/2} ${Y(ceiling)}v-31h59`,rust,2)
text(1050,222,'机后 '+serviceDepth,21,rust,600,'end')
path(`M${L-14} ${Y(base)}H${L+cw+14}M${S} ${Y(base)}h${cd}`,rust,2)
for(const [i,[name,value]] of [
 ['整组机器（含叠放连接件）',machineSize],
 ['机位净空',openingSize],
 ['净缝','左 '+sideGap+'　右 '+sideGap+'　上 '+clearance],
 ['白色吊柜（含顶封板）',cabinetSize]
].entries()){
 const y=274+i*150
 text(1110,y,name,24,muted,500)
 text(1110,y+59,value,38,i===1||i===2?rust:ink,700)
 path('M1110 '+(y+95)+'H1730')
}
text(1110,883,'墙间宽度保持 '+(width+2*sidePanel),27,green,700)
text(1110,933,'两侧各设 '+sidePanel+' 厚收口板，净宽按板内侧计算。')
text(1110,989,'机后另留 '+serviceDepth+' 走管，正面与竖管北侧齐平。')
text(1110,1045,'柜底从完成地面起算，吊柜独立承重。')
path('M68 1167H1732')
text(68,1221,'按业主提供的整组尺寸及净缝绘制。安装前请按机型复核振动、散热、接管、找平及检修要求。',23,muted)
text(1732,1221,'A4　/　尺寸示意',23,green,600,'end')
svg.push('</svg>')
writeFileSync('../双盆版/洗烘机位尺寸.svg',svg.join('\n'))
