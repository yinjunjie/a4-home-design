"""儿童房横床与西南门试排。只输出独立局部图，坐标为墙身西北内角起的毫米数。"""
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
# 东移至竖井西面，厕间门保留原东边，西边随墙移动。
shaft, thickness, east = 1610, P['PARTITION'], 2425
south, wc = shaft-thickness, east-shaft
entry, end = 2700, 3500
wc_open = 2337-(shaft+27)
bed = (450,0,2000,1200)
cabinet = (0,0,450,1200)
desk = (0,1200,550,1000)
shelf = (0,2200,300,450)


def validate():
    P['validate']()
    assert (south, wc, shaft-1530, shaft-1557, wc_open) == (1485,815,80,53,700)
    assert end-entry == 800 and 2360+end+65 == 5925
    assert entry-shelf[1]-shelf[3] == 50 and south-desk[2] == 935
    assert 1710-bed[3] == 510 and bed[3]-670 == 530
    placed = []
    for x,y,w,h in (bed,cabinet,desk,shelf):
        assert x>=0 and y>=0 and x+w<=(2450 if y+h<=1710 else south) and y+h<=entry
        for a,b,c,d in placed:
            assert x+w<=a or y+h<=b or x>=a+c or y>=b+d
        placed.append((x,y,w,h))
    # 南铰内开门最大扫掠，包含五金余量。厕间门到盆角。
    assert end-35-730-42 > shelf[1]+shelf[3]
    assert hypot(2337-38-(shaft+170),3620-(2060+740+320)) > wc_open-76+70
    assert 2337+24 < 2364


def walls(g):
    box(g,0,0,2450,1710,'#faf8f1')
    box(g,0,1710,south,1990,'#faf8f1')
    for seg in [(-125,-200,2775,200),(-125,0,125,120),(-125,920,125,entry-920),
                (-125,end,125,3700-end),(2450,0,200,670),(2450,1650,200,2170),
                (-125,3700,1762,120),(2337,3620,113,200),(1610,3620,27,80)]:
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
    box(g,south,1710,thickness,1990,teal,id='shifted-wall')
    box(g,1585,1710,25,1990,rule)
    path(g,'M1405 1710V3700',clay,5,stroke_dasharray='22 19')
    txt(group(g,1332,3020,-90),0,0,'隔墙东移 80',70,clay,650)
    path(g,'M1370 2410H1545l-40 -24m40 24-40 24',clay,9)
    # 西南新门，开启后贴南侧，门口距书架 50。
    d=group(g,id='new-entry')
    box(d,-125,entry,125,end-entry,'#ffefbd')
    for y in (entry,end-32):
        box(d,-145,y,145,32,gold)
    path(d,'M0 2735A730 730 0 0 1 730 3465',gold,7,stroke_dasharray='29 21')
    box(d,0,3427,730,38,'#ffe2a3',gold,6)
    path(d,'M645 3427v-51h-108M645 3465v51h-108',gold,10)
    path(d,'M-80 3090H223l-55 -32m55 32-55 32',gold,10)
    txt(d,340,3015,'新门洞',86,gold,700)
    txt(d,393,3185,'南铰内开',68,gold,550)


def furniture(g):
    # 床头在东。床尾柜上翻，避免平开柜门被书桌遮挡。
    a=group(g,id='foot-storage')
    box(a,*cabinet,'#ecd5b7',brown,7,12)
    for y in (15,605):
        box(a,15,y,420,580,'#f6e6cf',brown,4,12)
        path(a,f'M400 {y+228}v124',brown,9)
    t=group(a,215,600,-90)
    box(t,-205,-122,410,266,'#f6e6cf',r=18)
    txt(t,0,-16,'床尾柜',96,ink,700)
    txt(t,0,103,'上翻盖',74,brown,500)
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
    c=group(g,530,1700,id='tucked-chair')
    box(c,-220,-220,440,440,'#fffdf9',mute,7,110)
    box(c,-185,-185,323,370,'#e2ebe8',rule,5,78)
    box(c,132,-181,68,362,'#94b8ac',teal,5,28)
    box(g,*desk,oak,brown,7,14,id='west-desk')
    path(g,'M520 1230V2170',brown,5)
    node(g,'circle',cx=98,cy=1294,r=59,fill='#fff6d9',stroke=brown,stroke_width=6)
    path(g,'M98 1294l83 40',brown,8)
    book=group(g,129,2073,-9)
    box(book,-78,-93,156,186,'#e3a76b',brown,4,9)
    box(book,-63,-86,131,172,'#fffaf3',brown,4,6)
    path(book,'M-36 -39H46M-36 -10H46M-36 19H15',rule,5)
    t=group(g,291,1700,-90)
    txt(t,0,-16,'书桌',100,ink,700)
    txt(t,0,107,'1000 × 550',81,brown,600)
    box(g,*shelf,'#dbe5f1',blue,7,8,id='west-shelf')
    for i in range(9):
        box(g,27,2214+47*i,188+12*(i%4),39,['#7892ab','#f8f3de','#adc1d1','#ce9575'][i%4],blue,3,4)
    box(g,40,2340,218,166,'#f0f5fa',blue,4,12)
    txt(g,149,2454,'书架',86,blue,700)
    path(g,'M300 2325H405',blue,5)
    txt(g,442,2350,'450 × 300',74,blue,600,'start')



