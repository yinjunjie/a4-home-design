// 从两份矢量图复用相同坐标范围，保持同一比例，避免手工重绘。
import {readFileSync,writeFileSync} from 'node:fs'
const out='../单盆版/'
const ink='#20383f',green='#0b7169',gray='#526f76'
function label(x,y,t,size=95,color=ink,weight=500,align='start'){
 return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${align}" fill="${color}">${t}</text>`
}
function panel(x,single){
 const svg=readFileSync(single?out+'单盆版平面.svg':'../方案A/方案A平面.svg','utf8')
 const begin=svg.indexOf('<g id="floors"'),end=svg.indexOf('<g id="dims"')
 if(begin<0||end<=begin)throw Error('须有空间边界和尺寸图层')
 const body=svg.slice(begin,end).replaceAll(/id="([^"]+)"/g,`id="${single?'s':'a'}-$1"`)
 const title=single?'单盆版':'方案 A'
 const note=single?'台面深 500 → 650，与洗烘齐平':'背墙北移 50，借位 310 → 260'
 return `<g transform="translate(${x},0)">
 ${label(0,697,title,167,single?green:ink,700)}
 ${label(4140,686,note,103,gray,500,'end')}
 <g transform="translate(-4010,-1310)">${body}</g>
 <path d="M0 5520 H4140" stroke="#aec3c1" stroke-width="6"/>
 ${label(0,5740,'厕间净深',104,gray)}
 ${label(575,5740,single?'盆侧 1450 · 坐便侧 1240':'1190',124,green,700)}
 ${label(2360,5740,'壁挂马桶前方',104,gray)}
 ${label(3190,5740,single?'约 720':'约 670',145,green,700)}
 </g>`
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 9160 6270" width="458mm" height="313.5mm" stroke-linejoin="round" font-family="'Noto Sans CJK SC', 'Microsoft YaHei', 'PingFang SC', sans-serif">
<title>主卫与主卧厕间 · 两版平面对照</title>
${readFileSync(out+'单盆版平面.svg','utf8').match(/<defs>.*?<\/defs>/s)[0]}
<rect width="9160" height="6270" fill="white"/>
${label(230,312,'A4',196,green,700)}
${label(645,303,'主卫与主卧厕间',165,ink,700)}
${label(8930,298,'主卫门净宽 650　 /　单位 mm　 /　北 ↑',105,green,600,'end')}
<path d="M230 418H8930" stroke="${ink}" stroke-width="10"/>
<path d="M4580 545V5800" stroke="#aec3c1" stroke-width="5"/>
${panel(230,false)}${panel(4790,true)}
<path d="M230 5895H8930" stroke="${ink}" stroke-width="7"/>
${label(230,6100,'方案 A 的洗烘正面仍与竖管北边齐平，主卧厕间净深增加 50。单盆版仅加深主卫台面，厕间小盆不变。',100,gray)}
${label(8930,6100,'尺寸待复测',100,gray,500,'end')}
</svg>`
writeFileSync(out+'两版平面对照.svg',svg)
