"""A3 横向。主卫改儿童房 竖井西侧墙延伸试排，独立生成对比 SVG，不改三版模型。"""
from pathlib import Path
import runpy
from lxml import etree as E

P = runpy.run_path(str(Path(__file__).with_name('plan-child-bare.py')))
paper, box, txt, path, group, node = (P[k] for k in ('paper','box','txt','path','group','node'))
ink, teal, rule, mute = (P[k] for k in ('ink','teal','rule','mute'))
red, pale, amber = '#b43e28', '#ecf5f1', '#976021'
name = '竖井西侧隔墙南延试排'
# 局部 X 从儿童房西墙算，Z 从竖井北边算，北上南下。门洞采用现模型位置。
east, shaft, partition, offset = 2425, 1610, 125, 61
opening, width, trim = 1557, 780, 24
corner = east-offset
assert (east-shaft, shaft-partition, corner-shaft)==(815,1485,754)
assert (shaft-opening, shaft+width+trim-corner, corner-opening-width-trim)==(53,50,3)


def label(g,x,y,s,size=45,color=ink,w=500):
    txt(g,x,y,s,size,color,w,'start')


def dim(g,x,y,length,text=None,size=74,color=teal,vertical=False):
    a=group(g,x,y,-90 if vertical else 0)
    path(a,f'M0 0H{length}',color,4)
    for j in [0,length]:
        path(a,f'M{j-15} 20l30 -40',color,6)
    txt(a,length/2,-26,str(length) if text is None else text,size,color,700)


