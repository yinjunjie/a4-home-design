"""基于儿童房空房平面，绘制家具和竖井转角。运行 python3 plan-child-furniture.py。"""
from argparse import ArgumentParser
from pathlib import Path
from copy import deepcopy
from lxml import etree as ET
import runpy
from plan_living import furnish

base = runpy.run_path(str(Path(__file__).with_name('plan-child.py')))
svg, add, attr, get, group, rect, line, text = (base[k] for k in
    ('svg','add','attr','get','group','rect','line','text'))
out = base['out'] / '家具布置'
out.mkdir(exist_ok=True)
def write(g,name,w):
    base['write'](g,name,w,out)
navy, green, grey = base['navy'],base['green'],base['grey']
wood, trim, oak, teal, linen = 'url(#oak)', '#956133', '#e7bf8b', '#235e61', '#fffdf8'
# 单位 mm，原图 X 向东，Y 向南。宽 1200 为用户指定，其余为图上推算或设计建议。
west,east,south = base['west'],7920,2120
drain=base['drain']
sx,ex,sy = 5960,6780,410
finish,depth,bed_width = 18,600,1200
left,right,front = sx-finish, ex+finish, sy+finish
bed = east-bed_width
bed_length = 2000
bed_top = south-bed_length
reduced_width,reduced_depth = 720,310
reduced_sx = (sx+ex-reduced_width)//2
reduced_ex = reduced_sx+reduced_width
assert (left-west,bed-left,depth-front,east-right,right-bed)==(1672,778,172,1122,78)
def path(g,d,c,stroke=trim,w=4,**kw):
    return add(g,'path',d=d,fill=c,stroke=stroke,stroke_width=w,**kw)
def circle(g,x,y,r,c,**kw):return add(g,'circle',cx=x,cy=y,r=r,fill=c,**kw)
def paint(defs):
    p=add(defs,'pattern',id='oak',width=584,height=149,patternUnits='userSpaceOnUse')
    rect(p,0,0,584,149,oak)
    for i in range(10):
        y=7+i*15
        line(p,f'M0 {y} q110 {i%4*6-8} 278 0 T584 {y}', '#a46732' if i%3 else '#fff1d8',1.5,opacity=.32)
    for i,a,b in [('linen','#edf3eb','#fdfcf5'),('weave','#304d64','#476b80')]:
        gd=add(defs,'linearGradient',id=i,x1='0%',x2='14%',y1='0%',y2='100%')
        add(gd,'stop',offset='0%',stop_color=a)
        add(gd,'stop',offset='100%',stop_color=b)
def shelf_layer(parent,styles):
    # 独立 SVG 默认呈现 F 南墙矮书柜，网页按当前书架方案显示对应图层。
    layer=add(parent,'g',data_shelf=styles)
    if 'F' not in styles.split():
        attr(layer,display='none')
    return layer

