(function(){
"use strict";
/* Packages (باكيجات): same pieces and rules as Aqua's bundles page.
   Aqua: discount % = pieces + 1 (2 pieces = 3%), price rounded down to 5.
   By Shawky: then 5% off and the owner's rounding (last digit 0-3 down, 4-7 to 5, 8-9 up). */
var AQ=window.AQ||{p:{},m:{}},P=AQ.p,M=AQ.m,B=M.bundles||{list:[],slots:{}};
var $=function(s,el){return (el||document).querySelector(s)};
var money=function(n){return "EGP "+Number(n).toLocaleString("en-US")};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
function pct(n){return n>=2?Math.min(n+1,14):0}
function ours(r){r=Math.floor(r*0.95+0.5);var u=r%10;return r-u+(u<=3?0:u<=7?5:10)}
function priceOf(h,s){var p=P[h];if(s&&p.sz){for(var i=0;i<p.sz.length;i++)if(p.sz[i][0]===s)return p.sz[i][1]}
  if(p.sz){var m=null;p.sz.forEach(function(z){if(!z[3]&&(m===null||z[1]<m))m=z[1]});if(m!==null)return m}return p.o}
function cheapest(k){var m=null;B.slots[k].o.forEach(function(h){if(P[h]){var v=priceOf(h,"");if(m===null||v<m)m=v}});return m||0}
function calc(st){var sum=0,n=0;st.forEach(function(x){if(!x.off){sum+=x.h?priceOf(x.h,x.s):cheapest(x.k);n++}});
  var aq=Math.floor(sum*(100-pct(n))/100/5)*5;var our=n?ours(aq):0;return {sum:sum,n:n,our:our,off:sum?Math.round((sum-our)*100/sum):0}}
function colorsFor(h,s){var p=P[h];if(p.ca){return s?(p.ca[s]||[]).map(function(c){return [c[0],0]}):null}return p.col||[]}
function hasCol(h){var p=P[h];return !!(p.ca||(p.col&&p.col.length))}
function isOk(x){if(x.off)return true;if(!x.h)return false;var p=P[x.h];if(p.sz&&!x.s)return false;if(hasCol(x.h)&&!x.c)return false;return true}
window.AQB={calc:calc,pct:pct,ours:ours};

function open(id){var b=null;B.list.forEach(function(x){if(x.id===id)b=x});if(!b)return;
  var st=b.s.map(function(k){var sl=B.slots[k];return {k:k,h:sl.pick?"":sl.o[0],s:"",c:"",off:false}});
  st.forEach(function(x){var p=P[x.h];if(p&&p.sz&&p.sz.length===1)x.s=p.sz[0][0]});
  var body=$("#sheet .sheetbody");
  function slotHtml(x,i){var sl=B.slots[x.k],p=x.h?P[x.h]:null,H=[];
    H.push('<div class="bslot'+(x.off?' off':'')+'">');
    H.push('<div class="bhead">'+(p?'<img src="'+esc(p.img)+'" alt="" width="64" height="64" loading="lazy" referrerpolicy="no-referrer">':'<span class="bph"></span>')+
      '<div><b>'+esc(sl.t)+'</b><small>'+(p?esc(p.t)+' · كود '+esc(p.k)+' · '+money(priceOf(x.h,x.s)):'اختار الموديل')+'</small></div>'+
      '<button type="button" class="btn ghost bx" data-boff="'+i+'">'+(x.off?'رجّعها':'شيلها')+'</button></div>');
    if(!x.off){
      if(sl.o.length>1)H.push('<label class="fld"><span>'+(sl.pick?'اختار الموديل (مطلوب)':'الموديل')+'</span><select data-bh="'+i+'">'+(sl.pick?'<option value="">اختار...</option>':'')+
        sl.o.filter(function(h){return P[h]}).map(function(h){return '<option value="'+esc(h)+'"'+(h===x.h?' selected':'')+'>'+esc(P[h].t)+' · '+money(priceOf(h,""))+(P[h].st?'':' · غير متوفر')+'</option>'}).join("")+'</select></label>');
      if(p&&p.sz)H.push('<div class="opts">'+p.sz.map(function(z){return '<button type="button" data-bs="'+i+'" data-v="'+esc(z[0])+'"'+(z[3]?' disabled':'')+(x.s===z[0]?' class="on"':'')+'><b>'+esc(z[0])+'</b>'+(z[3]?'<small>نفد</small>':'')+'</button>'}).join("")+'</div>');
      if(p&&hasCol(x.h)){var cs=colorsFor(x.h,x.s);
        H.push(cs===null?'<p class="ohint">اختار المقاس الأول علشان تظهر الألوان</p>':'<div class="opts col">'+cs.map(function(c){return '<button type="button" data-bc="'+i+'" data-v="'+esc(c[0])+'"'+(c[1]?' disabled':'')+(x.c===c[0]?' class="on"':'')+'><b>'+esc(c[0])+'</b></button>'}).join("")+'</div>')}}
    H.push('</div>');return H.join("")}
  function render(){var r=calc(st);
    body.innerHTML='<div class="gal"><img src="'+esc(b.img)+'" alt="'+esc(b.t)+'" width="420" height="420" referrerpolicy="no-referrer"></div>'+
      '<h2 id="sheet-title">'+esc(b.t)+'</h2><p class="sz">'+r.n+' قطعة · لو شلت قطعة الخصم بيقل</p>'+
      st.map(slotHtml).join("")+
      '<div class="total"><span>قبل الخصم</span><span><s>'+money(r.sum)+'</s></span></div>'+
      '<div class="total"><span>سعر الباكيج'+(r.off>0?' (خصم '+r.off+'%)':'')+'</span><span>'+money(r.our)+'</span></div>'+
      '<div class="row"><button type="button" class="btn add big" data-badd>أضف الباكيج للسلة</button><a class="btn wa big" data-bnow target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg> اطلب دلوقتي</a></div>';
    link()}
  function missing(){for(var i=0;i<st.length;i++)if(!isOk(st[i]))return "كمّل اختيار "+B.slots[st[i].k].t;if(!calc(st).n)return "الباكيج فاضي";return ""}
  function item(){var r=calc(st);return {b:b.id,t:b.t,p:r.our,o:r.sum,q:1,items:st.filter(function(x){return !x.off}).map(function(x){return {h:x.h,s:x.s,c:x.c}})}}
  function link(){var a=$("[data-bnow]",body);if(missing()){a.removeAttribute("href")}else{a.href=window.AQcart.waOne(item())}}
  body.onchange=function(e){var s=e.target.closest("[data-bh]");if(s){var x=st[+s.getAttribute("data-bh")];x.h=s.value;x.s="";x.c="";var p=P[x.h];if(p&&p.sz&&p.sz.length===1)x.s=p.sz[0][0];render()}};
  body.onclick=function(e){var t;
    if((t=e.target.closest("[data-boff]"))){var x=st[+t.getAttribute("data-boff")];x.off=!x.off;render();return}
    if((t=e.target.closest("[data-bs]"))&&!t.disabled){var y=st[+t.getAttribute("data-bs")];y.s=t.getAttribute("data-v");if(P[y.h].ca)y.c="";render();return}
    if((t=e.target.closest("[data-bc]"))&&!t.disabled){st[+t.getAttribute("data-bc")].c=t.getAttribute("data-v");render();return}
    var m=missing();
    if(e.target.closest("[data-badd]")){if(m){window.AQcart.toast(m);return}window.AQcart.add(item());window.AQcart.toast("الباكيج اتضاف للسلة ✓");return}
    if(e.target.closest("[data-bnow]")&&m){e.preventDefault();window.AQcart.toast(m)}};
  render();window.AQcart.openSheet("sheet");$("#sheet .panel").scrollTop=0}
document.addEventListener("click",function(e){var c=e.target.closest("[data-bundle]");if(c){e.preventDefault();open(c.getAttribute("data-bundle"))}});
})();
