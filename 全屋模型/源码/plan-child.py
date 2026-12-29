"""从项目 SVG 组合北侧局改平面，保留原文件。需要 lxml、Inkscape。"""
from copy import deepcopy
from pathlib import Path
from lxml import etree as ET
import subprocess
import os
web_only=os.getenv("A4_WEB_ONLY")=="1"
root=Path(__file__).resolve().parents[1]
out=root/'儿童房平面'
out.mkdir(exist_ok=True)
svg='{http://www.w3.org/2000/svg}'
ink='{http://www.inkscape.org/namespaces/inkscape}'
navy,green,grey,light='#20353c','#08776e','#526e76','#d0ebe3'
floor='#faf0dc'
drain=150
west=4270
window_left=west+100
# 仅继承户型底图。结构分段和对应图例只适用于精装现状。
orig=ET.fromstring(subprocess.check_output(['node',str(Path(__file__).with_name('plan.mjs')),'--layout']))
def get(g,i):
    [node]=g.xpath('.//*[@id=$i]',i=i)
    return node
def drop(g,*ids):
    for i in ids:
        n=get(g,i)
        n.getparent().remove(n)
def attr(n,**a):
    for k,v in a.items():n.set(k.replace('_','-'),str(v))
    return n
def add(g,tag,**a):return attr(ET.SubElement(g,svg+tag),**a)
def group(g,i,title):
    n=add(g,'g',id=i)
    n.set(ink+'label',title)
    n.set(ink+'groupmode','layer')
    add(n,'title').text=title
    return n
def rect(g,x,y,w,h,c,**kw):return add(g,'rect',x=x,y=y,width=w,height=h,fill=c,**kw)
def line(g,d,c=green,w=10,**kw):return add(g,'path',d=d,stroke=c,stroke_width=w,fill='none',**kw)
def text(g,x,y,t,f=120,c=navy,b=500,a='middle'):
    e=add(g,'text',x=x,y=y,fill=c,font_size=f,font_weight=b,text_anchor=a)
    e.text=t
    return e
def rename(g,t):
    g.set(ink+'label',t)
    g.find(svg+'title').text=t
def write(g,name,w,dest=out):
    f=dest/(name+'.svg')
    ids=g.xpath('//@id')
    assert len(ids)==len(set(ids))
    ET.ElementTree(g).write(str(f),encoding='utf-8',xml_declaration=True,pretty_print=True)
    if web_only:return
    subprocess.run(['inkscape',str(f),'-w',str(w),'-o',str(f.with_suffix('.png'))],check=True,stderr=subprocess.PIPE)
def remove_labels(g,names):
    for n in g.findall(svg+'text'):
        if n.text in names:g.remove(n)
def combine(g,name):
    # 原主卫区用已确认的分层局部图替换。保留主卧门、东侧外墙及原窗。
    # 双盆 B 门洞延续客餐厅铺地，原始户型的门槛保留。
    stone=get(g,'floor-2').get('fill')
    for i in (3,4,10,13):
        get(g,f'opening-{i}').find(svg+'rect').set('fill',stone)
    get(g,'child-threshold').set('fill',stone)
    folder='双盆版'
    s=ET.parse(str(root/folder/(name+'-主卫原外移门局部平面.svg'))).getroot()
    drop(g,'floor-5','floor-6','wall-11','wall-12','fridges','master-vanity','master-wc','master-shower','label-5','label-6','dim-衣帽间进深')
    for i in (8,9):drop(g,f'opening-{i}',f'opening-width-{i}',f'swing-{i}')
    remove_labels(get(g,'dimensions'),['净宽 2400','净宽 2370'])
    get(g,'wall-8').remove(get(g,'main-west'))
    # 只引入南侧的内墙和设备，避免覆盖新房门洞。
    for n in get(s,'floors').findall(svg+'rect'):
        if int(n.get('x'))>=5400:get(g,'floors').append(deepcopy(n))
    for n in get(s,'existing').findall(svg+'rect'):
        x,y=int(n.get('x')),int(n.get('y'))
        if 5400<=x<7920 and 2370<=y<=4390 and n.get('id')!='shaft' and x!=7400:
            get(g,'walls').append(deepcopy(n))
    for i in ['wet','new-wall','appliances','doors']:
        layer=deepcopy(get(s,i))
        layer.set('id','bath-'+i)
        if i=='doors':
            remove_labels(layer,['餐厅','冰箱原位腾空','主卧','原洞 780'])
            for side in layer.findall(svg+'g[@data-wc-side]'):
                remove_labels(side,['主卧厕间 · 左铰内开','主卧厕间 · 原右铰内开'])
        for n in layer.iter(svg+'text'):
            if n.text=='门净宽 650':
                attr(n,x=4600,font_size=121)
            elif n.text in ('主卧厕间','主卫'):
                attr(n,font_size=145)
            elif n.text in ('小洗手盆','小盆贴原墙','冰箱 A','冰箱 B','洗烘叠放'):
                attr(n,font_size=95)
        g.insert(g.index(get(g,'rooms')),layer)
    text(get(g,'dimensions'),8730,5310,'厕间净深',125,green)
    text(get(g,'dimensions'),8730,5500,'约 1190',119,green)
    text(get(g,'dimensions'),6640,6135,'原门 780',112,green,600)
