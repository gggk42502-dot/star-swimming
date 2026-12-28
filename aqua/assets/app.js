(function(){
"use strict";
var AQ=window.AQ||{p:{},m:{}},P=AQ.p,M=AQ.m;
var ROOT=document.body.getAttribute("data-root")||"";
var $=function(s,el){return (el||document).querySelector(s)};
var $$=function(s,el){return Array.prototype.slice.call((el||document).querySelectorAll(s))};
var money=function(n){return "EGP "+Number(n).toLocaleString("en-US")};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
function imgTag(p,w,cls){return '<img src="'+esc(p.th)+'" data-full="'+esc(p.img)+'" onerror="if(this.src!==this.dataset.full)this.src=this.dataset.full" alt="" width="'+w+'" height="'+w+'" loading="lazy" referrerpolicy="no-referrer"'+(cls?' class="'+cls+'"':'')+'>'}
function catUrl(h){var p=P[h];if(!p)return ROOT;return ROOT+p.c+"/#p-"+h}
function optName(h){var p=P[h];return (p&&M.opt[p.c])||"المقاس أو اللون"}

/* ---------- cart ---------- */
var KEY="shawky-aqua-cart",INFO="shawky-info";
function getCart(){try{return (JSON.parse(localStorage.getItem(KEY))||[]).filter(function(it){return P[it.h]&&P[it.h].st>0})}catch(e){return []}}
function setCart(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}updCount()}
function addCart(h,opt,q){var c=getCart();opt=(opt||"").trim();for(var i=0;i<c.length;i++){if(c[i].h===h&&c[i].o===opt){c[i].q+=q||1;setCart(c);return}}c.push({h:h,o:opt,q:q||1});setCart(c)}
function updCount(){var n=getCart().reduce(function(s,x){return s+x.q},0);$$(".count").forEach(function(el){el.textContent=n;el.hidden=n===0})}
function toast(t){var el=$(".toast");if(!el)return;el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){el.hidden=true},1800)}
function waUrl(msg){return "https://wa.me/"+M.phone+"?text="+encodeURIComponent(msg)}
function itemMsg(it,i){var p=P[it.h];var L=[(i+1)+") "+p.t+" (كود "+p.k+") × "+it.q+" = "+money(p.d*it.q)];L.push("   "+optName(it.h)+": "+(it.o||"هحدده على واتساب"));return L.join("\n")}
function orderMsg(items,info){info=info||{};var tot=items.reduce(function(s,it){return s+P[it.h].d*it.q},0);
  var L=["طلب جديد من متجر "+M.store,""];items.forEach(function(it,i){L.push(itemMsg(it,i))});
  L.push("","الإجمالي: "+money(tot)+" (بعد خصم 5%)","","الاسم: "+(info.n||""),"الموبايل: "+(info.ph||""),"العنوان: "+(info.a||""));
  if(info.x)L.push("ملاحظات: "+info.x);L.push("الدفع عند الاستلام");return L.join("\n")}
function getInfo(){try{return JSON.parse(localStorage.getItem(INFO))||{}}catch(e){return {}}}

