# Dress Store

A responsive, static fashion storefront built with HTML, CSS and vanilla JavaScript.

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server. No build step or package installation is required.

## Included

- Home, collections, product details, about, contact, help/policies and wishlist pages.
- Product category, size, color, brand, maximum-price and text-search filters with sorting.
- Product gallery, image zoom, size guide, reviews, cart quantity controls and a `SAVE10` demo coupon.
- Cart and wishlist saved in the current browser using local storage.
- Responsive layouts, keyboard-visible focus styles, semantic page structure, image alt text, lazy-loaded catalog imagery and page descriptions/Open Graph metadata.
- Checkout form validation, a clearly labelled demo payment flow for UPI/card, and cash on delivery.
- A local-only demo order receipt and responsive layouts for small screens.

## Not connected

This repository is a front-end demo, not a production commerce backend. Demo orders are saved only in the current browser and do not reach the store. UPI/card payments are simulated; no money is charged and no card details should be entered. Email and SMS confirmations are preview-only and are not sent. Real order handling, secure order storage, payment processing, and email/SMS delivery require a server and payment/messaging providers.

WhatsApp order requests remain disabled until a real store number is configured in `script.js` as `STORE_WHATSAPP_NUMBER` (digits only, including country code). The contact form also needs a server-side form service before it can deliver messages. Confirm product stock, pricing, business contact details, return terms, and all sample ratings/reviews before publishing.

For deployment, publish the folder on a static host such as Netlify or Vercel and use the host's HTTPS domain. A production launch still requires the missing commerce, identity, and payment services to be integrated securely.
