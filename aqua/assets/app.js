(function(){
"use strict";
var AQ=window.AQ||{p:{},m:{}},P=AQ.p,M=AQ.m;
var ROOT=document.body.getAttribute("data-root")||"";
var $=function(s,el){return (el||document).querySelector(s)};
var $$=function(s,el){return Array.prototype.slice.call((el||document).querySelectorAll(s))};
var money=function(n){return "EGP "+Number(n).toLocaleString("en-US")};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var EXT=["png","jpg","webp","jpeg"];
function iurl(u){return /^https?:/.test(u)?u:M.img+u+".png"}
window.aqImgErr=function(el){var n=Number(el.getAttribute("data-x")||0)+1;var b=el.getAttribute("data-b");if(!b||n>=EXT.length){el.onerror=null;return}el.setAttribute("data-x",n);el.src=M.img+b+"."+EXT[n]};
function gimg(u,alt,w){var bare=!/^https?:/.test(u);return '<img src="'+esc(iurl(u))+'"'+(bare?' data-b="'+esc(u)+'" onerror="aqImgErr(this)"':'')+' alt="'+esc(alt||"")+'" width="'+w+'" height="'+w+'" loading="lazy" referrerpolicy="no-referrer">'}
function imgTag(p,w){return gimg(p.img,"",w)}
function catUrl(h){var p=P[h];if(!p)return ROOT;return ROOT+p.c+"/#p-"+h}
function sizeOf(p,s){if(!p.sz||!s)return null;for(var i=0;i<p.sz.length;i++)if(p.sz[i][0]===s)return p.sz[i];return null}
function unit(it){if(it.b)return it.p;var p=P[it.h];var z=sizeOf(p,it.s);return z?z[2]:p.d}
function unitOld(it){var p=P[it.h];var z=sizeOf(p,it.s);return z?z[1]:p.o}
function optText(it){var L=[];if(it.s)L.push("المقاس: "+it.s);if(it.c)L.push("اللون: "+it.c);if(it.o)L.push(it.o);return L.join(" · ")}
/* ---------- cart ---------- */
var KEY="shawky-aqua-cart",INFO="shawky-info";
function getCart(){try{return (JSON.parse(localStorage.getItem(KEY))||[]).filter(function(it){return it.b?(it.items||[]).every(function(x){return P[x.h]}):(P[it.h]&&P[it.h].st>0)})}catch(e){return []}}
function setCart(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}updCount()}
function addCart(h,sel,q){var c=getCart();sel=sel||{};var s=sel.s||"",co=sel.c||"",o=(sel.o||"").trim();for(var i=0;i<c.length;i++){if(c[i].h===h&&(c[i].s||"")===s&&(c[i].c||"")===co&&(c[i].o||"")===o){c[i].q+=q||1;setCart(c);return}}c.push({h:h,s:s,c:co,o:o,q:q||1});setCart(c)}
function updCount(){var n=getCart().reduce(function(s,x){return s+x.q},0);$$(".count").forEach(function(el){el.textContent=n;el.hidden=n===0})}
function toast(t){var el=$(".toast");if(!el)return;el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){el.hidden=true},1800)}
function waUrl(msg){return "https://wa.me/"+M.phone+"?text="+encodeURIComponent(msg)}
function itemMsg(it,i){if(it.b){var BL=[(i+1)+") باكيج "+it.t+" × "+it.q+" = "+money(it.p*it.q)];(it.items||[]).forEach(function(x){var q=P[x.h];BL.push("   - "+q.t+" (كود "+q.k+")"+(x.s?" مقاس "+x.s:"")+(x.c?" لون "+x.c:""))});return BL.join("\n")}var p=P[it.h];var L=[(i+1)+") "+p.t+" (كود "+p.k+") × "+it.q+" = "+money(unit(it)*it.q)];if(it.s)L.push("   المقاس: "+it.s);if(it.c)L.push("   اللون: "+it.c);if(it.o)L.push("   ملاحظة: "+it.o);return L.join("\n")}
function orderMsg(items,info){info=info||{};var tot=items.reduce(function(s,it){return s+unit(it)*it.q},0);
  var L=["طلب جديد من متجر "+M.store,""];items.forEach(function(it,i){L.push(itemMsg(it,i))});
  L.push("","الإجمالي: "+money(tot)+" (بعد الخصم)","","الاسم: "+(info.n||""),"الموبايل: "+(info.ph||""),"العنوان: "+(info.a||""));
  if(info.x)L.push("ملاحظات: "+info.x);L.push("الدفع عند الاستلام");return L.join("\n")}
