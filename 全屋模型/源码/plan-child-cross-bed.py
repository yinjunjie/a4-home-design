"""儿童房横床与西南门试排。生成局部图和全屋图，坐标为墙身西北内角起的毫米数。"""
from pathlib import Path
from math import hypot
import runpy
import shutil
import subprocess
from lxml import etree as E

src = Path(__file__).resolve().parent
P = runpy.run_path(str(src / 'plan-child-bare.py'))
paper, group, box, path, txt, node, dim = (P[k] for k in
    ('paper','group','box','path','txt','node','dimension'))
teal, ink, mute, rule, amber, blue, oak, brown = (P[k] for k in
    ('teal','ink','mute','rule','amber','blue','oak','brown'))
name = '儿童房横床与西南门试排'
target = P['DETAIL'] / (name+'.svg')
gold, clay = '#a7610d', '#a24b37'
# 方案 C 沿用竖床隔墙，门洞和门扇均按现有图纸试排，未实测。
shaft, thickness, east = 1610, P['PARTITION'], 2425
south = P["SOUTH_W"]
wc = east-south-thickness
# 原主卫门按精装图 opening-8 和 swing-8，右铰内开。移到西墙后为南铰。
end, entry_width, entry_leaf = 3540, 770, 700
entry = end-entry_width
entry_frame = (entry_width-entry_leaf)//2
entry_pivot = end-entry_frame
# 原衣帽间木门以 closet-door.js 的门芯外廓为准。极简框不外伸门套线。
corner, frame, gap = 2364, 18, 3
wc_leaf = P['LEAF']
wc_open = wc_leaf + 2*(frame+gap)
wc_left = (south+thickness+corner-wc_open)//2
wc_right = wc_left+wc_open
pivot = wc_right-frame-gap
bed = (450,0,2000,1200)
cabinet = (0,0,450,1200)
desk = (0,1200,500,1400)
desk_end = desk[1]+desk[3]
shelf = (2450-300,bed[3]+30,300,450)
shelf_height = 880


def validate(*,desk=desk,south=south,wc=wc,wc_left=wc_left,wc_right=wc_right,pivot=pivot):
    west = south+thickness
    desk_end = desk[1]+desk[3]
    P['validate']()
    assert (south,wc,shaft-west) == (1405,895,80)
    original = E.parse(str(P['OUT'].parent/'A4原始户型.svg'))
    assert entry_width == int(P['get'](original,'opening-8').get('data-width-mm'))
    assert entry_leaf == int(P['get'](original,'swing-8').get('data-leaf-mm'))
    assert (end+entry)//2-3100 == 55 and 5925-(2360+end) == 25
    assert (entry-desk_end,south-desk[2]) == (170,905)
    assert 1710-bed[3] == 510 and bed[3]-670 == 530
    assert shelf[0]+shelf[2]==2450 and 1710-shelf[1]-shelf[3]==30 and 900-shelf_height==20
    placed = []
    for x,y,w,h in (bed,cabinet,desk,shelf):
        assert x>=0 and y>=0 and x+w<=(2450 if y+h<=1710 else south) and y+h<=entry
        for a,b,c,d in placed:
            assert x+w<=a or y+h<=b or x>=a+c or y>=b+d
        placed.append((x,y,w,h))
    # 以铰轴为圆心，校核门扇远角和把手最远点扫过书桌、台盆的余量。
    assert entry_pivot-max(hypot(entry_leaf,19),hypot(entry_leaf-38,86)) > desk_end
    assert entry_pivot+86 < 3700
    assert (wc_leaf,wc_open) == (704,746) and wc_left-west == corner-wc_right == 44
    basin_x,basin_y,basin_w,basin_d=P['BASIN']
    nearest=hypot(pivot-(west+basin_x+basin_w),P['WC_D']-basin_y-basin_d)
    assert nearest-max(hypot(wc_leaf,41),hypot(635,93)) > 44
    assert pivot+53 < east and P['WC_D']-wc_leaf > P['PAN'][1]+P['PAN'][3]


