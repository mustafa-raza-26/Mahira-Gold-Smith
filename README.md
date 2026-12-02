# Mahira Gold Smith

React (Vite) + Firebase (Firestore + Auth).

1. `npm install`
2. Firebase console: create project, add a Web app, enable Firestore and Authentication (Email/Password).
3. Authentication > Users > Add user (this is the admin login).
4. Copy `.env.example` to `.env` and fill in the web app config.
5. Paste `firestore.rules` in Firestore > Rules, replace ADMIN_EMAIL_HERE with the admin email, publish.
6. Edit `src/config.js` (WhatsApp number, social links, phone, address).
7. `npm run dev`. Site: `/`, admin: `/admin`.

## Cloudinary (product photos)
Cloudinary > Settings > Upload > add an **unsigned** upload preset. Put the cloud name and preset name in `.env`.

## Gold rate
Admin > Rates. Enter today's 24K and 22K per tola. It shows in a banner on the site.

## SEO checklist (do after deploying)
1. Replace every `YOUR-DOMAIN.com` in `index.html`, `public/robots.txt` and `public/sitemap.xml`. Fill the address, phone and social links in the JSON-LD block. Add a 1200x630 `public/og.jpg`.
2. Verify the domain in Google Search Console, submit `sitemap.xml`, and request indexing.
3. Create and verify a Google Business Profile (name "Mahira Gold Smith", same address and phone). This is what ranks for shop-name searches and Maps.
4. Use the same name, address and phone on Facebook and Instagram, and link the website from both.
5. Bing Webmaster Tools (Opera and DuckDuckGo use Bing's index).
