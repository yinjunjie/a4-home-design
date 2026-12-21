// 与业主标注方向一致。视点和目标以米为单位，最后一列为垂直视角。
export const diningViews=[
 ['北侧吊顶延伸至门墙',[4.6,1.68,3.55],[4.98,2.52,2.51],69],
 ['东墙齐平，双冰箱靠北，南侧拉篮柜宽 250 mm',[3.99,1.04,5.82],[5.36,.33,4.59],65],
 ['主卫',[4.37,1.28,3.7],[5.42,0,3.26],61],
 ['儿童房',[4.52,1.25,3.04],[4.82,0,2.16],58],
 ['主卧',[4.2,1.2,5.07],[4.81,0,6.05],58],
 ['次卧',[1.05,1.21,7.1],[-.12,0,6.75],57],
 ['厨房',[3.08,1.22,3.47],[2.61,0,2.5],58]
]
export async function diningSheet(page,images){
 const row=(start,count)=>'<div>'+images.slice(start,start+count).map((data,i)=>
  '<figure><img src="data:image/png;base64,'+data+'"><figcaption>'+diningViews[start+i][0]+'</figcaption></figure>'
 ).join('')+'</div>'
 await page.setViewportSize({width:1728,height:900})
 await page.setContent(`<!doctype html><meta charset="utf-8"><style>
 body{margin:0;padding:42px 48px;background:#faf9f5;font:28px 'Noto Sans CJK SC',sans-serif;color:#20353c}
 header,div{display:flex;justify-content:space-between;gap:24px;align-items:baseline}
 header{border-bottom:2px solid #20353c;padding-bottom:18px;margin-bottom:28px}
 b{font-size:44px}span,h2{color:#08776e}h2{font-size:34px;margin:14px 0 22px}
 figure{margin:0;flex:1;min-width:0}img{display:block;width:100%}figcaption{padding:12px 0 22px}
 </style><header><b>餐厅东墙与门口吊顶</b><span>双盆 B　 /　 方案 2 内移门</span></header>
 ${row(0,2)}<h2>五处门洞沿用客餐厅大理石</h2>${row(2,2)}${row(4,3)}`)
 await page.screenshot({path:'../局改预览/餐厅与门洞.png',fullPage:true})
}
