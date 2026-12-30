// 原始平面专用。侯工图南侧轴距 3800 / 4300 / 3900，北侧 2750 / 1800 / 2100。
// 轴线 X = -3925、-125、1425、4175、5975、8075，北外墙轴线 Y = -140。
// 4300 - 4050 - 2×25 = 200，2750 - 2470 - 2×40 = 200。
// 开发商图薄隔墙约为厚墙的一半。沿用模型洞口，不影响 --layout 或三维坐标。
// [名称, 墙身两面, 沿轴起止, 负侧饰面, 正侧饰面, 可选的分段变化 [起点,负侧,正侧]]
const profiles = [
  ['北外墙',-240,-40,1325,8175,0,40,[[4275,0,25],[6075,0,40]]],
  ['厨房西墙',1325,1525,-40,2560,25,40],
  ['厨房东墙',4075,4275,-40,2560,40,25],
  ['厨房南墙',2360,2560,1525,4075,40,25],
  ['入户东墙',1875,2075,2560,5060,25,25],
  ['入户门墙',4860,5060,-225,1875,25,25],
  ['工作阳台南墙',960,1160,4275,6075,25,25,[[5525,25,40]]],
  ['工作阳台东墙',5875,6075,-40,960,25,40],
  ['客卫和主卫西墙',5425,5525,1160,4560,25,40],
  ['两卫共墙',2160,2360,5525,7975,40,40],
  ['东外墙',7975,8175,-40,9760,40,0,[[4560,25,0]]],
  ['主卫与衣帽间隔墙',4460,4560,5525,7975,40,25],
  ['衣帽间西墙',5425,5525,4560,6160,25,25],
  ['衣帽间南墙',6060,6160,5525,7975,25,25],
  ['主卧入口墙',5960,6160,4075,5425,25,25],
  ['主卧西墙',4075,4275,6160,9760,25,25],
  ['主卧南墙',9560,9760,4275,7975,25,0],
  ['客厅南墙',9560,9760,-25,4075,25,25],
  ['次卧东墙',-225,-25,5060,9760,25,25],
  ['次卧北墙',5860,6060,-4025,-225,25,25],
  ['次卧西墙',-4025,-3825,6060,9360,0,0], // 内衬、粉刷另绘
  ['次卧南墙',9160,9360,-3825,-225,25,0]
]
export function originalWalls(model){
  return profiles.map(([name,a,b,start,stop,minus,plus,changes=[]],i)=>{
    const [axis,,,,,holes]=model[i]
    return [axis,a,b,start,stop,holes,name,[[start,minus,plus],...changes]]
  })
}

// 完成面净距。客卫由两块拼合，工作阳台南墙的过道侧和客卫侧相差 15 mm。
export function originalFloors(model){
  const faces=[
    [0,5935,4050,9535],[0,5085,2100,5935],[2100,2585,5400,5935],
    [1565,0,4035,2320],[4300,6185,7950,9535],[5550,4585,7950,6035],
    [5565,2400,7935,4420],[-3650,6085,-250,9135],
    [5565,1200,7935,2120],[6115,0,7935,1200],
    [0,9785,4050,11035],[4300,-15,5850,935],[4300,1185,5400,2585]
  ]
  return faces.map((box,i)=>[...box,...model[i].slice(4)])
}

