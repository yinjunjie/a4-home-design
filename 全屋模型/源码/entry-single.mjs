// 已导出模型的门轴 X=5670，舱门半径 235。用正投影表达舱门和餐厅门洞的关系。
import {readFileSync,writeFileSync} from 'node:fs'
import {singleFront} from './laundry.js'
const out='../单盆版/'
const source=readFileSync(out+'单盆版平面.svg','utf8')
const base=source.slice(source.indexOf('<g id="floors"'),source.indexOf('<g id="dims"'))
 .replace(/<path d="M5670 [^>]+\/>/,'').replace(/<text x="5880"[^<]+<\/text>/,'')
 .replace('门净宽 650','入口 650')
const hinge=singleFront-10, tip=hinge+470
const ink='#20383f',teal='#0b7169',gray='#526f76',rust='#a34c1f'
function t(x,y,s,size=74,c=ink,w=500){
 return `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${w}">${s}</text>`
}
const file=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="4100 1400 6030 3450" width="301.5mm" height="172.5mm" font-family="'Noto Sans CJK SC','Microsoft YaHei','PingFang SC',sans-serif" stroke-linejoin="round">
<title>单盆版 · 洗衣机门与餐厅入口</title>
${source.match(/<defs>.*?<\/defs>/s)[0]}
<clipPath id="crop"><rect x="4210" y="2120" width="4000" height="2410"/></clipPath>
<rect x="4100" y="1400" width="6030" height="3450" fill="white"/>
${t(4270,1700,'A4',150,teal,700)}${t(4560,1700,'单盆版 · 洗衣机开门范围',135,ink,700)}
${t(9010,1688,'上北下南   /   单位 mm',76,gray)}
<path d="M4270 1820H9960" stroke="${ink}" stroke-width="10"/>
<g clip-path="url(#crop)">${base}</g>
<g transform="translate(5670 ${hinge})">
<path d="M0 0H470 A470 470 0 0 1 0 470Z" fill="#ffd1a6" fill-opacity=".6" stroke="${rust}" stroke-width="8" stroke-dasharray="23 14"/>
<rect x="-10" width="45" height="470" rx="13" fill="${rust}"/>
<circle r="19" fill="white" stroke="${rust}" stroke-width="10"/>
${t(130,240,'90°',92,rust,700)}
</g>
<path d="M5550 3120H5660M5550 ${tip}H5660" stroke="${rust}" stroke-width="6" stroke-dasharray="13 10"/>
<path d="M6230 ${singleFront}h90M6230 3740h90M6290 ${singleFront}V3740" stroke="${teal}" stroke-width="6"/>
${t(6330,3505,'约 '+(3740-singleFront),76,teal,700)}
${t(8370,2370,'预留 650 × 650',96,teal,700)}
${t(8370,2540,'含舱门暂按深 600，背后留 50。')}
${t(8370,2680,'机位前沿比门洞北端靠北 100。')}
${t(8370,3040,'左铰舱门模拟',96,rust,700)}
${t(8370,3210,'橙色为直径 470 的舱门扫过范围。')}
${t(8370,3350,'打开 90° 后，舱门伸入入口一带，')}
${t(8370,3490,'沿门洞方向重叠约 '+(tip-3120)+'。')}
${t(8370,3850,'进出与取衣',96,teal,700)}
${t(8370,4020,'舱门未碰到马桶，仍会挡住脚步。')}
${t(8370,4160,'选型前按实机开门图核对站位，')}
${t(8370,4300,'并现场试走进出路线。')}
${t(4270,4730,'开门推演仅针对下层洗衣机。重叠长度沿南北方向测量，不代表门洞净宽减少量。',74,gray)}
</svg>`
writeFileSync(out+'洗衣机开门范围.svg',file)
