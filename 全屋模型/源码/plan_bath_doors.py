"""原双盆 B 图纸保留，替换主卫入口图层供离线网页与局部平面对照。"""
from pathlib import Path
from copy import deepcopy
from lxml import etree as ET
import subprocess
import os
from shutil import copyfile

web_only = os.getenv('A4_WEB_ONLY') == '1'

base = Path(__file__).resolve().parent
out = base.parent / '双盆版'
stage = base / 'output' / 'build'
stage.mkdir(exist_ok=True, parents=True)
svg = '{http://www.w3.org/2000/svg}'
teal, clay = '#0b7169', '#a34c1f'


def render(kind, full):
    swing = kind == '隐形门'
    bus = kind == '巴士移门'
    ghost = kind == '幽灵门'
    barn = kind == '谷仓门'
    size = '全屋' if full else '局部'
    title = '主卫' + kind
    doc = ET.parse(out / ('双盆B-主卫原外移门' + size + '平面.svg'))
    root = doc.getroot()
    root.find(svg + 'title').text += ' · ' + title
    doors = root.find(".//*[@id='%s']" % ('bath-doors' if full else 'doors'))
    doors.set('{http://www.inkscape.org/namespaces/inkscape}label', title + '与主卧内开门')
    doors[0].text = title + '与主卧内开门'
    # 保留原衣帽间门、尺寸和房名。
    for item in list(doors)[1:]:
        if item.get('x') == '6270':
            break
        doors.remove(item)
    for t in root.iter(svg + 'text'):
        if t.text == '门净宽 650' and (swing or bus):
            t.text = '净宽约 690' if bus else '门净宽约 652'
        if t.text == '双盆 B   /   局改平面图':
            t.text = '双盆 B   /   ' + title
        if t.text and '两卧衣柜与客厅电视柜 · 儿童房与主卫局改' in t.text:
            t.text = '双盆 B   /   ' + title
    layer = ET.SubElement(doors,svg+'g',id='bath-entry')
    def line(d, dashed=False, color=teal):
        p=ET.SubElement(layer,svg+'path',d=d,stroke=color,fill='none')
        p.set('stroke-width','10')
        if dashed:
            p.set('stroke-dasharray','30 18')
    def rect(x,y,w,h,fill='#cbe5df',stroke=teal):
        ET.SubElement(layer,svg+'rect',x=str(x),y=str(y),width=str(w),height=str(h),
                      fill=fill,stroke=stroke,**{'stroke-width':'7' if stroke!='none' else '0'})
    def text(x,y,s,sz=84,color=teal):
        ET.SubElement(layer,svg+'text',x=str(x),y=str(y),fill=color,
                      **{'font-size':str(sz),'font-weight':'600','text-anchor':'middle'}).text=s
    if swing or bus:
        # 洞口浅色底图放在指引线下方。
        rect(5400,2920,150,690,'#faf6ef','none')
        doors.insert(1,layer[0])
        line('M5384 2924V3606',True)
    if bus:
        for item in list(doors):
            if item.get('d','').startswith('M4990 '):
                doors.remove(item)
        rect(5365,2924,38,682,'none')
        layer[-1].set('stroke-dasharray','26 18')
        line('M5330 2924V3606',True)
        rect(5311,3614,38,682)
        line('M5384 3265H5330V3955',False,clay)
        line('M5362 3245l-32 20 32 20M5291 3887l39 68 39-68',False,clay)
        if not full:
            text(4660,2700,'关门与餐厅墙板齐平',92)
            text(4660,2870,'向餐厅移出 54，再南滑 690',80,clay)
            text(4660,3050,'门扇 682 × 38')
            line('M4990 3265H5280')
            text(4660,3660,'全开距冰箱柜约 234',82)
            text(4660,3800,'门背离墙约 16',82)
            line('M5260 4296V4530M5230 4296H5310M5230 4530H5310',False,clay)
    elif barn:
        # 餐厅侧外露圆轨。虚线为关闭位置，实线为打开位置。
        rect(5310,2865,40,800,'none')
        layer[-1].set('stroke-dasharray','26 18')
        rect(5310,3590,40,800)
        rect(5243,3677,67,22,'#75858a',teal)
        line('M5210 3265V3990l-39 -68m39 68l39 -68',False,clay)
        if not full:
            text(4660,2710,'餐厅侧 · 不锈钢圆轨',85)
            text(4660,2860,'向南滑 725',84,clay)
            text(4660,3010,'门扇 800 × 40',80)
            text(4660,3660,'全开距冰箱柜约 140',81,clay)
            text(4660,3810,'吊轨 Ø28，长 1710',80)
            text(4660,3950,'轨心离地 2310',77)
            line('M5260 4390V4530M5230 4390H5310M5230 4530H5310',False,clay)
    elif ghost:
        # 餐厅侧，虚线关门，实线全开。墙座与背轨的搭接位置不变。
        rect(5308,2900,44,850,'none')
        layer[-1].set('stroke-dasharray','26 18')
        rect(5308,3590,44,850)
        line('M5210 3340V4030l-39 -68m39 68l39 -68',False,clay)
        if not full:
            text(4660,2720,'餐厅侧 · 门背藏轨',92)
            text(4660,2880,'向南滑 690',86,clay)
            text(4660,3030,'门扇 850 × 44')
            text(4660,3670,'距冰箱柜约 90',88,clay)
            text(4660,3820,'五金尺寸待复核',77)
            line('M5260 4440V4530M5230 4440H5310M5230 4530H5310',False,clay)
    elif swing:
        line('M5403 2924A686 686 0 0 1 6089 3610',True)
        rect(5407,3572,682,38)
        ET.SubElement(layer,svg+'circle',cx='5403',cy='3610',r='17',fill=teal)
        line('M5940 3610V3739M5918 3610H5962M5918 3739H5962',False,clay)
        text(6190,3705,'约 129',75,clay)
    else:
        rect(5581,3590,38,700)
        line('M5600 2915V3590',True)
        line('M5705 3300V3975l-39 -68m39 68l39 -68')
    if not full and not (bus or ghost or barn):
        text(4660,2775,'右铰内推，靠马桶' if swing else '主卫内侧，向右滑',94)
        text(4660,2970,'门扇 682 × 38' if swing else '门宽 700，行程 675')
        text(4660,3650,'门板距马桶前沿约 129' if swing else '全开距南墙饰面约 89',82,clay)
    path = (stage if full else out) / ('双盆B-' + title + size + '平面.svg')
    doc.write(str(path),encoding='UTF-8',xml_declaration=True)
    if kind == '内移门':
        default = out / ('双盆B' + size + '平面.svg')
        copyfile(path, default)
        if not web_only:
            subprocess.run(['inkscape',str(default),'-w','2480' if full else '1580','-o',str(default.with_suffix('.png'))],check=True)
    if not full and not web_only:
        subprocess.run(['inkscape',str(path),'-w','1580','-o',str(path.with_suffix('.png'))],check=True)


for kind in ('隐形门','内移门','巴士移门','幽灵门','谷仓门'):
    for full in (False,True):
        render(kind,full)

# 儿童房的两张双盆 B 合图也使用默认门款，保留原图底版。
if not web_only:
    child = base.parent / '儿童房平面'
    default_doors = ET.parse(out / '双盆B全屋平面.svg').find(".//*[@id='bath-doors']")
    for path, width in [(child/'儿童房-双盆B.svg',1860), (child/'家具布置/儿童房家具布置-双盆B.svg',2325)]:
        doc = ET.parse(path)
        old = doc.find(".//*[@id='bath-doors']")
        old.getparent().replace(old, deepcopy(default_doors))
        doc.write(str(path), encoding='UTF-8', xml_declaration=True)
        subprocess.run(['inkscape',str(path),'-w',str(width),'-o',str(path.with_suffix('.png'))],check=True)
