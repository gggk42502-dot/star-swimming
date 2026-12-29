#!/usr/bin/env python3
"""Builds the By Shawky AQUA store (static pages) from raw.txt."""
import json, re, sys, os, html, math, shutil
BRANDVID = ('<video src="assets/brand-swim.mp4?v=1" poster="assets/brand-swim.png?v=1" autoplay loop muted playsinline '
            'preload="auto" width="120" height="52" aria-label="By Shawky" '
            'style="display:block;width:120px;height:52px;object-fit:contain;pointer-events:none;mix-blend-mode:lighten"></video>')
from urllib.parse import quote

SRC = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
MADWAVE = sys.argv[2]  # existing store folder (for shared assets)
PHONE = "201090768199"
PHONE_LOCAL = "01090768199"
STORE = "By Shawky"
import time
V = time.strftime("%Y%m%d%H%M%S")  # new each build, so phones load the new prices

CATS = [  # slug, Aqua's own category name, blurb, Aqua category id
    ("robes", "برنس وتربروف أكوا", "برنس وتربروف أكوا للأطفال والكبار بكل المقاسات والألوان.", 6),
    ("swimwear", "مايوهات سباحة", "مايوهات أولادي وبناتي وسلوبت وشورت ومقاسات كبيرة.", 5),
    ("goggles", "نظارات سباحة", "نظارات تمرين وميرور وشفافة وأطفال.", 3),
    ("caps", "بونيه سباحة", "بونيهات سيليكون وقماش وكبسولة للكبار والأطفال.", 4),
    ("bags", "شنط سباحة", "شنط شبك وشنط سباحة كبيرة.", 10),
    ("boards", "بورد سباحة", "بوردات سباحة وبول بوي.", 9),
    ("fins", "زعانف السباحة", "زعانف تمرين قصيرة وطويلة بكل المقاسات.", 8),
    ("life-jackets", "لايف جاكت", "لايف جاكت مستورد ومصري بكل المقاسات.", 7),
    ("tools", "أدوات سباحة", "بادلز وسنوركل وباراشوت وكل أدوات التمرين.", 11),
    ("bands", "استك سباحة", "استك وأحزمة مقاومة للتمرين.", 12),
    ("cash-mayoh", "كاش مايوه", "كاش مايوه للكبار والأطفال.", 13),
    ("shorts", "شورت وتربروف أكوا", "شورت أكوا مايكروفايبر.", 14),
    ("stopwatches", "ستوب واتش", "ستوب واتش للمدربين.", 15),
]
RAW2SLUG = {"suits": "swimwear", "goggles": "goggles", "caps": "caps", "bags": "bags", "boards": "boards", "fins": "fins",
            "tools": "tools", "bands": "bands", "cash": "cash-mayoh"}

def cat_of(raw, h):
    if raw == "robes":
        return "shorts" if h.startswith("short-") else "robes"
    if raw == "safety":
        return "life-jackets" if h.startswith("layf-") else "stopwatches"
    return RAW2SLUG[raw]

def price(p):
    # 5% off, rounded to the pound, then to a round 0 or 5 (owner's rule, 28 December):
    # last digit 0-3 -> down to 0, 4-7 -> 5, 8-9 -> up to the next 10  (113->110, 114->115, 117->115, 118->120)
    r = int(math.floor(p * 0.95 + 0.5))
    u = r % 10
    return r - u + (0 if u <= 3 else 5 if u <= 7 else 10)

def off(o, d):
    """real discount % after rounding, whole number"""
    return int(math.floor((o - d) * 100 / o + 0.5)) if d < o else 0

def slugify(url):
    return url.rstrip("/").split("/")[-1]

items, cur = [], None
for line in open(os.path.join(SRC, "raw.txt"), encoding="utf-8"):
    line = line.strip()
    if not line:
        continue
    if line.startswith("#cat "):
        cur = line[5:].strip(); continue
    parts = [x.strip() for x in line.split("|")]
    url, name, code, cp, op, stock, img = parts
    cp = int(re.sub(r"\D", "", cp))
    if stock.startswith("غير"):
        st, left = 0, None
    else:
        m = re.search(r"(\d+)", stock)
        st, left = 1, (int(m.group(1)) if m else None)
    h = slugify(url)
    items.append(dict(h=h, t=name, k=code, c=cat_of(cur, h), o=cp, d=price(cp), st=st, left=left, img=img))