def walls(g,*,south=south,wc_left=wc_left,wc_right=wc_right):
    west = south+thickness
    box(g,0,0,2450,1710,'#faf8f1')
    box(g,0,1710,south,1990,'#faf8f1')
    for seg in [(-125,-200,2775,200),(-125,0,125,120),(-125,920,125,entry-920),
                (-125,end,125,3700-end),(2450,0,200,670),(2450,1650,200,2170),
                (-125,3700,wc_left+125,120),(wc_right,3620,2450-wc_right,200),
                (west,3620,wc_left-west,80),(corner,3820,2650-corner,84)]:
        box(g,*seg,ink)
    box(g,745,3700,780,120,'url(#fill-wall)',teal,4)
    box(g,-125,120,125,800,'url(#fill-wall)',teal,6,id='closed-entry')
    txt(group(g,-208,520,-90),0,0,'原门封堵 800',74,teal,650)
    box(g,2450,670,200,980,'#e0f2f5',mute,6)
    path(g,'M2515 670V1650M2585 670V1650M2450 712H2650M2450 1608H2650',mute,7)
    box(g,shaft,1710,840,350,'url(#pipe)',amber,6)
    box(g,1730,1750,600,265,'#fff1d0',r=20)
    txt(g,2030,1865,'保留竖井',90,amber,700)
    txt(g,2030,1970,'840 × 350',72,amber,600)
    box(g,south,1710,thickness,1990,teal,id='original-wall')
    box(g,west-25,1710,25,1990,rule)
    box(g,west,1710,shaft-west,350,teal,id='shaft-return')
    txt(group(g,south-82,3080,-90),0,0,'沿用原案隔墙',72,teal,650)
    # 沿用原主卫门的铰链方向和洞口。图中门扇处于全开位置。
    d=group(g,id='new-entry',data_width_mm=entry_width,data_leaf_mm=entry_leaf)
    node(d,'title').text='衣帽间通主卫的原门 · 门洞中心南移 55，门扇约 700'
    box(d,-125,entry,125,entry_width,'#ffefbd')
    for y in (entry,entry_pivot):
        box(d,-145,y,165,entry_frame,gold)
    a=group(d,0,entry_pivot)
    path(a,f'M0 {-entry_leaf}A{entry_leaf} {entry_leaf} 0 0 1 {entry_leaf} 0',gold,7,stroke_dasharray='29 21')
    box(a,0,-19,entry_leaf,38,'#ffe2a3',gold,6)
    path(a,'M645 -19v-54h-108M645 19v54h-108',gold,10)
    path(d,'M-80 3180H200l-55 -32m55 32-55 32',gold,10)
    txt(d,323,3093,'原主卫门',79,gold,700)
    txt(d,400,3275,'南铰内开',68,gold,550)


