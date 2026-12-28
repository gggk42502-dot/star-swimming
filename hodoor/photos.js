// صورة السباح في دايرة صغيرة جنب اسمه في صفحة الحضور.
// الصور من فولدر «صور السباحين» عن طريق سكريبت «رفع صور السباحين» (action = thumbs)، ومحتاجة نفس الرقم السري للصفحة.
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbxcbMIgZbuaC7IyxBPN3jKMJ3HO__cfOBjIzqj6jjEVcQRDGDIVvycOl6fnGCF_B4cW/exec';
  var BATCH = 10, STORE = 'hodoor-photos-v1';
  var css = document.createElement('style');
  // المربع بنفس ارتفاعه: الصورة مكان الرقم (والرقم عليها صغير)، والمساحة من تصغير «حاضر» و«غايب»
  css.textContent =
    '.sw{grid-template-columns:38px minmax(0,1fr) auto}' +
    '.sph{grid-column:1;grid-row:1/3;align-self:center;position:relative;width:38px;height:38px;padding:0;border:0;background:none;color:inherit;font:inherit}' +
    '.sph i{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;overflow:hidden;background:var(--tile);color:var(--muted);font-style:normal;font-weight:700;font-size:17px}' +
    '.sph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 25%}' +
    '.sph.has{cursor:zoom-in}.sph.has i{box-shadow:0 0 0 2px #D4AF37}' +
    '.sph.new{cursor:pointer}.sph.new i{box-shadow:0 0 0 1.5px #D4AF37}.sph.new::after{content:"+";position:absolute;top:-5px;left:-5px;width:16px;height:16px;line-height:15px;border-radius:50%;background:#D4AF37;color:#000;font-size:14px;font-weight:700;text-align:center}' +
    '.sw .num{grid-column:1;grid-row:1/3;align-self:center;justify-self:start;z-index:1;pointer-events:none;width:auto;min-width:18px;height:18px;line-height:18px;padding:0 4px;margin:32px -4px 0;border-radius:9px;background:#000;color:#fff;font-size:11px;font-weight:700}' +
    '.sw .nm{grid-column:2/-1;grid-row:1}.sw .who>span{grid-column:2;grid-row:2}.sw .btns{grid-column:3;grid-row:2}' +
    '.sw .btns{gap:4px}.sw .mk{width:46px;padding:0;font-size:14px;border-radius:12px}' +
    '.phz{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;background:rgba(0,0,0,.9);cursor:zoom-out}' +
    '.phz img{width:min(88vw,420px);max-height:62vh;object-fit:contain;border-radius:18px}.phz b{color:#D4AF37;font-size:19px}' +
    '.phz p{margin:0;color:#fff;font-size:15px;text-align:center}.phz p:empty{display:none}.phz div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}.phz button{background:none;color:#D4AF37}.phz button.fill{background:#D4AF37;color:#000}.phz button:disabled{opacity:.6}' +
    '.phz button{border:1.5px solid #D4AF37;font:inherit;border-radius:999px;min-height:44px;padding:6px 28px;font-weight:700}';
  document.head.appendChild(css);

  var ids = {}, pics = {}, asked = {}, none = {}, queue = [], busy = 0, timer = 0;   // ids: السباح ← رقم ملف الصورة، pics: رقم الملف ← الصورة، none: السيرفر أكد إن مالوش صورة
  try { ids = JSON.parse(localStorage.getItem('at_ph') || '{}') || {}; } catch (e) {}
  function pin() { try { return (window.A && A.pin) || localStorage.getItem('at_pin') || ''; } catch (e) { return ''; } }
  function cache() { return window.caches ? caches.open(STORE) : Promise.reject(); }
  function url(id) { return location.origin + '/hodoor-photo/' + encodeURIComponent(id); }
  function keep(id, d) { cache().then(function (c) { return c.put(url(id), new Response(d)); }).catch(function () {}); }
  function saved(id) {
    return cache().then(function (c) { return c.match(url(id)); }).then(function (r) { return r ? r.text() : ''; }).catch(function () { return ''; });
  }
  function rows(k) { return [].filter.call(document.querySelectorAll('.sw'), function (li) { return li.getAttribute('data-k') === k; }); }
  function paint(li) {
    var b = li.querySelector('.sph'), d = pics[ids[li.getAttribute('data-k')]];
    if (!b || b.classList.contains('has')) return;
    if (!d) {   // الحرف بيتداس عليه بس بعد ما نتأكد إن مفيش صورة، عشان مانبدلش صورة لسه بتحمّل
      if (none[li.getAttribute('data-k')]) { b.classList.add('new'); b.disabled = false; b.setAttribute('aria-label', 'إضافة صورة ' + li.querySelector('.nm').textContent); }
      return;
    }
    var img = new Image(); img.alt = ''; img.src = d;
    b.firstChild.textContent = ''; b.firstChild.appendChild(img);
    b.classList.remove('new'); b.classList.add('has'); b.disabled = false;
    b.setAttribute('aria-label', 'تكبير صورة ' + li.querySelector('.nm').textContent);
  }
  function add(li) {
    if (li.querySelector('.sph')) return;
    var k = li.getAttribute('data-k'), nm = li.querySelector('.nm');
    if (!nm) return;
    var b = document.createElement('button'), i = document.createElement('i');
    b.type = 'button'; b.className = 'sph'; b.disabled = true; b.setAttribute('aria-label', 'مفيش صورة');
    i.textContent = nm.textContent.trim().charAt(0); b.appendChild(i);
    li.insertBefore(b, li.firstChild);
    paint(li);
    var code = k.split('|')[0];
    if (!code || asked[k]) return;
    asked[k] = 1;
    // الصورة المحفوظة على الجهاز تظهر على طول، والسيرفر بيتسأل مرة واحدة في كل فتحة عشان لو اتغيرت
    (ids[k] && !pics[ids[k]] ? saved(ids[k]) : Promise.resolve('')).then(function (d) {
      if (d) { pics[ids[k]] = d; rows(k).forEach(paint); }
      queue.push({ k: k, c: code, n: nm.textContent });
      clearTimeout(timer); timer = setTimeout(next, 60);
    });
  }
  function next() {
    while (busy < 2 && queue.length && pin()) ask(queue.splice(0, BATCH));
  }
  function ask(list) {
    busy++;
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({
      action: 'thumbs', pin: pin(),
      list: list.map(function (x) { return { c: x.c, n: x.n, has: pics[ids[x.k]] ? ids[x.k] : '' }; }) }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r || !r.ok || !r.list) throw new Error();
        r.list.forEach(function (p, i) {
          var k = list[i].k, old = ids[k];
          if (p && p.d) { pics[p.id] = p.d; keep(p.id, p.d); }
          if (p && p.id) { ids[k] = p.id; delete none[k]; } else { delete ids[k]; none[k] = 1; }
          if (old !== ids[k]) rows(k).forEach(function (li) { var b = li.querySelector('.sph'); if (b) b.remove(); add(li); });
          else rows(k).forEach(paint);
        });
        try { localStorage.setItem('at_ph', JSON.stringify(ids)); } catch (e) {}
      })
      .catch(function () { list.forEach(function (x) { delete asked[x.k]; }); })   // هيتسأل تاني لما الصف يترسم
      .then(function () { busy--; next(); });
  }
  function scan() { [].forEach.call(document.querySelectorAll('.sw'), add); }
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();

  // دوسة على الصورة بتكبرها، وعلى الحرف بتضيف صورة، من غير ما تلمس الحضور
  var sending = false;
  function close() { if (sending) return; var z = document.querySelector('.phz'); if (z) z.remove(); }
  function btn(t, fill, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (fill) b.className = 'fill';
    b.onclick = function (ev) { ev.stopPropagation(); fn(); }; return b;
  }
  function shrink(file, max, q) {
    return new Promise(function (ok, bad) {
      var u = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', q));
      };
      img.onerror = function () { URL.revokeObjectURL(u); bad(); };
      img.src = u;
    });
  }
  // الكاميرا على طول أو صورة من الاستوديو
  function choose(z, k, name) {
    tools(z, [btn('📷 افتح الكاميرا', true, function () { change(z, k, name, true); }),
      btn('🖼️ من الاستوديو', false, function () { change(z, k, name); }), btn('إغلاق', false, close)]);
  }
  // إضافة أو تغيير الصورة: اختيار ← معاينة ← رفع. سكريبت الرفع بينقل القديمة لسلة المهملات
  function change(z, k, name, cam) {
    var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; if (cam) f.setAttribute('capture', 'environment');
    f.onchange = function () {
      if (!f.files[0]) return;
      Promise.all([shrink(f.files[0], 1200, .85), shrink(f.files[0], 320, .8)]).then(function (x) {
        z.querySelector('img').src = x[0]; z.querySelector('img').hidden = false; msg(z, 'اتأكد إن دي صورة ' + name + '.');
        var send = btn('ارفع الصورة', true, function () { upload(z, k, name, x, send); });
        tools(z, [send, btn(cam ? 'صوّر تاني' : 'اختار صورة تانية', false, function () { change(z, k, name, cam); }), btn('إلغاء', false, close)]);
      }).catch(function () { msg(z, 'الملف ده مش صورة. جرّب صورة تانية.'); });
    };
    f.click();
  }
  function msg(z, t) { z.querySelector('p').textContent = t; }
  function tools(z, list) { var d = z.querySelector('div'); d.textContent = ''; list.forEach(function (b) { d.appendChild(b); }); }
  function upload(z, k, name, x, send) {
    if (sending) return;
    sending = true; send.disabled = true; msg(z, 'بترفع…');
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'photo', code: k.split('|')[0], name: name, image: x[0] }) })
      .then(function (r) { return r.json(); }).then(function (r) {
        if (!r || !r.ok) throw new Error();
        sending = false; delete ids[k]; delete none[k];
        try { localStorage.setItem('at_ph', JSON.stringify(ids)); } catch (e) {}   // الرقم الجديد بيتجاب في الفتحة الجاية
        ids[k] = 'new|' + k + Date.now(); pics[ids[k]] = x[1];
        rows(k).forEach(function (li) { var b = li.querySelector('.sph'); if (b) b.remove(); add(li); });
        close();
      }).catch(function () { sending = false; send.disabled = false; msg(z, 'الصورة ماترفعتش. اتأكد إن النت شغال وجرّب تاني.'); });
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.sph.has,.sph.new');
    if (!b) return;
    ev.stopPropagation();
    var li = b.closest('.sw'), z = document.createElement('div'), img = new Image(), t = document.createElement('b'), k = li.getAttribute('data-k'), has = b.classList.contains('has');
    if (has) img.src = b.querySelector('img').src; else img.hidden = true;
    t.textContent = img.alt = li.querySelector('.nm').textContent;
    z.className = 'phz'; z.setAttribute('role', 'dialog'); z.append(img, t, document.createElement('p'), document.createElement('div')); z.onclick = close;
    if (has) tools(z, [btn('تغيير الصورة', true, function () { choose(z, k, t.textContent); }), btn('إغلاق', false, close)]);
    else { msg(z, 'السباح ده مالوش صورة لسه. ضيف صورة:'); choose(z, k, t.textContent); }
    document.body.appendChild(z); z.querySelector('button').focus();
  }, true);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
})();