hs = [i["h"] for i in items]
assert len(hs) == len(set(hs)), "duplicate handles"
print("products:", len(items))

IMG_BASE = "https://aquaswimmingprice.com/uploads/products/"
def stem(u):
    return re.sub(r"\.(png|jpe?g|webp)$", "", u.rsplit("/", 1)[-1])

DET = {}
for line in open(os.path.join(SRC, "details.tsv"), encoding="utf-8"):
    if line.strip():
        h, j = line.rstrip("\n").split("\t", 1)
        DET[h] = json.loads(j)
RC = {}  # robe colors per size: "size|color[:left],..."
if os.path.exists(os.path.join(SRC, "robecolors.txt")):
    for line in open(os.path.join(SRC, "robecolors.txt"), encoding="utf-8"):
        if "|" in line:
            s, cs = line.strip().split("|", 1)
            RC[s] = [[c.split(":")[0], int(c.split(":")[1]) if ":" in c else 0] for c in cs.split(",") if c]
missing = [i["h"] for i in items if i["h"] not in DET]
assert not missing, ("no details for", missing)

for it in items:
    d = DET[it["h"]]
    # gallery: listing image first, then the product page images (no duplicates)
    gal, seen = [it["img"]], {stem(it["img"])}
    for u in d.get("img", []):
        s = stem(u)
        if s in seen:
            continue
        seen.add(s)
        gal.append(u if u.startswith("http") else s)  # bare name -> page tries .png/.jpg/.webp
    it["g"] = gal
    sz = []
    for s in d.get("sz", []):
        lab, pr, so = s[0], s[1], s[2] if len(s) > 2 else 0
        pr = pr if pr else it["o"]
        sz.append([lab, pr, price(pr), 1 if so else 0])
    it["sz"] = sz
    col = []
    for c in d.get("col", []):
        col.append([c[0], 1 if (len(c) > 1 and c[1]) else 0])
    it["col"] = col
    if d.get("colAfterSize"):
        if it["h"] == "aqua-waterproof-robe":
            it["ca"] = {s: RC[s] for s in RC if s != "X0"}
        elif "X0" in RC:
            it["ca"] = {"X0": RC["X0"]}
    gd = d.get("guide") or ""
    it["gd"] = [[r.split(":", 1)[0]] + r.split(":", 1)[1].split("/") for r in gd.split(";") if ":" in r]
    it["tip"] = d.get("desc") or ""
    prices = [s[2] for s in sz if not s[3]] or [it["d"]]
    it["from"] = min(prices) if len(set(s[2] for s in sz)) > 1 else None
    it["fromo"] = min((s for s in sz if not s[3]), key=lambda s: s[2], default=[0, it["o"]])[1] if it["from"] is not None else None
    it["needs"] = bool(sz or col or it.get("ca"))
print("with sizes:", sum(1 for i in items if i["sz"]), "with colors:", sum(1 for i in items if i["col"] or i.get("ca")),
      "galleries >1:", sum(1 for i in items if len(i["g"]) > 1))

def thumb(u):
    return u
    m = re.match(r"^(https://aquaswimmingprice\.com/uploads/products/)([^/]+)\.(png|jpg|jpeg|webp)$", u)
    return f"{m.group(1)}thumbs/{m.group(2)}.webp" if m else u

E = html.escape

def wa_link(msg):
    return f"https://wa.me/{PHONE}?text=" + quote(msg, safe="")

def stock_badge(it):
    if not it["st"]:
        return '<span class="badge wait">غير متوفر حاليًا</span>'
    if it["left"]:
        n = it["left"]
        w = "قطعة" if n in (1, 2) or n > 10 else "قطع"
        return f'<span class="badge ok">متوفر · باقي {n} {w}</span>'
    return '<span class="badge ok">متوفر</span>'

