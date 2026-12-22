// 用 gallery.mjs 的等视角截图生成对比页。标注按俯视相机 3250 mm 的垂直范围投影。
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const out='../局改预览/主卫门/'
const ink='#183635',green='#086a62',slate='#526661',rust='#9c481f'
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2472" height="2856" font-family="Noto Sans CJK SC, sans-serif"><rect width="2472" height="2856" fill="#faf9f5"/>`]
function text(x,y,label,size,color=ink,weight=400,align='start'){
 svg.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${align}">${label}</text>`)
}
function line(d,color=slate,w=2){
 svg.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`)
}
function image(x,y,name){
 const data=readFileSync(out+name+'.png').toString('base64')
 svg.push(`<image x="${x}" y="${y}" width="774" height="771" xlink:href="data:image/png;base64,${data}"/>`)
}
text(54,89,'主卫入口',65,ink,700)
text(360,87,'隐形门、内移门与巴士移门',48,green,500)
text(2418,86,'双盆 B　 /　 餐厅面向主卫，右侧为马桶方向',36,slate,400,'end')
line('M54 132H2418')
for(const [i,label] of ['餐厅看关门','主卫内看开门','全开俯视'].entries())text(54+i*795,199,label,39,ink,600)
for(const [i,style] of ['隐形门','内移门','巴士移门'].entries()){
 const y=235+i*866
 for(const [j,tag] of ['餐厅关门','主卫内看','开门俯视'].entries())image(54+j*795,y,style+'-'+tag)
 const cx=1644+387,cy=y+385.5,k=771/3250
 const X=x=>cx+(x-5860)*k,Z=z=>cy+(z-3385)*k
 // 右下角的白色矩形为洗烘上方的剖切位置，标线避开洁具和门扇。
 const px=X(i?5684:5940),py=Z(i?4250:3674.5)
 if(i){
  line(`M${X(5619)} ${py}h${130*k}m0 -9v18M${X(5619)} ${py-9}v18`,'#fff',3)
 }else{
  line(`M${px-9} ${Z(3610)}h18m-9 0v${129*k}m-9 0h18`,'#fff',3)
 }
 const tx=1684,ty=py+(i?-41:14)
 line(`M${px} ${py}H${tx+214}L${tx+165} ${ty-12}`,'#fff',3)
 svg.push(`<rect x="${tx}" y="${ty-39}" width="186" height="55" fill="#fffdf6" rx="5"/>`)
 text(tx+93,ty,i?'约 130 mm':'约 129 mm',30,rust,700,'middle')
 text(54,y+828,['01　隐形门','02　内移门','03　巴士移门'][i],43,green,700)
 text(388,y+826,i===2?'关门齐平，外移 54 mm 后南滑 690 mm':i?'贴主卫内墙向右滑动，净宽 650 mm':'右铰内推，净宽约 652 mm',36)
 text(2418,y+826,i?'门板距水箱盖侧边约 130 mm':'门板距马桶前沿约 129 mm',35,rust,500,'end')
}
svg.push('</svg>')
const src='output/build/主卫门对比.svg'
writeFileSync(src,svg.join('\n'))
execFileSync('inkscape',[src,'-o',out+'主卫门对比.png'])

// 单独展示从餐厅看到的动作顺序，和主卫门对比页共用等比例画面。
svg.length=1
svg[0]=svg[0].replaceAll('2856','1070')
text(54,89,'巴士移门',65,ink,700)
text(360,87,'餐厅看向主卫',46,green,500)
text(2418,86,'双盆 B　 /　 模型试排，外移行程需由五金厂家确认',35,slate,400,'end')
line('M54 132H2418')
for(const [i,tag] of ['餐厅关门','向餐厅移出','餐厅开门'].entries()){
 const x=54+i*795
 image(x,167,'巴士移门-'+tag)
 text(x+20,1008,['01　关门，与餐厅墙板齐平','02　门扇向餐厅移出 54 mm','03　向南滑 690 mm，距冰箱柜约 234 mm'][i],39,green,600)
}
svg.push('</svg>')
const steps='output/build/巴士移门开合.svg'
writeFileSync(steps,svg.join('\n'))
execFileSync('inkscape',[steps,'-o',out+'巴士移门开合.png'])
