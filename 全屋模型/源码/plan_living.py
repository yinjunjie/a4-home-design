"""双盆 B 的电视与落地柜，和 3D 共用西北角坐标及尺寸。"""
import json
from pathlib import Path


def furnish(full, base):
    plan = json.loads(Path(__file__).with_name('furniture.json').read_text(encoding='utf-8'))
    group, rect, text, get, attr = (base[k] for k in ('group', 'rect', 'text', 'get', 'attr'))
    ink, teal = base['navy'], base['green']
    full.find(base['svg']+'desc').text += ' 客厅保留 75 英寸电视，配三联落地电视柜。主卧留空。'
    layer = group(full, 'living-master', '客厅西墙 · 电视与三联落地柜')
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