def draw_child_door(door):
    wall,pivot=2500,2561
    rect(door,4270,2120,1130,380,'#f8f4ec')
    rect(door,4270,2500,1130,100,'#faf7f0',id='child-threshold')
    for x in [4270,5290]:rect(door,x,wall,110,100,green)
    for x in [4380,5250]:rect(door,x,wall-10,40,120,navy)
    leaf=827
    hinge=(2*4835-leaf)//2
    attr(door,data_opening_mm=910,data_leaf_mm=leaf)
    line(door,f'M{hinge+leaf} {pivot} A{leaf} {leaf} 0 0 0 {hinge} {pivot-leaf}',green,12,stroke_dasharray='46 34')
    rect(door,hinge,pivot-leaf,38,leaf,light,stroke=green,stroke_width=16)
    line(door,f'M{hinge+38} {pivot-740}h48v87',navy,14)
    add(door,'circle',cx=hinge,cy=pivot,r=23,fill=green)
    line(door,'M4020 2600H5400','#a34c1f',10,stroke_dasharray='40 20')
    text(door,4850,2415,'门洞 910',125,green,700)
    text(door,4850,2220,'齐厨房南墙',111,'#a34c1f',600)

def remodel(name=None):
    g=deepcopy(orig)
    g.find(svg+'title').text='A4 儿童房局改平面图 · '+(name or '原图底版')
    g.find(svg+'desc').text='北阳台、北过道北段与原客卫合并，保留北侧双窗和竖井。原图推算，供讨论。'
    drop(g,'floor-8','floor-9','floor-11','floor-12','wall-6','wall-7','wall-8-from-1200',
        'guest-wc','guest-vanity','guest-shower','utility-sink','label-8','label-10','label-11')
    for i in (5,6):drop(g,f'opening-{i}',f'opening-width-{i}',f'swing-{i}')
    for i,t in [(1,'儿童房西窗'),(2,'儿童房东窗')]:
        for pre in ['opening-','opening-width-']:
            n=get(g,pre+str(i))
            rename(n,t+' · '+n.findtext(svg+'title').split(' · ')[1])
    # 原图保留。局改窗洞沿用原估宽度，左沿从西墙内侧量。
    window=get(g,'opening-1')
    width=int(window.get('data-width-mm'))
    right=window_left+width
    attr(window,transform=f'translate({window_left} -240) rotate(0)')
    attr(get(g,'opening-width-1'),transform=f'translate({window_left+width//2} -120) rotate(0)')
    attr(get(g,'wall-0-from-3530'),width=window_left-3530)
    attr(get(g,'wall-0-from-5720'),x=right,width=6930-right,id=f'wall-0-from-{right}')
    pipe=rect(get(g,'shafts'),west,0,drain,drain,'url(#shaft-lines)',stroke='#966219',stroke_width=7,id='nw-drain')
    add(pipe,'title').text='西北角原洗衣机排水竖井 150 × 150 mm'
    rename(get(g,'walls'),'保留墙体 · 属性待核')
    attr(get(g,'wall-8-from-2050'),id='main-west',y=2370,height=2160)
    rect(get(g,'walls'),5400,2120,150,250,navy,id='south-corner')
    rect(get(g,'floors'),4270,0,3650,2120,floor,id='child-room')
    # 门墙外沿与厨房南墙齐平，门轴靠厨房，向室内开。
    door=group(g,'child-door','儿童房门 · 暂按洞宽 910 mm，门扇宽 827 mm，西铰内开')
    draw_child_door(door)
    shaft=get(g,'shaft-3')
    attr(shaft,stroke='#966219',stroke_width=20)
    text(get(g,'shafts'),6370,257,'保留竖井',136,'#714909',700)
    label=group(get(g,'rooms'),'child-label','儿童房 · 图示面积约 7.81 平方米')
    text(label,6170,1050,'儿童房',275,navy,700)
    text(label,6170,1342,'约 7.81 m²',196,grey)
    text(label,6170,1630,'3650 × 2120',166,green,600)
    dims=get(g,'dimensions')
    remove_labels(dims,['进深 950'])
    for n in list(dims):
        if n.text=='净宽 2370' and n.get('x')=='6840':dims.remove(n)
    d=get(g,'dim-北阳台净宽')
    for n in d.iter():
        for k,v in n.attrib.items():
            if k in ('d','x'):n.set(k,v.replace('1635','3735').replace('1550','3650').replace('1498','3598').replace('775','1825'))
        if n.text=='1550':n.text='3650'
    attr(d,id='dim-child-width')
    rename(d,'儿童房净宽 · 3650 mm')
    d=get(g,'dim-客卫进深')
    attr(d,id='dim-child-depth')
    rename(d,'儿童房进深 · 2120 mm')
    sheet=get(g,'sheet')
    for t in sheet.findall(svg+'text'):
        if t.text=='原始户型平面图':t.text='儿童房局改平面图'
        elif t.text.startswith('精装交付'):t.text='北侧合并   /   '+(name if name else '其余按原户型')
        elif t.text.startswith('尺寸及面积'):
            t.text='图示尺寸待复测。改卧前需核实结构、阳台改造及楼上卫生间位置，确认合规后再施工。'
        elif t.text=='现状墙体':t.text='保留墙体'
    rect(sheet,2590,12620,330,142,green)
    text(sheet,3000,12764,'拟建墙体',181,navy,500,'start')
    if name:combine(g,name)
    return g
