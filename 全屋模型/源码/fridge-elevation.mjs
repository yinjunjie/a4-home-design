import {writeFileSync} from 'node:fs'
const a=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4300 3570" width="430mm" height="357mm" font-family="Noto Sans CJK SC,Microsoft YaHei,sans-serif" fill="#20353c"><rect width="4300" height="3570" fill="white"/><title>双冰箱立面 · 侧柜对照</title>`]
function text(x,y,t,s=55,c='#20353c',anchor='middle'){a.push(`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${anchor}">${t}</text>`)}
function rect(x,y,w,h,c='#e6ded1'){a.push(`<rect x="${x}" y="${3050-y-h}" width="${w}" height="${h}" fill="${c}" stroke="#526267" stroke-width="2"/>`)}
text(125,155,'A4   /   餐厅双冰箱立面',94,'#116b63','start')
text(4170,154,'双盆版与单盆版共用    /    单位 mm',58,'#526267','end')
for(const [i,x] of [240,2610].entries()){
 text(x+725,303,i?'侧封板':'上下窄拉篮',75)
 rect(x,2510,1450,190)
 rect(x,0,100,2510)
 for(const k of [0,600]){
  const l=x+100+k
  rect(l,0,600,130,'#b3aea5')
  for(let j=0;j<5;j++)rect(l+50,38+j*11,500,3,'#47565b')
  rect(l+3,1911,594,552)
  text(l+300,892,'顶柜')
  for(const [y,h,label] of [[130,688,'冷冻'],[824,1081,'冷藏']]){
   rect(l+2,y,596,h)
   text(l+300,3050-y-h/2,label+'  '+h)
   rect(l+200,y===130?763:876,200,12,'#977d55')
  }
 }
 rect(x+100,2463,1200,47)
 if(i)rect(x+1300,0,150,2510,'#d2c4b2')
 else{
  rect(x+1300,0,150,123)
  rect(x+1302,1911,146,595)
  for(const [y,h] of [[130,688],[824,1081]]){
   rect(x+1302,y,146,h,'#c7dfd8')
   rect(x+1349,y===130?763:876,52,12,'#977d55')
  }
 }
 text(x+725,3160,'100   +   600   +   600   +   150   =   1450')
}
for(const [y,t] of [[0,'完成地面'],[130,'门底 130'],[821,'818 – 824'],[1905,'门顶 1905'],[2510,'柜高 2510']]){
 a.push(`<path d="M1690 ${3050-y}H2610" fill="none" stroke="#128178" stroke-width="4" stroke-dasharray="18 14"/>`)
 text(2150,3020-y,t,58,'#116b63')
}
text(2150,3370,'上下拉篮与冰箱门对缝，中缝 6 mm。切换侧封板后，两台冰箱的位置保持不变。',64)
text(2150,3480,'柜体尺寸为模型估算，安装前请复核铰链、拉手、拉篮导轨和顶部排风。',50,'#526267')
writeFileSync('../餐厅双冰箱立面.svg',a.join('\n')+'</svg>')