def need_label(it):
    hs, hc = bool(it["sz"]), bool(it["col"] or it.get("ca"))
    return "اختار المقاس واللون" if hs and hc else ("اختار المقاس" if hs else ("اختار اللون" if hc else ""))

def card(it):
    t = E(it["t"])
    ask = f"سلام، عايز أسأل على {it['t']} (كود {it['k']}) من متجر {STORE}: هيتوفر امتى؟"
    if it["st"]:
        if it["needs"]:
            acts = f'<button class="btn add" type="button" data-open>{need_label(it)}</button>'
        else:
            msg = f"طلب جديد من متجر {STORE}\nالمنتج: {it['t']} (كود {it['k']})\nالسعر بعد الخصم: EGP {it['d']}\nالاسم: \nالعنوان: "
            acts = ('<button class="btn add" type="button" data-add>أضف للسلة</button>'
                    f'<a class="btn wa" href="{E(wa_link(msg))}" target="_blank" rel="noopener" data-wa aria-label="اطلب على واتساب"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg></a>')
    else:
        acts = f'<a class="btn ghost" href="{E(wa_link(ask))}" target="_blank" rel="noopener">اسأل عليه على واتساب</a>'
    if it["from"] is not None:
        pr = f'<div class="price"><small class="from">يبدأ من</small><b>EGP {it["from"]}</b>' + (f'<s>EGP {it["fromo"]}</s>' if it["fromo"] > it["from"] else "") + '</div>'
    else:
        pr = f'<div class="price"><b>EGP {it["d"]}</b>' + (f'<s>EGP {it["o"]}</s>' if it["d"] < it["o"] else "") + '</div>'
    pc = off(it["o"], it["d"]) if it["from"] is None else max(off(z[1], z[2]) for z in it["sz"])
    badge = f'<span class="off">-{pc}%</span>' if pc > 0 else ""
    more = f'<span class="nimg">{len(it["g"])} صور</span>' if len(it["g"]) > 1 else ""
    sub = []
    if it["sz"]:
        sub.append(f'{len(it["sz"])} مقاس')
    nc = len(it["col"]) or len({c[0] for v in it.get("ca", {}).values() for c in v})
    if nc:
        sub.append(f'{nc} لون')
    subl = f'<p class="code">{" · ".join(sub)}</p>' if sub else ""
    return (f'<article class="card" id="p-{E(it["h"])}" data-h="{E(it["h"])}" data-p="{it["from"] or it["d"]}" data-s="{it["st"]}">'
            f'<button class="pimg" type="button" data-open aria-label="تفاصيل {t}"><img src="{E(it["img"])}" alt="{t}" width="400" height="400" loading="lazy" referrerpolicy="no-referrer" decoding="async">{badge}{more}</button>'
            f'<div class="pinfo"><h3>{t}</h3><p class="code">كود {E(it["k"])}</p>{subl}{pr}{stock_badge(it)}'
            f'<div class="acts">{acts}</div></div></article>')

SVG = open(os.path.join(MADWAVE, "index.html"), encoding="utf-8").read()
SVG = re.search(r'<svg width="0" height="0".*?</svg>', SVG, re.S).group(0)

def tabs(active, root):
    out = [f'<a href="{root}" class="{"on" if active == "" else ""}">الرئيسية</a>',
           f'<a href="{root}packages/" class="{"on" if active == "packages" else ""}">باكيجات</a>']
    for c in CATS:
        out.append(f'<a href="{root}{c[0]}/" class="{"on" if active == c[0] else ""}">{c[1]}</a>')
    return "".join(out)

