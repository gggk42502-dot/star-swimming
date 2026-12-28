# By Shawky store (AQUA Store products, 5% off)

Live: https://gggk42502-dot.github.io/star-swimming/aqua/

This folder is **generated**. Don't edit the HTML by hand. Edit the data in
`tools/aqua-build/` and run the generator again.

## Rules for the store

- Brand on the store is **By Shawky**. The products are AQUA Store products sold with Aqua's agreement.
  Don't use Aqua's logo or site design as the store's own, and nothing should say it is aqua-swimming.com.
- Every price = Aqua's price minus 5%, rounded to the pound (`r = floor(price * 0.95 + 0.5)`),
  then made a round number by its last digit (owner's rule, 28 December):
  0–3 goes down to 0, 4–7 goes to 5, 8–9 goes up to the next 0.
  Examples: 113→110, 114→115, 117→115, 118→120, 119→120. This is not plain "nearest 5"
  (that would make 113 into 115). It applies to each size's own price too.
- Each product shows its **real** discount after rounding, as a whole percent:
  `round((aqua_price - our_price) * 100 / aqua_price)`. Don't write a flat "5%" anywhere.
  If rounding leaves no discount (e.g. 40 → 38 → 40), show the price with no badge and no struck price.
- Orders go by WhatsApp to `201090768199`. Payment on delivery.
- Categories are Aqua's own 13 categories, with Aqua's names (see `CATS` in `gen.py`).
- Images are linked from Aqua's own image hosts (`aquaswimmingprice.com/uploads/products/…` and
  `aqua-swimming.com/images/…`). Not copied into the repo.

## Source: where each piece of data comes from on aqua-swimming.com

| Data | Aqua page |
|---|---|
| Product list, name, code, price, old price, stock text, card image | `https://aqua-swimming.com/products?category=<id>` for ids 3–15 (see table below) |
| Sizes (with each size's price and sold-out mark), colors (sold-out mark), all photos, tip text, size guide | each product page `https://aqua-swimming.com/products/<handle>` |
| Robe colors per size, with "متبقي N" stock | only visible in a browser after clicking each size on the robe pages |

Aqua category ids: 6 برنس وتربروف أكوا, 5 مايوهات سباحة, 3 نظارات سباحة, 4 بونيه سباحة,
10 شنط سباحة, 9 بورد سباحة, 8 زعانف السباحة, 7 لايف جاكت, 11 أدوات سباحة, 12 استك سباحة,
13 كاش مايوه, 14 شورت وتربروف أكوا, 15 ستوب واتش.

Note: the container shell can't reach aqua-swimming.com (proxy blocks it). Use WebFetch (at most ~4
at a time, it is rate-limited) or the browser.

## Data files (`tools/aqua-build/`)

- `raw.txt`: the listing. Lines `#cat <key>` then
  `product url | name | code | price | old price | stock text | image url`.
  Keys: robes (category 6 and the short, category 14), suits (5), cash (13), goggles (3), caps (4),
  tools (11), bands (12), bags (10), boards (9), fins (8), safety (life jackets 7 and stopwatches 15).
  Stock text is copied as Aqua shows it: `متوفر للطلب`, `متبقي N قطع`, or `غير متوفر حاليًا`.
- `details.tsv`: one line per product, `handle<TAB>json`, every handle in raw.txt must be here.
  `{"sz":[[label, price or null, soldout 0/1]], "col":[[label, soldout 0/1]], "img":[...], "desc":"", "guide":""}`.
  `img` items are full URLs or bare file names on `aquaswimmingprice.com/uploads/products/` (no
  extension; the page tries .png, .jpg, .webp, .jpeg). `guide` is `size:age/length/width/sleeve;…`.
  Robes have `"colAfterSize":true`.
- `robecolors.txt`: `size|color[:left],color[:left],…` for the robe (sizes 0–XXL) and the X0 robe.

## Rebuild

```
python3 -I tools/aqua-build/gen.py aqua store
```

Run from the repo root. It rewrites `aqua/` (keeping this README), copies shared assets from `store/assets`,
and prints the count per category. Then commit and push `main`.

## Daily sync (what to check)

1. Re-read the 13 category pages and compare with `raw.txt`: new or removed products, price, old
   price, stock text, card image.
2. For changed or new products, re-read the product page and update `details.tsv`.
3. Re-check the robe colors per size in the browser and update `robecolors.txt`.
4. Rebuild, commit, push, and tell the owner in Egyptian Arabic what changed.

## Packages (باكيجات) — `aqua/packages/`

The owner asked (28 December) for packages to live **only** in their own tab "باكيجات" (`aqua/packages/`).
Don't put packages on the home page or at the top of any other page.

Copied from Aqua's bundles page `https://aqua-swimming.com/bundles` (the builder at `?level=N`).
Data is in `tools/aqua-build/bundles.json`: the 8 packages (أكوا ديو، فلو، سبرينت، بلس، فيت، برو، لوكس، إيليت),
their pieces, and for each piece the products the buyer can switch to ("تغيير الموديل"), by Aqua product code.
Every code must exist in `raw.txt` or the build stops.

Price rule, same as Aqua's builder, then ours on top:
- Aqua: sum of the chosen pieces' Aqua prices (each size's own price), discount % = number of pieces + 1
  (2 pieces = 3%, 13 pieces = 14%, max 14%), rounded **down** to 5.
- By Shawky: that Aqua package price, minus 5%, then the owner's rounding rule above.
- Removing a piece lowers the discount, like on Aqua. The "المايوه أو الشورت" piece must be picked by the buyer.

Daily sync: re-check the bundles page (package names, pieces, prices "قبل/بعد") and each piece's
"تغيير الموديل" list; update `bundles.json` if anything changed, then rebuild.
