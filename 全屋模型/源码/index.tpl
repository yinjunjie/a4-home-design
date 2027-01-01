<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<title>A4 宅邸 · 全屋模型</title>
<style>
:root{font:14px "Microsoft YaHei UI","Microsoft YaHei",sans-serif;color:#263731;--green:#225948;--soft:#e4eee7;--line:#e7e8e3;--muted:#737d78;--shade:0 6px 30px #2836330c,0 1px 4px #28363309}
*{box-sizing:border-box}body{margin:0;overflow:hidden;background:#e9e9e4}button,a{font:inherit;color:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;border:none;border-radius:9px;padding:9px 13px;background:none;white-space:nowrap}button:hover,a:hover{background:#f1f4f0}button:active{transform:scale(.98)}button:focus-visible{outline:2px solid var(--green)}button.active,.soft{background:var(--soft);color:var(--green);font-weight:600}svg{width:18px;height:18px;flex:none;stroke-width:1.7}h1,h2,p{margin:0;font-weight:500}h1{font-size:17px;font-weight:650;letter-spacing:.04em}h2{font-size:16px;font-weight:600}small,.muted{color:var(--muted);font-size:12px}small{display:block;margin-top:3px}
header,.row,nav,.card,.right{display:flex;align-items:center;gap:10px}header{height:76px;background:#fffefa;justify-content:space-between;padding:0 26px;border-bottom:1px solid #0001;position:relative;z-index:2}
.logo{width:42px;height:42px;background:var(--green);border-radius:12px;color:#fff;display:grid;place-items:center}.logo svg{width:30px;height:30px;stroke-width:1.2}
nav{position:absolute;left:50%;transform:translateX(-50%);padding:4px;border-radius:12px;background:#f1f2ed;gap:3px}nav button{min-width:94px}nav .active,#primary{background:var(--green);color:white}nav button:hover:not(.active){background:white}.outline{border:1px solid #dcded9}
main{position:absolute;inset:76px 0 0;overflow:hidden;background:radial-gradient(ellipse at 52% 42%,#f8f7f2,#e6e7e1)}
#stage,#labels{position:absolute;inset:0;width:100%;height:100%;touch-action:none;user-select:none;outline:none}#labels{pointer-events:none;overflow:hidden}#stage{cursor:grab}#stage:active{cursor:grabbing}
.card,.panel{background:#fffefbf5;border:1px solid #253b3112;box-shadow:var(--shade);border-radius:16px;position:absolute}.card{padding:7px}
#rooms{top:22px;left:22px;width:190px;max-height:calc(100% - 96px);display:flex;flex-direction:column;overflow:hidden}
.title{display:flex;align-items:center;justify-content:space-between;padding:12px 12px 11px 18px;border-bottom:1px solid var(--line);gap:14px}
.ii{padding:8px}.title .ii{color:var(--muted)}
#list{padding:8px;overflow:auto;scrollbar-width:thin}
#list button{width:100%;justify-content:flex-start;gap:12px;padding:clamp(7px,1.23vh,14px) 10px;font-size:14px}
#list button span{font:12px Consolas,monospace;color:#919994}#list button svg{margin-left:auto;width:15px;opacity:.48}
#reopen{top:22px;left:22px;padding:13px}
#tools{right:22px;top:22px;flex-direction:column;gap:3px;padding:6px}#tools button{flex-direction:column;font-size:11px;padding:10px 5px;gap:5px;min-width:48px}#tools svg{width:19px;height:19px}
hr{border:none;background:var(--line);height:1px;width:85%;margin:3px auto}
#bottom{bottom:20px;left:22px;gap:5px;padding:5px;border-radius:12px}
#hint{position:absolute;left:50%;transform:translateX(-50%);bottom:26px;font-size:12px;color:#56635b;display:flex;align-items:center;gap:10px;white-space:nowrap;padding:8px 14px;border-radius:19px;background:#fffefbba;pointer-events:none}
#hint svg{width:15px;height:15px}#hint i{width:1px;height:12px;background:#cad0ca;margin:0 3px}
#compass{position:absolute;right:26px;bottom:20px;width:58px;height:58px;border-radius:50%;background:#ffffffac;border:1px solid #1e372612;display:grid;place-items:center;color:var(--green);font-size:11px}#needle{position:absolute;inset:3px;display:flex;align-items:center;flex-direction:column}#needle:after{content:"";clip-path:polygon(50% 0,100% 100%,50% 77%,0 100%);background:var(--green);width:13px;height:22px}
.pin,.measure{pointer-events:auto;position:absolute;transform:translate(-50%,-50%);font-size:12px;font-weight:500;background:#fffefbea;padding:4px 9px;border-radius:6px;box-shadow:0 1px 6px #0002;border:1px solid #ffffffad;white-space:nowrap}.pin:hover,.measure{background:var(--green);color:white}.pin:active{transform:translate(-50%,-50%)}
.measure{font:12px Consolas;padding:3px 6px;pointer-events:none}
#drawer{top:22px;right:101px;width:min(336px,calc(100% - 126px));max-height:calc(100% - 44px);overflow:auto;scrollbar-width:thin;z-index:2}
#contents{padding:15px 18px 20px;line-height:1.8;font-size:13px}#contents p{margin:5px 0 13px}#contents h3{font-size:13px;margin:14px 0 5px;color:var(--green)}
table{width:100%;border-collapse:collapse;font-size:12px}td{padding:5px 0;border-bottom:1px solid var(--line)}td:last-child{text-align:right;font-variant-numeric:tabular-nums}
.note{background:#f5efe1;color:#855924;border-radius:9px;padding:10px 12px;font-size:12px}
figure{margin:12px 0}figure img{width:100%;display:block;max-height:43vh;object-fit:contain;background:#eeeee9;border-radius:8px;cursor:zoom-in}figcaption{font-size:12px;color:#66716a}
#info{left:230px;bottom:71px;padding:14px 18px;max-width:325px;font-size:13px;line-height:1.6}#info b{font-size:16px}#info button{padding:4px 8px;margin-left:8px;font-size:12px}
#pad{right:24px;bottom:22px;display:grid;grid-template-columns:repeat(3,38px);gap:2px;position:absolute}#pad button{touch-action:none;background:#fffffff0;box-shadow:var(--shade);padding:10px}#pad button:first-child{grid-column:2}#pad button:nth-child(2){grid-column:1}
dialog{padding:0;max-width:94vw;max-height:92vh;border:0;background:#fdfdfb;border-radius:15px;color:inherit}dialog::backdrop{background:#11221db8}#zoom img{max-height:80vh;max-width:91vw;display:block;object-fit:contain}
#busy{position:absolute;inset:0;background:#efefe9;display:grid;place-items:center;color:var(--green);z-index:10}
[hidden]{display:none!important}
@media(max-height:780px){#list button{padding:6px 10px}#rooms{width:165px}#tools button{padding:6px 4px}#info{left:200px}}
@media(max-width:980px){header{padding:0 12px}nav button{min-width:70px;padding:10px}.wide,.right span{display:none}#rooms{width:151px;left:12px}#hint{display:none}#info{left:180px;bottom:18px}#tools{right:12px}#bottom{left:12px}}
@media(max-width:720px){header{height:105px;align-items:flex-start;padding-top:9px}h1{font-size:15px}nav{bottom:6px}nav button{padding:7px 14px}main{top:105px}#tools{top:10px;right:8px}#tools button{min-width:36px}#tools button span{display:none}#rooms,#reopen{left:9px;top:10px}#drawer{right:66px;width:calc(100% - 74px);top:10px}#rooms{z-index:2}#info{left:10px;bottom:81px;max-width:60vw}#info p{display:none}#pad{right:10px}#bottom{bottom:10px}#bottom button{padding:8px}#compass{right:12px;bottom:12px}}
#zoom img{cursor:zoom-in}#zoom.full{overflow:auto}#zoom.full img{max-height:none;max-width:none;cursor:zoom-out}#zoom .title{position:sticky;top:0;left:0;background:white}
@media(max-width:720px){header small{font-size:10px;white-space:nowrap}header .row{gap:5px}header .right{gap:1px}#variants{font-size:12px;padding:8px}.logo{width:34px;height:34px}.logo svg{width:24px;height:24px}#tools button span{display:inline;font-size:10px}#tools button{padding:6px 2px}#tools{gap:1px}#pad{grid-template-columns:repeat(3,32px)}#info{bottom:86px}#info small{font-size:10px}}
#schemebar{top:17px;left:50%;transform:translateX(-50%);padding:5px;gap:3px;z-index:1;border-radius:13px}
#schemebar button{padding:9px 12px;font-size:13px}
#schemebar button.active{background:var(--green);color:white}
#trial{background:#f0e7d5;color:#754927}
#variantTag{font-size:13px}
#drawer.review{width:308px}
#drawer.review .title{padding:8px 11px 8px 16px}
#drawer.review #contents{padding:11px 14px 14px;line-height:1.6}
.choice,.pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.choice{margin:8px 0}
.choice button,.pair button,.minor{font-size:12px;padding:7px;border:1px solid #dddeda}
.pair button.active,.choice button.active{border-color:#90aea0}
.minor{width:100%;margin-top:6px}
#detail .sub{font-size:12px;color:#63716b;margin:7px 0}
/* 说明共用同一个网格，按最长文案预留高度，换款时下方按钮不跳动。 */
#detail .alternatives{display:grid}
#detail .alternatives>span{grid-area:1/1;visibility:hidden}
#detail .alternatives>span.active{visibility:visible}
#detail strong{font-size:15px}
#detail .diagram{width:100%;height:auto;display:block;stroke:none}
#detail summary{cursor:pointer;color:var(--green);font-weight:600;padding:7px 0}
#detail details{border-top:1px solid #e3e6e1;font-size:12px}
#detail .note{margin:8px 0}
#detail ul{padding-left:17px;line-height:1.7}
#detail section{background:#f4f3ed;border-radius:12px;padding:10px 12px;margin:8px 0}
#detail section b{font:600 18px Consolas;color:#205442}
#detail .grid{display:flex;justify-content:space-between;align-items:center}
#detail .grid button{font-size:12px;color:var(--green);padding:3px 6px}
#detail .grid h3{margin:8px 0}
#detail #options button{white-space:normal;overflow-wrap:anywhere}
#file{max-width:100%;font-size:12px}
main.review #info,main.review #hint,main.review #pad,main.review #compass{display:none}
@media(min-width:861px){main.review #schemebar{left:calc(50% - 110px)}main.review #drawer{right:87px;top:14px;max-height:calc(100% - 28px)}}
@media(max-width:1120px){#schemebar button{font-size:12px;padding:8px 7px}main.review #rooms{display:none}main.review #schemebar{left:33%}}
@media(max-width:860px){#schemebar,main.review #schemebar{top:8px;left:50%;width:max-content;max-width:98%;gap:1px;padding:3px}#schemebar button{font-size:12px;padding:7px 6px;gap:3px}#schemebar svg{display:none}#tools,#reopen,#rooms{top:56px}#drawer.review{top:auto;bottom:7px;left:8px;width:calc(100% - 16px);max-height:39%;right:auto}main.review #bottom,main.review #tools,main.review #reopen{display:none}#drawer:not(.review){top:54px;max-height:calc(100% - 60px)}#variantTag{font-size:12px}#drawer.review .title{padding:3px 8px 3px 15px}#drawer.review #contents{padding:5px 12px 12px}#drawer.review .choice{grid-template-columns:repeat(4,1fr)}#drawer.review .pair{grid-template-columns:repeat(3,1fr)}#detail .sub{margin:4px 0}}
#schemebar .swatch{width:14px;height:14px;border-radius:50%;border:1px solid #0001;display:block}
#schemebar .cream{background:#c5bbae}
#schemebar .oak{background:repeating-linear-gradient(85deg,#d0a674,#d0a674 2px,#be925e 3px)}
#schemebar .divider{height:20px;width:1px;background:#d7dbd6;margin:0 3px}
#schemebar [data-tone].active{color:#235442;background:#e2ede5;box-shadow:inset 0 0 0 1px #77968b}
.choice [data-focus="6"]{grid-column:1/-1}
@media(max-width:1300px){#schemebar button{padding:8px 9px;font-size:12px}}
@media(min-width:861px) and (max-width:1180px){main.review #rooms{display:none}main.review #schemebar{left:calc(50% - 177px)}}
@media(max-width:860px){#schemebar,main.review #schemebar{gap:1px;display:grid;grid-template-columns:repeat(3,1fr);width:276px}#schemebar button{padding:5px 7px}#schemebar .divider{display:none}#rooms,#tools,#reopen,#drawer:not(.review){top:79px}#drawer:not(.review){max-height:calc(100% - 85px)}#drawer.review .choice [data-focus="6"]{grid-column:span 2}}
main.facadeView #rooms,main.facadeView #reopen{display:none}
@media(min-width:861px) and (max-width:1270px){main.review #schemebar{left:calc(50% - 158px)}main.review #schemebar button{padding:8px 6px}}
#schemebar{white-space:nowrap;width:max-content}
#schemebar button:disabled{opacity:.42;cursor:default}
#drawer.review .choice [data-focus="6"]{grid-column:auto}
#zoom.full img{width:max(1550px,130vw);height:auto}
@media(min-width:861px) and (max-width:1420px){main.review #rooms{display:none}main.review #schemebar{left:calc(50% - 188px)}main.review #schemebar button{padding:8px 5px;font-size:12px}}
@media(min-width:861px) and (max-width:1030px){#schemebar,main.review #schemebar{display:grid;grid-template-columns:repeat(3,1fr);width:342px}#schemebar .divider{display:none}}
@media(max-width:860px){#schemebar,main.review #schemebar{grid-template-columns:repeat(3,1fr);width:min(342px,98vw)}#schemebar button{padding:6px 3px;gap:3px}#schemebar .swatch{width:10px;height:10px}#rooms,#tools,#reopen,#drawer:not(.review){top:84px}#drawer.review .choice button,#drawer.review .pair button{padding:7px 2px}}
@media(min-width:1031px) and (max-width:1420px){main:not(.review) #schemebar{left:calc(50% + 56px)}}
#schemebar .oak{background:repeating-linear-gradient(90deg,#c79661,#c79661 1px,#dfb886 2px,#e1b885 4px)}
@media(max-width:1030px){
 #schemebar #trial{grid-column:3;grid-row:2;align-self:stretch;justify-content:center}
 #schemebar button{padding:6px 3px;gap:2px}
}
@media(max-width:385px){#schemebar .swatch{display:none}#schemebar button{padding:6px 1px}}
@media(min-width:1031px) and (max-width:1130px){main.review #schemebar button{padding:8px 3px}}
@media(min-width:861px) and (max-width:1210px){
 main.review #schemebar{display:grid;grid-template-columns:repeat(3,1fr);width:342px}
 main.review #schemebar .divider{display:none}
 main.review #schemebar #trial{grid-column:3;grid-row:2;align-self:stretch;justify-content:center}
}
@media(max-width:355px){#schemebar button{font-size:11px;padding-inline:0}}
#drawer.review .doorCompare .choice{grid-template-columns:1fr 1fr}
#detail .doorCompare strong{font-size:13px}
#detail .doorCompare .sub{margin-bottom:0}
#drawer.review .doorCompare .doorViews{grid-template-columns:repeat(3,1fr)}
#drawer.review .doorViews button{padding:7px 1px}
#detail .doorCompare .grid button{border:1px solid #b3c3bd;background:#fff;padding:5px 9px}
#detail .doorCompare .grid button.active{background:#205442;color:white}
@media(min-width:1031px) and (max-width:1330px){
 main.review #schemebar{display:grid;grid-template-columns:repeat(3,1fr);width:342px}
 main.review #schemebar .divider{display:none}
}
#schemebar,main.review #schemebar{display:grid;grid-template-columns:1fr 1.25fr 1fr;width:min(342px,98vw)}
#schemebar [data-plan],#schemebar #trial,main.review #schemebar #trial{grid-row:1;justify-content:center}
#schemebar #trial{grid-column:3}
#roomModes:not([hidden]),#eastModes:not([hidden]){display:grid;grid-template-columns:repeat(3,1fr);grid-column:1 / -1;grid-row:2;background:#edf2ef;padding:2px;border-radius:9px;gap:2px}
#eastModes:not([hidden]){grid-row:3}
#schemebar #roomModes button,#schemebar #eastModes button{padding:5px 2px;justify-content:center}
#schemebar #eastModes button.active{background:white;color:var(--green);box-shadow:0 1px 3px #16382d24}
#drawer.review #detail .doorTypes{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#drawer.review #detail .doorTypes button{justify-content:center;padding:7px 1px;white-space:nowrap}
#detail [data-child-style].active{background:var(--green);color:white;border-color:var(--green)}
#detail button[data-door="child"]{border:1px solid #b8cfc4;background:#fff;color:var(--green);padding:5px 10px;font-weight:600}
#detail button[data-door="child"].active{background:#dfede6}
</style></head><body>
<header>
<div class="row"><div class="logo">@icon(box)</div><div><h1>A4 · 全屋模型</h1><small id="summary">二室二厅二卫　约 120 m²</small></div></div>
<nav><button id="bird">@icon(orbit)鸟瞰</button><button id="plan">@icon(map)平面</button><button id="walk">@icon(footprints)漫游</button></nav>
<div class="right"><button id="variants" class="outline">@icon(layers)<b id="variantTag">局改详情</b> @icon(chevron-down)</button><button id="help" class="ii" aria-label="使用说明">@icon(circle-help)</button></div>
</header>
<main>
<canvas id="stage" tabindex="0"></canvas><div id="labels"></div>
<div class="card" id="schemebar"><button id="base" data-plan="0">精装现状</button><button id="eastChild" data-plan="2" title="原主卫与衣帽间改儿童房，竖井南侧保留主卧厕间">主卫改儿童房</button><div id="roomModes" role="group" aria-label="儿童房方案" hidden><button data-room-plan="cross">横床方案 C</button><button data-room-plan="original" title="东窗书桌与白色到顶衣柜">竖床衣柜</button><button data-room-plan="empty">空房</button></div><div id="eastModes"  role="group" aria-label="主卫改儿童房 布局" hidden><button data-east-layout="0">原布局</button><button data-east-layout="1" title="改门移冰箱 · 靠东墙朝西">冰箱朝西</button><button data-east-layout="2" title="改门移冰箱 · 靠南墙朝北">冰箱朝北</button></div><button id="trial">@icon(refrigerator)<span>试开门</span></button></div>
<section id="rooms" class="panel"><div class="title"><h2>空间导航</h2><button class="ii" id="collapse" aria-label="收起导航">@icon(panel-left-close)</button></div><div id="list"></div></section>
<button id="reopen" class="card" hidden>@icon(panel-left-open)空间</button>
<div id="tools" class="card">
<button id="cut">@icon(brick-wall)<span>半墙</span></button>
<button id="roof">@icon(house)<span>顶面</span></button>
<button id="tag">@icon(tags)<span>名称</span></button><hr>
<button id="size">@icon(ruler)<span>尺寸</span></button>
<button id="photo">@icon(images)<span>实景</span></button>
<button id="drawing">@icon(scan-line)<span>图纸</span></button>
</div>
<div id="bottom" class="card"><button class="ii" id="minus" title="缩小">@icon(minus)</button><button class="ii" id="plus" title="放大">@icon(plus)</button><button id="reset">@icon(scan)复位</button></div>
<div id="hint"><span id="tips"></span></div>
<button id="compass" title="朝北复位"><div id="needle">北</div></button>
<div id="pad" hidden><button data-key="KeyW">@icon(arrow-up)</button><button data-key="KeyA">@icon(arrow-left)</button><button data-key="KeyS">@icon(arrow-down)</button><button data-key="KeyD">@icon(arrow-right)</button></div>
<div class="panel" id="info" hidden></div>
<aside id="drawer" class="panel" hidden><div class="title"><h2 id="heading"></h2><button id="close" class="ii" aria-label="关闭">@icon(x)</button></div><div id="contents"></div></aside>
<div id="busy">正在加载全屋模型…</div></main>
<dialog id="zoom"><div class="title"><h2></h2><button class="ii" onclick="this.closest('dialog').close()">@icon(x)</button></div><img></dialog>
<script>window.onerror=(m)=>{document.getElementById("busy").innerText="无法加载模型，请使用支持 WebGL 2 的浏览器并开启硬件加速。\n"+m}</script>
<script>/*APP*/</script></body></html>
