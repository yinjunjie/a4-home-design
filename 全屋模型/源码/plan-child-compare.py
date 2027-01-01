"""儿童房两案局部平面。A3 横向，统一墙身西北内角及比例。"""
from pathlib import Path
import runpy
from lxml import etree as E

P = runpy.run_path(str(Path(__file__).with_name('plan-child-bare.py')))
paper, txt, path, group, ink, teal, mute, rule, S = (
    P[k] for k in ('paper','txt','path','group','ink','teal','mute','rule','S'))
page = paper(4200,2970,'儿童房平面图对比 · 竖床衣柜与横床方案 C')
txt(page,95,130,'儿童房平面图对比',90,ink,700,'start')
txt(page,4105,126,'上北下南　 /　 A3  1∶20　 /　 mm',51,mute,500,'end')
path(page,'M95 184H4105',teal,6)
path(page,'M2100 250V2820',rule,3)
plans = [
    (P['OUT']/'竖床衣柜'/'东窗书桌局部平面.svg','竖床衣柜','西北入口　·　床头朝南',
     '东窗书桌 1150 × 550，左侧到顶衣柜 550 × 570','儿童房南段宽 1405　 /　 主卧厕间宽 895'),
    (P['DETAIL']/'儿童房横床与西南门试排.svg','横床方案 C','西南入口　·　床头朝东',
     '西墙书桌 1400 × 500，东窗下设 880 高书架','儿童房南段宽 1405　 /　 主卧厕间宽 895')]
for i,(file,title,orientation,furniture,widths) in enumerate(plans):
    doc=E.parse(str(file),E.XMLParser(remove_blank_text=True))
    body,=doc.getroot().findall(S+'g')
    assert body.get('transform').endswith('scale(0.5)')
    for layer in body.xpath('.//*[@display="none"]'):
        layer.getparent().remove(layer)
    for el in body.xpath('descendant-or-self::*[@id]'):
        el.set('id',f'p{i}-'+el.get('id'))
    panel=group(page,2100*i,0,id=['original','cross'][i])
    txt(panel,95,316,title,85,teal,700,'start')
    txt(panel,2005,309,orientation,54,mute,500,'end')
    body.set('transform','translate(465 685) scale(0.5)')
    panel.append(body)
    path(panel,'M95 2725H2005',rule,3)
    txt(panel,95,2814,furniture,61,ink,650,'start')
    txt(panel,95,2902,widths,54,mute,500,'start')
ids=page.xpath('//@id')
assert len(ids)==len(set(ids))
E.indent(page,space='  ')
E.ElementTree(page).write(str(P['DETAIL']/'儿童房平面图对比.svg'),encoding='utf-8',xml_declaration=True,pretty_print=True)
