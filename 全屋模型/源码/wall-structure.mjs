// 《住宅承重结构》A4 户型。照片有折痕且未标尺寸，分界按相邻洞口和墙角估位。
// 沿 data.js 的墙轴递增列出 [起点, 类型]。只裁切实墙，不据照片改动洞口或净距。
const runs = [
  // 北立面：厨房窗两端、工作阳台东侧转角、客卫水井外侧。
  [[1320,'shear'],[1850,'unit'],[3530,'unit'],[3720,'shear'],[4270,'unknown'],
   [5720,'review'],[5960,'unit'],[7910,'shear']],
  [[0,'shear'],[310,'pc'],[2100,'shear']],                              // 厨房西墙
  [[0,'shear'],[1050,'block'],[2000,'shear']],                         // 厨房东墙
  [[1550,'shear'],[2020,'block'],[3050,'block'],[3300,'shear']],       // 厨房门两侧
  [[2500,'block'],[3450,'shear']],                                      // 入户东侧
  [[-250,'block'],[1365,'shear']],
  [[4270,'block'],[5300,'review']],                                   // 工作阳台门东墙垛
  [[0,'review']],                                                      // 工作阳台与客卫之间
  [[1200,'block']],                                                    // 客卫门、主卫西墙
  [[5550,'block'],[7350,'shear']],                                     // 两卫之间
  // 东立面从客卫至主卧，主卫开窗、衣帽间南端至主卧北段为分界参照。
  [[0,'shear'],[180,'pc'],[1820,'shear'],[2370,'unit'],[4010,'shear'],
   [4390,'pc'],[5210,'shear'],[5600,'unit'],[7390,'shear'],[7770,'pc'],[9080,'shear']],
  [[5550,'block']],[[4530,'block']],[[5400,'block']],[[4050,'block']],
  [[6180,'block'],[7450,'shear'],[7840,'pc'],[9110,'shear']],           // 主卧西墙
  [[4270,'shear'],[4570,'unit'],[7470,'unit'],[7660,'shear']],
  [[0,'shear'],[585,'unit'],[3555,'unit'],[3745,'shear']],             // 南阳台门
  [[5100,'block'],[8500,'shear']],                                     // 多功能房东墙
  [[-3890,'block']],
  [[6075,'block'],[6550,'shear'],[6940,'pc'],[8540,'shear']],           // 多功能房西墙
  [[-3650,'shear'],[-3550,'unit'],[-790,'unit'],[-600,'shear']]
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
  brick:bond(118,88,'#d1ddde','#324e54'),
  review:[88,88,'<rect width="88" height="88" fill="#354a51"/><circle cx="44" cy="44" r="21" fill="#ffc778"/>'],
  unknown:[78,78,'<rect width="78" height="78" fill="#fff2da"/><circle cx="39" cy="39" r="14" fill="#b4691d"/>']
}
export const names = {
  shear:'剪力墙',pc:'预制剪力墙',block:'砌块墙',acoustic:'隔音墙',brick:'砖墙',
  enclosure:'预制围护墙',unit:'预制构件',review:'疑似剪力墙',unknown:'类别待核'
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