def fit(g,detail=False,rectangular_bed=False,full_height_bookcase=False):
    paint(g.find(svg+'defs'))
    attr(get(g,'child-room'),fill='#f8f4ec')
    base['drop'](g,'child-label')
    base['remove_labels'](get(g,'shafts'),['保留竖井'])
    shaft_left,shaft_right,shaft_depth = (reduced_sx,reduced_ex,reduced_depth) if rectangular_bed else (sx,ex,sy)
    attr(get(g,'shaft-3'),x=shaft_left,width=shaft_right-shaft_left,height=shaft_depth,
         stroke=trim,stroke_width=5)
    f=group(g,'child-furniture','儿童房家具平面 · 浅橡木')
    # 同色木皮可拆饰板，原方案保留竖井尺寸，新方案固定中心线及北边。
    panel=group(f,'shaft-cover','可拆木饰面 · 暂按完成厚度 18')
    cover_left,cover_right = shaft_left-finish,shaft_right+finish
    path(panel,f'M{cover_left} 0H{shaft_left}V{shaft_depth}H{shaft_right}V0H{cover_right}V{shaft_depth+finish}H{cover_left}Z',wood,trim,3)
    if detail:
        text(panel,6370,145 if rectangular_bed else 190,'调整后竖井' if rectangular_bed else '保留竖井',88,navy,700)
        text(panel,6370,252 if rectangular_bed else 310,f'{shaft_right-shaft_left} × {shaft_depth}',68,grey,600)
    else:
        text(panel,6370,202 if rectangular_bed else 245,'竖井' if rectangular_bed else '保留竖井',125,navy,700)
    # 书桌和座椅
    desk_right = cover_left if full_height_bookcase else left
    desk_width = desk_right-west
    d=group(f,'desk',f'北窗书桌 · {desk_width} × {depth}')
    rect(d,west,depth,desk_width,17,'#4b392a',opacity='.10')
    path(d,f'M{west+drain} 0H{desk_right}V{depth}H{west}V{drain}H{west+drain}Z',wood,trim,5,id='worktop')
    line(d,f'M{west} 580H{desk_right}',trim,3)
    if detail:
        drawer=shelf_layer(d,'base A B E F') if full_height_bookcase else d
        rect(drawer,4280,drain+5,410,559-drain-5,'none',stroke=trim,stroke_width=4,stroke_dasharray='18 13')
        text(drawer,4495,330,'桌下抽屉',61,trim,600)
        # 摊开的书
        book=add(d,'g',transform='translate(5610 315) rotate(-10)')
        rect(book,-191,-126,382,260,'#b06947',rx=13)
        for x in [-178,0]:
            rect(book,x,-116,178,235,linen,stroke='#ccb99d',stroke_width=3,rx=8)
            for y in range(-57,90,24):
                line(book,f'M{x+25} {y}h{88 if y==87 else 125}', '#b6bfba',3)
        line(book,'M-146 -86h80',teal,9)
        line(book,'M-4 85v55',green,9)
        rect(d,5810,232,13,215,teal,rx=6,transform='rotate(11 5810 232)')
        circle(d,5840,78,26,'#ad8554')
        circle(d,5840,78,16,'#684d30')
        text(d,5040,275,'书桌',108,navy,700)
        text(d,5040,402,f'{desk_width} × {depth}',74,'#704628',600)
    else:
        text(d,5100,336,'书桌',155,navy,700)
    seat=group(f,'study-chair','学习椅 · 示意位置')
    rect(seat,4910,645,450,430,'#273d3f',rx=110,opacity=.08)
    rect(seat,4900,625,450,430,'#c1d3c7',rx=110,stroke=teal,stroke_width=5)
    rect(seat,4924,650,402,360,'none',rx=93,stroke='#90aaa0',stroke_width=3)
    path(seat,'M4895 977 Q5125 1060 5355 977 L5367 1033 Q5125 1126 4883 1033Z',wood,trim,5)
    if full_height_bookcase:
        panels = group(f,'window-panels','两侧窗下护墙板 · 顶齐窗台板下沿')
        for start,end in [(west+drain,cover_left),(cover_right,east)]:
            rect(panels,start,0,end-start,finish,oak,stroke=trim,stroke_width=3)
        # 背面贴竖井完成面，前沿与书桌齐平，右端沿用原浅台边界。
        shelf_back = shaft_depth+finish
        shelf = group(f,'bookcase','儿童房书架布局 · 窗间共用下柜')
        center=shelf_layer(shelf,'base A B')
        rect(center,desk_right,shelf_back,bed-desk_right,depth-shelf_back,wood,
             stroke=trim,stroke_width=4,id='bookcase-footprint')
        rect(center,desk_right+24,shelf_back+20,bed-desk_right-48,depth-shelf_back-41,
             '#efcfaa',stroke=trim,stroke_width=3)
        for offset,w,h,c in [(63,34,147,'#305e61'),(105,27,125,'#6e8878'),(140,41,154,'#b16a47'),
                             (189,26,114,'#b18d53'),(405,30,138,'#6b8394'),(444,40,158,'#996348'),
                             (492,24,120,'#365e60'),(524,35,150,'#879b83')]:
            rect(center,desk_right+offset,shelf_back+35,w,h,c,rx=2)
        line(center,f'M{desk_right} 579H{bed}',trim,3)
        rect(shelf_layer(shelf,'base'),desk_right,0,finish,depth,green,id='desk-pegboard')
        rect(shelf_layer(shelf,'A B D E F'),desk_right-11,9,11,304,green,id='short-pegboard')
        rect(shelf_layer(shelf,'A'),desk_right,shelf_back,finish,depth-shelf_back,trim)
        b=shelf_layer(shelf,'B')
        rect(b,desk_right,shelf_back,finish,100,trim,id='partial-side')
        line(b,f'M{desk_right+27} 394V518','#b17a29',9)
        line(b,f'M{desk_right} 550q0 50 50 50',trim,5)
        low=shelf_layer(shelf,'D E F')
        rect(low,desk_right,shelf_back,bed-desk_right,depth-shelf_back,wood,stroke=trim,stroke_width=4,id='window-low-top')
        e=shelf_layer(shelf,'E')
        rect(e,west,680,240,900,wood,stroke=teal,stroke_width=7,id='west-floating')
        rect(e,west+18,1121,204,18,trim)
        for i,color in enumerate(['#395563','#92aa96','#bc7d52','#b5a676','#537479','#b38b63']):
            rect(e,west+22,711+i*43,175,34,color,rx=3)
        text(e,west+120,1345,'悬空书架',76,teal,700).set('transform',f'rotate(-90 {west+120} 1345)')
        south_case=shelf_layer(shelf,'F')
        rect(south_case,5440,1880,760,240,wood,stroke=teal,stroke_width=7,id='south-low')
        text(south_case,5820,2029,'南墙矮柜',88,teal,700)
        if detail:
            dim(south_case,6200,bed,1978,1880,'520',68)
        d=shelf_layer(shelf,'D')
        rect(d,west,drain,260,depth-drain,wood,stroke=trim,stroke_width=5,id='west-shelf')
        for i,c in enumerate(['#305e61','#6e8878','#b16a47','#b18d53','#6b8394','#996348']):
            rect(d,west+30,drain+30+i*39,173,31,c,rx=2)
        if detail:
            text(d,west+130,493,'书架',62,navy,700)
            text(low,6356,490,'下柜台面',65,navy,600)
    else:
        # 浅台沿用原位置和尺寸，桌前缘同一直线。图中位置为台面俯视。
        shelf=group(f,'book-ledge','可拆浅台 · 左 620 绘本槽，右 158 小夜灯')
        rect(shelf,left,front,bed-left,depth-front,wood,stroke=trim,stroke_width=4,id='ledge-top')
        rect(shelf,5942,580,778,20,oak,stroke=trim,stroke_width=3)
        rect(shelf,5960,451,584,103,'#b78350',rx=10)
        rect(shelf,5971,460,562,82,'#91653e',rx=7)
        for x,y,w,c in [(5982,465,225,'#305e61'),(6109,501,222,'#fff6d9'),(6235,465,287,'#bb643f'),(6364,496,146,'#78908a')]:
            rect(shelf,x,y,w,25,c,rx=3)
            rect(shelf,x+8,y+6,w-16,10,'#fcf1d9')
        rect(shelf,5960,535,584,18,'#ecca96',stroke=trim,stroke_width=2,rx=4)
        circle(shelf,6641,504,56,trim)
        circle(shelf,6641,504,50,'#fff6d3')
        circle(shelf,6641,504,35,'#ffe3a0')
    # 南侧为床头。矩形试摆让床靠紧东、南两墙，旧方案沿竖井收口。
    t=group(f,'tatami','矩形床 · 外尺寸 1200 × 2000' if rectangular_bed else '榻榻米 · 床身宽 1200，床尾避开竖井')
    if rectangular_bed:
        rect(t,bed,bed_top,bed_width,bed_length,'url(#linen)',stroke='#849489',stroke_width=5,id='rectangular-bed')
        rect(t,bed+24,bed_top+24,bed_width-48,bed_length-48,'none',stroke='#b1b9ac',stroke_width=3,stroke_dasharray='12 8')
    else:
        path(t,'M6798 0H7920V2120H6720V428H6798Z',wood,trim,5,id='platform')
        line(t,'M6798 105H7920',trim,3)
        path(t,'M6798 120 H7920 V2120 H6720 V428 H6798Z','url(#linen)','#849489',5,id='custom-mat')
    if detail and not rectangular_bed:
        line(t,'M6822 144H7896V2096H6744V452H6822Z','#b1b9ac',3,stroke_dasharray='12 8')
    path(t,'M6734 520 Q7010 486 7300 513 T7906 516 V1510 Q7580 1487 7260 1512 T6734 1511Z','#e5ece6','#99aea8',4)
    path(t,'M6734 516 Q7050 486 7320 516 T7906 512 V814 Q7620 852 7320 820 T6734 831Z','url(#weave)','#314d5c',4)
    for y in (542,564,779,801):
        line(t,f'M6736 {y} Q7040 {y-27} 7320 {y} T7904 {y-6}','#b4c6c8',3)
    path(t,'M6734 1410 Q7000 1430 7350 1403 T7906 1407 V1518 Q7650 1494 7360 1521 T6734 1524Z','#f7f9f3','#b1beb2',4)
    rect(t,6995,1634,693,403,'#dae3da',rx=82)
    rect(t,6976,1615,690,400,linen,rx=80,stroke='#9fac9d',stroke_width=5)
    rect(t,6999,1636,644,358,'none',rx=60,stroke='#d0d8c9',stroke_width=3)
    if full_height_bookcase:
        headboard = group(t,'headboard','南墙浅橡木床头板与软靠')
        rect(headboard,bed,south-24,bed_width,24,oak,rx=8,stroke=trim,stroke_width=3)
        rect(headboard,bed+36,south-80,bed_width-72,56,'#a8bfb2',rx=24,stroke=teal,stroke_width=3)
    text(t,7320,1110,'矩形床' if rectangular_bed else '榻榻米',133 if detail else 161,navy,700)
    text(t,7320,1270,'1200 × 2000' if rectangular_bed else '床宽 1200',91 if detail else 114,green,600)
    area = ((east-west)*south+1130*380-drain**2-(shaft_right-shaft_left)*shaft_depth)/1_000_000
    if detail:
        text(t,7320,1847,'床头朝南',71,grey,500)
        text(f,5960,1425,'儿童房',160,navy,700)
        text(f,5960,1589,f'约 {area:.2f} m²',97,grey,500)
    else:
        text(f,5920,1420,'儿童房',215,navy,700)
        text(f,5920,1660,f'约 {area:.2f} m²',154,grey,500)
    return g