def panel(g,base,trial):
    q=group(g,base,0,id='aligned' if trial else 'current')
    west=shaft if trial else shaft-80
    bed=west-partition
    wc_width=east-west
    col=red if trial else teal
    label(q,0,356,'02   试排  /  沿竖井西面向南延伸' if trial else '01   现方案  /  保留原门整套尺寸',57,col,700)
    label(q,0,436,'隔墙东移 80，床区增宽 80，原门位与隔墙重叠。' if trial else '隔墙东面距竖井西面 80，空隙补墙，门套靠近东墙。',40,mute)
    a=group(q,220,675,scale=.5)
    # 床区、墙体和原位竖井
    box(a,-125,-30,125,2140,ink)
    box(a,0,-30,bed,2020,'#fbf7ec')
    box(a,bed,0,partition,1990,teal)
    box(a,bed+100,0,25,1990,rule)
    if not trial:box(a,west,0,80,350,'#58988c')
    box(a,shaft,0,840,350,'url(#pipe)',amber,5)
    box(a,1790,84,480,185,'#fff1d0',r=30)
    txt(a,2030,212,'保留竖井',87,amber,700)
    box(a,2450,0,165,2110,ink)
    box(a,east,350,25,1760,rule)
    box(a,west,350,wc_width,1560,'#f6eddf')
    box(a,0,1990,opening,120,ink)
    box(a,745,1990,780,120,'url(#fill-wall)',teal,5)
    box(a,opening+width,1910,east-opening-width,200,ink)
    if not trial:box(a,west,1910,opening-west,80,ink)
    box(a,corner,2110,2615-corner,275,ink)
    # 复用项目中的床与洁具图元。两种布局的床均距隔墙 20。
    tmp=group(a)
    P['furniture'](tmp,'B',True)
    b=P['get'](tmp,'B-bed')
    b.set('transform',f'translate({bed-1220} -30)')
    a.remove(tmp)
    a.append(b)
    for n in b.iter():n.attrib.pop('id',None)
    dim(a,0,1060,bed-1220,size=61)
    txt(a,bed-620,1030,'床东侧余 20',65,mute,500)
    f=group(a,west,350)
    fn=P['wc_fittings']
    values=dict(WC_W=wc_width,PAN=((wc_width-360)/2,200,360,480))
    saved={k:fn.__globals__[k] for k in values}
    try:
        fn.__globals__.update(values)
        fn(f,'enlarged')
    finally:
        fn.__globals__.update(saved)
    for n in f.iter():
        n.attrib.pop('id',None)
        if trial and n.get('cy')=='100':n.set('cx',str(int(n.get('cx'))-40))
    txt(f,wc_width/2,826,'主卧厕间',81,ink,700)
    dim(f,170,1015,wc_width-170,size=60)
    # 门洞保持原位，图中红色为实际占用冲突，未按可安装绘制。
    door=group(a,1530,350)
    P['wc_door'](door)
    for n in door.iter():n.attrib.pop('id',None)
    txt(a,opening+390,1850,'门洞 780',65,teal,700)
    txt(a,1800,2305,'主卧',86,ink,600)
    if trial:
        box(a,opening,1910,shaft-opening,200,'url(#clash)',red,5)
        path(a,'M1584 2030L1390 2260H1080',red,5)
        txt(a,1070,2230,'占墙 53',68,red,700)
        path(a,'M1610 -84V1908',red,5,stroke_dasharray='20 16')
    else:
        path(a,'M1530 -84V1860',teal,4,stroke_dasharray='20 16')
    for j in (0,bed,west,east):path(a,f'M{j} -60V-265',rule,4)
    dim(a,0,-172,bed,f'床区 {bed}',77)
    dim(a,bed,-172,partition,size=54)
    dim(a,west,-172,wc_width,f'净宽 {wc_width}',77,col)
    dim(a,-230,1990,1990,vertical=True)
    for z in [0,1990]:path(a,f'M-255 {z}H-135',rule,4)
    dim(a,2760,1910,1560,vertical=True)
    for z in [350,1910]:path(a,f'M2620 {z}H2800',rule,4)
    path(q,'M0 1912H1860',rule,2)
    label(q,0,2000,'门口放大  /  门洞西边贴隔墙，向东移 53' if trial else '门口放大  /  现门洞位置',48,ink,700)
    # 1:10 局部图，真实比例。保留门洞西边界与新墙齐平是朝东移动最少的情况。
    x=shaft if trial else opening
    d=group(q,140-1300*1.3,2150,scale=1.3)
    box(d,west-125,-55,125,255,teal)
    box(d,west,0,x-west,200,ink)
    box(d,x,0,width,200,'#f5efe3')
    box(d,x+width,0,2615-(x+width),200,ink)
    box(d,corner,200,2615-corner,121,ink)
    for j in (x,x+745):box(d,j,0,35,200,'#809a99')
    for j in (x-trim,x+745):box(d,j,200,59,34,'#b28151')
    path(d,f'M{x-trim} 217H{x+width+trim}','#b28151',3,stroke_dasharray='10 8')
    for j in [west,corner]:path(d,f'M{j} -76V275',col,2,stroke_dasharray='9 6')
    dim(d,west,-35,corner-west,f'隔墙至主卧东墙饰面  {corner-west}',32,col)
    txt(d,x+390,118,'门洞 780',38,ink,700)
    txt(d,x+390,266,'原门套外宽 828',33,amber,600)
    if trial:box(d,corner,200,50,34,'url(#clash)',red,3)
    txt(d,corner+124,286,'东墙',32,'white',500)
    label(q,0,2640,'东侧门套与主卧东墙重叠 50 mm' if trial else '东侧门套距主卧东墙约 3 mm',49,col,700)
    label(q,0,2713,'仅比较几何边界，未给西侧门垛预留宽度。' if trial else '西侧门垛 27，东侧门垛 88，门套两端各外伸 24。',40,mute)


def draw():
    g=paper(4200,2970,'主卫改儿童房 · 竖井西侧隔墙南延与原门复用对比')
    pat=node(g.find(P['S']+'defs'),'pattern',id='clash',width=16,height=16,patternUnits='userSpaceOnUse',patternTransform='rotate(40)')
    box(pat,0,0,16,16,'#ffe0ca')
    path(pat,'M8 0V16',red,7)
    label(g,145,159,'A4',106,teal,700)
    label(g,346,155,'主卫改儿童房   /   竖井西侧隔墙南延与原门复用',79,ink,700)
    txt(g,4050,146,'上北下南     ·     单位 mm     ·     方案比较',47,mute,500,'end')
    path(g,'M145 225H4055',ink,5)
    path(g,'M2100 300V2720',rule,2)
    panel(g,145,False)
    panel(g,2195,True)
    path(g,'M145 2790H4055',ink,3)
    label(g,145,2891,'上图按 A3 原大 1∶20 绘制，下图为门口放大。主卧东墙饰面比厕间东墙向西突出 61 mm。门框、门套、墙厚均待现场复测。',42,mute)
    ids=g.xpath('//@id')
    assert len(ids)==len(set(ids))
    return g


if __name__=='__main__':
    svg=draw()
    E.indent(svg,space='  ')
    E.ElementTree(svg).write(str(P['DETAIL']/(name+'.svg')),encoding='utf-8',xml_declaration=True,pretty_print=True)
