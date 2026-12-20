# omoon

Online store for omoon, a moon lamp that follows the real lunar phase, with personalized greeting cards. English and Hebrew (RTL).

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Framer Motion, Lucide, astronomy-engine, Zod. Supabase is optional (analytics only).

## Run it

Needs Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
```

`npm run check` runs types, lint, tests and a production build.

## The page, top to bottom

| Part | File |
| --- | --- |
| Hero: headline, one main button, a link to tonight's moon | `components/sections/Hero.tsx` |
| Tonight's moon: the real moon beside the lamp at the same phase, a scrubbable cycle, and "Discover your birthday moon" | `components/sections/LiveMoon.tsx` |
| Shop: the lamp on a lit stage with the chosen cards beside it, product rows, order summary | `components/shop/Builder.tsx` |
| Card designers (birthday card, 5 designs; scratch-off card, 3 designs), each with its own add button | `components/shop/GiftStudio.tsx`, `components/cards/` |
| Lifestyle images, moon calendar, the eight phases, FAQ | `components/sections/` |
| Cart drawer and the phone purchase bar | `components/cart/` |

The cart starts empty; the lamp and cards go in only when someone adds them. Card designs are saved separately, so people can design a card before deciding to add it; once it is in the cart, edits anywhere update it. Both live in `localStorage` on the visitor's device and are sent to the server only at checkout.

The lamp next to tonight's moon uses 16 renders (`public/renders/lamp/`), cross-faded between the two nearest, so moving through the cycle is smooth. Replace them with product photography later, keeping the file names.

## Prices and options

All in `config/site.ts`: lamp ₪99, birthday card ₪19 (provisional), scratch-off card ₪15 (provisional), maximum quantity, card templates and designs, and `product.availability` (`coming-soon`, `pre-order`, `available`). Copy for every option lives in `locales/`.

## Checkout and payments

`POST /api/checkout` validates the cart, recalculates every price on the server, and checks that each card is complete. It then asks the payment provider for a hosted payment page.

**No provider is connected.** While `product.availability` is `coming-soon`, the cart's checkout button reads "Checkout opens soon" and is disabled, and the route answers `checkout_not_configured`. Nothing is simulated.

To connect one (for example Grow, PayPlus, Cardcom or Stripe):

1. Implement `PaymentProvider.createSession` in `lib/checkout.ts` with the provider's API, returning its hosted payment page URL.
2. Register it in `providers` and set `PAYMENT_PROVIDER` (plus the provider's keys) on the server.
3. Add a webhook route that verifies the provider's signature and creates the order only after a successful payment. Card details should never reach this site.
4. Set `product.availability` to `pre-order` or `available` in `config/site.ts`.

## Deploy to Vercel

Import the repository at vercel.com/new, add the variables from `.env.example`, set `NEXT_PUBLIC_SITE_URL`, and deploy.

## The moon

`lib/moon.ts` uses [astronomy-engine](https://github.com/cosinekitty/astronomy). Results are predictions for the Earth's centre, not observations. Zodiac signs use conventional fixed dates, and the birthday moon is calculated for noon UTC. Constellation figures on the cards are stylized.

## Images and credits

- Product images are computer-generated concept renders, labelled as such on the page.
- The moon's light and dark areas come from `moon_1024.jpg` in the [three.js](https://github.com/mrdoob/three.js) examples. Confirm its terms before commercial launch.
- Fonts: Frank Ruhl Libre, Assistant and Noto Sans Symbols, SIL Open Font License.

## Before launch

- [ ] Payment provider connected and tested end to end, including the webhook
- [ ] Final card prices (now provisional) and delivery terms
- [ ] Contact email and Instagram address (`.env`)
- [ ] Legal name, address and governing law in the privacy policy and terms, reviewed by a lawyer
- [ ] Real product photography in `public/renders/` (keep the file names)
- [ ] Trademark search for the name