SHEETS = ('<div class="sheet" id="sheet" hidden><div class="shade" data-close></div><div class="panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><button class="iconbtn x" type="button" data-close aria-label="اقفل"><svg viewBox="0 0 24 24"><use href="#i-x"/></svg></button><div class="sheetbody"></div></div></div>\n'
          '<div class="sheet" id="cart" hidden><div class="shade" data-close></div><div class="panel" role="dialog" aria-modal="true" aria-label="السلة"><button class="iconbtn x" type="button" data-close aria-label="اقفل"><svg viewBox="0 0 24 24"><use href="#i-x"/></svg></button><div class="cartbody"></div></div></div>\n'
          '<div class="sheet" id="search" hidden><div class="shade" data-close></div><div class="panel top" role="dialog" aria-modal="true" aria-label="البحث"><button class="iconbtn x" type="button" data-close aria-label="اقفل"><svg viewBox="0 0 24 24"><use href="#i-x"/></svg></button><label class="sbox"><svg viewBox="0 0 24 24"><use href="#i-search"/></svg><input type="search" placeholder="دوّر باسم المنتج أو الكود: نظارة، بونيه، 8020..." autocomplete="off" enterkeyhint="search"></label><div class="sres"></div></div></div>\n'
          '<div class="toast" role="status" aria-live="polite" hidden></div>')

FOOT = (f'<footer class="foot">\n<div class="how"><h2>إزاي تطلب؟</h2>\n'
        '<ol><li>افتح المنتج واختار المقاس واللون، وضيفه للسلة.</li><li>افتح السلة واكتب اسمك وعنوانك.</li><li>دوس "ابعت الطلب على واتساب" والرسالة هتتبعت جاهزة.</li></ol>\n'
        '<p>الدفع عند الاستلام، وبنأكد معاك التوفر والميعاد على واتساب.</p>\n'
        f'<a class="btn wa big" href="https://wa.me/{PHONE}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg> كلمنا على واتساب <bdi dir="ltr">{PHONE_LOCAL}</bdi></a></div>\n'
        f'<p class="small">{STORE} متجر مستقل بيبيع منتجات AQUA Store بالاتفاق معاهم، ومش موقع أكوا الرسمي. الصور وأسماء المنتجات من متجر AQUA، وكل منتج مكتوب عليه نسبة الخصم بتاعته.</p>\n'
        '</footer>\n'
        f'<a class="fab" href="https://wa.me/{PHONE}" target="_blank" rel="noopener" aria-label="واتساب"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg></a>\n')

def page(title, desc, root, active, main):
    return f'''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#0b2545">
<meta property="og:type" content="website">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:locale" content="ar_EG">
<link rel="preconnect" href="https://aquaswimmingprice.com">
<link rel="icon" href="{root}assets/icon-192.png">
<link rel="apple-touch-icon" href="{root}assets/icon-192.png">
<link rel="manifest" href="{root}manifest.webmanifest">
<link rel="stylesheet" href="{root}assets/style.css?{V}">
<script defer src="{root}assets/products.js?{V}"></script>
<script defer src="{root}assets/app.js?{V}"></script>
<script defer src="{root}assets/bundles.js?{V}"></script>
</head>
<body data-root="{root}">
<script src="{root}assets/splash.js?v=2"></script>
{SVG}
<header class="top">
<div class="topin">
<a class="brand" href="{root or './'}" aria-label="{STORE} الصفحة الرئيسية"><img src="{root}assets/logo-white.png" alt="" width="58" height="31"><span>{BRANDVID if not root else STORE}<small>أدوات سباحة بأسعار مخفضة</small></span></a>
<button class="iconbtn" type="button" data-search-open aria-label="دوّر على منتج"><svg viewBox="0 0 24 24"><use href="#i-search"/></svg></button>
<button class="iconbtn cartbtn" type="button" data-cart-open aria-label="السلة"><svg viewBox="0 0 24 24"><use href="#i-cart"/></svg><span class="count" hidden>0</span></button>
</div>
<nav class="tabs" aria-label="الأقسام">{tabs(active, root)}</nav>
</header>
<main>
{main}
</main>
{FOOT}{SHEETS}
</body></html>
'''

KEEP = None
if os.path.exists(os.path.join(OUT, "README.md")):
    KEEP = open(os.path.join(OUT, "README.md"), encoding="utf-8").read()
