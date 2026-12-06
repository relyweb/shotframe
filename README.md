# ShotFrame

Turn plain screenshots into beautiful, shareable images in 5 seconds. 100% in-browser (Canvas API), static, no build step.

Live: https://relyweb.github.io/shotframe/

## Run locally
Open `index.html`, or `python3 -m http.server` and visit http://localhost:8000.

## Set up Pro (Lemon Squeezy)
1. Create a store at lemonsqueezy.com.
2. Create a product "ShotFrame Pro" with two subscription variants: $6/month and $39/year.
3. In the product, enable **Generate license keys** (activation limit e.g. 3, length = subscription).
4. Copy the product's checkout (share) URL.
5. In `app.js`, set `CONFIG.checkoutUrl` to that URL.
6. Buyers receive a license key by email; they paste it in "Enter license key". The app POSTs `license_key` to `https://api.lemonsqueezy.com/v1/licenses/validate` and unlocks Pro if `valid === true` (stored in localStorage).

Note: validation is client-side; a determined user can bypass it. That is the accepted trade-off for a zero-backend tool.

## Deploy (GitHub Pages)
Push to `main`, then Settings > Pages > Deploy from branch `main` / root. Or:
```
gh api -X POST repos/<owner>/shotframe/pages -f 'source[branch]=main' -f 'source[path]=/'
```
Update the canonical/OG URLs in `index.html` and `sitemap.xml` if your URL differs.

## Required: lock licenses to your store
In `app.js` set `CONFIG.storeId` to your Lemon Squeezy store ID (Settings → Stores, numeric). Until it's set, a valid license key from *any* Lemon Squeezy store unlocks Pro.
Stored keys are re-checked weekly, so a cancelled or expired subscription loses Pro automatically.
