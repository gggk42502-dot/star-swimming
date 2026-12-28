(function(){
  try{ if(sessionStorage.getItem("bs-splash")) return; sessionStorage.setItem("bs-splash","1"); }catch(e){}
  var s=document.currentScript, base=s ? s.src.replace(/splash\.js.*$/,"") : "assets/";
  var css=document.createElement("style");
  css.textContent=
   "#bs-splash{position:fixed;inset:0;z-index:9999;background:#0b2545;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;transition:opacity .5s ease}"+
   "#bs-splash.out{opacity:0;pointer-events:none}"+
   "#bs-splash .lg{width:min(46vw,220px);height:auto;animation:bsDraw 1.1s ease-out both}"+
   "#bs-splash video{width:min(92vw,560px);height:auto;display:block;opacity:0;animation:bsIn .3s ease-out .9s forwards}"+
   "@keyframes bsDraw{from{clip-path:inset(0 100% 0 0);transform:scale(.92)}to{clip-path:inset(0 0 0 0);transform:scale(1)}}"+
   "@keyframes bsIn{to{opacity:1}}"+
   "@media (prefers-reduced-motion:reduce){#bs-splash .lg,#bs-splash video{animation:none;opacity:1}}";
  document.head.appendChild(css);
  var d=document.createElement("div"); d.id="bs-splash"; d.setAttribute("aria-hidden","true");
  d.innerHTML='<img class="lg" src="'+base+'logo-white.png" alt="">'+
    '<video src="'+base+'splash-name.mp4?v=1" poster="'+base+'splash-name.png?v=1" muted playsinline preload="auto"></video>';
  function close(){ if(d.classList.contains("out")) return; d.classList.add("out"); setTimeout(function(){d.remove()},600); }
  function mount(){
    document.body.appendChild(d);
    var v=d.querySelector("video");
    setTimeout(function(){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); },900);
    v.addEventListener("ended",function(){ setTimeout(close,500); });
    d.addEventListener("click",close);
    setTimeout(close,5000);
  }
  if(document.body) mount(); else document.addEventListener("DOMContentLoaded",mount);
})();