if os.path.exists(OUT):
    shutil.rmtree(OUT)
os.makedirs(os.path.join(OUT, "assets"))
if KEEP:
    open(os.path.join(OUT, "README.md"), "w", encoding="utf-8").write(KEEP)
for f in ["style.css", "logo-white.png", "logo.png", "icon-192.png", "icon-512.png"]:
    shutil.copy(os.path.join(MADWAVE, "assets", f), os.path.join(OUT, "assets", f))
with open(os.path.join(OUT, "assets", "style.css"), "a", encoding="utf-8") as f:
    f.write("\n/* aqua store additions */\n.pinfo .code{margin:0 0 4px;font-size:12px;color:#5b6b7f}\n.card .btn.ghost{flex:1;text-align:center;font-size:13px}\n.fld textarea{width:100%}\n.pimg img{object-fit:contain;background:#fff}\n"
            ".price .from{font-size:12px;color:var(--mut);margin-inline-end:4px}\n.pimg{position:relative}\n"
            ".nimg{position:absolute;bottom:8px;left:8px;background:rgba(11,37,69,.78);color:#fff;font-size:11px;font-weight:700;border-radius:20px;padding:3px 8px}\n"
            ".opts button{display:flex;flex-direction:column;align-items:center;min-width:56px;line-height:1.25;font-family:inherit;color:var(--ink)}\n"
            ".opts button small{font-weight:600;font-size:11px;color:var(--mut)}\n.opts button small.np{color:var(--ink);font-weight:800;font-size:12px}\n.opts button small.op{text-decoration:line-through;font-weight:500}\n.opts button.on small.np{color:#fff}\n.opts button.on small{color:#cfe3f7}\n"
            ".opts button:disabled{opacity:.45;cursor:not-allowed;background:#f1f4f8}\n.opts button:disabled b{text-decoration:line-through}\n"
            ".opts.col button{direction:rtl}\n.ohint{font-size:12.5px;color:var(--mut);margin:2px 0 6px}\n.lbl .req{color:var(--red);font-weight:600;font-size:12px;margin-inline-start:6px}\n"
            ".bslot{border:1px solid var(--line);border-radius:12px;padding:10px;margin:8px 0;background:#fff}\n.bslot.off{opacity:.55}\n"
            ".bhead{display:flex;gap:10px;align-items:center}\n.bhead img,.bph{width:56px;height:56px;object-fit:contain;border-radius:10px;background:var(--bg);flex:none}\n"
            ".bhead div{flex:1;min-width:0}\n.bhead small{display:block;color:var(--mut);font-size:12px}\n.bhead .bx{flex:none;padding:6px 10px;font-size:12px}\n.bslot select{width:100%;padding:8px;border:1px solid var(--line);border-radius:10px;font:inherit}\n.citem .bph{display:block}\n.h2 a{color:inherit}\n"
            ".guide{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0 4px;text-align:center}\n.guide th,.guide td{border:1px solid var(--line);padding:6px 4px}\n.guide th{background:var(--bg)}\n"
            "details.gd{margin:10px 0;border:1px solid var(--line);border-radius:12px;padding:8px 12px}\ndetails.gd summary{font-weight:700;cursor:pointer}\n"
            ".tip{background:var(--bg);border-radius:10px;padding:8px 10px;font-size:13px}\n.gcount{font-size:12px;color:var(--mut);margin:-6px 0 10px}\n")

by = {c[0]: [i for i in items if i["c"] == c[0]] for c in CATS}

