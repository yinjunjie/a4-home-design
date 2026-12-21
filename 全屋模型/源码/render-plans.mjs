import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
for(const [name,w] of [
 ['双盆版/主卧床尾衣柜测算',2132],
 ['A4原始户型',3720],['餐厅双冰箱立面',1720],
 ['双盆版/主卫-方案B平面',3360],['双盆版/洗烘机位尺寸',1800],
 ['双盆版/双盆B-主卫原外移门局部平面',1320],['双盆版/主卧厕间-北墙立面',1600]
]){
 const base=resolve('..',name)
 execFileSync('inkscape',[base+'.svg','-w',String(w),'-o',base+'.png'])
}
