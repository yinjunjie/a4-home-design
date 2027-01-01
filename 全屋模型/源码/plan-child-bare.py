"""从局改图生成主卫改儿童房三版全屋平面及两张局部图。python3 plan-child-bare.py
局部坐标以墙身西北内角 (5525, 2360) 为原点，东、南为正，单位 mm。
"""
from copy import deepcopy
from pathlib import Path
from itertools import combinations
from math import hypot
import subprocess
from lxml import etree as E

OUT = Path(__file__).resolve().parents[2] / '户型图' / '主卫改儿童房'
DETAIL = OUT / '局部图'
BASE = DETAIL / 'A4主卫与衣帽间局改平面图.svg'
SVG = 'http://www.w3.org/2000/svg'
INK = 'http://www.inkscape.org/namespaces/inkscape'
S, I = '{'+SVG+'}', '{'+INK+'}'
ink, teal, mute, rule = '#20383e', '#126b63', '#51676e', '#a4baba'
oak, brown, amber = '#f2d7ae', '#906139', '#97561f'
blue, shelf = '#455e7e', '#dbe5f1'
font = "'Noto Sans CJK SC','Microsoft YaHei','PingFang SC',sans-serif"
SHAFT_NORTH = 4070 - 2360
DESK_TOP = 10


def wall_top(k):
    return SHAFT_NORTH if k == 'B' else 1960


# 保留历史三案对照 sheet() 所用的家具数据。当前三版全屋图及空房尺寸图均不摆家具。
plans = {
    'A': dict(name='北墙长桌', book=(0,1010,280,600), desk=(970,20,1400,600),
              chair=(1370,655,440,440), bed=(20,1680,1200,2000), angle=0,
              benefit='右侧采光，东窗前留空', trade='书柜靠入口，建议做矮柜并固定。'),
    'B': dict(name='东窗书桌', book=(2170,DESK_TOP,280,550), desk=(1880,DESK_TOP,550,SHAFT_NORTH-DESK_TOP),
              chair=(1400,640,440,440), bed=(185,1680,1200,2000), angle=90,
              benefit='桌面左端到顶书柜 · 隐形门', trade='背靠东墙，开口朝西。整深桌面余长 1150。'),
    'C': dict(name='床尾横桌', book=(840,15,1400,280), desk=(760,1110,1000,520),
              chair=(980,635,440,440), bed=(20,1680,1200,2000), angle=180,
              benefit='北墙长书柜，桌子分隔床尾', trade='从桌子左侧上下床，开口宽 740。')
}


def node(g, kind, **a):
    return E.SubElement(g, S+kind, {k.replace('_','-'):str(v) for k,v in a.items()})


def box(g,x,y,w,h,fill,stroke='none',sw=0,r=0,**kw):
    return node(g,'rect',x=x,y=y,width=w,height=h,rx=r,fill=fill,stroke=stroke,stroke_width=sw,**kw)


def path(g,d,c=ink,w=6,f='none',**kw):
    return node(g,'path',d=d,fill=f,stroke=c,stroke_width=w,**kw)


def txt(g,x,y,t,sz=85,c=ink,wt=500,anchor='middle'):
    a=node(g,'text',x=x,y=y,font_size=sz,fill=c,font_weight=wt,text_anchor=anchor)
    a.text=t
    return a


def group(g,x=0,y=0,angle=0,scale=1,**kw):
    return node(g,'g',transform=f'translate({x} {y}) rotate({angle}) scale({scale})',**kw)


def get(g,key):
    a=g.find(f'.//*[@id="{key}"]')
    assert a is not None,key
    return a


def validate():
    base=E.parse(BASE)
    validate_wc(base)
    for key,shape in [('wall-8-part-2',(5425,3280,100,1245)),('wall-9-part-0',(5525,2160,2450,200)),
                      ('new-partition',(7010,4320,100,1740)),('shaft-2',(7135,4070,800,350)),
                      ('infill',(6270,6060,780,100))]:
        assert tuple(int(get(base,key).get(k)) for k in ('x','y','width','height'))==shape,key
    assert get(base,'opening-7').get('transform').startswith('translate(8175 3030)')
    assert get(base,'opening-west').get('data-width-mm')=='800'
    assert get(base,'swing-west').get('data-leaf-mm')=='730'
    assert 120+800+790 == SHAFT_NORTH == 670+980+60
    assert SOUTH_W+PARTITION+80+840 == 2450 == SOUTH_W+PARTITION+WC_W+25
    assert SHAFT_NORTH+350+WC_D+80 == 3700


def validate_furniture():
    dx,dy,dw,dl=plans['B']['desk']
    assert dy+dl == wall_top('B') == SHAFT_NORTH and 1610 <= dx < dx+dw <= 2450
    bx,by,bw,bd=plans['B']['book']
    assert bx+bw == 2450 and bx-dx == 290 and by == dy and dl-bd == 1150
    assert bx+bw-(dx+dw) == 20  # 柜底补板宽度
    assert 3030-2360-(by+bd) == 110  # 柜体在东窗北侧墙段内
    assert plans['B']['bed'][0] + plans['B']['bed'][2] == SOUTH_W-20
    for k,p in plans.items():
        parts={n:p[n] for n in ['bed','desk','chair','book']}
        assert p['bed'][2:]==(1200,2000)
        for n,(x,y,w,h) in parts.items():
            assert x>=0 and y>=0 and y+h<=3700
            limit=(SOUTH_W if k=="B" else 1485) if y+h>wall_top(k) else 1610 if y+h>SHAFT_NORTH else 2450
            assert x+w<=limit,(k,n)
            # 开门扫掠区，含执手余量
            assert hypot(x,max(0,y-155,155-y-h))>=800,(k,n)
        for (n,(x,y,w,h)),(m,(a,b,u,v)) in combinations(parts.items(),2):
            if k=='B' and {n,m}=={'desk','book'}:
                continue  # 桌上柜与桌面叠放，柜底东端有 20 mm 补板
            assert x+w<=a or a+u<=x or y+h<=b or b+v<=y,(k,n,m)
        # 床尾连续 600 宽、600 深的落脚区
        x0={'A':400,'B':500,'C':100}[k]
        for n,(x,y,w,h) in parts.items():
            assert x+w<=x0 or x>=x0+600 or y+h<=1080 or y>=1680,(k,n,'床尾')