for c in CATS:
    lst = sorted(by[c[0]], key=lambda i: -i["st"])  # available first, stable
    n_now = sum(1 for i in lst if i["st"])
    main = (f'<section class="cathead wrap"><h1>{c[1]}</h1><p>{c[2]}</p></section>\n'
            '<section class="wrap"><div class="tools" role="toolbar" aria-label="فلترة">\n'
            f'<div class="seg"><button type="button" class="on" data-filter="all">الكل <span>{len(lst)}</span></button><button type="button" data-filter="now">متوفر <span>{n_now}</span></button></div>\n'
            '<select data-sort aria-label="الترتيب"><option value="">الترتيب: المتوفر الأول</option><option value="asc">السعر: من الأقل</option><option value="desc">السعر: من الأعلى</option></select>\n</div>\n'
            f'<div class="grid" data-list>{"".join(card(i) for i in lst)}</div><p class="empty" hidden>مفيش منتجات هنا دلوقتي.</p></section>')
    os.makedirs(os.path.join(OUT, c[0]))
    open(os.path.join(OUT, c[0], "index.html"), "w", encoding="utf-8").write(
        page(f"{c[1]} | {STORE}", c[2] + " بأسعار مخفضة والطلب على واتساب.", "../", c[0], main))

# packages (Aqua's bundles page): same pieces and rules, our 5% on top
BD = json.load(open(os.path.join(SRC, "bundles.json"), encoding="utf-8"))
by_code = {}
for i in items:
    by_code.setdefault(i["k"], i["h"])
IT = {i["h"]: i for i in items}
SLOTS = {}
for k, sl in BD["slots"].items():
    hs = []
    for c in sl["o"]:
        h = c if c in IT else by_code.get(c)
        assert h, ("bundle item not in catalog", k, c)
        hs.append(h)
    SLOTS[k] = {"t": sl["t"], "o": hs, "pick": bool(sl.get("pick"))}
def item_price(h):
    it = IT[h]
    ok = [s[1] for s in it["sz"] if not s[3]]
    return min(ok) if ok else it["o"]
