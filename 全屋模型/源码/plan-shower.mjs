import {screen} from './shower.js'
export function drawShower({box,path,dot,txt}){
 const {x,north,south,fixedEnd,slideEnd,jamb}=screen
 const teal='#0b7169',gray='#526f76'
 box(x,north,740,south-north,'#d4e9e9','none',0,0,'shower')
 path(`M${x} ${north}V${fixedEnd}M${x+38} ${slideEnd-850}V${slideEnd}M${x} ${south-jamb}V${south}`,teal,14)
 path(`M${x+10} ${slideEnd}V${south-jamb}`,gray,5,'none','18 22')
 path('M7280 3180V2760m-30 50l30 -50 30 50',teal,8)
 path('M7575 2370V2780M7432 2460H7718',gray,14)
 dot(7575,2780,108,gray);dot(7575,2780,96,'#fff');dot(7575,2780,22,gray)
 txt(7575,3100,'北墙花洒',82,gray,600)
 txt(7550,3360,'移门已开',84,teal,700)
 txt(7550,3650,'→ 淋浴区',84,teal,600)
}
