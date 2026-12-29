(function(){
  try{ if(sessionStorage.getItem("bs-splash")) return; sessionStorage.setItem("bs-splash","1"); }catch(e){}
  var s=document.currentScript, base=s ? s.src.replace(/splash\.js.*$/,"") : "assets/";
  var css=document.createElement("style");
  css.textContent=
   "#bs-splash{position:fixed;inset:0;z-index:9999;background:#092344;display:flex;align-items:center;justify-content:center;transition:opacity .5s ease;cursor:pointer}"+
   "#bs-splash.out{opacity:0;pointer-events:none}"+
   "#bs-splash video{width:min(100vw,100vh,720px);height:auto;display:block}"+
   "#bs-splash .skip{position:absolute;bottom:max(18px,env(safe-area-inset-bottom));left:0;right:0;text-align:center;color:rgba(255,255,255,.55);font:13px system-ui,sans-serif}";
  document.head.appendChild(css);
  var d=document.createElement("div"); d.id="bs-splash"; d.setAttribute("aria-hidden","true");
  d.innerHTML='<video src="'+base+'splash-dive.mp4?v=1" autoplay muted playsinline preload="auto"></video><div class="skip">دوس في أي حتة للتخطي</div>';
  function close(){ if(d.classList.contains("out")) return; d.classList.add("out"); setTimeout(function(){d.remove()},600); }
  function mount(){
    document.body.appendChild(d);
    var v=d.querySelector("video");
    var p=v.play(); if(p&&p.catch) p.catch(function(){ setTimeout(close,1500); });
    v.addEventListener("ended",function(){ setTimeout(close,400); });
    v.addEventListener("error",function(){ close(); });
    d.addEventListener("click",close);
    setTimeout(close,12000);
  }
  if(document.body) mount(); else document.addEventListener("DOMContentLoaded",mount);
})();