def toilet(g):
    box(g,shaft,2060,wc,1560,'#f5ecdf')
    box(g,2425,2060,25,1560,rule)
    t=group(g,shaft,2060,id='wc-trial')
    # 独立脚本复用洁具图元，仅在试排中把门和洁具基准移到新墙面。
    draw=P['wc_fittings']
    changes=dict(WC_W=wc, PAN=((wc-360)/2,200,360,480),
                 HINGE=27+wc_open-38, OPENING=wc_open, LEAF=wc_open-76)
    saved={k:draw.__globals__[k] for k in changes}
    try:
        draw.__globals__.update(changes)
        draw(t,'enlarged')
        P['wc_door'](t)
    finally:
        draw.__globals__.update(saved)
    P['get'](t,'opening-south').find(P['S']+'title').text=f'试排门洞 {wc_open}，门墙厚 200'
    P['get'](t,'swing-south').find(P['S']+'title').text=f'试排右铰内开，门扇 {wc_open-76}'
    for n in t.iter():
        if n.get('cy')=='100':
            n.set('cx',str(int(n.get('cx'))-40))
    txt(t,439,801,'主卧厕间',81,ink,700)
    txt(t,421,909,'815 × 1560',67,mute,600)
    txt(t,298,1460,'暂按 700',69,clay,650)


def dimensions(g):
    a=group(g,id='dimensions')
    path(a,'M0 -218V-550M450 -218V-350M2450 -218V-550',rule,4)
    dim(a,'width','北段内宽',0,-510,2450,size=100)
    dim(a,'storage','床尾柜预留深度',0,-304,450)
    dim(a,'bed-length','床长',450,-304,2000)
    for y,x in [(0,-755),(1200,-521),(2200,-521),(2650,-521),(2700,-325),(3500,-325),(3700,-755)]:
        path(a,f'M-160 {y}H{x}',rule,4)
    dim(a,'depth','总进深',-712,3700,3700,True,97)
    dim(a,'bed-width','床宽',-480,1200,1200,True,90)
    dim(a,'desk-length','书桌沿墙长',-480,2200,1000,True,90)
    dim(a,'book-length','书架沿墙长',-480,2650,450,True,85)
    dim(a,'entry','新门洞',-285,3500,800,True,92)
    dim(a,'south-return','门洞至南墙',-285,3700,200,True,65)
    for y in (0,670,1650,1710,2060,3620):
        path(a,f'M2670 {y}H3010',rule,4)
    dim(a,'north-return','东窗北侧',2960,670,670,True)
    dim(a,'east-window','东窗洞宽',2960,1650,980,True,90)
    dim(a,'shaft','竖井进深',2960,2060,350,True,78)
    dim(a,'wc-depth','厕间净长',2960,3620,1560,True,96)
    txt(group(a,3096,1160,-90),0,0,'东窗',78,mute,600)
    for x in (0,south,shaft,east):
        path(a,f'M{x} 3840V4020',rule,4)
    dim(a,'south-width','儿童房南段',0,3970,south,size=100)
    dim(a,'wall','隔墙厚度',south,3970,thickness,size=58)
    dim(a,'wc-width','主卧厕间净宽',shaft,3970,wc,size=95)
    dim(a,'bed-gap','床侧到竖井',2110,1710,510,True,82)
    txt(a,1790,1480,'床侧',72,mute,500)
    dim(a,'passage','收椅后通道',750,1860,south-750,size=80)
    txt(a,1117,1976,'收椅后',69,mute,550)
    dim(a,'desk-gap','桌沿至隔墙',550,2135,south-550,size=80)


def drawing():
    validate()
    page=paper(2100,2970,'主卫改儿童房 · 横床与西南门试排')
    txt(page,100,150,'主卫改儿童房',71,teal,700,'start')
    txt(page,575,150,'横床与西南门试排',71,ink,700,'start')
    txt(page,2000,145,'上北下南   /   1∶20   /   mm',41,mute,500,'end')
    path(page,'M100 225H2000',ink,4)
    g=group(page,460,545,scale=.5,id='plan')
    walls(g)
    furniture(g)
    toilet(g)
    dimensions(g)
    path(page,'M100 2580H2000',ink,4)
    txt(page,100,2656,'原布局  ·  冰箱留在厨房旁，西南门洞宽 800，距南墙 200',47,teal,700,'start')
    txt(page,100,2735,'床长 2000，床尾柜预留 450，未扣安装缝。床头与东窗重合 530，需复核开窗。书架距门洞 50。',39,ink,500,'start')
    txt(page,100,2814,'隔墙东移 80，与竖井西边齐平。原厕间门洞与新墙重叠 53，图中暂将洞宽由 780 改为 700。',40,clay,550,'start')
    txt(page,100,2893,'尺寸按墙身内边估算。开洞条件、门套、家具外廓及安装余量待复测。两版移位冰箱均挡新门。',39,mute,500,'start')
    return page


if __name__=='__main__':
    page=drawing()
    E.indent(page,space='  ')
    E.ElementTree(page).write(str(target),encoding='utf-8',xml_declaration=True,pretty_print=True)
    if shutil.which('inkscape'):
        subprocess.run(['inkscape',str(target),'-w','2100','-o',str(target.with_suffix('.png'))],check=True)