def furniture(g,*,desk=desk):
    center=desk[1]+desk[3]//2
    desk_end=desk[1]+desk[3]
    # 白色柜体及双轨移门合计深 450，面向床尾，沿南北方向推拉。
    a=group(g,id='foot-storage',data_height_mm=2700)
    box(a,*cabinet,'#fff',mute,7,4)
    box(a,401,16,19,609,'#eaf0f0',mute,4,2)
    box(a,426,575,19,609,'#f3f7f7',mute,4,2)
    path(a,'M350 125v240l-26 -42m26 42 26 -42M350 1075V835l-26 42m26 -42 26 42',teal,6)
    t=group(a,177,600,-90)
    txt(t,0,-66,'白色到顶柜',88,ink,700)
    txt(t,0,38,'1200 × 450',74,teal,600)
    txt(t,0,130,'高 2700',68,mute,500)
    b=group(g,450,0,id='east-bed')
    box(b,0,0,2000,1200,'#92b6ac',teal,8,27)
    box(b,20,18,1910,1164,'#fcfbf4',teal,5,22)
    box(b,20,18,1420,1164,'#d4e9e1','#69978d',5,22)
    for x in [118,154,190,226]:
        path(b,f'M{x} 57V1143','#a3c8b9',8)
    box(b,1235,18,168,1164,'#9dc8b8','#639289',5,24)
    path(b,'M1360 45V1155','#ecf5ec',8)
    box(b,1515,166,323,868,'#fffdf7','#769b94',6,82)
    path(b,'M1558 235Q1608 600 1558 965M1792 235Q1742 600 1792 965','#bfd5cc',5)
    txt(b,730,550,'单人床',116,ink,700)
    txt(b,730,708,'2000 × 1200',102,teal,650)
    txt(b,1678,628,'床头',83,teal,600)
    # 座椅推入桌下 240，保留通往床侧的路径。
    c=group(g,desk[2]-20,center,id='tucked-chair')
    box(c,-220,-220,440,440,'#fffdf9',mute,7,110)
    box(c,-185,-185,323,370,'#e2ebe8',rule,5,78)
    box(c,132,-181,68,362,'#94b8ac',teal,5,28)
    box(g,*desk,oak,brown,7,14,id='west-desk')
    path(g,f'M{desk[2]-30} 1230V{desk_end-30}',brown,5)
    node(g,'circle',cx=98,cy=1294,r=59,fill='#fff6d9',stroke=brown,stroke_width=6)
    path(g,'M98 1294l83 40',brown,8)
    book=group(g,129,desk_end-127,-9)
    box(book,-78,-93,156,186,'#e3a76b',brown,4,9)
    box(book,-63,-86,131,172,'#fffaf3',brown,4,6)
    path(book,'M-36 -39H46M-36 -10H46M-36 19H15',rule,5)
    t=group(g,desk[2]//2+16,center,-90)
    txt(t,0,-16,'书桌',100,ink,700)
    txt(t,0,107,f'{desk[3]} × {desk[2]}',81,brown,600)
    x,y,d,w=shelf
    box(g,*shelf,'#dbe5f1',blue,7,8,id='east-shelf',data_height_mm=shelf_height)
    r=group(g,x,y)
    for i in range(9):
        depth=188+12*(i%4)
        box(r,d-27-depth,14+47*i,depth,39,['#7892ab','#f8f3de','#adc1d1','#ce9575'][i%4],blue,3,4)
    box(r,40,140,218,166,'#f0f5fa',blue,4,12)
    txt(r,149,254,'书架',86,blue,700)


def toilet(g,*,wc=wc,wc_left=wc_left,pivot=pivot):
    west=east-wc
    box(g,west,2060,wc,1560,'#f5ecdf')
    box(g,2425,2060,25,1560,rule)
    t=group(g,west,2060,id='wc-trial')
    # 独立脚本复用洁具图元，仅在试排中把门和洁具基准移到新墙面。
    draw=P['wc_fittings']
    changes=dict(WC_W=wc, PAN=((wc-360)/2,200,360,480))
    saved={k:draw.__globals__[k] for k in changes}
    try:
        draw.__globals__.update(changes)
        draw(t,'enlarged')
    finally:
        draw.__globals__.update(saved)
    # 原门扇配新框。两侧各 18 框和 3 缝，不再使用原先外伸 24 的木门套。
    opening=group(g,wc_left,3620,id='opening-south',data_width_mm=wc_open,data_frame_mm=frame)
    node(opening,'title').text='极简门框 · 洞口 746，两侧框各 18，无外伸门套'
    box(opening,0,0,wc_open,200,'#f1f1ea')
    for x in (0,wc_open-frame):
        box(opening,x,0,frame,200,mute)
    door=group(g,pivot,3620,180,id='swing-south',data_leaf_mm=wc_leaf)
    node(door,'title').text='复用主卧通衣帽间的门扇 · 右铰内开，宽 704'
    path(door,f'M{wc_leaf} 0A{wc_leaf} {wc_leaf} 0 0 1 0 {wc_leaf}',teal,5,stroke_dasharray='22 17')
    box(door,0,0,40,wc_leaf,'#e3f2e9',teal,5)
    path(door,'M40 624H84 M84 635V509 M0 624H-44 M-44 635V509',teal,12)
    txt(opening,wc_open/2,127,'极简框 · 洞宽 746',67,teal,700)
    for n in t.iter():
        if n.get('cy')=='100':
            n.set('cx',str(int(n.get('cx'))+(wc-P['WC_W'])//2))
    txt(t,455,765,'主卧厕间',77,ink,700)
    txt(t,438,849,f'{wc} × 1560',64,mute,600)
    txt(t,401,1345,'原衣帽间门',72,teal,650)
    txt(t,401,1450,'门扇 704',67,mute,550)


def dimensions(g,*,desk=desk,south=south,wc=wc):
    desk_end=desk[1]+desk[3]
    chair_back=desk[2]+200
    chair_dim=desk[1]+desk[3]//2+160
    west=south+thickness
    a=group(g,id='dimensions')
    path(a,'M0 -218V-550M450 -218V-350M2450 -218V-550',rule,4)
    dim(a,'width','北段内宽',0,-510,2450,size=100)
    dim(a,'storage','床尾柜预留深度',0,-304,450)
    dim(a,'bed-length','床长',450,-304,2000)
    for y,x in [(0,-755),(1200,-521),(desk_end,-521),(entry,-521),(end,-325),(3700,-755)]:
        path(a,f'M-160 {y}H{x}',rule,4)
    dim(a,'depth','总进深',-712,3700,3700,True,97)
    dim(a,'bed-width','床宽',-480,1200,1200,True,90)
    dim(a,'desk-length','书桌沿墙长',-480,desk_end,desk[3],True,90)
    dim(a,'desk-entry','桌边至门洞',-480,entry,entry-desk_end,True,65 if entry-desk_end<200 else 85)
    dim(a,'entry','原主卫门洞',-285,end,entry_width,True,92)
    dim(a,'south-return','门洞至南墙',-285,3700,3700-end,True,65)
    for y in (0,670,1650,1710,2060,3620):
        path(a,f'M2670 {y}H3010',rule,4)
    dim(a,'north-return','东窗北侧',2960,670,670,True)
    dim(a,'east-window','东窗洞宽',2960,1650,980,True,90)
    dim(a,'shaft','竖井进深',2960,2060,350,True,78)
    dim(a,'wc-depth','厕间净长',2960,3620,1560,True,96)
    txt(group(a,3096,1160,-90),0,0,'东窗',78,mute,600)
    for x in (0,south,west,east):
        path(a,f'M{x} {3920 if x==east else 3840}V4020',rule,4)
    dim(a,'south-width','儿童房南段',0,3970,south,size=100)
    dim(a,'wall','隔墙厚度',south,3970,thickness,size=58)
    dim(a,'wc-width','主卧厕间净宽',west,3970,wc,size=95)
    dim(a,'bed-gap','床侧到竖井',1720,1710,510,True,79)
    path(a,'M2015 1340H2150',blue,5)
    txt(a,1950,1360,'窗下',66,blue,600)
    txt(a,1940,1490,'450 × 300',67,blue,600)
    txt(a,1940,1598,f'高 {shelf_height}',64,blue,550)
    dim(a,'passage','收椅后通道',chair_back,chair_dim,south-chair_back,size=80)
    txt(a,(chair_back+south)//2,chair_dim+116,'收椅后',69,mute,550)
    dim(a,'desk-gap','桌沿至隔墙',desk[2],desk_end-65,south-desk[2],size=80)


def drawing():
    validate()
    page=paper(2100,2970,'儿童房方案 C · 横床与加长书桌')
    txt(page,95,145,'方案 C',76,teal,700,'start')
    txt(page,400,145,'横床与加长书桌',76,ink,700,'start')
    txt(page,2005,142,'上北下南　/　1∶20　/　mm',41,mute,500,'end')
    path(page,'M95 225H2005',ink,4)
    g=group(page,460,545,scale=.5,id='plan')
    walls(g)
    furniture(g)
    toilet(g)
    dimensions(g)
    path(page,'M95 2580H2005',ink,4)
    txt(page,95,2660,'西墙书桌 1400 × 500　·　主卧厕间恢复到原案宽度 895',50,teal,700,'start')
    txt(page,95,2740,'桌边距门洞 170，桌沿距隔墙 905。椅子推入桌下 240 后，椅背至隔墙余 705。',43,ink,500,'start')
    txt(page,95,2820,'竖井西侧补墙 80。厕间门扇 704，极简框洞宽 746，在主卧侧居中布置，两侧各余 44。',41,ink,500,'start')
    txt(page,95,2900,'平面试排，尺寸待复测。横床与白色柜合计占满 2450，需核对安装缝、柜门取物和开窗。',40,mute,500,'start')
    return page


def whole_plan():
    """沿用厨房旁双冰箱底图，将相同坐标的横床局部图放入全屋平面。"""
    base=P['whole']('B')
    get,S=P['get'],P['S']
    def drop(element):
        element.getparent().remove(element)
    for el in base.xpath('//*[@data-child-door]'):
        drop(el)
    for key in ('opening-west','child-plan','B-dimensions'):
        drop(get(base,key))
    drop(get(base,'B-wc').getparent())
    # 极简框门洞居中，主卧侧净宽 834，框左右各留 44。
    left,right=5525+wc_left,5525+wc_right
    assert (left,right)==(7099,7845)
    get(base,'wall-12-part-0').set('height','605')
    get(base,'wall-13-part-1').set('width',str(left-7050))
    get(base,'wall-13-part-2').attrib.update({'x':str(right),'width':str(7975-right)})
    box(get(base,'wall-12'),5425,5900,100,160,ink)
    box(get(base,'alterations'),5400,2480,125,800,'url(#infill-hatch)',teal,7)
    finishes=get(base,'wall-finishes')
    for r in finishes.findall(S+'rect'):
        x,y=int(r.get('x')),int(r.get('y'))
        if (x,y)==(5400,4525):r.set('height','605')
        if (x,y)==(7055,5980):r.set('width',str(left-7055))
        if (x,y)==(7050,6160):r.set('width',str(left-7050))
        if x==7862 and y in (5980,6160):r.attrib.update({'x':str(right),'width':str(7975-right)})
    box(finishes,5400,5900,25,160,rule)
    local=group(base,5525,2360,id='cross-plan')
    furniture(local)
    toilet(local)
    draft=E.Element(S+'g')
    walls(draft)
    local.append(get(draft,'new-entry'))
    txt(local,2020,1930,'竖井',124,amber,700)
    txt(local,1100,1590,'儿童房',155,ink,700)
    dim(base,'south-width','儿童房南段内宽',5525,6530,south,size=180)
    dim(base,'alcove-width','主卧厕间内宽',7055,6530,wc,size=180)
    dim(base,'alcove-depth','主卧厕间净长',8740,5980,1560,True,198)
    for x in (5525,6930,7055,7950):path(base,f'M{x} 6230V6440',rule,8)
    for y in (4420,5980):path(base,f'M8220 {y}H8830',rule,9)
    base.find(S+'title').text='主卫改儿童房 · 横床与西南门'
    base.find(S+'desc').text='原主卫门移至西南，衣帽间门扇配极简框，厨房旁保留双冰箱。'
    for el in base.iter(S+'text'):
        if el.text:
            el.text=el.text.replace('原布局  /  儿童房空房','横床方案 C  /  西南门').replace('西侧门洞  800','西南门洞  770')
    note,=get(base,'sheet').xpath('./*[@y="13090"]')
    note.text='北墙横床，白色柜高 2700，西墙桌 1400 × 500，东窗书架高 880。厕间门扇宽 704，极简框洞宽 746，主卧侧各余 44，需复测。'
    ids=base.xpath('//@id')
    assert len(set(ids))==len(ids)
    return base


if __name__=='__main__':
    for page,file,width in [(drawing(),target,2100),(whole_plan(),P['OUT']/'04-横床西南门-全屋平面.svg',3720)]:
        E.indent(page,space='  ')
        E.ElementTree(page).write(str(file),encoding='utf-8',xml_declaration=True,pretty_print=True)
        if shutil.which('inkscape'):
            subprocess.run(['inkscape',str(file),'-w',str(width),'-o',str(file.with_suffix('.png'))],check=True)