/* ---------- sheets ---------- */
var lastFocus=null;
function openSheet(id){var s=document.getElementById(id);if(!s)return;lastFocus=document.activeElement;s.hidden=false;document.documentElement.style.overflow="hidden";var f=$("input[type=search],button.x",s);if(f)setTimeout(function(){f.focus()},30)}
function closeSheet(s){s.hidden=true;if(!$(".sheet:not([hidden])"))document.documentElement.style.overflow="";if(s.id==="sheet"&&/^#p-/.test(location.hash))history.replaceState(null,"",location.pathname+location.search);if(lastFocus&&lastFocus.focus)lastFocus.focus()}
document.addEventListener("click",function(e){var c=e.target.closest("[data-close]");if(c){closeSheet(c.closest(".sheet"))}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){var s=$$(".sheet:not([hidden])").pop();if(s)closeSheet(s)}});

function stockText(p){if(!p.st)return '<span class="badge wait">غير متوفر حاليًا</span>';if(p.left)return '<span class="badge ok">متوفر · باقي '+p.left+'</span>';return '<span class="badge ok">متوفر</span>'}

function product(h){var p=P[h];if(!p)return;var body=$("#sheet .sheetbody");var sel={o:"",q:1};
  var on=p.st>0;
  body.innerHTML='<div class="gal"><img referrerpolicy="no-referrer" src="'+esc(p.img)+'" alt="'+esc(p.t)+'" width="420" height="420"></div><h2 id="sheet-title">'+esc(p.t)+'</h2><p class="sz">كود المنتج: <bdi dir="ltr">'+esc(p.k)+'</bdi></p>'+
   '<div class="price"><b>'+money(p.d)+'</b><s>'+money(p.o)+'</s><span class="off" style="position:static">-5%</span></div>'+
   '<p class="avl">'+stockText(p)+'</p>'+
   (on?('<label class="fld"><span>'+esc(optName(h))+' (اختياري، أو حدده على واتساب)</span><input data-opt placeholder="مثال: '+(optName(h)==="اللون"?"أزرق":optName(h)==="المقاس"?"10":"أسود أو مقاس M")+'"></label>'+
   '<p class="lbl">الكمية</p><div class="qty"><button type="button" data-q="-1" aria-label="أقل">−</button><span>1</span><button type="button" data-q="1" aria-label="أكتر">+</button></div>'+
   '<div class="row"><button type="button" class="btn add big" data-sadd>أضف للسلة</button><a class="btn wa big" data-snow target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg> اطلب دلوقتي</a></div>')
   :('<p class="small">المنتج ده خلصان دلوقتي. ابعتلنا ونقولك هيتوفر امتى.</p><a class="btn wa big" target="_blank" rel="noopener" href="'+esc(waUrl("سلام، عايز أسأل على "+p.t+" (كود "+p.k+") من متجر "+M.store+": هيتوفر امتى؟"))+'"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg> اسأل عليه على واتساب</a>'))+
   '<div class="row"><button type="button" class="btn ghost" data-share>شارك المنتج</button><button type="button" class="btn ghost" data-cart-open>افتح السلة</button></div>';
  function refresh(){if(!on)return;var now=$("[data-snow]",body);now.href=waUrl(orderMsg([{h:h,o:sel.o,q:sel.q}],getInfo()));$(".qty span",body).textContent=sel.q}
  var oi=$("[data-opt]",body);if(oi)oi.oninput=function(){sel.o=oi.value.trim();refresh()};
  body.onclick=function(e){
    var q=e.target.closest("[data-q]");if(q){sel.q=Math.max(1,Math.min(20,sel.q+Number(q.getAttribute("data-q"))));refresh();return}
    if(e.target.closest("[data-sadd]")){addCart(h,sel.o,sel.q);toast("اتضاف للسلة ✓");return}
    if(e.target.closest("[data-share]")){var url=location.href;try{url=new URL(catUrl(h),location.href).href}catch(_){}
      if(navigator.share){navigator.share({title:p.t,text:p.t+" بـ "+money(p.d)+" من "+M.store,url:url}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(url).then(function(){toast("اتنسخ اللينك")})}}};
  refresh();openSheet("sheet");$("#sheet .panel").scrollTop=0;
  if(location.hash!=="#p-"+h)history.replaceState(null,"","#p-"+h)}

function cart(){var body=$("#cart .cartbody");var c=getCart();
  if(!c.length){body.innerHTML='<h2>السلة</h2><p class="cartempty">السلة فاضية. اختار منتج ودوس "أضف للسلة".</p>';openSheet("cart");return}
  var tot=c.reduce(function(s,it){return s+P[it.h].d*it.q},0);var info=getInfo();
  body.innerHTML='<h2>السلة ('+c.reduce(function(s,x){return s+x.q},0)+')</h2>'+c.map(function(it,i){var p=P[it.h];return '<div class="citem">'+imgTag(p,64)+'<div><b>'+esc(p.t)+'</b><small>'+(it.o?esc(optName(it.h))+": "+esc(it.o)+'<br>':'')+money(p.d)+'</small><br><button type="button" class="rm" data-rm="'+i+'">شيل من السلة</button></div><div class="qty"><button type="button" data-cq="'+i+'" data-d="-1" aria-label="أقل">−</button><span>'+it.q+'</span><button type="button" data-cq="'+i+'" data-d="1" aria-label="أكتر">+</button></div></div>'}).join("")+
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
  out.innerHTML=res.length?res.map(function(h){var p=P[h];return '<a href="'+esc(catUrl(h))+'" data-go="'+esc(h)+'">'+imgTag(p,52)+'<span><b>'+esc(p.t)+'</b><small>'+esc(M.cats[p.c]||"")+" · كود "+esc(p.k)+(p.st>0?"":" · غير متوفر")+'</small></span><em>'+money(p.d)+'</em></a>'}).join(""):'<p class="cartempty">مفيش نتايج. جرّب كلمة تانية أو كلمنا على واتساب.</p>'}
document.addEventListener("input",function(e){if(e.target.closest("#search input"))doSearch(e.target.value)});

/* ---------- page wiring ---------- */
document.addEventListener("click",function(e){
  if(e.target.closest("[data-search-open]")){openSheet("search");return}
  if(e.target.closest("[data-cart-open]")){if(!$("#sheet").hidden)closeSheet($("#sheet"));cart();return}
  var go=e.target.closest("[data-go]");if(go){var h=go.getAttribute("data-go");var here=document.getElementById("p-"+h);closeSheet($("#search"));if(here){e.preventDefault();product(h)}return}
  var card=e.target.closest(".card");if(!card)return;var h2=card.getAttribute("data-h");
  if(e.target.closest("[data-open]")){product(h2);return}
  if(e.target.closest("[data-add]")){addCart(h2,"",1);var b=e.target.closest("[data-add]");b.classList.add("done");b.textContent="اتضاف ✓";toast("اتضاف للسلة، وتقدر تكتب "+optName(h2)+" في الملاحظات");setTimeout(function(){b.classList.remove("done");b.textContent="أضف للسلة"},1400);return}});

var list=$("[data-list]");
if(list){var filt="all",sortv="";var orig=$$(".card",list);
  function apply(){var shown=0;var cards=orig.slice();if(sortv){cards.sort(function(a,b){var x=Number(a.dataset.p),y=Number(b.dataset.p);return sortv==="asc"?x-y:y-x})}
    cards.forEach(function(c){list.appendChild(c);var ok=filt==="all"||c.dataset.s==="1";c.classList.toggle("hide",!ok);if(ok)shown++});
    var em=$(".empty");if(em)em.hidden=shown>0}
  $$("[data-filter]").forEach(function(b){b.addEventListener("click",function(){filt=b.getAttribute("data-filter");$$("[data-filter]").forEach(function(x){x.classList.toggle("on",x===b)});apply()})});
  var so=$("[data-sort]");if(so)so.addEventListener("change",function(){sortv=so.value;apply()})}

function fromHash(){var m=/^#p-(.+)$/.exec(location.hash);if(m&&P[m[1]]){var el=document.getElementById("p-"+m[1]);if(el){el.scrollIntoView({block:"center"});el.classList.add("flash");setTimeout(function(){el.classList.remove("flash")},1600)}product(m[1])}}
window.addEventListener("hashchange",fromHash);
updCount();fromHash();
})();
