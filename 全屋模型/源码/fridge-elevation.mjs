import {writeFileSync} from 'node:fs'
const a=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4300 3570" width="430mm" height="357mm" font-family="Noto Sans CJK SC,Microsoft YaHei,sans-serif" fill="#20353c"><title>双冰箱立面 · 精装灰柜与随墙窄拉篮</title>
<defs><pattern id="oak" width="90" height="1080" patternUnits="userSpaceOnUse">
<rect width="90" height="1080" fill="#d9b896"/>
<path d="M9 0V1080M34 0C34 300 8 560 34 1080M56 0Q78 380 56 1080M81 0V1080" stroke="#be9975" stroke-width="3" fill="none"/>
</pattern></defs><rect width="4300" height="3570" fill="white"/>`]
function text(x,y,t,s=55,c='#20353c',anchor='middle'){a.push(`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${anchor}">${t}</text>`)}
function rect(x,y,w,h,c){a.push(`<rect x="${x}" y="${3050-y-h}" width="${w}" height="${h}" fill="${c}" stroke="#47565b" stroke-width="2"/>`)}
const gray='#78797b'
text(125,155,'A4   /   餐厅双冰箱立面',94,'#116b63','start')
text(4170,154,'双盆 B    /    单位 mm',58,'#526267','end')
for(const [x,wall,label] of [[240,'#c5bbae','暖灰米色'],[2610,'url(#oak)','浅橡木竖纹']]){
 text(x+725,303,'墙面与窄拉篮 · '+label,70)
 rect(x,2510,1450,190,wall)
 rect(x,0,100,2510,wall)
 for(const k of [0,600]){
  const l=x+100+k
  rect(l,0,600,130,gray)
  for(let j=0;j<5;j++)rect(l+50,38+j*11,500,3,'#303338')
  rect(l+3,1911,594,552,gray)
  text(l+300,892,'顶柜',55,'white')
  rect(l+205,1950,190,10,'#e1e2e2')
  for(const [y,h,label] of [[130,688,'冷冻'],[824,1081,'冷藏']]){
   rect(l+2,y,596,h,gray)
   text(l+300,3050-y-h/2,label+'  '+h,55,'white')
   rect(l+200,y===130?763:876,200,10,'#e1e2e2')
  }
 }
 rect(x+100,2463,1200,47,gray)
 rect(x+1300,0,150,123,wall)
 rect(x+1302,1911,146,595,wall)
 for(const [y,h] of [[130,688],[824,1081]]){
  rect(x+1302,y,146,h,wall)
  rect(x+1349,y===130?763:876,52,12,'#977d55')
 }
 text(x+725,3160,'100   +   600   +   600   +   150   =   1450')
}
for(const [y,t] of [[0,'完成地面'],[130,'门底 130'],[821,'818 – 824'],[1905,'门顶 1905'],[2510,'柜高 2510']]){
 a.push(`<path d="M1690 ${3050-y}H1930M2370 ${3050-y}H2610" fill="none" stroke="#128178" stroke-width="4" stroke-dasharray="18 14"/>`)
 text(2150,3070-y,t,58,'#116b63')
}
text(2150,3350,'双冰箱柜沿用精装灰。右侧 150 mm 窄拉篮与墙面同色，上下门板与冰箱对缝，中缝 6 mm。',62)
text(2150,3480,'饰面颜色及木纹为示意。柜体尺寸为模型估算，安装前请复核铰链、拉手、拉篮导轨和顶部排风。',50,'#526267')
writeFileSync('../餐厅双冰箱立面.svg',a.join('\n')+'</svg>')
