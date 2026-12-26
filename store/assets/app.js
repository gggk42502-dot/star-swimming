(function(){
"use strict";
var MW=window.MW||{p:{},m:{}},P=MW.p,M=MW.m;
var ROOT=document.body.getAttribute("data-root")||"";
var $=function(s,el){return (el||document).querySelector(s)};
var $$=function(s,el){return Array.prototype.slice.call((el||document).querySelectorAll(s))};
var money=function(n){return "EGP "+Number(n).toLocaleString("en-US")};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
function img(u,w){if(!u)return ROOT+"assets/logo.png";if(u.indexOf("LOCAL:")===0)return ROOT+"assets/img/"+u.slice(6);return u+"?width="+w}
function catUrl(h){var p=P[h];if(!p)return ROOT;var slug=(M.lensParts||[]).indexOf(h)>=0?"goggles":M.cats[p.c];return ROOT+slug+"/#p-"+h}
function isSet(h){return h===M.lensSet}
function isColor(h){return (M.colorOpts||[]).indexOf(h)>=0}
function isLens(h){return (M.lensParts||[]).indexOf(h)>=0&&h!=="streamline-kit"}
function needsOpt(h){var p=P[h];return isSet(h)||(p&&p.opts&&p.opts.length>0)}
function avail(h,opt){var p=P[h];if(!p)return false;
  if(isSet(h)){if(!opt)return p.st>0;var m=/R:(.*)\|L:(.*)/.exec(opt);return !!m&&m[1].split(" ")[0]===M.held&&m[2].split(" ")[0]===M.held&&p.st>0}
  if(isLens(h)&&opt)return opt.split(" ")[0]===M.held&&p.st>0;
  return p.st>0}
function optHtml(h,opt){if(!opt)return "";var b=function(v){return '<bdi dir="ltr">'+esc(v)+'</bdi>'};if(isSet(h)){var m=/R:(.*)\|L:(.*)/.exec(opt);return m?"عين يمين "+b(m[1])+" · عين شمال "+b(m[2]):esc(opt)}
  if(isLens(h))return "كود العدسة "+b(opt);return (isColor(h)?"اللون ":"المقاس ")+b(opt)}
function optLabel(h,opt){if(!opt)return "";if(isSet(h)){var m=/R:(.*)\|L:(.*)/.exec(opt);return m?"عين يمين "+m[1]+" · عين شمال "+m[2]:opt}
  if(isLens(h))return "كود العدسة "+opt;return (isColor(h)?"اللون ":"المقاس ")+opt}

/* ---------- cart ---------- */
var KEY="shawky-cart",INFO="shawky-info";
function getCart(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}}
function setCart(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}updCount()}
function addCart(h,opt,q){var c=getCart();for(var i=0;i<c.length;i++){if(c[i].h===h&&c[i].o===(opt||"")){c[i].q+=q||1;setCart(c);return}}c.push({h:h,o:opt||"",q:q||1});setCart(c)}
function updCount(){var n=getCart().reduce(function(s,x){return s+x.q},0);$$(".count").forEach(function(el){el.textContent=n;el.hidden=n===0})}
function toast(t){var el=$(".toast");if(!el)return;el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){el.hidden=true},1800)}
function waUrl(msg){return "https://wa.me/"+M.phone+"?text="+encodeURIComponent(msg)}
function itemMsg(it,i){var p=P[it.h];var lines=[(i+1)+") "+p.t+" × "+it.q+" = "+money(p.d*it.q)];if(it.o)lines.push("   "+optLabel(it.h,it.o));
  lines.push("   "+(avail(it.h,it.o)?"متوفر للاستلام في نفس اليوم":"بيتطلب من المورد، خلال 3 أيام"));return lines.join("\n")}
function orderMsg(items,info){info=info||{};var tot=items.reduce(function(s,it){return s+P[it.h].d*it.q},0);
  var L=["طلب جديد من متجر "+M.store,""];items.forEach(function(it,i){L.push(itemMsg(it,i))});
  L.push("","الإجمالي: "+money(tot),"","الاسم: "+(info.n||""),"الموبايل: "+(info.ph||""),"العنوان: "+(info.a||""));
  if(info.x)L.push("ملاحظات: "+info.x);L.push("الدفع عند الاستلام");return L.join("\n")}