function getInfo(){try{return JSON.parse(localStorage.getItem(INFO))||{}}catch(e){return {}}}

/* ---------- sheets ---------- */
var lastFocus=null;
function openSheet(id){var s=document.getElementById(id);if(!s)return;lastFocus=document.activeElement;s.hidden=false;document.documentElement.style.overflow="hidden";var f=$("input[type=search],button.x",s);if(f)setTimeout(function(){f.focus()},30)}
function closeSheet(s){s.hidden=true;if(!$(".sheet:not([hidden])"))document.documentElement.style.overflow="";if(s.id==="sheet"&&/^#p-/.test(location.hash))history.replaceState(null,"",location.pathname+location.search);if(lastFocus&&lastFocus.focus)lastFocus.focus()}
document.addEventListener("click",function(e){var c=e.target.closest("[data-close]");if(c){closeSheet(c.closest(".sheet"))}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){var s=$$(".sheet:not([hidden])").pop();if(s)closeSheet(s)}});

function stockText(p){if(!p.st)return '<span class="badge wait">غير متوفر حاليًا</span>';if(p.left)return '<span class="badge ok">متوفر · باقي '+p.left+'</span>';return '<span class="badge ok">متوفر</span>'}

function product(h){var p=P[h];if(!p)return;var body=$("#sheet .sheetbody");var on=p.st>0;
  var sel={s:"",c:"",o:"",q:1};
  if(p.sz&&p.sz.length===1&&!p.sz[0][3])sel.s=p.sz[0][0];
  var g=(p.g&&p.g.length?p.g:[p.img]);
  function colorsFor(){if(p.ca){if(!sel.s)return null;return (p.ca[sel.s]||[]).map(function(c){return [c[0],0,c[1]]})}return p.col||[]}
  function hasCol(){return !!(p.ca||(p.col&&p.col.length))}
  function curPrice(){var z=sizeOf(p,sel.s);return z?[z[2],z[1]]:[p.from||p.d,p.from?p.fromo:p.o]}
  function render(){var pr=curPrice();var cols=colorsFor();var H=[];
    H.push('<div class="gal">'+g.map(function(u,i){return gimg(u,p.t+(i?" "+(i+1):""),420)}).join("")+'</div>');
    if(g.length>1)H.push('<p class="gcount">'+g.length+' صور، اسحب علشان تشوفهم</p>');
    H.push('<h2 id="sheet-title">'+esc(p.t)+'</h2><p class="sz">كود المنتج: <bdi dir="ltr">'+esc(p.k)+'</bdi></p>');
    H.push('<div class="price">'+(p.from&&!sel.s?'<small class="from">يبدأ من</small>':'')+'<b>'+money(pr[0])+'</b>'+(pr[1]&&pr[1]>pr[0]?'<s>'+money(pr[1])+'</s><span class="off" style="position:static">-'+Math.round((pr[1]-pr[0])*100/pr[1])+'%</span>':'')+'</div>');
    H.push('<p class="avl">'+stockText(p)+'</p>');
    if(on){
      if(p.sz){H.push('<p class="lbl">اختار المقاس <span class="req">مطلوب</span></p>'+(p.sz.some(function(z){return z[3]})?'<p class="ohint">المقاسات المشطوبة خلصانة دلوقتي</p>':'')+'<div class="opts">'+p.sz.map(function(z){return '<button type="button" data-sz="'+esc(z[0])+'"'+(z[3]?' disabled':'')+(sel.s===z[0]?' class="on"':'')+'><b>'+esc(z[0])+'</b>'+(z[3]?'<small>نفد</small>':'<small class="np">'+money(z[2])+'</small>'+(z[1]>z[2]?'<small class="op">'+money(z[1])+'</small>':''))+'</button>'}).join("")+'</div>')}
      if(hasCol()){H.push('<p class="lbl">اختار اللون <span class="req">مطلوب</span></p>');
        if(cols===null)H.push('<p class="ohint">اختار المقاس الأول علشان تظهر الألوان المتاحة فيه</p>');
        else if(!cols.length)H.push('<p class="ohint">مفيش ألوان متاحة في المقاس ده دلوقتي، اسألنا على واتساب</p>');
        else H.push('<div class="opts col">'+cols.map(function(c){return '<button type="button" data-co="'+esc(c[0])+'"'+(c[1]?' disabled':'')+(sel.c===c[0]?' class="on"':'')+'><b>'+esc(c[0])+'</b>'+(c[1]?'<small>نفد</small>':(c[2]?'<small>باقي '+c[2]+'</small>':''))+'</button>'}).join("")+'</div>')}
      if(!p.sz&&!hasCol())H.push('<label class="fld"><span>المنتج ده مفيهوش اختيار لون أو مقاس. محتاج لون أو مقاس معين؟ اكتبه هنا (اختياري)</span><input data-opt value="'+esc(sel.o)+'"></label>');
      H.push('<p class="lbl">الكمية</p><div class="qty"><button type="button" data-q="-1" aria-label="أقل">−</button><span>'+sel.q+'</span><button type="button" data-q="1" aria-label="أكتر">+</button></div>');
      H.push('<div class="row"><button type="button" class="btn add big" data-sadd>أضف للسلة</button><a class="btn wa big" data-snow target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg> اطلب دلوقتي</a></div>');
    }else{
      H.push('<p class="small">المنتج ده خلصان دلوقتي. ابعتلنا ونقولك هيتوفر امتى.</p><a class="btn wa big" target="_blank" rel="noopener" href="'+esc(waUrl("سلام، عايز أسأل على "+p.t+" (كود "+p.k+") من متجر "+M.store+": هيتوفر امتى؟"))+'"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg> اسأل عليه على واتساب</a>')}
    if(p.tip)H.push('<p class="tip">'+esc(p.tip)+'</p>');
    if(p.gd&&p.gd.length)H.push('<details class="gd"'+(p.gd.length<3?' open':'')+'><summary>دليل المقاسات (بالسنتيمتر)</summary><table class="guide"><thead><tr><th>المقاس</th><th>السن</th><th>الطول</th><th>العرض</th><th>طول الكم</th></tr></thead><tbody>'+p.gd.map(function(r){return '<tr>'+r.map(function(x){return '<td>'+esc(x)+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table></details>');
    H.push('<div class="row"><button type="button" class="btn ghost" data-share>شارك المنتج</button><button type="button" class="btn ghost" data-cart-open>افتح السلة</button></div>');
    var keep=$(".gal",body),sx=keep?keep.scrollLeft:0;
    body.innerHTML=H.join("");if(keep){var ng=$(".gal",body);if(ng)ng.scrollLeft=sx}
    link()}
  function missing(){if(p.sz&&!sel.s)return "اختار المقاس الأول";if(hasCol()&&!sel.c)return "اختار اللون الأول";return ""}
  function link(){if(!on)return;var now=$("[data-snow]",body);var m=missing();
    if(m){now.removeAttribute("href");now.setAttribute("aria-disabled","true")}else{now.removeAttribute("aria-disabled");now.href=waUrl(orderMsg([{h:h,s:sel.s,c:sel.c,o:sel.o,q:sel.q}],getInfo()))}}
  body.oninput=function(e){if(e.target.matches("[data-opt]")){sel.o=e.target.value;link()}};
  body.onclick=function(e){
    var z=e.target.closest("[data-sz]");if(z&&!z.disabled){sel.s=z.getAttribute("data-sz");if(p.ca){var cs=colorsFor()||[];if(!cs.some(function(c){return c[0]===sel.c}))sel.c=""}render();return}
    var co=e.target.closest("[data-co]");if(co&&!co.disabled){sel.c=co.getAttribute("data-co");render();return}
    var q=e.target.closest("[data-q]");if(q){sel.q=Math.max(1,Math.min(20,sel.q+Number(q.getAttribute("data-q"))));$(".qty span",body).textContent=sel.q;link();return}
    var m=missing();
    if(e.target.closest("[data-sadd]")){if(m){toast(m);return}addCart(h,{s:sel.s,c:sel.c,o:sel.o},sel.q);toast("اتضاف للسلة ✓");return}
    if(e.target.closest("[data-snow]")&&m){e.preventDefault();toast(m);return}
    if(e.target.closest("[data-share]")){var url=location.href;try{url=new URL(catUrl(h),location.href).href}catch(_){}
      if(navigator.share){navigator.share({title:p.t,text:p.t+" بـ "+money(curPrice()[0])+" من "+M.store,url:url}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(url).then(function(){toast("اتنسخ اللينك")})}}};
  render();openSheet("sheet");$("#sheet .panel").scrollTop=0;
  if(location.hash!=="#p-"+h)history.replaceState(null,"","#p-"+h)}

function cart(){var body=$("#cart .cartbody");var c=getCart();
  if(!c.length){body.innerHTML='<h2>السلة</h2><p class="cartempty">السلة فاضية. اختار منتج ودوس "أضف للسلة".</p>';openSheet("cart");return}
  var tot=c.reduce(function(s,it){return s+unit(it)*it.q},0);var info=getInfo();
  body.innerHTML='<h2>السلة ('+c.reduce(function(s,x){return s+x.q},0)+')</h2>'+c.map(function(it,i){if(it.b){return '<div class="citem"><span class="bph"></span><div><b>باكيج '+esc(it.t)+'</b><small>'+(it.items||[]).length+' قطعة<br>'+money(it.p)+'</small><br><button type="button" class="rm" data-rm="'+i+'">شيل من السلة</button></div><div class="qty"><button type="button" data-cq="'+i+'" data-d="-1" aria-label="أقل">−</button><span>'+it.q+'</span><button type="button" data-cq="'+i+'" data-d="1" aria-label="أكتر">+</button></div></div>'}var p=P[it.h];return '<div class="citem">'+imgTag(p,64)+'<div><b>'+esc(p.t)+'</b><small>'+(optText(it)?esc(optText(it))+'<br>':'')+money(unit(it))+'</small><br><button type="button" class="rm" data-rm="'+i+'">شيل من السلة</button></div><div class="qty"><button type="button" data-cq="'+i+'" data-d="-1" aria-label="أقل">−</button><span>'+it.q+'</span><button type="button" data-cq="'+i+'" data-d="1" aria-label="أكتر">+</button></div></div>'}).join("")+
   '<div class="total"><span>الإجمالي بعد الخصم</span><span>'+money(tot)+'</span></div>'+
   '<label class="fld"><span>الاسم</span><input name="n" autocomplete="name" value="'+esc(info.n||"")+'"></label>'+
   '<label class="fld"><span>رقم الموبايل</span><input name="ph" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(info.ph||"")+'"></label>'+
   '<label class="fld"><span>العنوان أو مكان الاستلام</span><input name="a" autocomplete="street-address" value="'+esc(info.a||"")+'"></label>'+
   '<label class="fld"><span>ملاحظات (اختياري)</span><input name="x" value="'+esc(info.x||"")+'"></label>'+
   '<a class="btn wa big" data-send target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg> ابعت الطلب على واتساب</a>'+
   '<div class="row"><button type="button" class="btn ghost" data-clear>فضّي السلة</button><button type="button" class="btn ghost" data-close>كمّل تسوق</button></div>'+
   '<p class="small" style="margin:10px 0 0">الدفع عند الاستلام. بنأكد معاك التوفر والمقاس والميعاد على واتساب.</p>';
  function link(){var inf={};$$(".fld input",body).forEach(function(i){inf[i.name]=i.value.trim()});try{localStorage.setItem(INFO,JSON.stringify(inf))}catch(e){}$("[data-send]",body).href=waUrl(orderMsg(c,inf))}
  link();body.oninput=link;
  body.onclick=function(e){var r=e.target.closest("[data-rm]");if(r){var cc=getCart();cc.splice(Number(r.getAttribute("data-rm")),1);setCart(cc);cart();return}
    var q=e.target.closest("[data-cq]");if(q){var cc2=getCart(),i=Number(q.getAttribute("data-cq"));cc2[i].q=Math.max(1,Math.min(20,cc2[i].q+Number(q.getAttribute("data-d"))));setCart(cc2);cart();return}
    if(e.target.closest("[data-clear]")){setCart([]);cart();return}};
  if($("#cart").hidden)openSheet("cart")}

/* ---------- search ---------- */
function norm(s){return String(s).toLowerCase().replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[ضظ]/g,"ظ").replace(/\s+/g," ").trim()}
function doSearch(q){var out=$("#search .sres");q=norm(q);if(!q){out.innerHTML="";return}
  var terms=q.split(" ");
  var res=Object.keys(P).filter(function(h){var p=P[h],t=norm(p.t+" "+p.k+" "+(M.cats[p.c]||""));return terms.every(function(x){return t.indexOf(x)>=0})}).sort(function(a,b){return P[b].st-P[a].st}).slice(0,50);
  out.innerHTML=res.length?res.map(function(h){var p=P[h];return '<a href="'+esc(catUrl(h))+'" data-go="'+esc(h)+'">'+imgTag(p,52)+'<span><b>'+esc(p.t)+'</b><small>'+esc(M.cats[p.c]||"")+" · كود "+esc(p.k)+(p.st>0?"":" · غير متوفر")+'</small></span><em>'+money(p.from||p.d)+'</em></a>'}).join(""):'<p class="cartempty">مفيش نتايج. جرّب كلمة تانية أو كلمنا على واتساب.</p>'}
document.addEventListener("input",function(e){if(e.target.closest("#search input"))doSearch(e.target.value)});

/* ---------- page wiring ---------- */
document.addEventListener("click",function(e){
  if(e.target.closest("[data-search-open]")){openSheet("search");return}
  if(e.target.closest("[data-cart-open]")){if(!$("#sheet").hidden)closeSheet($("#sheet"));cart();return}
  var go=e.target.closest("[data-go]");if(go){var h=go.getAttribute("data-go");var here=document.getElementById("p-"+h);closeSheet($("#search"));if(here){e.preventDefault();product(h)}return}
  var card=e.target.closest(".card");if(!card)return;var h2=card.getAttribute("data-h");
  if(e.target.closest("[data-open]")){product(h2);return}
  if(e.target.closest("[data-add]")){addCart(h2,{},1);var b=e.target.closest("[data-add]");b.classList.add("done");b.textContent="اتضاف ✓";toast("اتضاف للسلة ✓");setTimeout(function(){b.classList.remove("done");b.textContent="أضف للسلة"},1400);return}});

var list=$("[data-list]");
if(list){var filt="all",sortv="";var orig=$$(".card",list);
  function apply(){var shown=0;var cards=orig.slice();if(sortv){cards.sort(function(a,b){var x=Number(a.dataset.p),y=Number(b.dataset.p);return sortv==="asc"?x-y:y-x})}
    cards.forEach(function(c){list.appendChild(c);var ok=filt==="all"||c.dataset.s==="1";c.classList.toggle("hide",!ok);if(ok)shown++});
    var em=$(".empty");if(em)em.hidden=shown>0}
  $$("[data-filter]").forEach(function(b){b.addEventListener("click",function(){filt=b.getAttribute("data-filter");$$("[data-filter]").forEach(function(x){x.classList.toggle("on",x===b)});apply()})});
  var so=$("[data-sort]");if(so)so.addEventListener("change",function(){sortv=so.value;apply()})}

function fromHash(){var m=/^#p-(.+)$/.exec(location.hash);if(m&&P[m[1]]){var el=document.getElementById("p-"+m[1]);if(el){el.scrollIntoView({block:"center"});el.classList.add("flash");setTimeout(function(){el.classList.remove("flash")},1600)}product(m[1])}}
window.addEventListener("hashchange",fromHash);
window.AQcart={toast:toast,openSheet:openSheet,add:function(it){var c=getCart();c.push(it);setCart(c)},waOne:function(it){return waUrl(orderMsg([it],getInfo()))}};
updCount();fromHash();
})();
