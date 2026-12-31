// 原衣帽间整套木门，双盆 B 与主卫改儿童房 复用。以右铰、内开为基准，单位 mm。
export function closetLeaf(door,local){
  local(door,'门芯',-352,1082,20,704,2140,36,'wood')
  for(const side of [-1,1]){
   local(door,'木饰面',-352,1082,20+side*19,698,2136,2,'veneer')
   for(const y of [344,1860])local(door,'门扇嵌条',-352,y,20+side*20,696,5,2,'brass')
   local(door,'锁座',-624,995,20+side*22,52,148,6,'coal')
   local(door,'把手底座',-624,1010,20+side*44,19,20,42,'brass')
   local(door,'门把手',-572,1010,20+side*64,126,20,18,'coal')
  }
}

export function closetFrame(box,x,z){
 for(const left of [x-24,x+745])box(left,z+199,59,34,0,2220,'wood','原衣帽间 · 门套')
 box(x-24,z+199,828,34,2164,58,'wood','原衣帽间 · 上门套')
 for(const left of [x,x+745])box(left,z,35,200,0,2160,'door','原衣帽间 · 门框')
}