def bundle_price(slots):
    s = 0
    for k in slots:
        sl = SLOTS[k]
        s += min(item_price(h) for h in sl["o"]) if sl["pick"] else item_price(sl["o"][0])
    n = len(slots)
    pc = min(n + 1, 14) if n >= 2 else 0
    aq = int(s * (100 - pc) / 100 // 5 * 5)
    return s, price(aq)
BLIST = []
for b in BD["bundles"]:
    s, our = bundle_price(b["s"])
    BLIST.append(dict(b, sum=s, our=our, off=int(math.floor((s - our) * 100 / s + 0.5))))
def bcard(b):
    names = "، ".join(SLOTS[k]["t"] for k in b["s"])
    return (f'<article class="card"><button class="pimg" type="button" data-bundle="{b["id"]}" aria-label="تفاصيل {E(b["t"])}">'
            f'<img src="{E(b["img"])}" alt="{E(b["t"])}" width="400" height="400" loading="lazy" referrerpolicy="no-referrer"><span class="off">-{b["off"]}%</span></button>'
            f'<div class="pinfo"><h3>{E(b["t"])}</h3><p class="code">{len(b["s"])} قطعة: {E(names)}</p>'
            f'<div class="price"><small class="from">يبدأ من</small><b>EGP {b["our"]}</b><s>EGP {b["sum"]}</s></div>'
            f'<div class="acts"><button class="btn add" type="button" data-bundle="{b["id"]}">اختار قطع الباكدج</button></div></div></article>')
pmain = ('<section class="cathead wrap"><h1>باكيجات</h1><p>اختار الباكدج وحدد المقاس واللون لكل قطعة. كل ما القطع تزيد الخصم بيزيد، ولو شلت قطعة الخصم بيقل.</p></section>\n'
         f'<section class="wrap"><div class="grid">{"".join(bcard(b) for b in BLIST)}</div></section>')
os.makedirs(os.path.join(OUT, "packages"))
open(os.path.join(OUT, "packages", "index.html"), "w", encoding="utf-8").write(
    page(f"باكيجات | {STORE}", "باكيجات أدوات سباحة بخصم أكبر، والطلب على واتساب.", "../", "packages", pmain))

# home
tiles = []
for c in CATS:
    first = next((i for i in by[c[0]] if i["st"]), by[c[0]][0])
    tiles.append(f'<a class="tile" href="{c[0]}/"><img src="{E(thumb(first["img"]))}" data-full="{E(first["img"])}" onerror="if(this.src!==this.dataset.full)this.src=this.dataset.full" alt="" width="360" height="360" referrerpolicy="no-referrer"><span><b>{c[1]}</b><small>{len(by[c[0]])} منتج</small></span></a>')
picks = [i for i in items if i["st"]]
featured = [picks[k] for k in range(0, len(picks), max(1, len(picks) // 8))][:8]
main = (f'<section class="hero"><div class="heroin">\n<p class="kicker">خصم على كل المنتجات، ونسبته مكتوبة على كل منتج</p>\n'
        '<h1>كل أدوات السباحة<br>بسعر أقل والطلب على واتساب</h1>\n'
        f'<p>{len(items)} منتج في {len(CATS)} قسم، بكل المقاسات والألوان والصور. الدفع عند الاستلام.</p>\n'
        '<button class="hsearch" type="button" data-search-open><svg viewBox="0 0 24 24"><use href="#i-search"/></svg> دوّر على منتج</button>\n</div></section>\n'
        f'<section class="wrap"><h2 class="h2">الأقسام</h2><div class="tiles">{"".join(tiles)}</div></section>\n'
        f'<section class="wrap"><h2 class="h2">منتجات مختارة</h2><div class="grid">{"".join(card(i) for i in featured)}</div></section>')
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(
    page(f"{STORE} | أدوات سباحة بأسعار مخفضة", "نظارات وبونيهات ومايوهات وأدوات سباحة بأسعار مخفضة، والطلب على واتساب والدفع عند الاستلام.", "", "", main))

# data
P = {}
for i in items:
    e = {"t": i["t"], "k": i["k"], "c": i["c"], "o": i["o"], "d": i["d"], "st": i["st"], "left": i["left"], "img": i["img"], "g": i["g"]}
    for k in ("sz", "col", "gd", "tip"):
        if i[k]:
            e[k] = i[k]
    if i.get("ca"):
        e["ca"] = i["ca"]
    if i["from"] is not None:
        e["from"] = i["from"]
        e["fromo"] = i["fromo"]
    P[i["h"]] = e
M = {"phone": PHONE, "store": STORE, "cats": {c[0]: c[1] for c in CATS}, "img": IMG_BASE,
     "bundles": {"slots": SLOTS, "list": [{"id": b["id"], "t": b["t"], "img": b["img"], "s": b["s"]} for b in BLIST]}}
open(os.path.join(OUT, "assets", "products.js"), "w", encoding="utf-8").write("window.AQ=" + json.dumps({"p": P, "m": M}, ensure_ascii=False, separators=(",", ":")) + ";\n")
# old section links from the first version keep working
for old in ("boards-fins", "more"):
    os.makedirs(os.path.join(OUT, old))
    open(os.path.join(OUT, old, "index.html"), "w", encoding="utf-8").write(
        '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../">'
        f'<title>{STORE}</title></head><body><a href="../">{STORE}</a></body></html>\n')
shutil.copy(os.path.join(SRC, "app.js"), os.path.join(OUT, "assets", "app.js"))
for _f in ("brand-swim.mp4", "brand-swim.png", "splash-dive.mp4", "splash.js"):
    shutil.copy(os.path.join(SRC, _f), os.path.join(OUT, "assets", _f))
shutil.copy(os.path.join(SRC, "bundles.js"), os.path.join(OUT, "assets", "bundles.js"))
for b in BLIST:
    print("bundle", b["id"], len(b["s"]), "pieces", b["sum"], "->", b["our"], f'({b["off"]}%)')

json.dump({"name": f"{STORE} أدوات سباحة", "short_name": STORE, "start_url": "./", "scope": "./", "display": "standalone",
           "background_color": "#ffffff", "theme_color": "#0b2545", "lang": "ar", "dir": "rtl",
           "icons": [{"src": "assets/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "assets/icon-512.png", "sizes": "512x512", "type": "image/png"}]},
          open(os.path.join(OUT, "manifest.webmanifest"), "w", encoding="utf-8"), ensure_ascii=False)
for c in CATS:
    print(c[0], len(by[c[0]]))