def furniture(g,k,detail):
    p=plans[k]
    x,y,w,h=p['bed']
    b=group(g,x,y,id=k+'-bed')
    box(b,0,0,w,h,'#93b7ad',teal,9,32)
    box(b,20,20,1160,1895,'#fcfbf4',teal,5,26)
    box(b,20,20,1160,1410,'#d4e9e1','#69978d',5,24)
    for j in range(4):
        path(b,f'M48 {140+36*j}H1152','#a3c8b9',8)
    box(b,16,1200,1168,200,'#9dc8b8','#639289',5,24)
    path(b,'M45 1350H1155','#ecf5ec',8)
    box(b,180,1500,840,344,'#fffdf7','#769b94',6,86)
    path(b,'M260 1545Q596 1602 940 1545M260 1799Q600 1755 940 1799','#bfd5cc',6)
    txt(b,600,690,'单人床',110 if detail else 154,ink,700)
    txt(b,600,844,'1200 × 2000',95 if detail else 123,teal,600)
    if detail:txt(b,600,1704,'床头',80,teal)
    x,y,w,h=p['desk']
    a=max(w,h)/2
    d=min(w,h)/2
    t=group(g,x+w/2,y+h/2,p['angle'],id=k+'-desk')
    box(t,-a,-d,2*a,2*d,oak,brown,8,20)
    path(t,f'M{-a+22} {d-32}H{a-22}',brown,5)
    lamp=-a+106+(p['book'][3] if k=='B' else 0)
    node(t,'circle',cx=lamp,cy=-d+103,r=66,fill='#fff6d9',stroke=brown,stroke_width=6)
    path(t,f'M{lamp} {-d+103}l80 40',brown,9)
    note=group(t,a-122,-d+135,12)
    box(note,-74,-95,150,190,'#e3a76b',brown,4,8)
    box(note,-60,-90,134,172,'#fffaf3',brown,4,6)
    path(note,'M-36 -40H48M-36 -10H48M-36 20H15',rule,5)
    u=group(t,0,0,-180 if k=='C' else 0)
    txt(u,0,20 if detail else 50,'书桌',102 if detail else 137,ink,700)
    if detail:txt(u,0,145,f'{max(w,h)} × {min(w,h)}',80,brown,600)
    x,y,w,h=p['chair']
    c=group(g,x+w/2,y+h/2,p['angle'],id=k+'-chair')
    box(c,-220,-220,440,440,'#fffdf9',mute,8,110)
    box(c,-182,-185,364,317,'#e2ebe8',rule,5,78)
    box(c,-181,135,362,68,'#94b8ac',teal,5,28)
    x,y,w,h=p['book']
    a=max(w,h)
    v=group(g,x+w/2,y+h/2,90 if k=='B' else -90 if h>w else 0,id=k+'-book')
    if k=='B':
        v.set(I+'label','桌面左端五层到顶书柜 · 背靠东墙，开口朝西')
        v.set('data-support','B-desk')
        v.set('data-height-mm','1950')
    box(v,-a/2,-140,a,280,shelf,blue,8,8)
    for j in range(int(a//48)-1):
        xx=-a/2+24+48*j
        box(v,xx,-115,41,165+(j%4)*12,['#7892ab','#f8f3de','#adc1d1','#ce9575'][j%4],blue,3,4)
    box(v,-177,-95,354,190,'#f0f5fa',blue,4,14)
    txt(v,0,36,'书柜',100 if detail else 129,blue,700)


def dim(g,x,y,n,vert=False):
    a=group(g,x,y,-90 if vert else 0)
    path(a,f'M-45 0H{n+45}M0 -44V45M{n} -44V45',teal,5)
    for j in (0,n):path(a,f'M{j-21} 30l42 -60',teal,10)
    txt(a,n/2,-40,str(n),94,teal,650)


# 主卧厕间局部坐标以竖井南侧、西墙完成面交点为原点。
SOUTH_W, PARTITION = 1405, 125
WC_X = 5525 + SOUTH_W + PARTITION
WC_W, WC_D = 7950 - WC_X, 1560
OPENING, JAMB, REVEAL = 780, 35, 27
TANK_D = 200
PAN = ((WC_W-360)/2,TANK_D,360,480)
BASIN = (0,740,170,320)
HINGE, LEAF = REVEAL + OPENING - JAMB - 3, 704


def validate_wc(base):
    # 局改底图保留原始窄间，主卫改儿童房方案在独立副本中调整。
    floor=get(base,'floor-alcove')
    assert tuple(int(floor.get(t)) for t in ('x','y','width','height'))==(7135,4420,815,1615)
    assert (WC_X,WC_W,HINGE,WC_X+HINGE)==(7055,895,769,7824)
    assert OPENING == LEAF + 2*(JAMB+3)
    for x,y,w,d in (PAN,BASIN):
        assert 0<=x<x+w<=WC_W and TANK_D<=y<y+d<=WC_D
        # 用整圆包住内开门扇的扫掠扇区，另计 70 mm 余量。
        assert hypot(max(0,HINGE-x-w),WC_D-y-d) > LEAF+70
    assert PAN[1]+PAN[3]<BASIN[1] and WC_D-PAN[1]-PAN[3]==880
    assert WC_W-BASIN[2]==725
    assert HINGE-93-BASIN[2]==506 and BASIN[1]<WC_D-572<BASIN[1]+BASIN[3]


def wc_fittings(g,mode):
    layer=group(g,id='B-wc',data_floor='preserved')
    layer.set(I+'label','主卧厕间 · 保留原地面')
    node(layer,'desc').text='靠竖井设壁挂马桶，西墙挂小台盆。以墙排和免地脚固定可行为前提，未核实接管。'
    fine=mode=='enlarged'
    sw=4 if fine else 8
    water='#deeeed'
    edge='#416769'
    box(layer,0,0,WC_W,TANK_D,'#b8d7d1',edge,sw,id='B-cistern')
    box(layer,WC_W/2-122,42,244,115,'#eef8f6',edge,sw,13)
    for x,r in [(400,33),(495,23)]:
        node(layer,'circle',cx=x,cy=100,r=r,fill='white',stroke=edge,stroke_width=sw)
    x,y,w,d=PAN
    pan=group(layer,x,y,id='B-hung-wc',data_width_mm=w,data_depth_mm=d)
    path(pan,'M0 0H360V300 A180 180 0 0 1 0 300Z',edge,sw,'#fff')
    box(pan,24,86,312,368,'#f8fcfc',edge,sw,152)
    box(pan,58,130,244,282,water,'#7c9fa1',sw,120)
    path(pan,'M70 55H290',rule,sw+2)
    x,y,w,d=BASIN
    basin=group(layer,x,y,id='B-mini-basin',data_width_mm=d,data_depth_mm=w)
    box(basin,0,0,w,d,'white',edge,sw,19)
    box(basin,18,76,w-36,d-96,water,edge,sw,49)
    node(basin,'circle',cx=85,cy=181,r=13,fill='white',stroke=edge,stroke_width=sw)
    box(basin,74,27,22,79,'white',edge,sw,7)
    node(basin,'circle',cx=85,cy=39,r=20,fill=water,stroke=edge,stroke_width=sw)
    if not fine:
        txt(layer,450,813,'主卧厕间',112 if mode=='whole' else 94,ink,700)
        if mode=='local':txt(layer,400,921,'原地面',70,mute,550)


def wc_door(g):
    # 原衣帽间门，门扇右铰，主卧侧保留 828 mm 门套。
    frame=node(g,'g',id='opening-south',data_width_mm=OPENING,data_depth_mm=200,
               transform=f'translate({REVEAL} {WC_D})')
    node(frame,'title').text='原衣帽间门 · 暂估洞宽 780，门墙厚 200'
    box(frame,0,0,OPENING,200,'#f1f1ea')
    for x in (0,OPENING-JAMB):
        box(frame,x,0,JAMB,200,mute)
    for x in (-24,OPENING-JAMB):
        box(frame,x,199,59,34,brown)
    door=node(g,'g',id='swing-south',data_leaf_mm=LEAF,transform=f'translate({HINGE} {WC_D}) rotate(180)')
    node(door,'title').text='右铰内开 · 门扇 704'
    path(door,f'M{LEAF} 0A{LEAF} {LEAF} 0 0 1 0 {LEAF}',teal,5,stroke_dasharray='22 17')
    box(door,0,0,40,LEAF,'#e3f2e9',teal,5)
    path(door,'M40 624H84 M84 635V509 M0 624H-44 M-44 635V509',teal,12)


def wc_detail():
    g=paper(2100,2970,'主卫改儿童房 · 主卧厕间放大平面')
    txt(g,100,145,'主卫改儿童房',72,teal,700,'start')
    txt(g,575,145,'主卧厕间 · 放大平面',72,ink,700,'start')
    txt(g,2000,141,'上北下南   /   1∶10   /   mm',42,mute,500,'end')
    path(g,'M100 215H2000',ink,4)
    a=group(g,610,770)
    box(a,0,0,WC_W,WC_D,'#f5ecdf',id='B-original-floor')
    box(a,0,-350,80,350,teal)
    box(a,80,-350,840,350,'url(#pipe)',amber,5)
    box(a,240,-257,520,164,'#fff1d0',r=16)
    txt(a,500,-151,'保留竖井',65,amber,650)
    box(a,-125,-350,100,2110,teal)
    box(a,-25,-350,25,2110,rule)
    box(a,895,0,25,1760,rule)
    box(a,920,-350,200,2110,ink)
    for x,w in [(-25,52),(807,113)]:
        box(a,x,1560,w,200,rule)
        box(a,x,1640,w,100,ink)
    wc_door(a)
    wc_fittings(a,'enlarged')

    def measure(x,y,length,vertical=False):
        b=group(a,x,y,-90 if vertical else 0)
        path(b,f'M-20 0H{length+20}',teal,3)
        for j in (0,length):path(b,f'M{j-13} 19l26 -38',teal,6)
        txt(b,length/2,-20,str(length),51,teal,650)
    path(a,'M0 -370V-457 M895 -370V-457',rule,3)
    measure(0,-425,WC_W)
    for y in (0,200,680,WC_D):
        path(a,f'M1135 {y}H{1420 if y in (0,WC_D) else 1280}',rule,3)
    for y,n in [(200,200),(680,480),(WC_D,880),(WC_D,WC_D)]:
        measure(1395 if n==WC_D else 1240,y,n,True)
    measure(170,798,725)
    txt(a,520,858,'盆沿至东墙',39,mute,500)
    path(a,'M170 1060V1220 M676 1060V1220',rule,3)
    measure(170,1195,506)
    txt(a,424,1282,'全开时盆沿至把手',39,mute,500)
    txt(a,447,1870,'复用原衣帽间门  ·  暂估洞宽 780',46,teal,650)
    txt(a,447,1936,'门扇 704  /  门套 828  /  门墙 200（包墙深度待测）',38,mute,500)
    for y,x,heading,sub in [
        (100,116,'隐蔽水箱','墙前预留 200'),
        (441,255,'壁挂马桶','宽 360 × 深 480'),
        (907,34,'迷你台盆','宽 320 × 深 170'),
        (1480,262,'保留原地面','不凿槽、不抬高')]:
        path(a,f'M-535 {y}H{x}',teal,4)
        node(a,'circle',cx=x,cy=y,r=9,fill=teal)
        txt(a,-535,y-35,heading,58,ink,650,'start')
        txt(a,-535,y+74,sub,44,mute,500,'start')
    path(g,'M100 2735H2000',ink,4)
    txt(g,100,2820,'墙排试排  ·  给排水沿墙走，支架不在地面打孔。右铰内开，需现场试站。',46,teal,600,'start')
    txt(g,100,2905,'尺寸为估算。施工前核实排污口标高、排水坡度、免地锚支架受力、防水与改厕条件。',42,mute,450,'start')
    return g


def door_layer(parent,style):
    layer=node(parent,'g',data_child_door=style)
    if style!='hidden':layer.set('display','none')
    return layer


def sliding_door(parent,x,z,sw):
    # 餐厅一侧，虚线为关门位、实线为南移 810 后的开门位。
    g=group(parent,x,z,data_leaf_mm=860,data_travel_mm=810)
    node(g,'title').text='儿童房幽灵门 · 餐厅侧向南滑 810'
    box(g,0,0,38,860,'none',teal,sw,stroke_dasharray='32 22')
    box(g,0,810,38,860,'#b7dcd4',teal,sw)
    path(g,'M142 195V691m-50 -82 50 82 50 -82',teal,sw*1.4)


def local(g,k,dimensioned=False):
    top=wall_top(k)
    box(g,0,0,2450,SHAFT_NORTH,'#faf8f1')
    if top>SHAFT_NORTH:box(g,0,SHAFT_NORTH,1610,top-SHAFT_NORTH,'#faf8f1')
    bed_width=SOUTH_W if k=='B' else 1485
    box(g,0,top,bed_width,3700-top,'#e6f3ef' if dimensioned else '#faf8f1')
    for x,y,w,h in [(-100,-200,2750,200),(-100,0,100,120),(-100,920,100,2880),
                    (2450,0,200,670),(2450,1650,200,2150)]:
        box(g,x,y,w,h,ink)
    box(g,bed_width,top,100,3700-top,teal)
    box(g,bed_width+100,top,25,3700-top,rule)
    if k=='B':
        box(g,1530,1710,80,350,teal)
        box(g,1530,2060,WC_W,WC_D,'#f5ecdf')
        box(g,2425,2060,25,1760,rule)
        for x,w in [(1530,27),(2337,113)]:box(g,x,3620,w,200,rule)
        box(g,0,3700,1557,100,ink)
        box(g,2337,3700,113,100,ink)
    else:
        box(g,1610,2060,815,1615,'#f0f1ee')
        box(g,2425,2060,25,1615,rule)
        box(g,0,3700,1675,100,ink)
        box(g,2375,3700,75,100,ink)
    box(g,745,3700,780,100,'url(#fill-wall)',teal,6)
    box(g,2450,670,200,980,'#e0f2f5',mute,7)
    path(g,'M2515 670V1650M2585 670V1650M2450 712H2650M2450 1608H2650',mute,7)
    if not dimensioned:txt(group(g,2790,1160,-90),0,0,'东窗 980',84,mute,550)
    if k=='B':
        # 餐厅完成面外移 35，门轴设于门板内缘 X=5403。
        for j in (120,888):box(g,-160,j,160,32,teal)
        for style,label in [('hidden','隐形门'),('wood','普通门'),('ghost','幽灵门')]:
            d=door_layer(g,style)
            if style=='ghost':
                sliding_door(d,-210,90,7)
            else:
                x,depth=(-122,38) if style=='hidden' else (0,42)
                path(d,f'M{x} 885A730 730 0 0 0 {x+730} 155',teal,7,stroke_dasharray='32 26')
                box(d,x,155,730,depth,'#c6e4dc' if x else oak,teal,6)
                if style=='wood':path(d,'M645 197v48h-125M645 155v-48h-125',ink,10)
            txt(d,197 if dimensioned else -206,462 if dimensioned else 439,label,82,teal,650)
    else:
        for j in (120,885):box(g,-100,j,100,35,teal)
        path(g,'M0 885A730 730 0 0 0 730 155',teal,7,stroke_dasharray='32 26')
        box(g,0,136,730,38,'#c6e4dc',teal,6)
        path(g,'M650 174v37h-68',teal,9)
    if dimensioned:
        if k!='B':txt(g,197,462,'入口',82,teal,650)
        path(g,'M65 570H290l-55 -30m55 30-55 30',teal,10)
    else:
        path(g,'M-344 531H75l-65 -36m65 36-65 36',teal,12)
        if k!='B':txt(g,-184,439,'入口',85,teal,600)
        txt(g,-184,673,'800',83,teal,600)
    if k=='B':
        wc=group(g,1530,2060)
        wc_door(wc)
        wc_fittings(wc,'local')
    else:
        for j in (1675,2340):box(g,j,3675,35,125,mute)
        path(g,'M1710 3675A630 630 0 0 1 2340 3045',mute,6,stroke_dasharray='30 25')
        box(g,2321,3045,38,630,'#fff',mute,6)
        txt(g,2015,2510,'保留窄间',96,mute,600)
        txt(g,2015,2665,'主卧进入',82,mute)
    if not dimensioned:txt(g,2015,3980,'主卧侧',87,mute)
    box(g,1610,SHAFT_NORTH,840,350,'url(#pipe)',amber,7)
    box(g,1780,1770,500,230,'#fff1d0',r=24)
    txt(g,2030,1920,'保留竖井',91,amber,650)
    if dimensioned:
        detail_dimensions(g)
        return
    furniture(g,k,True)
    dim(g,0,-315,2450)
    dim(g,0,3990,bed_width)
    dim(g,2880,3700,3700,True)
    path(g,f'M0 -218V-378M2450 -218V-378M0 3820V4030M{bed_width} 3820V4030M2680 0H2935M2680 3700H2935',rule,4)
    if k=='C':
        dim(g,20,1490,740)
        path(g,"M20 1510V1660",rule,4)
    elif k=='A':
        dim(g,280,1330,940)
        path(g,"M1220 1340V1660",rule,4)
    else:
        txt(g,1650,205,'到顶书柜 · 朝西',94,blue,650,'end')
        txt(g,1650,330,'550 × 280',80,blue,500,'end')
        path(g,'M1690 160H2170',blue,5)
        node(g,'circle',cx=2170,cy=160,r=12,fill=blue)
        dim(g,0,1320,1400)
        path(g,"M1400 1115V1335",rule,4)


def paper(w,h,title):
    g=E.Element(S+'svg',nsmap={None:SVG,'inkscape':INK},width=f'{w//10}mm',height=f'{h//10}mm',
                viewBox=f'0 0 {w} {h}',attrib={'font-family':font,'stroke-linejoin':'round'})
    node(g,'title').text=title
    defs=node(g,'defs')
    for name,bg,col,rot in [('pipe','#fff1d0','#ddba7a',45),('fill-wall','#cfece1',teal,-42)]:
        pat=node(defs,'pattern',id=name,width=70,height=70,patternUnits='userSpaceOnUse',patternTransform=f'rotate({rot})')
        box(pat,0,0,70,70,bg)
        path(pat,'M35 0V70',col,6)
    box(g,0,0,w,h,'white')
    return g


def dimension(g,key,label,x,y,length,vertical=False,size=86,offset=0):
    # 竖向尺寸从南端起算。引线按图面空间单独绘制。
    a=group(g,x,y,-90 if vertical else 0,id='dim-'+key,data_mm=length)
    a.set(I+'label',label)
    node(a,'title').text=f'{label} {length} mm'
    r=size*.28
    path(a,f'M{-r} 0H{length+r}',teal,size*.052)
    for j in (0,length):
        path(a,f'M{j-r*.75} {r}l{1.5*r} {-2*r}',teal,size*.11)
    txt(a,length/2+offset,-size*.36,str(length),size,teal,650)


def detail_dimensions(parent):
    g=group(parent,id='B-dimensions')
    g.set(I+'label','儿童房及主卧厕间尺寸 · mm')
    path(g,'M0 -216V-558M2450 -216V-558M1405 -216V-357',rule,4)
    dimension(g,'north-width','儿童房北段内宽',0,-515,2450,size=102)
    dimension(g,'continuous-width','南北贯通宽度',0,-308,SOUTH_W)
    dimension(g,'turn','转角至东墙',SOUTH_W,-308,2450-SOUTH_W)
    for x in (0,1405,1530,2425):
        path(g,f'M{x} 3825V4010',rule,4)
    dimension(g,'south-width','儿童房南段内宽',0,3965,SOUTH_W,size=100)
    dimension(g,'partition','隔墙厚度',SOUTH_W,3965,PARTITION,size=58)
    dimension(g,'alcove-width','主卧厕间净宽',1530,3965,WC_W,size=100)
    # 西侧并列标总长、两段进深和门洞位置。
    for y,x in [(0,-765),(120,-295),(920,-295),(1710,-557),(3700,-765)]:
        path(g,f'M-172 {y}H{x}',rule,4)
    dimension(g,'total-depth','儿童房总进深',-728,3700,3700,True,102)
    dimension(g,'north-depth','北段至竖井北面',-512,SHAFT_NORTH,SHAFT_NORTH,True,93)
    dimension(g,'south-depth','南段沿隔墙',-512,3700,3700-SHAFT_NORTH,True,93)
    dimension(g,'door-return','北墙至门洞',-253,120,120,True,70,-4)
    dimension(g,'entry','儿童房门洞',-253,920,800,True)
    dimension(g,'entry-to-turn','门洞南端至分段处',-253,SHAFT_NORTH,SHAFT_NORTH-920,True)
    # 窗南侧的短墙单独引出，错开竖井尺寸。
    for y in (0,670,1650,1710,2060,2060+WC_D):
        path(g,f'M2670 {y}H3010',rule,4)
    dimension(g,'window-return','北墙至东窗',2965,670,670,True)
    dimension(g,'east-window','东窗洞宽',2965,1650,980,True,92)
    dimension(g,'shaft-depth','竖井进深',2965,2060,350,True,82)
    dimension(g,'alcove-depth','主卧厕间净长（含水箱墙）',2965,2060+WC_D,WC_D,True,100)
    txt(group(g,3110,1160,-90),0,0,'东窗',78,mute,550)
    txt(group(g,3110,2867,-90),0,0,'厕间净长',78,mute,550)
    dimension(g,'window-gap','东窗南端至竖井',2790,1710,60,True,64,92)
    path(g,'M0 1710H1405',teal,5,stroke_dasharray='26 19')
    path(g,'M1610 1695V1480M2450 1695V1480',rule,4)
    dimension(g,'shaft-width','保留竖井宽度',1610,1540,840,size=82)
    for label,x,y,width,depth in [('北段',1430,570,2450,SHAFT_NORTH),('南段',SOUTH_W/2,2470,SOUTH_W,3700-SHAFT_NORTH)]:
        txt(g,x,y,label,112,teal,700)
        txt(g,x,y+188,f'{width} × {depth}',120,ink,700)
        txt(g,x,y+335,f'约 {width*depth/1e6:.2f} ㎡',82,mute,500)
    txt(g,1910,3535,'门洞 780',73,teal,600)


def detail_b():
    g=paper(2100,2970,'主卫改儿童房 · 儿童房空房尺寸图')
    txt(g,105,150,'主卫改儿童房',72,teal,700,'start')
    txt(g,580,150,'儿童房空房尺寸图',72,ink,700,'start')
    txt(g,1995,145,'上北下南   /   1∶20   /   mm',42,mute,500,'end')
    path(g,'M105 230H1995',ink,4)
    local(group(g,465,555,scale=.5),'B',dimensioned=True)
    path(g,'M105 2620H1995',ink,4)
    txt(g,105,2710,'儿童房合计约 6.99 ㎡　·　虚线为分区线，南北贯通 3700',51,teal,650,'start')
    txt(g,105,2805,'转角至东墙 1045，含隔墙 125、补墙 80、竖井宽 840。东窗距竖井 60。',46,ink,500,'start')
    txt(g,105,2890,'儿童房按墙身内边估算，未扣饰面。主卧厕间 895 × 1560，含水箱墙 200。尺寸待复测。',41,mute,450,'start')
    return g


def sheet():
    validate_furniture()
    g=paper(4200,2970,'A4 儿童房家具平面 · 保留主卧侧窄间 · 三案对照')
    txt(g,100,150,'A4',109,teal,700,'start')
    txt(g,306,148,'儿童房家具平面',92,ink,700,'start')
    txt(g,3810,140,'原主卫与衣帽间局改    /    墙身内约 7.14–7.18 m²    /    1∶25    /    mm',46,mute,500,'end')
    path(g,'M100 233H4100',ink,5)
    path(g,'M4000 45l-42 120 42 -28 42 28Z',teal,3,teal)
    txt(g,3905,141,'北',46,teal,600)
    for j,(k,p) in enumerate(plans.items()):
        a=group(g,1400*j,0,id='plan-'+k)
        a.set(I+'groupmode','layer');a.set(I+'label',k+' · '+p['name'])
        if j:path(a,'M0 300V2630',rule,2)
        txt(a,110,370,k,82,teal,700,'start')
        txt(a,219,365,p['name'],62,ink,700,'start')
        if k=='A':txt(a,1290,360,'优先考虑',42,teal,600,'end')
        local(group(a,180,600,scale=.4),k)
        path(a,'M110 2286H1290',rule,2)
        def wh(n):
            w,h=p[n][2:];return f'{max(w,h)} × {min(w,h)}'
        txt(a,110,2384,p['benefit'],50,ink,650,'start')
        txt(a,110,2483,f'书桌  {wh("desk")}   ·   书柜  {wh("book")}',44,teal,550,'start')
        txt(a,110,2577,p['trade'],43,mute,450,'start')
    path(g,'M100 2680H4100',ink,4)
    txt(g,110,2785,'三案均从床尾上下床。床按外廓 1200 × 2000 试排，B 南段余宽 205，不作通道。',45,ink,600,'start')
    txt(g,110,2875,'仅扣除儿童房一侧墙面饰层，竖井包覆保留。尺寸为图纸估算，须复测床架和窗扇，核实原湿区改卧室条件。',40,mute,400,'start')
    txt(g,4090,2785,'西侧内开门 800  ·  东窗 980',43,teal,600,'end')
    txt(g,4090,2875,'A3 横向原大打印',40,mute,500,'end')
    return g


def whole_dimensions(g):
    layer=group(g,id='B-dimensions')
    layer.set(I+'label','儿童房与厕间内宽 · mm')
    dimension(layer,'north-width','儿童房北段内宽',5525,3805,2450,size=169)
    txt(layer,7090,3210,'儿童房 · 北段',162,ink,700)
    for x in (5525,6930,7055,7950):
        path(layer,f'M{x} 6215V6610',rule,8)
    dimension(layer,'south-width','儿童房南段内宽',5525,6530,SOUTH_W,size=180)
    dimension(layer,'alcove-width','主卧厕间净宽',WC_X,6530,WC_W,size=180)
    depth=get(g,'dim-alcove-depth')
    depth.getparent().remove(depth)
    dimension(layer,'alcove-depth','主卧厕间净长',8740,5980,WC_D,True,198)
    for y in (4420,5980):path(layer,f'M8220 {y}H8830',rule,9)


def dining_island(g,moved):
    """沿用 3D 的完成面坐标。静态图默认收起，网页随桌长切换。"""
    depth=get(g,'dim-餐厅进深')
    width=get(g,'dim-餐厅净宽')
    label=get(g,'label-1').find(S+'text')
    label.set('font-size','202')
    if moved:
        label.attrib.update({'x':'3645','y':'5320'})
        width.set('transform','translate(2100 3560)')
        width.find(S+'text').set('x','2770')
    else:
        label.attrib.update({'x':'4670','y':'4650'})
        width.set('transform','translate(2100 3610)')
        depth.set('transform','translate(5190 5935) rotate(-90)')
    origin=(3645,2600,90) if moved else (2116,4395,0)
    table=group(g,*origin,id='dining-island')
    table.set(I+'label','四人岛台餐桌 · 沿长边伸缩')
    box(table,0,-445,466,890,oak,brown,9,22)
    box(table,20,-425,426,850,'#fdfaf2',brown,5,12)
    for length in (1856,2099):
        state=node(table,'g',data_island_mm=length)
        if length==2099:state.set('display','none')
        for index in (0,1):
            x=round(465+(length-465-66)*(.25+index*.5))
            for side in (-1,1):
                y=-259 if not moved and side==-1 else 424*side
                box(state,x-222,y-210,444,420,oak if side==1 else '#ead8ba',brown,8,48)
                box(state,x-207,y+side*195-17,414,34,brown,r=16)
        box(state,466,-405,length-466,810,'#fffdf8',brown,10,16)
        txt(state,(length+466)//2,-30,'岛台餐桌',144,ink,700)
        txt(state,(length+466)//2,153,f'{length} × 890',119,brown)


def whole(k,moved=False):
    g=E.parse(BASE,E.XMLParser(remove_blank_text=True)).getroot()
    p=plans[k]
    g.find(S+'title').text=f'A4 儿童房家具平面 · {k} {p["name"]}'
    g.find(S+'desc').text='仅儿童房内侧不计饰面。竖井、主卧侧窄间和门洞沿用局改方案。'
    # 只裁掉房内侧的饰层。外侧、相邻房间和竖井包覆保持原样。
    f=get(g,'wall-finishes')
    for r in list(f.findall(S+'rect')):
        x,y,w,h=[int(r.get(a)) for a in ['x','y','width','height']]
        if x==5525 and y==2050:
            r.set('height','310')
        elif (x,y) in [(5525,3280),(5525,4525),(5525,2360),(6985,4320)]:
            f.remove(r)
        elif (x,y)==(7935,-40):
            r.set('height','2400')
        elif (x,y)==(7935,4010):
            r.set('y','4070')
            r.set('height','350')
        elif y==6035 and x in (5525,6270,7050):
            if x==7050:
                r.set('x','7110');r.set('width','90')
            else:f.remove(r)
    if k=='B':
        g.find(S+'title').text='A4 主卫改儿童房 · 原布局 · 儿童房空房'
        g.find(S+'desc').text='儿童房内侧不计饰面。窄间改主卧厕间，保留原地面、竖井，复用原衣帽间整套门，向北内开。'
        get(g,'floor-alcove').attrib.update({'x':str(WC_X),'width':str(WC_W),'height':str(WC_D),I+'label':'主卧厕间 · 原地面'})
        for key in ('opening-south','swing-south'):
            old=get(g,key)
            old.getparent().remove(old)
        wc=group(g,WC_X,4420)
        wc_door(wc)
        wc_fittings(wc,'whole')
        top=2360+wall_top(k)
        wall=get(g,'new-partition')
        wall.attrib.update({'x':'6930','y':str(top),'height':'1990'})
        lining=f.find(S+'rect[@x="7110"][@y="4320"]')
        lining.attrib.update({'x':'7030','y':str(top),'height':'1990'})
        box(get(g,'alterations'),7055,4070,80,350,'#148775',id='B-shaft-return')
        get(g,'floor-combined').set('d',f'M5525 2360H7975V{top}H6930V6060H5525Z')
        # 局改底图的主卧侧饰面止于 6185，复用门处改为 6180，门墙向北补足 200。
        for r in f.findall(S+'rect'):
            x,y=int(r.get('x')),int(r.get('y'))
            if x in (7110,7900) and y==6035:
                r.attrib.update({'x':'7055' if x==7110 else '7862','y':'5980',
                                 'width':'27' if x==7110 else '113','height':'80'})
            if x in (7050,7900) and y==6160:
                r.attrib.update({'x':'7050' if x==7050 else '7862',
                                 'width':'32' if x==7050 else '113','height':'20'})
        get(g,'wall-13-part-1').set('width','32')
        get(g,'wall-13-part-2').attrib.update({'x':'7862','width':'113','data-total-mm':'200'})
    else:
        get(g,'floor-combined').set('d','M5525 2360H7975V4070H7135V4320H7010V6060H5525Z')
    for id in ['dim-north-width','dim-south-width','dim-alcove-width','alteration-notes','wall-schedule','wall-basis']:
        a=get(g,id);a.getparent().remove(a)
    a=get(g,'dim-total-depth')
    a.set('transform','translate(9410 6060) rotate(-90)')
    a.set('data-mm','3700')
    a.set(I+'label','儿童房进深 3700 mm')
    a.find(S+'title').text='儿童房进深 3700 mm'
    for e in a.findall(S+'path'):
        e.set('d',e.get('d').replace('3720','3785').replace('3635','3700').replace('3583','3648'))
    a.find(S+'text').text='3700';a.find(S+'text').set('x','1850')
    a=get(g,'opening-west')
    a.set('transform','translate(5525 2480) rotate(90)')
    for r,h in zip(a.findall(S+'rect'),(125,145,145)):r.set('height',str(h))
    swing=get(g,'swing-west')
    sx=5403 if k=='B' else 5525
    swing.set('transform',f'translate({sx} 2515) matrix(0 1 1 0 0 0)')
    if k=='B':
        for elem in (a,swing):
            title='儿童房隐形门 · 北铰内开 · 门洞 800，门扇 730'
            elem.set(I+'label',title)
            elem.find(S+'title').text=title
        for rect,x in zip(a.findall(S+'rect')[1:],(0,768)):
            rect.attrib.update({'x':str(x),'y':'0','height':'160','width':'32'})
        swing.find(S+'rect').set('x','0')
        swing.remove(swing.findall(S+'path')[-1])
        a.set(I+'label','儿童房门洞 800')
        a.find(S+'title').text='儿童房门洞 800'
        swing.set('data-child-door','hidden')
        parent=swing.getparent()
        wood=door_layer(parent,'wood')
        wood.set('transform','translate(5525 2515)')
        wood.set('data-leaf-mm','730')
        node(wood,'title').text='儿童房普通门 · 北铰内开 · 木饰面'
        path(wood,'M0 730A730 730 0 0 0 730 0',teal,14,stroke_dasharray='52 32')
        box(wood,0,0,730,42,oak,teal,14)
        path(wood,'M645 42v48h-125M645 0v-48h-125',ink,14)
        sliding_door(door_layer(parent,'ghost'),5315,2450,14)
    a=get(g,'opening-7')
    a.findall(S+'rect')[0].set('height','200')
    for ident in ('infill','new-partition'):
        wall=get(g,ident)
        wall.set('data-total-mm','125')
        wall.set(I+'label',wall.get(I+'label').split(' · ')[0]+' · 墙身 100，外侧粉刷 25 mm')
    get(g,'wall-finishes').set(I+'label','相邻房间饰层 · 儿童房墙内侧不计饰面')
    get(g,'wall-finishes').find(S+'title').text='相邻房间饰层 · 儿童房墙内侧不计饰面'
    for n,idx,depth in [(8,2,125),(9,0,240),(12,0,125),(13,0,125)]:
        get(g,f'wall-{n}-part-{idx}').set('data-total-mm',str(depth))
    for ident in ['wall-8-part-1','wall-10-part-0','wall-10-part-1','wall-13-part-1']:
        get(g,ident).attrib.pop('data-total-mm',None)
    b=group(g,5525,2360,id='child-plan')
    b.set(I+'groupmode','layer');b.set(I+'label','儿童房')
    if k!='B':
        furniture(b,k,False)
    else:
        box(b,0,SHAFT_NORTH,SOUTH_W,3700-SHAFT_NORTH,'#e6f3ef')
        path(b,'M0 1710H1405',teal,10,stroke_dasharray='40 25')
        txt(b,700,2700,'南段',160,teal,650)
        txt(b,700,2960,'1405 × 1990',146,ink,600)
    txt(b,2030,1932,'竖井',131,amber,700)
    if k=='B':
        whole_dimensions(g)
        dining_island(g,moved)
    for a in get(g,'sheet').findall(S+'text'):
        if a.text=='局改平面图':a.text='主卫改儿童房' if k=='B' else '儿童房家具平面'
        if a.text.startswith('主卫与衣帽间'):a.text='原布局  /  儿童房空房' if k=='B' else k+'  /  '+p['name']
        if a.get('y')=='13090':a.text='儿童房按墙身内边试排，竖井包覆保留，其他房间沿用局改图。床从床尾上下，侧边余量不作通道。'
        if a.get('y')=='13400':a.text='门洞标注为预留宽度。拆改前须现场复核墙厚、承重属性、竖井包覆及原湿区改卧室条件。'
        if k=='B' and a.get('y')=='13090':
            a.text='儿童房西侧为北铰内开隐形门，虚线分隔南北两段。主卧厕间保留原地面，墙排、支架及防水待核。'
    if k=='B':
        notes=[
            (-3460,'儿童房  /  约 6.99 ㎡',['北段  2450 × 1710','南段  1405 × 1990','总进深  3700']),
            (5080,'局部尺寸（mm）',['西侧门洞  800 × 2200','东窗洞口  980 × 1360','主卧厕间  895 × 1560'])]
    else:
        notes=[
            (-3460,'儿童房  /  '+p['name'],['墙身内宽  2450  /  1485','总进深  3700','床外廓  1200 × 2000']),
            (5080,'家具尺寸（mm）',[n+f'  {max(p[t][2:])} × {min(p[t][2:])}' for n,t in [('书桌','desk'),('书柜','book'),('座椅','chair')]])]
    for x,heading,lines in notes:
        a=group(g,x,10200)
        txt(a,0,0,heading,192,teal,700,'start')
        for j,line in enumerate(lines):txt(a,0,340+j*295,line,171,ink,500,'start')
    return g


def door_notes(g):
    sheet=get(g,'sheet')
    note=next(t for t in sheet.findall(S+'text') if t.get('y')=='13090')
    for key,description in [('wood','儿童房普通门沿用主卧木饰面和黑色执手，北铰内开。'),('ghost','儿童房幽灵门沿餐厅墙面向南滑 810，门背藏轨。')]:
        text=deepcopy(note)
        text.text=description+('主卧西墙新开隐形门，尺寸和开洞条件待复核。' if '主卧北门' in note.text else '门洞 800，五金与墙体条件待复核。')
        door_layer(sheet,key).append(text)
    note.set('data-child-door','hidden')
    return g


def moved_plan(north=False):
    """沿用底图完成面坐标，主卧北墙内面 y=6185，模型中为 6180。"""
    g=whole('B',moved=True)
    name='改门移冰箱朝北' if north else '改门移冰箱'
    direction,side=('北','东') if north else ('西','南')
    g.find(S+'title').text='A4 主卫改儿童房 · '+name
    g.find(S+'desc').text=f'主卧北门封墙，西墙新开隐形门。双冰箱柜门朝{direction}，{side}侧紧贴墙面。'
    f=get(g,'wall-finishes')
    for r in [get(g,'wall-15-part-0')]+[f.find(S+f'rect[@x="{x}"][@y="6160"]') for x in (4050,4275)]:
        south=deepcopy(r)
        if r.get('id'):
            south.set('id','wall-15-part-1')
        r.set('height',str(6265-6160))
        south.attrib.update({'y':'7175','height':str(9760-7175)})
        r.addnext(south)
    box(get(g,'infill').getparent(),4350,5960,910,200,'url(#infill-hatch)',teal,5,
        id='master-infill',data_total_mm=250).set(I+'label','主卧北门封墙')
    for y in (5935,6160):
        box(f,4350,y,910,25,'#89bdb0')
    box(f,5365,4525,35,1400,'#91a7a7')
    south_face=5925
    box(f,4050,south_face,1350,10,'#91a7a7')
    opening=get(g,'opening-10')
    opening.set('transform','translate(4300 6265) rotate(90)')
    for jamb,x in zip(opening.findall(S+'rect')[1:],(0,873)):
        jamb.attrib.update({'x':str(x),'y':'0','width':'37','height':'250'})
    get(g,'opening-width-10').set('transform','translate(4175 6720) rotate(-90)')
    swing=get(g,'swing-10')
    swing.set('transform','translate(4058 6306.5) matrix(0 1 1 0 0 0)')
    swing.find(S+'rect').set('x','0')
    swing.remove(swing.findall(S+'path')[-1])
    bank=get(g,'fridges')
    bank.attrib.pop('transform')
    for elem,label in [(bank,f'双冰箱 · 柜门朝{direction} · 1200 × 600'),
                       (opening,'主卧西墙 · 暂估门洞 910 × 2260'),
                       (swing,'主卧隐形门 · 北铰内开 · 门扇 827')]:
        elem.set(I+'label',label)
        elem.find(S+'title').text=label
    for i in range(2):
        unit=get(g,f'fridge-{i}')
        x,y,angle=(5365-i*600,south_face,180) if north else (5365,south_face-1200+i*600,90)
        unit.set('transform',f'translate({x} {y}) rotate({angle})')
        unit.find(S+'text').attrib.update({'transform':f'rotate({-angle} 300 300)','y':'350'})
    old=get(g,'dim-餐厅南侧开间')
    old.getparent().remove(old)
    for a in get(g,'sheet').findall(S+'text'):
        if a.text.startswith('原布局  /'):a.text='冰箱朝'+direction+'  /  儿童房空房'
        if a.get('y')=='13090':a.text='主卧北门封墙，西墙新开隐形门，北铰内开。门洞暂按 910 × 2260，距北墙 80 mm。'
        if a.get('y')=='13400':a.text=f'双冰箱柜朝{direction}，合计 1200 × 600，{side}侧贴墙，需复核拉手开门余量。开洞前须核实承重属性、门头及管线。'
    return door_notes(g)


def save(g,name,width,dest=OUT):
    file=dest/(name+'.svg')
    E.indent(g,space='  ')
    E.ElementTree(g).write(str(file),encoding='utf-8',xml_declaration=True,pretty_print=True)
    subprocess.run(['inkscape',str(file),'-w',str(width),'-o',str(file.with_suffix('.png'))],check=True)


if __name__=='__main__':
    validate()
    DETAIL.mkdir(parents=True,exist_ok=True)
    save(moved_plan(),'02-冰箱朝西-全屋平面',3720)
    save(moved_plan(north=True),'03-冰箱朝北-全屋平面',3720)
    save(detail_b(),'儿童房空房尺寸图',2100,DETAIL)
    save(wc_detail(),'主卧厕间放大平面',2100,DETAIL)
    save(door_notes(whole('B')),'01-原布局-全屋平面',3720)
