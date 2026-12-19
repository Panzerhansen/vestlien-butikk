# Vestlien Butikk (nettbutikk.vestlien.no)

Merch knyttet til kurs.vestlien.no og bok.vestlien.no. Statisk side (public/index.html) + én funksjon (api/shop.mjs).
Kassen står i demomodus til `SHOP_STRIPE_KEY` er satt.

## Miljøvariabler (Vercel)
- `SHOP_STRIPE_KEY`: Stripe-nøkkel fra Vestlien-kontoen (samme som kurs og bok). sk_test_ til testing.
- `SHOP_STRIPE_WEBHOOK_SECRET`: whsec_ fra webhooken https://nettbutikk.vestlien.no/api/shop?a=webhook (checkout.session.completed, checkout.session.async_payment_succeeded).
- `GELATO_API_KEY`: samme Gelato-konto som Trendfyr.
- `GELATO_ORDER_TYPE`: `draft` (standard) eller `order` (ekte produksjon).
- `SHOP_FORCE_OPEN=1`: åpner kassen med live-nøkkel før alle Gelato-produkter er fylt inn.

## Gjenstår før ekte salg
Gelato productUid i catalog.mjs (GELATO_UID), trykkfiler i public/print/<motiv>-dark|light.png, fjerne noindex.
