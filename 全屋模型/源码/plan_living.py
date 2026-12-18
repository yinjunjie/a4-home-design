"""双盆 B 的客厅及主卧家具。家具外沿与 three.js 共用毫米坐标。"""
import json
from pathlib import Path


def furnish(full, base):
    plan = json.loads(Path(__file__).with_name('furniture.json').read_text(encoding='utf-8'))
    group, rect, text, line, add, get, attr = (base[k] for k in
        ('group', 'rect', 'text', 'line', 'add', 'get', 'attr'))
    ink, teal = base['navy'], base['green']
    paper, linen, navy, red = '#fffdf7', '#e8dece', '#345679', '#bc4d35'
    base['drop'](full, 'label-0', 'label-4')
    # 尺寸线移至家具外，保留原图量测端点。
    # 阳台下方已有完整的 4050 总宽，改将室内宽标在两端家具之间。
    attr(get(full, 'dim-客厅净宽'), transform='translate(0 9505)')
    attr(get(full, 'dim-客厅进深'), transform='translate(2920 9550) rotate(-90)')
    for key in ['dim-客厅净宽', 'dim-客厅进深']:
        for n in get(full, key).findall(base['svg']+'text'):
            attr(n, font_size=148, y=-44)
    full.find(base['svg']+'desc').text += ' 客厅 75 英寸电视，主卧床尾设双轨衣柜。'
    layer = group(full, 'living-master', '包豪斯家具 · 客厅与主卧')
    full.insert(full.index(get(full,'dimensions')), layer)

    def item(key, title):
        x, z, w, d = plan[key]
        g = group(layer, 'fit-'+key, title)
        attr(g, transform=f'translate({x} {z})')
        return g, w, d

    def panel(g, x, y, w, h, fill=paper, r=0):
        rect(g, x, y, w, h, fill, rx=r, stroke='#49535a', stroke_width=10)

    def disk(g, x, y, r, fill):
        add(g, 'circle', cx=x, cy=y, r=r, fill=fill, stroke=ink, stroke_width=8)

    for key in ['livingRug', 'bedRug']:
        g, w, d = item(key, '几何地毯')
        rect(g, 0, 0, w, d, '#ece6da', stroke='#948c7e', stroke_dasharray='45 30', stroke_width=9)
        rect(g, 0, 0, w*.43, d*.15, '#d1c9ba')
        for i in range(4):
            line(g, f'M{w*.1+i*40} 0v{d*.33}', '#898985', 12)
        line(g, f'M0 {d*.64}h{w*.84}M{w*.675} {d*.3}V{d}', '#898985', 13)
        add(g,'path',d=f'M0 {d*.65}a{w*.24} {d*.17} 0 0 1 0 {d*.34}Z',
            fill='#8f9fb1' if key=='livingRug' else '#b1b3a9')
    g,w,d = item('console', '悬空电视柜')
    panel(g,0,0,w,d,'#454b50',18)
    g,w,d = item('tv', '西墙 · 75 英寸电视')
    rect(g,0,0,w,d,'#14181b')
    attr(text(g,195,d/2,f"{plan['tvInches']} 英寸电视",128,paper,600),transform=f'rotate(-90 195 {d/2})')
    g,w,d = item('sofa', '三人沙发')
    panel(g,0,0,w,d,linen,75)
    for z in (105,801,1497):
        panel(g,10,z,660,692,paper,52)
        panel(g,670,z,211,692,linen,43)
    for z,c in [(175,navy),(1810,red)]:
        panel(g,420,z,210,291,c,54)
    for key,c in [('sideNorth',ink),('sideSouth',red)]:
        g,w,d = item(key,'圆几')
        disk(g,w/2,d/2,w/2,c)
    g,w,d = item('coffee','玻璃茶几')
    panel(g,0,0,w,d,'#d4e4e5',30)
    panel(g,124,150,235,314)
    rect(g,150,172,71,71,red)
    disk(g,340,815,112,ink)
    g,w,d = item('chair','弯管单椅')
    attr(g, transform=g.get('transform')+f" rotate({plan['chairAngle']} {w/2} {d/2})")
    panel(g,80,32,w-110,d-64,'#4d5050',55)
    panel(g,38,16,110,d-32,ink,24)
    for z in (12,d-59):
        panel(g,22,z,w-65,47,'#bebfc0',20)
    text(layer,952,7650,'客厅',220,ink,700)
    text(layer,977,7850,'客餐厅共 27.42 ㎡',119,ink)
    g,w,d = item('bed','主卧 · 东向床头')
    panel(g,0,0,w,d,linen,45)
    panel(g,22,30,2000,1800,paper,50)
    panel(g,2,6,1528,1848,paper,82)
    rect(g,222,10,455,d-20,navy)
    for x in (265,294):
        rect(g,x,29,12,d-58,linen)
    panel(g,1280,18,260,d-36,linen,40)
    for z in (100,1000):
        panel(g,1550,z,420,760,paper,68)
    text(g,960,880,'主卧',211,ink,700)
    text(g,960,1075,'12.23 ㎡',130,ink)
    text(g,966,1250,'1800 × 2000',91,teal,600)
    for key in ('nightNorth','nightSouth'):
        g,w,d = item(key,'床头柜与球灯')
        panel(g,0,0,w,d,'#444749',14)
        disk(g,240,215,108,paper)
    g,w,d = item('wardrobe','西墙 · 到顶推拉衣柜')
    panel(g,0,0,w,d,linen)
    for x,z in [(560,0),(514,1030)]:
        rect(g,x,z,38,1070,ink)
    attr(text(g,290,1050,'衣柜  2100 × 600',138,ink,600),transform='rotate(-90 290 1050)')
    x,z = plan['wardrobe'][:2]
    gap = plan['bed'][0]-x-w
    line(g,f'M{w} 1100h{gap}m-45 -36l45 36 -45 36M{w+45} 1064l-45 36 45 36',teal,11)
    text(g,w+gap/2,1035,f'净 {gap}',128,teal,600)
