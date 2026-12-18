import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
for(const [name,w,output=name] of [
 ['餐厅双冰箱立面',1720],
 ['双盆版/双盆B平面',1320,'双盆版/双盆B局部平面'],['双盆版/主卧厕间-北墙立面',1600]
]){
 const base=resolve('..',name)
 execFileSync('inkscape',[base+'.svg','-w',String(w),'-o',resolve('..',output+'.png')])
}