// 《住宅承重结构》照片只用于分段估位。沿墙轴递增列出 [起点, 类型]。
const runs = [
  // 北立面：厨房窗两端、工作阳台东侧转角、客卫水井外侧。
  // 业主确认工作阳台北窗两侧短墙及与客卫之间的 L 形墙为剪力墙。
  [[1320,'shear'],[1850,'unit'],[3530,'unit'],[3720,'shear'],[4270,'shear'],
   [5720,'shear'],[6075,'unit'],[7910,'shear']],
  [[-40,'shear'],[310,'pc'],[2100,'shear']],                           // 厨房西墙
  [[-40,'shear'],[1050,'block'],[2000,'shear']],                       // 厨房东墙
  [[1525,'shear'],[2035,'block'],[3050,'block'],[3300,'shear']],       // 厨房门两侧
  [[2500,'block'],[3450,'shear']],                                      // 入户东侧
  [[-250,'block'],[1365,'shear']],
  [[4270,'block'],[5300,'shear']],                                    // 工作阳台门东墙垛
  [[-40,'shear']],                                                     // 工作阳台与客卫之间
  [[1160,'block']],                                                    // 客卫门、主卫西墙
  [[5525,'block'],[7350,'shear']],                                     // 两卫之间
  // 东立面从客卫至主卧，主卫开窗、衣帽间南端至主卧北段为分界参照。
  [[-40,'shear'],[180,'pc'],[1820,'shear'],[2360,'unit'],[4010,'shear'],
   [4390,'pc'],[5210,'shear'],[5600,'unit'],[7390,'shear'],[7770,'pc'],[9080,'shear']],
  [[5525,'block']],[[4560,'block']],[[5525,'block']],[[4075,'block']],
  [[6160,'block'],[7450,'shear'],[7840,'pc'],[9110,'shear']],           // 主卧西墙
  [[4270,'shear'],[4570,'unit'],[7470,'unit'],[7660,'shear']],
  [[-25,'shear'],[585,'unit'],[3555,'unit'],[3745,'shear']],           // 南阳台门
  [[5060,'block'],[8500,'shear']],                                     // 多功能房东墙
  [[-4025,'block']],
  [[6060,'block'],[6550,'shear'],[6940,'pc'],[8540,'shear']],           // 多功能房西墙
  [[-3825,'shear'],[-3550,'unit'],[-790,'unit'],[-600,'shear']]
]

const diagonal = (bg,color,spacing) => [spacing,spacing,
  `<rect width="${spacing}" height="${spacing}" fill="${bg}"/><path d="M0 0V${spacing}" stroke="${color}" stroke-width="32"/>`,
  ' patternTransform="rotate(40)"']
const bond = (w,h,bg,stroke) => [w,h,
  `<rect width="${w}" height="${h}" fill="${bg}"/><path d="M0 0H${w}M0 ${h/2}H${w}M0 0V${h/2}M${w/2} ${h/2}V${h}" stroke="${stroke}" stroke-width="12"/>`]
const patterns = {
  pc:diagonal('#284952','#acc6ca',72),
  acoustic:diagonal('#dee7e8','#476872',50),
  enclosure:diagonal('#ffffff','#526e76',92),
  unit:bond(218,156,'#ebf3f3','#52737a'),
  brick:bond(118,88,'#d1ddde','#324e54')
}
export const names = {
  shear:'剪力墙',pc:'预制剪力墙',block:'砌块墙',acoustic:'隔音墙',brick:'砖墙',
  enclosure:'预制围护墙',unit:'预制构件'
}
export function definitions(){
  return Object.entries(patterns).map(([id,[w,h,body,transform='']])=>
    `<pattern id="type-${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${transform}>${body}</pattern>`).join('\n')
}
export function wallFill(kind){
  if(!names[kind])throw Error('未定义的墙体图例 '+kind)
  return kind==='shear'?'#20353c':kind==='block'?'#fff':`url(#type-${kind})`
}
export function sections(index,start,end){
  const parts=[]
  let cursor=start
  for(const [i,[from,kind]] of runs[index].entries()){
    const until=runs[index][i+1]?.[0]??Infinity
    if(until<=start||from>=end)continue
    const stop=Math.min(end,until)
    if(from>cursor||stop<=cursor)throw Error('墙段分界错位 '+index)
    parts.push([cursor,stop,kind])
    cursor=stop
  }
  if(cursor!==end)throw Error('墙段遗漏 '+index)
  return parts
}
