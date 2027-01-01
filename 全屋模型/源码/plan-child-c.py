"""方案 C 独立局部平面与三案对比。图纸单位 mm，不更新全屋网页。"""
from copy import deepcopy
from pathlib import Path
import runpy
from lxml import etree as E

B=runpy.run_path(str(Path(__file__).with_name('plan-child-cross-bed.py')))
P=B['P']
paper,group,txt,box,path,ink,teal,mute,rule,S=(P[k] for k in
    ('paper','group','txt','box','path','ink','teal','mute','rule','S'))
out=P['DETAIL']


def plan_c():
    return B['drawing']()


def comparison(c):
    page=paper(6300,3190,'儿童房平面图三案对比')
    txt(page,95,131,'儿童房平面图对比',92,ink,700,'start')
    txt(page,6205,126,'上北下南　 /　 同一比例  1∶20　 /　 尺寸单位 mm',52,mute,500,'end')
    path(page,'M95 184H6205',teal,6)
    path(page,'M2100 254V3110M4200 254V3110',rule,3)
    def sheet(f):
        return E.parse(str(f),E.XMLParser(remove_blank_text=True)).getroot()
    plans=[
        ('A','竖床原案','西北入口　·　床头朝南',sheet(P['OUT']/'竖床原案'/'东窗书桌局部平面.svg'),
         '东窗书桌　1700 × 550','北端到顶书柜，南侧放床',1405,895),
        ('B','横床旧方案','西南入口　·　床头朝东',sheet(Path(__file__).resolve().parents[1]/'历史版本'/'儿童房横床B与竖床书柜'/'儿童房横床与西南门试排.svg'),
         '西墙书桌　1100 × 550','桌边距门洞 470，收椅后通道宽 735',1485,815),
        ('C','横床现方案','西南入口　·　床头朝东',c,
         '西墙书桌　1400 × 500','桌边距门洞 170，收椅后通道宽 705',1405,895)]
    for i,(key,label,orientation,doc,desk,desc,south,wc) in enumerate(plans):
        body,=doc.findall(S+'g')
        body=deepcopy(body)
        assert body.get('transform').endswith('scale(0.5)')
        for layer in body.xpath('.//*[@display="none"]'):
            layer.getparent().remove(layer)
        keys=('north-width','south-width','alcove-width','total-depth') if i==0 else ('width','south-width','wc-width','depth')
        for tag,n in zip(keys,(2450,south,wc,3700)):
            assert P['get'](body,'dim-'+tag).get('data-mm')==str(n)
        for el in body.xpath('descendant-or-self::*[@id]'):
            el.set('id',key+'-'+el.get('id'))
        pane=group(page,2100*i,0,id='plan-'+key)
        color=teal if i==2 else ink
        box(pane,95,239,105,105,color,r=12)
        txt(pane,147,319,key,74,'white',700)
        txt(pane,241,319,label,82,color,700,'start')
        txt(pane,2000,312,orientation,53,mute,500,'end')
        body.set('transform','translate(465 695) scale(0.5)')
        pane.append(body)
        box(pane,85,2760,1930,348,'#e6f3ef' if i==2 else '#f2f5f4',r=24)
        txt(pane,148,2860,desk,70,color,700,'start')
        txt(pane,148,2959,desc,55,mute,500,'start')
        txt(pane,148,3052,f'儿童房南段宽 {south}　　 主卧厕间宽 {wc}',58,ink,600,'start')
    return page


if __name__=='__main__':
    c=plan_c()
    for name,page in [('儿童房方案C-横床加长桌',c),('儿童房三案平面对比',comparison(c))]:
        ids=page.xpath('//@id')
        assert len(ids)==len(set(ids))
        E.indent(page,space='  ')
        E.ElementTree(page).write(str(out/(name+'.svg')),encoding='utf-8',xml_declaration=True,pretty_print=True)
