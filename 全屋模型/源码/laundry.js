// 洗烘安装包络（关门含凸出部），单位 mm。背部余量须由设备安装方复核。
export const depth=650, unitDepth=600
export const singleFront=2370+depth, northFront=4040
export const opening=650, leaf=opening+50, travel=leaf-25
export const entryA=2940, entrySingle=3120
export const wallBack=northFront+depth, wallFace=wallBack+100
export const machineHeight=850, connector=36, top=2*machineHeight+connector
export const clearance=20, base=top+clearance, ceiling=2540

// 面朝北墙，两套单盆方案共用 1480 mm 的总宽及同一前沿。
export const singleOptions=[
 {name:'单盆版',label:'单盆 A',basin:6320,washer:5580,trim:6258,panel:6240},
 {name:'单盆互换版',label:'单盆 B',basin:5580,washer:6410,trim:6320,panel:6382}
]
