# Structure, and how it grows into a store

```
app/[locale]/        Pages. The layout sets language and direction
app/api/             Checkout and analytics endpoints
components/sections/ Homepage sections, one file each
components/moon/     Moon drawing
components/cards/    Greeting card designers
components/cart/     Cart state, drawer and sticky purchase bar
components/shop/     The product builder
components/ui/       Shared pieces
config/site.ts       Brand facts, price, status, feature flags
lib/                 Moon maths, validation, storage, analytics, languages
locales/             All copy
styles/              Design tokens and base styles
supabase/            Database schema
```

## Rules worth keeping

- Components receive copy as props. They never contain it.
- All writes go through `lib/api.ts` (checks) and `lib/storage.ts` (database).
- Checkout never reports success unless a payment provider returns a real payment page.

## Adding a store later

| Feature | Where it goes |
| --- | --- |
| Product pages and more products | `app/[locale]/products/[slug]`, reading the `Catalog` interface in `lib/catalog/types.ts` |
| Variants | Only one lamp exists today. Add variants to `config/site.ts` and `lib/cart.ts` once they are decided |
| Cart | Done, in the browser (`lib/cart.ts`). Move it server-side if accounts are added |
| Checkout | Route and provider interface ready (`lib/checkout.ts`); connect a hosted payment page |
| Inventory | Reserve stock in a database transaction when payment starts |
| Order tracking and accounts | `app/[locale]/account`, with Supabase Auth and row level security per customer |

`site.product.status` already covers `pre-order` and `available`, with copy in both languages.
