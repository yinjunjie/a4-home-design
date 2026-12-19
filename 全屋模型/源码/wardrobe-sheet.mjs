// 按家具定位和主卧内墙绘制宽度测算。虚线床架仅作通道校核。
import {writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import plan from './furniture.json' with {type:'json'}
const [x,z,d,w]=plan.wardrobe,bay=plan.entryBay,h=plan.wardrobeHeight
const pitch=(w-bay)/4,gap=5740-x-d,door=z-7005,curtain=9530-z-w
const ink='#213735',green='#086a62',gray='#596b6d',clay='#a24a24',line='#a6b8b3'
let s='<svg xmlns="http://www.w3.org/2000/svg" width="1640" height="1110" font-family="Noto Sans CJK SC, sans-serif">'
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
box(0,0,1640,1110,'#fcfbf7')
text(60,85,'主卧床尾衣柜',51,ink,'start',700)
text(416,83,'宽度测算',34,green,'start')
text(1580,80,'双盆 B     /     单位 mm     /     模型试排',25,gray,'end')
path('M60 124H1580M60 941H1580',line)
text(60,181,'01    西墙可用长度',30,green,'start',700)
text(975,181,'02    从床尾看向西墙',30,green,'start',700)
const k=.18,X=n=>200+(n-4270)*k,Y=n=>285+(n-6180)*k
const a=X(x),b=Y(z),f=X(x+d),g=Y(z+w)
box(182,267,693,639,ink)
box(200,285,657,603,'#f6f0e6')
for(const [l,r,label] of [[4350,5260,'卧室门'],[6270,7050,'主卧厕间']]){
 box(X(l),265,(r-l)*k,22,'#fcfbf7')
 text(X((l+r)/2),250,label,23)
}
box(X(4760),888,2710*k,20,'#d8e6e7')
path('M'+X(4760)+' 898h'+2710*k,gray)
text(529,881,'南窗',22,gray)
box(X(4335),285,8,825*k,'#d5bd99',ink)
path('M'+X(4377)+' '+Y(7005)+'a148.5 148.5 0 0 0 148.5 -148.5',gray,2,'8 6')
text(755,330,'北 ↑',22)
box(a,b,d*k,w*k,'#deeee6',green,2)
box(a,b,d*k,bay*k,'#d6c4ad',ink)
box(a,b,d*k,5,'#76503b')
text(a+d*k/2,b+41,'挂衣区',21)
text(a+d*k/2,b+68,bay,21)
text(a+d*k/2+7,(b+g+bay*k)/2,'双开门区  '+(w-bay),24,green,'middle',600,-90)
for(let i=0;i<4;i++){
 const v=b+bay*k+(i+i%2)*pitch*k,dir=i%2?-1:1,r=pitch*k
 path('M'+f+' '+v+'h'+r+'a'+r+' '+r+' 0 0 '+(dir>0?1:0)+' '+(-r)+' '+dir*r,green,1.8,'6 5')
}
dim(a,b-1,d*k,d)
const bed=X(5740),head=X(7860)
path('M'+bed+' '+Y(6925)+'H'+head+'v'+1860*k+'H'+bed+'Z',gray,2,'10 7')
text((bed+head)/2,552,'原试摆床架',28,gray)
text((bed+head)/2,594,'2120 × 1860',25,gray)
text((bed+head)/2,634,'仅供测距',21,gray)
dim(f,516,gap*k,gap)
dim(f+pitch*k,714,(gap-pitch)*k,'≈ 410',clay)
for(const [top,bot,label] of [[285,Y(7005),'825'],[Y(7005),b,door],[b,g,w],[g,888,curtain]]){
 path('M145 '+top+'V'+bot+'M135 '+top+'H197M135 '+bot+'H197',green,1.6)
 text(126,(top+bot)/2+8,label,24,green,'end',600)
}
path('M880 285h24m-12 0v603m-12 0h24',gray)
text(923,586,'3350',24,gray,'middle',500,-90)
const scale=.25,L=999,T=305,F=T+h*scale,R=L+w*scale,M=R-bay*scale
dim(L,247,w*scale,'总宽 '+w)
dim(L,289,M-L,w-bay)
dim(M,289,R-M,bay,clay)
box(L,T,w*scale,h*scale,'#dcd3c4',ink,2)
box(L,F-15,M-L,15,'#ad9271')
for(let i=0;i<4;i++){
 const left=L+i*pitch*scale
 box(left+1,T+1,pitch*scale-2,F-T-17,'#f6f2e9','#918b80',1.4)
 box(left+4,T+5,pitch*scale-8,F-T-25,'none','#dbd3c6',2)
 const x=left+(i%2?10:pitch*scale-10)
 s+='<circle cx="'+x+'" cy="'+(F-1040*scale)+'" r="4.6" fill="#b58238"/>'
 text(left+pitch*scale/2,T+69,pitch,23,gray)
}
box(R-6,T,6,F-T,'#704533')
for(let j=0;j<2;j++)box(M+1,F-173+j*55,R-M-8,54,'#706d71',ink)
path('M'+(M+7)+' '+T+'v148h'+(R-M-20)+'v-148',ink,4)
path('M1484 453c0 -12 12 -5 6 0l-4 7v10l-44 28h88l-44 -28',ink,2)
text(1482,614,'开放挂衣',21)
text(1482,796,'双抽',20,'#ffffff')
text(1584,(T+F)/2,'暂高 '+h,23,gray,'middle',500,-90)
text(L+9,893,'窗侧',20,gray,'start')
text(R-12,893,'房门侧',20,gray,'end')
text(60,997,'3350 − 825 − '+door+' − '+curtain+' = '+w,33,green,'start',700)
text(60,1052,'依次扣除房门占位、门边余量和窗帘预留。',23,gray,'start')
text(818,996,'深 '+d+' 含门板，拉手另凸约 23。四扇门按等分标注。',24,ink,'start')
text(818,1052,'复尺时核对窗帘、墙插、筒灯与吊顶，尺寸不作下单依据。',22,gray,'start')
s+='</svg>'
const file='../双盆版/主卧床尾衣柜测算'
writeFileSync(file+'.svg',s)
execFileSync('inkscape',[file+'.svg','-w','2132','-o',file+'.png'])
