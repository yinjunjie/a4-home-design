"""原双盆 B 图纸保留，替换主卫入口图层供离线网页与局部平面对照。"""
from pathlib import Path
from lxml import etree as ET
import subprocess

base = Path(__file__).resolve().parent
out = base.parent / '双盆版'
stage = base / 'output' / 'build'
stage.mkdir(exist_ok=True, parents=True)
svg = '{http://www.w3.org/2000/svg}'
teal, clay = '#0b7169', '#a34c1f'


def render(kind, full):
    swing = kind == '隐形门'
    size = '全屋' if full else '局部'
    title = '主卫' + kind
    doc = ET.parse(out / ('双盆B' + size + '平面.svg'))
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
        if t.text == '门净宽 650' and swing:
            t.text = '门净宽约 652'
        if t.text == '左移 50 ↑':
            t.getparent().remove(t)
        if t.text == '双盆 B   /   局改平面图':
            t.text = '双盆 B   /   ' + title
        if t.text and '主卧衣柜与客厅电视柜 · 儿童房与主卫局改' in t.text:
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
    if swing:
        # 洞口浅色底图放在指引线下方。
        rect(5400,2920,150,690,'#faf6ef','none')
        doors.insert(1,layer[0])
        line('M5384 2924V3606',True)
        line('M5403 2924A686 686 0 0 1 6089 3610',True)
        rect(5407,3572,682,38)
        ET.SubElement(layer,svg+'circle',cx='5403',cy='3610',r='17',fill=teal)
        line('M5990 3610V3739M5968 3610H6012M5968 3739H6012',False,clay)
        text(6190,3705,'约 129',75,clay)
    else:
        rect(5581,3590,38,700)
        line('M5600 2915V3590',True)
        line('M5705 3300V3975l-39 -68m39 68l39 -68')
    if not full:
        text(4660,2775,'右铰内推，靠马桶' if swing else '主卫内侧，向右滑',94)
        text(4660,2970,'门扇 682 × 38' if swing else '门宽 700，行程 675')
        text(4660,3650,'门板距马桶前沿约 129' if swing else '全开距南墙饰面约 89',82,clay)
    path = (stage if full else out) / ('双盆B-' + title + size + '平面.svg')
    doc.write(str(path),encoding='UTF-8',xml_declaration=True)
    if not full:
        subprocess.run(['inkscape',str(path),'-w','1580','-o',str(path.with_suffix('.png'))],check=True)


for kind in ('隐形门','内移门'):
    for full in (False,True):
        render(kind,full)