def dim(g,x1,x2,y,ext,label,size=69):
    line(g,f'M{x1-34} {y}H{x2+34}',green,4)
    for x in [x1,x2]:
        line(g,f'M{x} {ext}V{y-35 if ext>y else y+35}',grey,3)
        line(g,f'M{x-20} {y+22}l40 -44',green,7)
    text(g,(x1+x2)/2,y-31,label,size,green,600)
def vert(g,y1,y2,x,ext,label):
    h=add(g,'g',transform='rotate(-90)')
    dim(h,-y2,-y1,x,ext,label)
def sheet(src,zoom=False,rectangular_bed=False,full_height_bookcase=False):
    g=ET.Element(svg+'svg',nsmap=src.nsmap)
    if zoom:
        x,y,w,h=5360,-515,2080,1810
        title='竖井转角与床尾'
        clip=(5430,-45,1940,732)
    else:
        x,y,w,h=3470,-1250,5240,4290
        title='儿童房家具平面图 · 矩形床试摆' if rectangular_bed else '儿童房家具平面图'
        if full_height_bookcase:
            title='儿童房家具平面图 · 书架布局'
        clip=(4020,-240,4140,2860)
    attr(g,width=f'{w/(6 if zoom else 15):.4f}mm',height=f'{h/(6 if zoom else 15):.4f}mm',
         viewBox=f'{x} {y} {w} {h}',font_family=src.get('font-family'),stroke_linejoin='round')
    add(g,'title').text='A4 · '+title
    defs=deepcopy(src.find(svg+'defs'))
    g.append(defs)
    rect(add(defs,'clipPath',id='room-cut'),*clip,'white')
    rect(g,x,y,w,h,'#fff')
    plan=group(g,'room-plan','儿童房平面')
    attr(plan,clip_path='url(#room-cut)')
    for i in ('floors','walls','shafts','openings','child-door','child-furniture'):
        n=deepcopy(get(src,i))
        if i=='child-door':
            for e in n.iter(svg+'text'):attr(e,font_size=90 if e.text=='齐厨房南墙' else 107)
        plan.append(n)
    note=group(g,'notes','尺寸与说明 · 单位 mm')
    if zoom:
        text(note,5430,-380,'02',74,green,700,'start')
        text(note,5570,-382,title,60,navy,700,'start')
        text(note,7370,-385,'局部平面   /   单位 mm   /   北 ↑',35,grey,500,'end')
        line(note,'M5430 -320H7370',navy,4)
        # 放大图用浅线展示木饰面与转角。
        text(note,5675,-135,'书桌右端',44,navy,600)
        text(note,6360,-155,'可拆浅橡木饰面',46,green,700)
        text(note,6360,-82,'包覆厚度暂按 18',37,grey)
        line(note,'M6100 -102H5951V112',green,3)
        circle(note,5951,112,7,green)
        text(note,7090,-155,'床尾收窄 78',46,green,700)
        text(note,7090,-82,'成品宽约 1122',37,grey)
        line(note,'M6860 -146H6759V478',green,3)
        line(note,'M6720 456H6798M6720 442V470M6798 442V470',green,3)
        rect(note,5942,428,778,172,'none',stroke=green,stroke_width=6)
        dim(note,5942,6562,790,612,'绘本槽区 620',37)
        dim(note,6562,6720,790,612,'158',37)
        dim(note,5942,6720,900,829,'浅台总宽 778',39)
        line(note,'M5942 428H5892V600H5942M5879 428H5905M5879 600H5905',green,3)
        text(note,5853,535,'172',36,green,700,'end')
        line(note,'M6641 504H6820L6900 730H6970',green,3)
        text(note,6994,746,'小夜灯位',42,navy,600,'start')
        line(note,'M5430 972H7370','#b9ccc8',3)
        text(note,5430,1060,'浅台与书桌同高、前沿齐平。左侧设圆角挡条，绘本封面朝外，右侧留给小夜灯。',42,navy,500,'start')
        text(note,5430,1140,'浅台独立支撑，可先移开再拆饰板。保留检修口，不在竖井壁上打孔。',42,navy,500,'start')
        text(note,5430,1220,'定制软垫按 1200 × 2000 排布，西北角暂让 78 × 308。下单前按饰面完成尺寸放样。',40,grey,500,'start')
    else:
        text(note,3680,-955,'01',175,green,700,'start')
        text(note,3980,-965,title,139,navy,700,'start')
        text(note,8500,-984,'A4 户型    /    单位 mm    /    北 ↑',75,grey,500,'end')
        line(note,'M3680 -824H8500',navy,8)
        dim(note,4270,7920,-633,-493,'净宽 3650',74)
        text(note,4290,-505,'左窗距西墙约 100',60,green,600,'start')
        line(note,'M4370 -470V-241',green,4,stroke_dasharray='12 10')
        line(note,'M4270 -291H4370M4270 -315V-268M4370 -315V-268',green,5)
        line(note,'M4345 75H4150V-410H4000','#966219',5)
        circle(note,4345,75,12,'#966219')
        text(note,3680,-542,'原洗衣机',67,navy,600,'start')
        text(note,3680,-448,'排水竖井',67,navy,600,'start')
        text(note,3680,-341,'150 × 150',66,'#966219',600,'start')
        cover_left,cover_right = (reduced_sx-finish,reduced_ex+finish) if rectangular_bed else (left,right)
        desk_width = (cover_left if full_height_bookcase else left)-west
        side_width = east-cover_right
        side_label = f'右侧净宽 {side_width}' if rectangular_bed else f'床尾 {side_width}'
        for a,b,c in [(west,west+desk_width,f'书桌 {desk_width}'),(cover_left,cover_right,f'含饰面 {cover_right-cover_left}'),(cover_right,east,side_label)]:
            dim(note,a,b,-385,-260,c)
        vert(note,0,600,3870,4000,'桌深 600')
        vert(note,600,2120,3870,4000,'1520')
        vert(note,0,2120,8540 if rectangular_bed else 8420,8180,'净深 2120')
        if rectangular_bed:
            vert(note,bed_top,south,8290,8180,f'床长 {bed_length}')
            clearance = f'距护墙板 {bed_top-finish}' if full_height_bookcase else f'床尾距北墙 {bed_top}'
            text(note,7320,90 if full_height_bookcase else 82,clearance,63,green,600)
            cover_bottom = reduced_depth+finish
            overlap = cover_right-bed
            raw_overlap = reduced_ex-bed
            red = '#a62e37'
            rect(note,bed,bed_top,overlap,cover_bottom-bed_top,'#e78781',stroke=red,stroke_width=3,id='shaft-bed-overlap')
            rect(note,bed-92,bed_top-18,overlap+208,cover_bottom-bed_top+72,'none',rx=16,
                 stroke='#24a742',stroke_width=9,stroke_dasharray='24 14')
            overlap_y = (bed_top+cover_bottom)//2
            line(note,f'M{bed+overlap/2} {overlap_y}H6890l65 38h55',red,5)
            circle(note,bed+overlap/2,overlap_y,9,red)
            text(note,7036,overlap_y+54,f'含饰面重叠 {overlap}',83,red,700,'start')
            text(note,7036,overlap_y+148,f'竖井本体重叠 {raw_overlap}',66,red,500,'start')
        if full_height_bookcase:
            bookcase = get(src,'bookcase-footprint')
            bx,by,bw,bd = (int(bookcase.get(key)) for key in ('x','y','width','height'))
            anchor = bx+bw//2
            rect(note,bx,by,bw,bd,'none',stroke=green,stroke_width=9)
            line(note,f'M{anchor} {depth}V723H6075V773',green,5)
            circle(note,anchor,depth,13,green)
            center=shelf_layer(note,'base A B')
            text(center,6075,880,'到顶书架',96,green,700)
            text(center,6075,982,f'{bw} × {bd}',76,grey,600)
            text(center,6075,1090,'桌面以下设柜门',70,navy,500)
            text(center,6075,1186,'桌面以上开放至天花板',70,navy,500)
            low=shelf_layer(note,'D E F')
            text(low,6075,880,'窗间下柜',96,green,700)
            text(low,6075,982,f'{bw} × {bd}',76,grey,600)
            for key,caption,extra in [('E','西墙悬架 900 × 240','底高 800，顶高 2100'),
                                      ('F','南墙矮柜 760 × 240','高 1050，距床侧 520')]:
                layer=shelf_layer(note,key)
                text(layer,6075,1090,caption,70,navy,500)
                text(layer,6075,1186,extra,70,navy,500)
            d=shelf_layer(note,'D')
            text(d,6075,1090,'左墙书架 450 × 260',70,navy,500)
            text(d,6075,1186,'桌面余宽 1462',70,navy,500)
        else:
            rect(note,5942,428,778,172,'none',stroke=green,stroke_width=9)
            line(note,'M6300 600V729H6075V792',green,5)
            circle(note,6300,600,13,green)
            text(note,6075,914,'绘本浅台',96,green,700)
            text(note,6075,1023,'778 × 172',76,grey,600)
        dim(note,6720,7920,2540,2388,'床身 1200',76)
        line(note,'M3680 2650H8500','#afc6c5',5)
        if rectangular_bed:
            shrink = reduced_sx-sx
            text(note,3680,2804,f'窗间竖井北边及中心线不动，左右各收 {shrink}，饰面按 {finish}。红区为含饰面重叠范围 {overlap} × {cover_bottom-bed_top}。',82,navy,500,'start')
            arrangement = '床右侧贴东墙，床头贴南墙。床尺寸为外尺寸，图示尺寸待现场复测。'
            if full_height_bookcase:
                arrangement = '桌面至顶设整块洞洞板，北墙至桌沿宽 600。窗下护墙板齐窗台下沿约 1000，床头顶高约 950。待复测。'
                for style,label in [
                    ('base',arrangement),
                    ('A','A · 暖白竖井，侧面白色洞洞板到顶 304 × 1930。书架保留 272 深的整侧板。'),
                    ('B','B · 暖白竖井，白色洞洞板到顶 304 × 1930。局部侧板留 100，前侧敞开 172。圆角层板承重待核。'),
                    ('D','D · 到顶书架从排水竖井南侧起排，开口朝东。书架会遮挡部分窗面，需核对开窗及窗帘空间。'),
                    ('E','E · 西墙四层悬架，距桌沿 80，距全开门扇约 154。白色洞洞板到顶。复核墙体承重和锚固。'),
                    ('F','F · 南墙三层矮柜，柜前距桌沿 1280，距床侧 520。白色洞洞板到顶。核对抽屉行程与防倾倒固定。')]:
                    text(shelf_layer(note,style),3680,2942,label,74,grey,500,'start')
            else:
                text(note,3680,2942,arrangement,74,grey,500,'start')
        else:
            text(note,3680,2804,'书桌、浅台、竖井饰面和床台统一用浅橡木。床尾按竖井轮廓定制，转角见图 02。',82,navy,500,'start')
            text(note,3680,2942,'方案尺寸待复测。两处窗下均可攀爬，须复核防坠、限位及无拉绳窗帘。',74,grey,500,'start')
    return g

