"""主卫与衣帽间的家具试排。只生成独立评估图纸，不写入全屋模型。
运行 python3 plan-master-child.py，需 Inkscape、Noto Sans CJK SC、lxml、reportlab、pypdf。
坐标原点为主卫西北内角 (5550,2370)，向东、向南为正，单位 mm。
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from itertools import combinations
from math import hypot
import subprocess
from lxml import etree as ET
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A3, landscape
from pypdf import PdfReader, PdfWriter

OUT=Path(__file__).resolve().parents[2]/'户型图'/'主卫改儿童房'/'主卫与衣帽间试排'
# 竖井按 data.js、model.js，侯工图中井西净宽标 1570，另让出差值 60。
SHAFT=(1630,1670,740,350)
BACK=(1630,2020,740,140)
RESERVE=(1570,1670,60,490)
ACCESS=(970,1420,600,600)
# 家具为外廓，不含墙面找平、窗套及踢脚线；椅子是常用位置。
layouts={
 'A':dict(title='北墙并排，床放南侧',short='北墙书桌',bed=(350,2400,2000,1200),
          desk=(1010,0,1350,600),seat=(1435,640,450,440),cab=(0,0,1000,600),
          side=(-10,2410,330,550),door=(830,1740),hinge=(0,1700,827),
          intro='书桌和衣柜排在同一面墙，东窗前留空。',
          benefit='桌宽 1350，坐下时右侧采光。衣柜宽 1000。',
          trade='房门全开后，门扇与床侧相隔约 680。',
          notes=['餐厅侧拟开 910 门洞，南侧设合页，向房内开。','书桌靠北，窗前可站人。衣柜采用移门。','床头朝西，床头柜可放读物，床下可做收纳。','床尾一侧距井后墙仅 240，从床头一侧上下床。']),
 'B':dict(title='东西对放，增加衣柜',short='靠窗书桌',bed=(350,2400,2000,1200),
          desk=(1770,10,600,1300),seat=(1290,435,440,450),cab=(0,0,600,1400),
          side=(-10,2410,330,550),door=(1460,2370),hinge=(0,1500,827),
          intro='衣柜加宽到 1400，书桌朝向东窗。',
          benefit='衣柜比 A 宽 400，桌长 1300，桌柜间距 1170。',
          trade='椅背距柜门约 690，取衣时宜把椅子推进去。',
          notes=['餐厅侧拟开 910 门洞，北侧设合页，向房内开。','桌柜净距 1170，床与井后墙相隔 240。','椅子拉出后过道变窄，使用衣柜前先收椅。','桌边临窗，须核实开启扇、限位、防坠及检修。']),
 'C':dict(title='保留原门洞，读写与睡眠分开',short='主卧连通',bed=(0,0,2000,1200),
          desk=(-30,2200,600,1200),seat=(610,2480,440,450),cab=(1770,2210,600,1350),
          door=(720,1500),hinge=(1465,3610,710),
          intro='保留中隔墙，从主卧穿过学习区进入睡眠区。',
          benefit='沿用两处门洞，衣柜宽 1350，书桌长 1200。',
          trade='进出依赖主卧。床尾离东墙仅 370，开窗受限。',
          notes=['主卧侧保留 780 门洞，中间 770 门洞仅卸门扇。','书桌与移门衣柜相对，椅背距柜门约 720。','床头朝西，床侧至隔墙 820。床尾不作通道。','开窗和检修空间较紧，需核实限位及防坠。'])
}

def hit(a,b):
    x,y,w,h=a; u,v,r,t=b
    return x<u+r and u<x+w and y<v+t and v<y+h

def validate():
    for key,p in layouts.items():
        items={k:p[k] for k in ('bed','desk','seat','cab','side') if k in p}
        assert items['bed'][2:]==(2000,1200)
        for (n,a),(m,b) in combinations(items.items(),2):
            assert not hit(a,b),(key,n,m)
        for name,box in items.items():
            x,y,w,h=box
            assert x>=(-30 if y>=2160 else 0) and y>=0 and x+w<=2370 and y+h<=3610
            for fixed in [SHAFT,BACK,RESERVE,ACCESS]:
                assert not hit(box,fixed),(key,name,fixed)
            if key=='C':assert not hit(box,(0,2020,2370,140))
        # 门扇旋转扇区外加 20 mm 半厚；活动椅按图示位置检查。
        u,v,r=p['hinge']
        for x,y,w,h in [*items.values(),ACCESS,SHAFT,RESERVE]:
            if key=='C' and x>u+20: continue
            if key=='B' and y+h<v-20: continue
            if key!='B' and y>v+20: continue
            assert hypot(max(x-u,u-x-w,0),max(y-v,v-y-h,0))>=r+20,key
        assert p['door'][1]-p['door'][0]==(780 if key=='C' else 910)
    assert 2400-1720==680 and 1770-600==1170 and 1290-600==690 and 1770-1050==720
    assert 2370-2000==370 and 2020-1200==820

ink='#203941'; teal='#106c66'; muted='#506971'; line='#9eb3b3'
oak='#f3dfc2'; edge='#956933'; blue='#496d8a'; rust='#ac5129'; bg='#fffefa'
def add(p,tag,**args):
    return ET.SubElement(p,tag,{k.replace('_','-'):str(v) for k,v in args.items()})
def group(p,x=0,y=0,s=1,angle=0,**kw):
    return add(p,'g',transform=f'translate({x} {y}) scale({s}) rotate({angle})',**kw)
def box(p,x,y,w,h,fill,stroke='none',sw=0,r=0,**kw):
    return add(p,'rect',x=x,y=y,width=w,height=h,fill=fill,stroke=stroke,stroke_width=sw,rx=r,**kw)
def path(p,d,c=ink,w=5,fill='none',dash='',**kw):
    if dash:kw['stroke_dasharray']=dash
    return add(p,'path',d=d,stroke=c,stroke_width=w,fill=fill,**kw)
def text(p,x,y,t,fs=34,c=ink,b=400,a='middle',rot=0):
    item=add(p,'text',x=x,y=y,fill=c,font_size=fs,font_weight=b,text_anchor=a)
    if rot:item.set('transform',f'rotate({rot} {x} {y})')
    item.text=str(t)
def left(p,x,y,t,fs=34,c=ink,b=400):text(p,x,y,t,fs,c,b,'start')
def dot(p,x,y,r,c):add(p,'circle',cx=x,cy=y,r=r,fill=c)
def page(title):
    g=ET.Element('svg',nsmap={None:'http://www.w3.org/2000/svg'},width='420mm',height='297mm',viewBox='0 0 4200 2970',
                 attrib={'font-family':"'Noto Sans CJK SC','Microsoft YaHei','PingFang SC',sans-serif",
                         'stroke-linejoin':'round','stroke-linecap':'round'})
    add(g,'title').text=title
    defs=add(g,'defs')
    for name,fill,c,angle,d,sw in [('shaft','#fae3cd','#d6905f',40,52,9),('keep','#d6dedc','#93a6a6',45,38,6),
                                    ('infill','#d5ebe8',teal,-45,44,8),('grain',oak,'#e8cda9',90,45,3)]:
        pat=add(defs,'pattern',id=name,width=d,height=d,patternUnits='userSpaceOnUse',patternTransform=f'rotate({angle})')
        box(pat,0,0,d,d,fill);path(pat,f'M{d/2} 0v{d}',c,sw)
    box(g,0,0,4200,2970,'white')
    return g

def dim(g,x,y,n,vertical=False,caption=None,fs=78,c=teal):
    a=group(g,x,y,1,-90 if vertical else 0)
    path(a,f'M-28 0H{n+28}M0 -34V34M{n} -34V34',c,4)
    for k in (0,n):path(a,f'M{k-15} 19l30 -38',c,8)
    text(a,n/2,-25,caption or str(n),fs,c,600)
def shaft(g,mini=False):
    box(g,*BACK,'url(#keep)',ink,7)
    box(g,*SHAFT,'url(#shaft)',rust,10)
    box(g,1660,1706,680,279,'#fff3e3',r=12)
    text(g,2000,1825,'竖井保留' if not mini else '竖井',94 if not mini else 120,rust,700)
    text(g,2000,1942,'740 × 350',86 if not mini else 94,rust,600)
def bed(g,p):
    x,y,w,h=p['bed']
    f=group(g,x,y)
    box(f,0,0,w,h,'#c2d9d3',teal,10,24)
    box(f,12,14,65,h-28,'#658d83',r=16)
    box(f,85,28,1885,1144,'#f5f9f5','#77a59c',5,46)
    box(f,128,244,353,712,'#e1eee8','#79a398',6,63)
    box(f,151,269,307,662,'#fafcf9','#b5ccc1',4,52)
    box(f,508,19,1470,1162,'#d3e7df','#79aa9d',6,42)
    box(f,501,24,155,1152,'#eaf4ee','#93b8ae',5,36)
    box(f,1630,22,254,1156,'#9dbfb6',r=16)
    for k in (1650,1668,1844,1862):path(f,f'M{k} 38V1162','#f2fbf6',5)
    text(f,1150,552,'单人床',113,ink,700)
    text(f,1150,716,'1200 × 2000',94,teal,500)
    if 'side' in p:
        x,y,w,h=p['side'];box(g,x,y,w,h,'url(#grain)',edge,7,18)
        dot(g,x+w/2,y+158,92,'#fffbef');dot(g,x+w/2,y+158,67,'#e0b578')
        text(g,x+w/2,y+409,'床头柜',83,ink,500)

def furniture(g,p,k):
    bed(g,p)
    for label,kind in [('移门衣柜','cab'),('书桌','desk')]:
        x,y,w,h=p[kind]; vert=h>w
        angle=0 if not vert else (90 if (k=='C')==(kind=='cab') else -90)
        f=group(g,x+w/2,y+h/2,1,angle)
        long=max(w,h); a=long/2
        box(f,-a,-300,long,600,'url(#grain)' if kind=='desk' else '#e6e9f1',
            edge if kind=='desk' else blue,8,12)
        if kind=='cab':
            path(f,f'M{-a+22} 243H18V276H{-a+22}ZM-18 200H{a-22}V234H-18Z',blue,6,'#fff')
            path(f,f'M{-a+70} 260H-92l48 -1 -29 -16M{a-68} 217H52l28 -17',blue,5)
            path(f,'M0 -284V178','#adbbcd',4,dash='22 16')
            box(f,-a+51,-190,long-102,336,'#e6e9f1')
        else:
            # 圆形台灯、书本和笔
            dot(f,-a+117,-174,70,'#9b764d');dot(f,-a+117,-174,58,'#fff6dd')
            path(f,f'M{-a+117} -178l42 42',edge,9)
            t=group(f,a-125,-148,1,10)
            box(t,-76,-92,152,184,'#e5ae74',edge,4,6)
            box(t,-61,-89,135,168,'#fffbf1',edge,3,5)
            path(t,'M-37 -42h86M-37 -14h63M-37 14h75',line,5)
            path(f,f'M{-a+16} 274H{a-16}',edge,4)
        text(f,0,-30,label,102,ink,700)
        text(f,0,102,f'{long} × 600',84,blue if kind=='cab' else edge,500)
    x,y,w,h=p['seat']
    t=group(g,x+w/2,y+h/2,1,{'A':0,'B':90,'C':-90}[k])
    box(t,-225,-220,450,440,'#fffdf8',teal,8,105)
    box(t,-195,-191,390,338,'#dfede9','#8cb2a6',5,86)
    box(t,-188,145,376,68,'#8cb4a6',teal,6,27)

def opening(g,k,p,detail):
    a,b=p['door']; x,y,r=p['hinge']
    t=group(g,x,y,1,-90 if k=='C' else 0)
    sign=-1 if k!='B' else 1
    path(t,f'M0 {r*sign}A{r} {r} 0 0 {int(sign<0)} {r} 0',teal,6,dash='28 18')
    box(t,0,-20,r,40,'#c4e3dc',teal,7)
    path(t,f'M{r-80} -20v-37h-72',teal,9)
    dot(t,0,0,14,teal)
    if k=='C':
        for xx in [a,b-35]:box(g,xx,3600,35,220,ink)
        path(g,'M1080 3840V3690l-46 72m46 -72 46 72',teal,13)
        text(g,1080,3980 if detail else 4070,'主卧进入 · 780',93,teal,700)
    else:
        for yy in [a,b-35]:box(g,-155,yy,166,35,ink)
        m=(a+b)/2
        path(g,f'M-479 {m}H78l-74 -47m74 47-74 47',teal,13)
        text(g,-322,m-184,'餐厅',98,teal,700)
        text(g,-322,m-56,'开洞 910',82,teal,600)

def room(g,k,p,detail=False):
    c=k=='C'
    box(g,0,0,2370,2160,'#fbf8f0')
    box(g,-30,2160,2400,1450,'#fbf8f0')
    box(g,-150,-250,2520,250,ink)
    box(g,2370,-250,240,910,ink)
    box(g,2370,1640,240,2170,ink)
    box(g,2370,660,240,980,'#edf8fd',blue,6)
    box(g,2450,660,80,980,'#bbd7e5',blue,6)
    for y in (660,1606):box(g,2415,y,150,34,ink)
    text(g,2740 if detail else 2690,1150,'东窗 980',90,blue,600,rot=-90)
    a,b=p['door']
    if c:
        box(g,-150,0,150,2160,ink);box(g,-150,2160,120,1450,ink)
        box(g,0,2020,690,140,ink);box(g,1460,2020,170,140,ink)
        text(g,1075,2121,'门洞 770',86,teal,600)
    else:
        box(g,-150,0,150,a,ink)
        if b<2160:box(g,-150,b,150,2160-b,ink)
        box(g,-150,max(2160,b),120,3610-max(2160,b),ink)
        box(g,1570,1670,60,490,'#e6c6a0')
    box(g,-150,3610,870,200,ink);box(g,1500,3610,870,200,ink)
    if not c:
        box(g,720,3610,780,200,'url(#infill)',teal,6)
        box(g,755,3636,710,147,'#eef9f5',r=15)
        text(g,1110,3740,'封原门洞',86,teal,700)
    shaft(g)
    x,y,w,h=ACCESS
    box(g,x,y,w,h,'#f8ecd9',rust,6,16,stroke_dasharray='28 21',fill_opacity=.52)
    text(g,1270,1695,'检修留空',90,rust,600)
    text(g,1270,1822,'600 × 600',81,rust,500)
    furniture(g,p,k)
    opening(g,k,p,detail)
    dim(g,0,-394,2370,fs=90)
    if not c:
        dim(g,-30,3980 if detail else 4045,2400,fs=90)
        if detail:
            path(g,'M2130 2160v240m-18 -220l36 -40m-36 280l36 -40',teal,5)
            text(g,2050,2313,'240',80,teal,600,'end')
    elif detail:
        text(g,310,3740,'净宽 2400',79,'white',500)
    if k=='A':dim(g,553,2400,680,True,fs=84)
    if k=='B':dim(g,600,765,690,fs=88)
    if c:
        dim(g,2000,1040,370,fs=83)
        dim(g,370,2020,820,True,fs=82)
        dim(g,1050,2830,720,fs=90)
    if detail:
        text(g,1110,-80,'北侧  /  客卫保留',90,'#ffffff',500)
        if c:text(g,-288,1640,'餐厅侧不开门',93,muted,500,rot=-90)
        for u,v in [(0,660),(660,1640),(1640,3610)]:
            if v-u!=980:dim(g,2870,v,v-u,True,fs=74)
        path(g,'M2870 660V1640',teal,4)
        dim(g,3140,3610,3610,True,fs=98)
        for yy in [0,660,1640,3610]:path(g,f'M2625 {yy}H{3180 if yy in (0,3610) else 2910}',line,3)
        for xx in [0,2370]:path(g,f'M{xx} -268V-440',line,3)
        dim(g,-780,2020,2020,True,fs=85)
        dim(g,-780,3610,1450,True,fs=85)
        for yy in [0,2020,2160,3610]:path(g,f'M-820 {yy}H-176',line,3)
    else:
        if c:text(g,-289,1800,'餐厅侧不开门',98,muted,500,rot=-90)
def header(g,t,subtitle,scale,num):
    left(g,146,132,'A4 户型    /    主卫与衣帽间改儿童房',40,teal,600)
    left(g,142,276,t,84,ink,700)
    text(g,4035,132,f'平面评估稿     /     {num:02}   —   04',37,muted,500,'end')
    text(g,4035,259,f'原大打印   1 ∶ {scale}     /     单位 mm',38,ink,500,'end')
    left(g,149,362,subtitle,38,muted)
    path(g,'M150 413H4050',ink,4)
def footer(g):
    path(g,'M150 2734H4050',line,3)
    left(g,150,2818,'改卧前提',41,rust,700)
    left(g,382,2818,'先核查楼上是否为卫生间、当地改卧规定及外窗采光通风。若上方为卫生间且不符合规定，应放弃此处卧室用途。',38,ink,500)
    left(g,150,2896,'尺寸据侯工图及现状模型推算，家具按外廓试排。墙体、竖井检修口、原排水封堵及隔声防水均需专业复核。本图仅供布局比较。',35,muted)
def overview():
    g=page('主卫与衣帽间改儿童房 · 三案对照')
    header(g,'儿童房家具布局对照','上北下南    /    总进深 3610    /    保留客卫、工作阳台与东窗    /    竖井原位不动，井后墙保留    /    三案均用 1200 × 2000 低床',25,1)
    for i,(k,p) in enumerate(layouts.items()):
        start=150+i*1320
        left(g,start,515,k,63,teal,700)
        left(g,start+89,510,p['title'],49,ink,700)
        room(group(g,start+186,762,.4),k,p)
        for j,s in enumerate([p['intro'],p['benefit'],p['trade']]):
            left(g,start,2510+j*77,s,38 if j else 40,muted if j==1 else ink,600 if not j else 400)
        if i<2:path(g,f'M{start+1290} 470V2672','#dbe2e1',2)
    footer(g)
    return g

def original(g,k):
    # 原户型局部作定位底图。改动在此标示，避免与家具方案中的现状轮廓混淆。
    c=k=='C'; f=group(g,3020,704,.205)
    box(f,-2070,-650,1920,4230,'#f3f4f0')
    box(f,-1500,3810,4110,690,'#f3f4f0')
    box(f,-150,-680,2760,430,'#f3f4f0')
    box(f,0,0,2370,2020,'#e3f1f2')
    box(f,-30,2160,2400,1450,'#f4ebdb')
    for q in [(-150,-250,2520,250),(2370,-250,240,910),(2370,1640,240,2170),
              (-150,0,150,2160),(-150,2160,120,1450),(0,2020,690,140),(1460,2020,170,140),
              (-150,3610,870,200),(1500,3610,870,200),(-1500,3580,300,230),(-290,3580,140,230)]:
        box(f,*q,ink)
    box(f,2370,660,240,980,'#d0e4ea',blue,12)
    path(f,'M2490 660V1640',blue,28)
    box(f,2610,-250,800,2090,'#f1f6f6',muted,12)
    text(f,3038,779,'设备平台',164,muted,500,rot=-90)
    shaft(f,True)
    for x,y,t in [(1110,-405,'客卫'),(-1330,749,'餐厅'),(1140,875,'原主卫'),(1160,2980,'原衣帽间'),(340,4290,'主卧')]:
        text(f,x,y,t,190,ink,600)
    text(f,1140,1155,'2370 × 2020',151,muted,500)
    text(f,1160,3260,'2400 × 1450',151,muted,500)
    if c:
        for y in [2020,3610]:
            x=690 if y==2020 else 720
            path(f,f'M{x+380} {y+397}v-574l-89 108m89 -108 89 108',teal,28)
    else:
        a,b=layouts[k]['door']
        for box_ in [(-150,a,150,b-a),(0,2020,690,140),(1460,2020,170,140)]:
            box(f,*box_,'#fff1de',rust,14,stroke_dasharray='52 30')
        box(f,720,3610,780,200,teal)
        path(f,f'M-1210 {(a+b)/2}H230l-120 -92m120 92-120 92',teal,27)
        text(f,-1150,1040 if k=='A' else 1580,'拟开门',163,rust,600)
    text(f,-745,3950,'主卧门',138,muted,500)
    text(f,1670 if c else 1150,4020,'原门保留' if c else '拟封门',138,teal,600)
    if not c:
        path(f,'M280 2130L-630 2990H-1450',rust,12)
        text(f,-1080,3240,'拟拆隔墙',161,rust,600)

def detail(k,p,i):
    g=page(k+' · '+p['title'])
    intro='保留主卧入口与原中隔墙，睡眠区约 4.5 ㎡，学习区约 3.5 ㎡。' if k=='C' else '拟拆中隔墙的井西部分，在餐厅侧开门，封闭主卧侧原门。合并后图示净面积约 8.2 ㎡。'
    header(g,k+'   /   '+p['title'],intro,20,i)
    room(group(g,638,680,.5),k,p,True)
    path(g,'M2328 490V2660','#dbe2e1',3)
    left(g,2450,535,'原户型与改动位置',46,ink,700)
    text(g,4030,535,'局部示意    /    北 ↑',34,muted,500,'end')
    original(g,k)
    left(g,2450,1710,'两处门洞沿用，餐厅一侧不新开门。' if k=='C' else '橙虚线为拟拆墙段，绿色实填为拟封门洞。',36,teal,500)
    path(g,'M2450 1770H4030',line,2)
    left(g,2450,1875,'家具与通行',46,ink,700)
    for j,s in enumerate(p['notes']):
        dot(g,2470,1965+90*j,8,teal)
        left(g,2510,1977+90*j,s,39,ink)
    path(g,'M2450 2325H4030',line,2)
    left(g,2450,2420,'竖井不改动',44,rust,700)
    left(g,2450,2500,'井体按 740 × 350，南侧 140 厚墙原位保留。',37,ink)
    left(g,2450,2573,'井西按较窄的 1570 控制，虚线框内不布置家具。',37,ink)
    left(g,2450,2646,'检修口朝向和操作空间需现场确认，不在井体上固定家具。',36,muted)
    footer(g)
    return g

def export():
    validate()
    OUT.mkdir(parents=True,exist_ok=True)
    pages=[('三案对照',overview())]+[(k+'-'+p['short'],detail(k,p,i)) for i,(k,p) in enumerate(layouts.items(),2)]
    with TemporaryDirectory() as folder:
        # 原生矢量图经 Inkscape 嵌入中文字形，按原图幅装订，保留线宽和比例。
        base=Path(folder)/'sheets.pdf'
        book=canvas.Canvas(str(base),pagesize=landscape(A3))
        for name,g in pages:
            svg=OUT/(name+'.svg')
            ET.ElementTree(g).write(str(svg),encoding='utf-8',pretty_print=True,xml_declaration=True)
            for file,options in [(svg.with_suffix('.png'),['-w','3360']),(Path(folder)/(name+'.pdf'),[])]:
                subprocess.run(['inkscape',str(svg),'-o',str(file),*options],check=True,capture_output=True)
            book.showPage()
        book.save()
        doc=PdfWriter()
        for i,pg in enumerate(PdfReader(base).pages):
            name=pages[i][0]
            art=PdfReader(Path(folder)/(name+'.pdf')).pages[0]
            assert abs(float(art.mediabox.width)-float(pg.mediabox.width))<.1
            pg.merge_page(art)
            doc.add_page(pg)
            doc.pages[-1].compress_content_streams()
            doc.add_outline_item(name,i)
        doc.add_metadata({'/Title':'主卫与衣帽间改儿童房 · 家具平面三案'})
        doc.write(OUT/'主卫与衣帽间改儿童房-三案.pdf')
if __name__=='__main__':export()
