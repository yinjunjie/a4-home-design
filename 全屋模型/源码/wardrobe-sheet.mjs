// 平面与模型共享两柜定位。房门取全开占位，家具为试排值。
import {writeFileSync} from 'node:fs'
import plan from './furniture.json' with {type:'json'}
const [x,z,d,w]=plan.wardrobe,h=plan.wardrobeHeight
const pitch=w/4,door=z-7005,curtain=9530-z-w
const ink='#213735',green='#086a62',gray='#596b6d',clay='#a24a24',line='#a6b8b3'
let s='<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1040" font-family="Noto Sans CJK SC, sans-serif">'
function box(x,y,w,h,fill,stroke='none',b=1){
 s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+b+'"/>'
}
function path(d,c=ink,b=2,dash='none'){
 s+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+b+'" stroke-dasharray="'+dash+'" fill="none"/>'
}
function text(x,y,label,size=24,c=ink,align='middle',bold=500,rot=0){
 s+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="'+align+'" font-weight="'+bold+'" transform="rotate('+rot+' '+x+' '+y+')">'+label+'</text>'
}
function dim(x,y,length,label,c=green){
 path('M'+x+' '+y+'h'+length+'m0 -7v14M'+x+' '+(y-7)+'v14',c)
 text(x+length/2,y-10,label,23,c)
}
const [gx,gz,gw,gd]=plan.guestWardrobe
const margin=-250-830-gx-gw
box(0,0,1800,1040,'#fcfbf7')
text(60,80,'两卧衣柜',46,ink,'start',700)
text(290,79,'Poliform  /  Senzafine Cover 风格',29,green,'start')
text(1740,76,'双盆 B     /     单位 mm     /     北 ↑',24,gray,'end')
path('M60 116H1740M60 858H1740',line)
for(const [u,label] of [[60,'01    主卧 · 西墙'],[666,'02    次卧 · 西北角'],[1240,'03    两柜正立面']])text(u,178,label,29,green,'start',700)
const k=.143
function room(X,Y,W,D){
 box(X-10,Y-10,W*k+20,D*k+20,ink)
 box(X,Y,W*k,D*k,'#f5f0e7')
}
function cabinet(X,Y,D,W,rotate){
 s+='<g transform="translate('+X+' '+Y+') rotate('+rotate+') scale('+k+')">'
 box(0,0,D,W,'#dbcaaf',green,12)
 for(let i=0;i<4;i++){
  const r=W/4,b=(i+i%2)*r,dir=i%2?-1:1
  path('M'+D+' '+b+'h'+r+'a'+r+' '+r+' 0 0 '+(dir>0?1:0)+' '+(-r)+' '+dir*r,green,9,'36 22')
 }
 text(D/2+48,W/2,W+' × '+D,155,ink,'middle',600,-90)
 s+='</g>'
}
const X=a=>80+(a-4270)*k,Y=a=>270+(a-6180)*k
room(80,270,3650,3350)
for(const [a,b,t] of [[4350,5260,'房门'],[6270,7050,'厕间']]){
 box(X(a),258,(b-a)*k,14,'#fcfbf7');text(X((a+b)/2),242,t,21)
}
box(X(4335),270,6,825*k,'#b99f82',ink)
path('M'+X(4377)+' '+Y(7005)+'a118 118 0 0 0 118 -118',gray,2,'7 5')
box(X(4760),Y(9530),2710*k,11,'#d0e5e6')
cabinet(X(x),Y(z),d,w,0)
text(405,532,'主卧',32)
text(405,578,'3650 × 3350',24,gray)
text(335,794,'门侧留 '+door+'   /   南窗侧留 '+curtain,23,green)
const U=a=>676+(a+3650)*k,V=a=>288+(a-6075)*k
room(676,288,3400,3050)
box(U(-250)-1,V(6300),14,900*k,'#fcfbf7')
box(U(-1080),V(6335),830*k,6,'#b99f82',ink)
path('M'+U(-1080)+' '+V(6335)+'a119 119 0 0 0 119 119',gray,2,'7 5')
box(U(-3420),V(9125),2630*k,11,'#d0e5e6')
cabinet(U(gx+gw),V(gz),gd,gw,90)
dim(U(gx+gw),263,margin*k,margin,clay)
path('M'+U(gx+gw)+' 268V296M'+U(-1080)+' 268V323',clay,1.5)
text(920,555,'次卧',32)
text(920,601,'3400 × 3050',24,gray)
text(920,794,'沿北墙，柜门朝南   /   距全开房门约 '+margin,23,green)
const scale=.205,L=1250,T=250,F=T+h*scale,R=L+w*scale
dim(L,231,w*scale,'总宽 '+w)
box(L,T,w*scale,h*scale,'#796b58',ink,2)
for(let i=0;i<4;i++){
 const a=L+i*pitch*scale
 box(a+1,T+1,pitch*scale-2,F-T-11,'#e3d3bd','#99866f',1.5)
 for(const v of [800,990])path('M'+(a+2)+' '+(F-v*scale)+'h'+(pitch*scale-4),'#907d68',1.3)
 box(a+(i%2?2:pitch*scale-11),F-990*scale,9,190*scale,'#ecdcc4','#75614e',1.4)
}
text(1737,(T+F)/2,'柜高 '+h,23,gray,'middle',500,-90)
text(1476,810,'四扇等分   /   每扇占宽 '+pitch,23,green)
text(60,918,'奶咖色荔枝皮纹，哑光香槟金细框，同色包覆拉手。柜深含门板，拉手另凸约 28。两柜内部暂留空。',24,ink,'start')
text(60,973,'开门弧线仅示意。尺寸为模型试排值，现场复核房门、窗帘、插座、吊顶与安装余量。',23,gray,'start')
s+='</svg>'
writeFileSync('../双盆版/主卧床尾衣柜测算.svg',s)