def write_existing_plans():
    if not base['web_only']:
        src=fit(base['remodel'](),True)
        write(sheet(src),'01-儿童房家具平面',2096)
        write(sheet(src,True),'02-竖井转角与床尾',1872)
    variants = ['双盆B'] if base['web_only'] else [None,'双盆B']
    for v in variants:
        full=fit(base['remodel'](v),rectangular_bed=True,full_height_bookcase=True)
        full.find(svg+'desc').text='儿童房书架布局。矩形床与竖井含饰面重叠 28 × 208 mm，详见儿童房家具平面。'
        rect(get(full,'child-furniture'),bed,bed_top,reduced_ex+finish-bed,reduced_depth+finish-bed_top,'#a62e37')
        name='儿童房家具布置-'+(v or '原图底版')
        full.find(svg+'title').text=name
        for n in get(full,'sheet').iter(svg+'text'):
            if n.text=='儿童房局改平面图':n.text='儿童房家具布置图'
        if not base['web_only']:
            write(full,name,2325)
        if v:
            label = '双盆 B'
            furnish(full,base)
            full.find(svg+'title').text = label+' · 全屋平面图'
            for n in get(full,'sheet').iter(svg+'text'):
                if n.text=='儿童房家具布置图':n.text='全屋平面图'
                elif n.text.startswith('北侧合并'):n.text=label+'   /   两卧衣柜与客厅电视柜 · 儿童房与主卫局改'
            text(get(full,'sheet'),9290,-1610,'洗烘净宽 650 · 柜底高 1705   /   左右各留 25，顶留 5 mm',157,green,500,'end')
            base['write'](full,v+'-主卫原外移门全屋平面',2480,base['root']/'双盆版')

if __name__=='__main__':
    parser = ArgumentParser(description='生成儿童房家具平面图')
    options = parser.add_mutually_exclusive_group()
    options.add_argument('--rectangular-bed-only',action='store_true',help='只生成竖井调整后的矩形床试摆图')
    options.add_argument('--bookcase-only',action='store_true',help='只生成竖井调整后的到顶书架平面图')
    args = parser.parse_args()
    if not args.rectangular_bed_only and not args.bookcase_only:
        write_existing_plans()
    if not args.bookcase_only and not base['web_only']:
        src = fit(base['remodel'](),True,rectangular_bed=True)
        write(sheet(src,rectangular_bed=True),'儿童房家具平面-竖井720×310-矩形床试摆',2096)
    if not args.rectangular_bed_only:
        src = fit(base['remodel'](),True,rectangular_bed=True,full_height_bookcase=True)
        write(sheet(src,rectangular_bed=True,full_height_bookcase=True),'儿童房家具平面-竖井720×310-到顶书架',2096)
