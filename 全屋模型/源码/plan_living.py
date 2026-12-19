"""双盆 B 的电视与落地柜，和 3D 共用西北角坐标及尺寸。"""
import json
from pathlib import Path


def furnish(full, base):
    plan = json.loads(Path(__file__).with_name('furniture.json').read_text(encoding='utf-8'))
    group, rect, text, get, attr = (base[k] for k in ('group', 'rect', 'text', 'get', 'attr'))
    ink, teal = base['navy'], base['green']
    full.find(base['svg']+'desc').text += ' 客厅保留 75 英寸电视，配三联落地电视柜。主卧床尾衣柜含挂衣双抽与两组对开门。'
    layer = group(full, 'living-master', '客厅电视柜与主卧衣柜')
    full.insert(full.index(get(full,'dimensions')), layer)
    x,z,d,w = plan['console']
    g = group(layer, 'fit-console', '三联电视柜')
    rect(g,x,z,d,w,'#adbac3',stroke=ink,stroke_width=10,rx=8)
    for i in range(3):
        rect(g,x+10,z+i*w/3+9,d-20,w/3-18,'#f6f7f8',stroke='#677683',stroke_width=6)
        rect(g,x+d,z+(i+.5)*w/3-29,plan['handleProjection'],58,ink)
    x1,z1,d1,w1 = plan['tv']
    rect(group(layer,'fit-tv','75 英寸电视'),x1,z1,d1,w1,ink)
    def label(offset, title, color, size):
        cx,cy=x+offset,z+w/2
        attr(text(g,cx,cy,title,size,color,600),transform=f'rotate(-90 {cx} {cy})')
    label(238,f"{plan['tvInches']} 英寸电视",ink,119)
    label(d+170,f'电视柜  {w} × {d}',teal,122)
    x,z,d,w = plan['wardrobe']
    bay = plan['entryBay']
    g = group(layer,'fit-wardrobe','主卧床尾衣柜与入门挂衣区')
    rect(g,x,z,d,w,'#f0e8dc',stroke=ink,stroke_width=10)
    rect(g,x,z,d,bay,'#d8d1ca',stroke=ink,stroke_width=8)
    rect(g,x,z,d,22,'#765039')
    rect(g,x+285,z+22,26,bay-22,ink)
    rect(g,x+d-20,z+bay,20,w-bay,ink)
    pitch=(w-bay)/4
    for i in range(4):
        a=x+d
        b=z+bay+(i+i%2)*pitch
        sign=1 if i%2==0 else -1
        base['add'](g,'path',d=f'M{a} {b}h{pitch}a{pitch} {pitch} 0 0 {1 if sign>0 else 0} {-pitch} {sign*pitch}',
                    fill='none',stroke=teal,stroke_width=7,stroke_dasharray='29 17')
    cx,cy=x+335,z+(w+bay)/2
    attr(text(g,cx,cy,f'衣柜 {w} × {d}',131,ink,600),transform=f'rotate(-90 {cx} {cy})')