def comparison():
    page=ET.Element(svg+'svg',nsmap=orig.nsmap)
    attr(page,width='481mm',height='254mm',viewBox='0 0 9620 5080',
         font_family=orig.get('font-family'),stroke_linejoin='round')
    add(page,'title').text='A4 · 北侧儿童房改造前后对照'
    defs=deepcopy(orig.find(svg+'defs'))
    page.append(defs)
    rect(add(defs,'clipPath',id='detail'),4020,-300,4140,2930,'white')
    rect(page,0,0,9620,5080,'#fff')
    text(page,290,390,'A4',280,green,700,'start')
    text(page,870,385,'北侧儿童房改造',238,navy,700,'start')
    text(page,9300,365,'平面讨论稿   /   单位 mm   /   北 ↑',149,grey,500,'end')
    line(page,'M290 555H9330',navy,14)
    coral='#cf6447'
    before=deepcopy(orig)
    remove_labels(get(before,'label-11'),['1.54 m²'])
    for i in ['wall-6','wall-7']:
        for n in get(before,i).findall(svg+'rect'):attr(n,fill=coral,stroke=coral)
    attr(get(before,'wall-8-from-1200'),fill=coral,stroke=coral)
    rect(get(before,'walls'),5400,2050,150,70,coral)
    for source,x,t,legend,c,caption in [
        (before,310,'改造前','拟拆隔墙',coral,'拆除内部隔墙、两樘旧门及原有卫浴设施。'),
        (remodel(),5070,'改造后','新增房门',green,'门洞暂按 910 居中布置，向内开，开启后靠厨房侧。')]:
        text(page,x+40,935,t,202,navy,700,'start')
        rect(page,x+3120,800,220,105,c)
        text(page,x+3430,920,legend,153,c,600,'start')
        panel=group(page,'view-'+str(x),t)
        attr(panel,transform=f'translate({x-3980} 1330)',clip_path='url(#detail)')
        for k in ('floors','walls','shafts','openings','fixed','swings','rooms','child-door'):
            if k=='child-door' and source is before:continue
            layer=deepcopy(get(source,k))
            for n in layer.iter():
                if 'id' in n.attrib:n.set('id',str(x)+'-'+n.get('id'))
            panel.append(layer)
        text(page,x+40,4210,caption,157,navy,500,'start')
    line(page,'M290 4430H9330','#acbfbe',9)
    text(page,305,4700,'保留双窗。扣除原图窗间竖井（820 × 410）和西北排水竖井（150 × 150）后约 7.81 m²。',151,green,600,'start')
    text(page,305,4940,'改作卧室前，请核实楼上卫生间位置、阳台并入条件和墙体结构。图示尺寸待现场复测。',144,grey,500,'start')
    return page

if __name__=='__main__':
    for name in (None,'双盆B'):
        write(remodel(name),'儿童房-'+(name or '原图底版'),1860)
    write(comparison(),'儿童房改造对照',1924)
