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
