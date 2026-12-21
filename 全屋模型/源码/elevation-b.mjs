import {writeFileSync} from 'node:fs'
import {storage} from './wc-storage.js'
import {ceiling,wallFace,wcWest,wcWidth} from './laundry.js'

const {x,width,depth,back,sill,bottom,top}=storage
const ink='#243d3a',muted='#546865',teal='#11695f',rust='#985835'
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 4200 2970" font-family="Noto Sans CJK SC, Microsoft YaHei, sans-serif">
<title>双盆 B · 主卧厕间北墙立面与水箱墙剖面</title>
<defs>
<linearGradient id="wash" x2="0" y2="1"><stop stop-color="#ffe6b2"/><stop offset="1" stop-color="#827668"/></linearGradient>
<pattern id="grain" width="32" height="180" patternUnits="userSpaceOnUse"><rect width="32" height="180" fill="#b7895c"/><path d="M8 0q3 90 0 180M16 0q-3 90 0 180M28 0v180" stroke="#996942" opacity=".5" fill="none" stroke-width="2"/></pattern>
<pattern id="horizontal" href="#grain" patternTransform="rotate(90)"/>
</defs>`]
function rect(x,y,w,h,c,s='none',r=0){svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="4"/>`)}
function line(d,c=muted,t=4,dash='none'){svg.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${t}" stroke-dasharray="${dash}"/>`)}
function text(x,y,v,size=43,c=ink,b=400,align='start'){svg.push(`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${b}" text-anchor="${align}">${v}</text>`)}
function dimension(x,y,length,label,vertical=false){
 svg.push(`<g transform="translate(${x} ${y}) rotate(${vertical?-90:0})">`)
 line(`M0 0h${length}M-14 16l28 -32M${length-14} 16l28 -32`,teal,3)
 text(length/2,-23,label,45,teal,500,'middle')
 svg.push('</g>')
}
rect(0,0,4200,2970,'#fbfaf6')
text(150,165,'双盆 B    /    主卧厕间',86,ink,700)
text(4040,155,'暖米色石纹  /  浅橡木  /  香槟色五金      ·      A3   1∶12.5      ·      mm',48,teal,500,'end')
line('M150 235H4050',ink,5)
text(360,365,'01    从主卧看向北墙',55,teal,600)
text(2370,365,'02    沿马桶中心剖切',55,teal,600)
const Y=h=>ceiling-h, left=x-wcWest,axis=7550-wcWest,offset=6150-wcWest
svg.push('<g transform="translate(360 545) scale(.8)">')
rect(0,0,wcWidth,ceiling,'#e3cdb7',ink)
for(let h=600;h<ceiling;h+=600)line('M0 '+Y(h)+'h'+wcWidth,'#cdb69c',2)
svg.push(`<g transform="translate(${offset} 0)">`)
line('M1050 0V2540','#cdb69c',2)
rect(70,Y(2074),510,994,'#c3b19e','#ae885e')
rect(68,Y(2092),514,18,'#ffedc1',muted)
rect(107,Y(797),436,477,'url(#horizontal)','#795736',6)
line('M107 1982h436',muted,6)
rect(100,Y(870),450,77,'#fff',muted,16)
line('M325 1670v-160h-70v24','#94775a',20)
svg.push('</g>')
rect(left,Y(top),width,top-bottom,'url(#grain)',ink)
line('M'+axis+' '+Y(top)+'V'+Y(bottom),'#50392c',6)
rect(left,0,width,Y(top),'url(#wash)',ink)
rect(left,Y(bottom),width,bottom-sill,'url(#wash)',ink)
rect(left+15,Y(bottom)+7,width-30,9,'#fff5c6')
rect(7180-wcWest,Y(sill),740,20,'#ecd9c3',muted)
rect(axis-130,Y(1102),260,154,'#b29678',muted,7)
for(const [u,r] of [[axis-52,46],[axis+55,32]])svg.push(`<circle cx="${u}" cy="${Y(1025)}" r="${r}" stroke="${muted}" stroke-width="3" fill="#c4ab8c"/>`)
rect(axis-179,Y(373),358,231,'#fff',muted,72)
rect(axis-178,Y(411),356,37,'#fff',muted,15)
line('M-40 2540h'+(wcWidth+80),ink,7)
dimension(-85,2540,2540,'吊顶 2540',true)
dimension(0,2645,wcWidth,'净宽 '+wcWidth)
dimension(left,-72,width,'浅柜 '+width)
for(const [a,b,v] of [[0,sill,'台面 '+sill],[sill,bottom,bottom-sill],[bottom,top,'柜高 '+(top-bottom)]])dimension(1925,Y(a),b-a,v,true)
svg.push('</g><g transform="translate(2370 545) scale(.8)">')
const full=wallFace-back
rect(0,0,95,ceiling,'#85928e',ink)
line('M0 0h1010M0 2540h1010',ink,7)
svg.push('<g transform="translate(95 0)">')
rect(0,Y(sill),full,sill,'#e9e6df',muted)
rect(55,Y(1075),150,540,'#fff',muted,16)
rect(full-30,Y(1180),30,1180,'#d9bfa5',ink)
rect(0,Y(sill),full,20,'#fdf9f4',muted)
rect(full,Y(1102),12,154,'#ae9479',ink)
rect(full,Y(375),520,229,'#fff',muted,90)
rect(full,Y(411),520,37,'#fff',muted,16)
rect(0,Y(top),depth,top-bottom,'#f4dfc8',rust)
for(const h of [bottom,bottom+340,bottom+680,top-18])rect(15,Y(h+18),depth-35,18,'#b7895c')
rect(depth-18,Y(top),18,top-bottom,'#b7895c')
rect(0,Y(bottom),16,bottom-sill,'url(#wash)')
rect(22,Y(bottom),130,10,'#ffd27f',rust)
dimension(0,-70,depth,depth)
dimension(0,2645,full,full)
dimension(full,2645,520,'外伸 520')
line('M230 45H945M230 560H945M130 1105H945M272 1500H945M125 1810H945',rust,3)
for(const [y,label,desc] of [
 [45,'柜顶灯槽','距吊顶 '+Y(top)+'，暖光向上洗墙'],
 [560,'浅橡木对开浅柜','深 '+depth+'，门面退进 '+(full-depth)+'，柜底高 '+bottom],
 [1105,'开放置物格','净高 '+(bottom-sill)+'，石材背板，柜底嵌灯'],
 [1500,'双档冲水面板','中心高 1025，预留检修通道'],
 [1810,'暗装水箱和支架','半墙含台面高 '+sill+'，总深 '+full]
]){
 text(985,y+14,label,55,ink,600)
 text(985,y+92,desc,45,muted)
}
svg.push('</g></g>')
line('M150 2750H4050','#a6b3ac',3)
text(150,2860,'尺寸为模型暂定值。定制前复核水箱支架、检修口、柜体固定和防潮用电条件。',47,muted)
text(4050,2860,'A4     /     方案图',47,teal,600,'end')
svg.push('</svg>')
writeFileSync('../双盆版/主卧厕间-北墙立面.svg',svg.join('\n'))
