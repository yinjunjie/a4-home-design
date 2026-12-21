// 单位 mm。业主确认整组尺寸，连接架包含在总高内。单机分高仅用于示意。
export const unitWidth=600, unitDepth=600, top=1700
export const connector=36, machineHeight=(top-connector)/2
export const clearance=5, base=top+clearance, ceiling=2540
// 机器居中，侧面敞开。上柜独立安装，宽度与机位一致。
export const left=6530, right=7180, center=(left+right)/2
export const width=right-left, depth=unitDepth, sideGap=(width-unitWidth)/2
// 正面与竖管北侧齐平。保留原墙位，机后管线空间单列。
export const northFront=4040, serviceDepth=50
export const wallBack=northFront+depth+serviceDepth, wallFace=wallBack+100
export const machineSize=unitWidth+' × '+unitDepth+' × '+top
export const openingSize=width+' × '+depth+' × '+base
export const cabinetSize=width+' × '+depth+' × '+(ceiling-base)
// 主卫入口
export const opening=650, leaf=opening+50, travel=leaf-25
export const bathEntry=2940