/* ---------- sheets ---------- */
var lastFocus=null;
function openSheet(id){var s=document.getElementById(id);if(!s)return;lastFocus=document.activeElement;s.hidden=false;document.documentElement.style.overflow="hidden";var f=$("input,button.x",s);if(f)setTimeout(function(){f.focus()},30)}
function closeSheet(s){s.hidden=true;if(!$(".sheet:not([hidden])"))document.documentElement.style.overflow="";if(s.id==="sheet"&&/^#p-/.test(location.hash))history.replaceState(null,"",location.pathname+location.search);if(lastFocus&&lastFocus.focus)lastFocus.focus()}
document.addEventListener("click",function(e){var c=e.target.closest("[data-close]");if(c){closeSheet(c.closest(".sheet"))}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){var s=$$(".sheet:not([hidden])").pop();if(s)closeSheet(s)}});

var specsLoading=null;
function loadSpecs(){if(window.MWS)return Promise.resolve();if(specsLoading)return specsLoading;specsLoading=new Promise(function(res){var sc=document.createElement("script");sc.src=ROOT+"assets/specs.js?v1";sc.onload=res;sc.onerror=res;document.head.appendChild(sc)});return specsLoading}

function product(h){var p=P[h];if(!p)return;var body=$("#sheet .sheetbody");var sel={o:"",r:"",l:"",q:1};
  var gal=(p.img.length?p.img:[""]).map(function(u,i){return '<img src="'+esc(img(u,800))+'" alt="'+esc(p.t)+'" width="420" height="420"'+(i?' loading="lazy"':'')+'>'}).join("");
  var opts="";
  if(isSet(h)){var b=function(side){return '<p class="lbl">'+(side==="r"?"عدسة العين اليمين":"عدسة العين الشمال")+'</p><div class="opts" data-side="'+side+'">'+M.codes.map(function(c){return '<button type="button" data-v="'+esc(c)+'">'+esc(c)+'</button>'}).join("")+'</div>'};opts=b("r")+b("l")}
  else if(p.opts&&p.opts.length){opts='<p class="lbl">'+(isLens(h)?"اختار كود العدسة":isColor(h)?"اختار اللون":"اختار المقاس")+'</p><div class="opts" data-side="o">'+p.opts.map(function(c){return '<button type="button" data-v="'+esc(c)+'">'+esc(c)+'</button>'}).join("")+'</div>'}
  var off=Math.round((p.o-p.d)*100/p.o);
  body.innerHTML='<div class="gal">'+gal+'</div><h2 id="sheet-title">'+esc(p.t)+'</h2>'+(p.sz?'<p class="sz">المقاسات: '+esc(p.sz)+'</p>':'')+
   '<div class="price"><b>'+money(p.d)+'</b><s>'+money(p.o)+'</s><span class="off" style="position:static">-'+off+'%</span></div>'+
   '<p class="avl"></p>'+opts+
   '<p class="lbl">الكمية</p><div class="qty"><button type="button" data-q="-1" aria-label="أقل">−</button><span>1</span><button type="button" data-q="1" aria-label="أكتر">+</button></div>'+
   '<div class="row"><button type="button" class="btn add big" data-sadd>أضف للسلة</button><a class="btn wa big" data-snow target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg> اطلب دلوقتي</a></div>'+
   '<div class="row"><button type="button" class="btn ghost" data-share>شارك المنتج</button><button type="button" class="btn ghost" data-cart-open>افتح السلة</button></div>'+
   '<div class="specs"><p class="lbl" style="margin-top:0">المواصفات</p><div class="spectext">بيحمّل...</div></div>';
  function optVal(){if(isSet(h))return sel.r&&sel.l?"R:"+sel.r+"|L:"+sel.l:"";return sel.o}
  function ready(){return !needsOpt(h)||!!optVal()}
  function refresh(){var v=optVal();var a=avail(h,v);var el=$(".avl",body);
    if(isSet(h)&&!v)el.innerHTML='<span class="badge ok">عدسة -5 متوفرة الآن، وباقي الدرجات خلال 3 أيام</span>';
    else if(isLens(h)&&!v)el.innerHTML='<span class="badge ok">كود -0.5 متوفر الآن، وباقي الأكواد خلال 3 أيام</span>';
    else el.innerHTML=a?'<span class="badge ok">متوفر الآن للاستلام في نفس اليوم</span>':'<span class="badge wait">بيوصل خلال 3 أيام بعد تأكيد الطلب</span>';
    var now=$("[data-snow]",body);now.href=ready()?waUrl(orderMsg([{h:h,o:v,q:sel.q}],getInfo())):"#";now.setAttribute("aria-disabled",ready()?"false":"true");
    $(".qty span",body).textContent=sel.q}
  body.onclick=function(e){var b=e.target.closest(".opts button");if(b){var side=b.parentNode.getAttribute("data-side");sel[side]=b.getAttribute("data-v");$$("button",b.parentNode).forEach(function(x){x.classList.toggle("on",x===b)});refresh();return}
    var q=e.target.closest("[data-q]");if(q){sel.q=Math.max(1,Math.min(20,sel.q+Number(q.getAttribute("data-q"))));refresh();return}
    if(e.target.closest("[data-sadd]")){if(!ready()){toast(isSet(h)?"اختار درجة العينين الأول":isColor(h)?"اختار اللون الأول":"اختار المقاس الأول");return}addCart(h,optVal(),sel.q);toast("اتضاف للسلة ✓");return}
    if(e.target.closest("[data-snow]")&&!ready()){e.preventDefault();toast(isSet(h)?"اختار درجة العينين الأول":"اختار المقاس الأول");return}
    if(e.target.closest("[data-share]")){var url=location.origin+location.pathname.replace(/[^/]*$/,"")+"#p-"+h;var u=catUrl(h);try{url=new URL(u,location.href).href}catch(_){}
      if(navigator.share){navigator.share({title:p.t,text:p.t+" بـ "+money(p.d)+" من "+M.store,url:url}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(url).then(function(){toast("اتنسخ اللينك")})}}};
  refresh();openSheet("sheet");$("#sheet .panel").scrollTop=0;
  if(location.hash!=="#p-"+h)history.replaceState(null,"","#p-"+h);
  loadSpecs().then(function(){var st=$(".spectext",body);if(!st)return;var s=window.MWS&&p.s!=null?window.MWS[p.s]:null;
    if(!s){st.textContent="كلمنا على واتساب ونبعتلك كل تفاصيل المنتج.";return}
    st.innerHTML='<p>'+esc(s[0])+'</p>'+(s.length>1?'<ul>'+s.slice(1).map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul>':'')})}

function getInfo(){try{return JSON.parse(localStorage.getItem(INFO))||{}}catch(e){return {}}}
function cart(){var body=$("#cart .cartbody");var c=getCart().filter(function(it){return P[it.h]});
  if(!c.length){body.innerHTML='<h2>السلة</h2><p class="cartempty">السلة فاضية. اختار منتج ودوس "أضف للسلة".</p>';openSheet("cart");return}
  var tot=c.reduce(function(s,it){return s+P[it.h].d*it.q},0);var info=getInfo();
  body.innerHTML='<h2>السلة ('+c.reduce(function(s,x){return s+x.q},0)+')</h2>'+c.map(function(it,i){var p=P[it.h];return '<div class="citem"><img src="'+esc(img(p.img[0],160))+'" alt="" width="64" height="64"><div><b>'+esc(p.t)+'</b><small>'+optHtml(it.h,it.o)+(it.o?'<br>':'')+money(p.d)+'</small><br><button type="button" class="rm" data-rm="'+i+'">شيل من السلة</button></div><div class="qty"><button type="button" data-cq="'+i+'" data-d="-1" aria-label="أقل">−</button><span>'+it.q+'</span><button type="button" data-cq="'+i+'" data-d="1" aria-label="أكتر">+</button></div></div>'}).join("")+
   '<div class="total"><span>الإجمالي</span><span>'+money(tot)+'</span></div>'+
   '<label class="fld"><span>الاسم</span><input name="n" autocomplete="name" value="'+esc(info.n||"")+'"></label>'+
   '<label class="fld"><span>رقم الموبايل</span><input name="ph" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(info.ph||"")+'"></label>'+
   '<label class="fld"><span>العنوان أو مكان الاستلام</span><input name="a" autocomplete="street-address" value="'+esc(info.a||"")+'"></label>'+
   '<label class="fld"><span>ملاحظات (اختياري)</span><input name="x" value="'+esc(info.x||"")+'"></label>'+
   '<a class="btn wa big" data-send target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg> ابعت الطلب على واتساب</a>'+
   '<div class="row"><button type="button" class="btn ghost" data-clear>فضّي السلة</button><button type="button" class="btn ghost" data-close>كمّل تسوق</button></div>'+
   '<p class="small" style="margin:10px 0 0">الدفع عند الاستلام. بنأكد معاك التوفر والميعاد على واتساب.</p>';
  function link(){var inf={};$$(".fld input",body).forEach(function(i){inf[i.name]=i.value.trim()});try{localStorage.setItem(INFO,JSON.stringify(inf))}catch(e){}$("[data-send]",body).href=waUrl(orderMsg(c,inf))}
  link();body.oninput=link;
  body.onclick=function(e){var r=e.target.closest("[data-rm]");if(r){var cc=getCart();cc.splice(Number(r.getAttribute("data-rm")),1);setCart(cc);cart();return}
    var q=e.target.closest("[data-cq]");if(q){var cc2=getCart(),i=Number(q.getAttribute("data-cq"));cc2[i].q=Math.max(1,Math.min(20,cc2[i].q+Number(q.getAttribute("data-d"))));setCart(cc2);cart();return}
    if(e.target.closest("[data-clear]")){setCart([]);cart();return}};
  if($("#cart").hidden)openSheet("cart")}

/* ---------- search ---------- */
var CATN={"goggles":"نظارات","swim-caps":"كابات","training-equipment":"أدوات تدريب","men":"مايوهات أولادي","women":"مايوهات بناتي"};
var SYN=[["نظار","goggle"],["بونيه","cap"],["كاب","cap"],["طاقي","cap"],["مايوه","kneeskin jammer short"],["جامر","jammer"],["شورت","short"],["سنوركل","snorkel"],["بادل","paddle"],["زعانف","fins"],["ساعة","stopwatch"],["عدس","streamline lens"],["نظر","prescription streamline"],["مراي","mirror"],["قوس","rainbow"],["اطفال","junior big hq"],["جونيور","junior"],["كور","wp"]];
function doSearch(q){var out=$("#search .sres");q=q.trim().toLowerCase();if(!q){out.innerHTML="";return}
  var terms=[q];SYN.forEach(function(s){if(q.indexOf(s[0])>=0)terms=terms.concat(s[1].split(" "))});
  var res=Object.keys(P).filter(function(h){var p=P[h],t=(p.t+" "+h+" "+(CATN[p.c]||"")).toLowerCase();return terms.some(function(x){return t.indexOf(x)>=0})}).slice(0,40);
  out.innerHTML=res.length?res.map(function(h){var p=P[h];return '<a href="'+esc(catUrl(h))+'" data-go="'+esc(h)+'"><img src="'+esc(img(p.img[0],120))+'" alt="" width="52" height="52" loading="lazy"><span><b>'+esc(p.t)+'</b><small>'+esc(CATN[p.c]||"")+(p.st>0?" · متوفر الآن":"")+'</small></span><em>'+money(p.d)+'</em></a>'}).join(""):'<p class="cartempty">مفيش نتايج. جرّب كلمة تانية أو كلمنا على واتساب.</p>'}
document.addEventListener("input",function(e){if(e.target.closest("#search input"))doSearch(e.target.value)});


/* ---------- photo & barcode search ---------- */
var STOP={"big":1,"hq":1,"mw":1,"madwave":1,"mad":1,"wave":1,"the":1,"copy":1,"goggles":1,"goggle":1,"men":1,"women":1,"boys":1,"girls":1};
function toks(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(Boolean)}
function matchText(text){var have={};toks(text).forEach(function(t){have[t]=1;if(t.length>5)for(var i=4;i<t.length;i++)have[t.slice(0,i)]=have[t.slice(0,i)]||2});
  var res=[];Object.keys(P).forEach(function(h){var tt=toks(P[h].t).filter(function(x){return !STOP[x]});if(!tt.length)return;
    var sc=0,fam=have[tt[0]]===1;tt.forEach(function(x){if(have[x]===1)sc+=Math.max(2,x.length)});var COL={"black":1,"white":1,"blue":1,"azure":1,"red":1,"green":1,"yellow":1,"orange":1,"pink":1,"violet":1,"purple":1,"grey":1,"gray":1,"silver":1,"navy":1,"turquoise":1,"beige":1,"lime":1,"multicolor":1,"multi":1,"color":1,"transparent":1,"gold":1,"maroon":1,"1":1,"2":1};tt.forEach(function(x){if(have[x]!==1&&!COL[x]&&x!=="mirror"&&x!=="rainbow")sc-=4});["mirror","rainbow"].forEach(function(v){var hp=tt.indexOf(v)>=0,ht=have[v]===1;if(hp!==ht)sc-=6});var hits=tt.filter(function(x){return have[x]===1}).length;if(fam&&sc>=4&&(hits>=2||tt[0].length>=4&&tt.filter(function(x){return !COL[x]}).length===1))res.push([h,sc])});
  if(!res.length)return [];var mx=Math.max.apply(null,res.map(function(r){return r[1]}));
  return res.filter(function(r){return r[1]>=mx*0.75}).sort(function(a,b){return b[1]-a[1]}).slice(0,12).map(function(r){return r[0]})}
function showMatches(list,note){var out=$("#search .sres");
  out.innerHTML='<p class="scannote">'+esc(note)+'</p>'+list.map(function(h){var p=P[h];return '<a href="'+esc(catUrl(h))+'" data-go="'+esc(h)+'"><img src="'+esc(img(p.img[0],120))+'" alt="" width="52" height="52" loading="lazy"><span><b>'+esc(p.t)+'</b><small>'+esc(CATN[p.c]||"")+(p.st>0?" · متوفر الآن":"")+'</small></span><em>'+money(p.d)+'</em></a>'}).join("")}
function scanNote(t){$("#search .sres").innerHTML='<p class="scannote">'+esc(t)+'</p>'}
var tessLoading=null;
function loadTess(){if(window.Tesseract)return Promise.resolve();if(tessLoading)return tessLoading;
  tessLoading=new Promise(function(res,rej){var sc=document.createElement("script");sc.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";sc.onload=res;sc.onerror=function(){tessLoading=null;rej()};document.head.appendChild(sc)});return tessLoading}
function shrink(file){return new Promise(function(res){var u=URL.createObjectURL(file);var im=new Image();im.onload=function(){var k=Math.min(1,1600/Math.max(im.width,im.height));var c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c)};im.onerror=function(){URL.revokeObjectURL(u);res(null)};im.src=u})}
function readBarcode(cv){if(!("BarcodeDetector" in window)||!cv)return Promise.resolve(null);
  try{var d=new window.BarcodeDetector();return d.detect(cv).then(function(r){return r&&r.length?r[0].rawValue:null}).catch(function(){return null})}catch(e){return Promise.resolve(null)}}
function scanFile(file){if(!file)return;scanNote("بقرا الصورة، استنى ثواني...");var code=null;
  shrink(file).then(function(cv){return readBarcode(cv).then(function(c){code=c?String(c).replace(/\D/g,""):null;
    if(code&&M.bc&&M.bc[code]&&P[M.bc[code]]){showMatches([M.bc[code]],"لقيت المنتج من الباركود:");return "done"}
    scanNote((code?"قريت الباركود "+code+" بس لسه مش متسجل عندنا. ":"")+"بقرا الكلام اللي في الصورة...");
    return loadTess().then(function(){return window.Tesseract.recognize(cv||file,"eng")})})})
  .then(function(r){if(r==="done")return;var text=r&&r.data?r.data.text:"";var list=matchText(text);
    if(list.length)showMatches(list,"دي المنتجات اللي طلعت من الصورة:");
    else scanNote("مالقيتش منتج من الصورة. جرّب تصوّر اسم الموديل مكتوب واضح (زي TURBO RACER أو X-LOOK) أو اكتب الاسم في البحث.")})
  .catch(function(){scanNote("مقدرتش أقرا الصورة دلوقتي. اتأكد إن النت شغال وجرّب تاني، أو اكتب اسم المنتج.")})}
document.addEventListener("click",function(e){if(e.target.closest("[data-scan]")){var f=$("[data-scanfile]");if(f){f.value="";f.click()}}});
document.addEventListener("change",function(e){if(e.target.matches&&e.target.matches("[data-scanfile]"))scanFile(e.target.files&&e.target.files[0])});

/* ---------- page wiring ---------- */
document.addEventListener("click",function(e){
  if(e.target.closest("[data-search-open]")){openSheet("search");return}
  if(e.target.closest("[data-cart-open]")){if(!$("#sheet").hidden)closeSheet($("#sheet"));cart();return}
  var go=e.target.closest("[data-go]");if(go){var h=go.getAttribute("data-go");var here=document.getElementById("p-"+h);closeSheet($("#search"));if(here){e.preventDefault();product(h)}return}
  var card=e.target.closest(".card");if(!card)return;var h2=card.getAttribute("data-h");
  if(e.target.closest("[data-open]")){product(h2);return}
  if(e.target.closest("[data-add]")){if(needsOpt(h2)){product(h2);toast(isSet(h2)?"اختار درجة العينين":"اختار المقاس");return}addCart(h2,"",1);var b=e.target.closest("[data-add]");b.classList.add("done");b.textContent="اتضاف ✓";setTimeout(function(){b.classList.remove("done");b.textContent="أضف للسلة"},1400);return}
  if(e.target.closest("[data-wa]")&&needsOpt(h2)){e.preventDefault();product(h2);toast(isSet(h2)?"اختار درجة العينين":"اختار المقاس");return}});

var list=$("[data-list]");
if(list){var filt="all",sortv="";var orig=$$(".card",list);
  function apply(){var shown=0;var cards=orig.slice();if(sortv){cards.sort(function(a,b){var x=Number(a.dataset.p),y=Number(b.dataset.p);return sortv==="asc"?x-y:y-x})}
    cards.forEach(function(c){list.appendChild(c);var ok=filt==="all"||(filt==="now"?c.dataset.s==="1":c.dataset.s==="0");c.classList.toggle("hide",!ok);if(ok)shown++});
    var em=$(".empty");if(em)em.hidden=shown>0}
  $$("[data-filter]").forEach(function(b){b.addEventListener("click",function(){filt=b.getAttribute("data-filter");$$("[data-filter]").forEach(function(x){x.classList.toggle("on",x===b)});apply()})});
  var so=$("[data-sort]");if(so)so.addEventListener("change",function(){sortv=so.value;apply()});
  var qp=new URLSearchParams(location.search).get("f");if(qp==="now"){var fb=$('[data-filter="now"]');if(fb)fb.click()}}

function fromHash(){var m=/^#p-(.+)$/.exec(location.hash);if(m&&P[m[1]]){var el=document.getElementById("p-"+m[1]);if(el){el.scrollIntoView({block:"center"});el.classList.add("flash");setTimeout(function(){el.classList.remove("flash")},1600)}product(m[1])}}
window.addEventListener("hashchange",fromHash);
updCount();fromHash();
if("serviceWorker" in navigator&&location.protocol==="https:"){window.addEventListener("load",function(){navigator.serviceWorker.register(ROOT+"sw.js").catch(function(){})})}
})();
