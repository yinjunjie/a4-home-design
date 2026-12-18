import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
for(const [name,w] of [
 ['餐厅双冰箱立面',1720],
 ['双盆版/双盆版平面',1320],['双盆版/双盆B平面',1320],['单盆版/单盆版平面',1320],['单盆互换版/单盆互换版平面',1320],
 ['单盆版/两版平面对照',2000],['单盆版/洗衣机开门范围',1600],['单盆版/立面与机电复核',1800]
]){
 const base=resolve('..',name)
 execFileSync('inkscape',[base+'.svg','-w',String(w),'-o',base+'.png'])
}
