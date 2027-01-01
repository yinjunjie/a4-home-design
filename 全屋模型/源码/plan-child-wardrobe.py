"""以留存的竖床书柜图为底图生成竖床衣柜版，三套冰箱布局共用家具。"""
from pathlib import Path
import runpy
from math import hypot
from lxml import etree as E

P=runpy.run_path(str(Path(__file__).with_name('plan-child-bare.py')))
S,get,group,box,path,txt,dim,ink,teal,mute,rule=(P[k] for k in
    ('S','get','group','box','path','txt','dimension','ink','teal','mute','rule'))


def update(page,local):
    desk,chair,book=(get(page,'B-'+key) for key in ('desk','chair','book'))
    # 东窗北端 670，柜身自 10 至 560，桌面从 560 至 1710。
    desk.set('transform','translate(2155 1135) rotate(90)')
    desk.find(S+'rect').attrib.update({'x':'-575','width':'1150'})
    edge,lamp=desk.findall(S+'path')
    edge.set('d','M-553 243H553')
    desk.find(S+'circle').set('cx','-469')
    lamp.set('d','M-469 -172l80 40')
    desk.find(S+'g').set('transform','translate(453 -140) rotate(12)')
    chair.set('transform','translate(1620 1135) rotate(90)')
    book.clear()
    book.attrib.update({'id':'B-wardrobe','transform':'translate(1880 10)','data-height-mm':'2700',
                        'data-width-mm':'550','data-depth-mm':'570'})
    box(book,0,0,570,550,'white',mute,7,5)
    box(book,0,3,20,544,'#dcece8',teal,4)
    path(book,'M0 516H-3V494H0','#a77943',6)
    if local:
        # 北铰向西开，柜扇和拉手的投影均在座椅北侧。
        path(book,'M0 547A544 544 0 0 1 -544 3',teal,5,stroke_dasharray='20 14')
        path(book,'M0 3H-544V23H0',teal,5)
        txt(book,298,245,'到顶衣柜',94,ink,700)
        txt(book,298,369,'550 × 570',80,teal,650)
    else:
        txt(book,290,328,'衣柜',145,teal,700)
    assert 670-560==110 and 1710-560==1150 and 1680-(1135+220)==325
    assert 13-3==10  # 90 度时，嵌入拉手距北墙的最小余量
    assert 1880-hypot(544,20)>730 and 13+max(hypot(544,20),hypot(513,3))<560
    for t in page.iter(S+'text'):
        t.text=(t.text or '').replace('1700 × 550','1150 × 550').replace('到顶书柜  550 × 280','到顶衣柜  550 × 570').replace('到顶书柜背靠东墙，开口朝西','白色衣柜落地到顶，朝西开门')
    page.find(S+'title').text+=' · 左侧到顶衣柜'
    if local:
        dims=get(page,'dim-passage').getparent()
        for el in list(dims):
            if el.text in ('到顶书柜 · 朝西','550 × 280') or el.get('cx')=='2170' or el.get('d')=='M1690 160H2170':
                dims.remove(el)
            if el.text=='座椅':el.set('y','1165')
            if el.get('d','').startswith('M1400 1110'):el.set('d','M1400 1380V1460M1485 1355H1670M1485 1680H1670')
            if el.get('id')=='dim-chair-to-bed':dims.remove(el)
        dim(dims,'chair-to-bed','座椅南端至床尾投影',1620,1680,325,True,73)
        txt(dims,1150,715,'北铰平开',69,teal,600)
        for t in page.findall(S+'text'):
            if t.get('x')=='580':t.text='竖床与到顶衣柜'
            if t.get('y')=='2710':t.text='白色到顶衣柜　·　宽 550 × 深 570 × 高 2700'
            if t.get('y')=='2805':t.text='柜门朝西，距东窗洞 110。书桌长 1150、深 550，桌后留 20。'
            if t.get('y')=='2890':t.text='柜高按模型估算。定制前复测净高、窗套与开门余量。主卧厕间净宽 895、净长 1560。'
    assert '书柜' not in E.tostring(page,encoding='unicode')


if __name__=='__main__':
    out=P['OUT']/'竖床衣柜'
    out.mkdir(exist_ok=True)
    for f in (P['OUT']/'竖床原案').glob('*.svg'):
        page=E.parse(str(f),E.XMLParser(remove_blank_text=True)).getroot()
        update(page,'局部' in f.name)
        E.indent(page,space='  ')
        E.ElementTree(page).write(str(out/f.name),encoding='utf-8',xml_declaration=True,pretty_print=True)
