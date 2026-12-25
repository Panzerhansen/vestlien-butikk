# Vestlien Marketing Merch (nettbutikk.vestlien.no)

Merch knyttet til kurs.vestlien.no og bok.vestlien.no. Statisk side (public/index.html) + én funksjon (api/shop.mjs).
Kassen åpner når SHOP_STRIPE_KEY er satt og alle produkter har Gelato-ID (catalog.mjs).

## Miljøvariabler (Vercel)
- `SHOP_STRIPE_KEY`: Stripe-nøkkel fra Vestlien-kontoen (samme som kurs og bok). sk_test_ til testing.
- `SHOP_STRIPE_WEBHOOK_SECRET`: whsec_ fra webhooken https://nettbutikk.vestlien.no/api/shop?a=webhook (checkout.session.completed, checkout.session.async_payment_succeeded).
- `GELATO_API_KEY`: samme Gelato-konto som Trendfyr.
- `GELATO_ORDER_TYPE`: `order` (standard, ekte produksjon) eller `draft` (utkast som må godkjennes i Gelato).
- `SHOP_FORCE_OPEN=1`: åpner kassen med live-nøkkel før alle Gelato-produkter er fylt inn.

## Gjenstår før ekte salg
Gelato productUid og trykkfiler er på plass (19.12.2026). Ordrene går rett til produksjon (sett GELATO_ORDER_TYPE=draft for utkast).

## Sider for Google (19.12.2026)
Butikken bruker ekte URL-er (/produkt/<id>, /kategori/<k>, /info/<k>) i stedet for #/-lenker. Gamle #/-lenker sendes videre i nettleseren.
Hver side er forhåndsrendret til statisk HTML med egen tittel, metabeskrivelse, canonical, Open Graph og schema (Product med Offer, frakt og returvilkår, CollectionPage, BreadcrumbList).
Produktbilder (ett per farge) ligger i public/bilder/, og sitemap.xml har alle sider med bilder.

**Kjør byggeskriptet på nytt når produkter, tekster eller priser endres i public/index.html:**
```
npm i --prefix /tmp/byggeverktoy playwright-core @fontsource/geist @fontsource/geist-mono @fontsource/instrument-serif
NODE_PATH=/tmp/byggeverktoy/node_modules node scripts/build-pages.mjs
```
Krever Google Chrome (sett CHROME=/sti/til/chrome ved behov). Husk også catalog.mjs (prisene der er fasit i kassen).

## Merchant Center (25.12.2026)
Konto 5943825134 (marius@maverix.no), kun gratisoppføringer. Feed: https://nettbutikk.vestlien.no/merchant-feed.xml, lages av byggeskriptet (én vare per farge og størrelse). Variantlenker: /produkt/<id>?farge=navy&str=M.
Ikke fjern `google-site-verification` i public/index.html. Selgerinfo ligger i `S` i public/index.html og i bunnlinjen.
