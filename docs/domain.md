# Moving to your own domain

The code is ready: this is all settings, in this order. Examples use `your-domain.co.za`.
The old `onrender.com` address keeps working throughout, so nothing goes offline.

## Before you start

- [ ] The database is on a paid plan. The free one expires and has no backups.
- [ ] You bought the domain in your own (or the studio's) name, with auto-renewal and two-factor
      sign-in. Whoever controls the domain controls the site and its email.

## 1. Point the domain at the site

1. Render → `gallery-noir` → Settings → **Custom Domains** → add `your-domain.co.za`.
2. Add the DNS records Render shows at the company where you bought the domain.
3. Wait until Render shows the domain as verified, with a certificate, and open it.

Pages show the built-in catalogue, and forms and sign-in fail, until step 2 is done.

## 2. Let the new address use the API

Render → `gallery-noir-api` → Environment → `CORS_ORIGINS`, new address **first**:

```
https://your-domain.co.za,https://gallery-noir.onrender.com
```

No spaces or trailing slashes. The first address is also the one used in emails.

## 3. Tell the site its address

Render → `gallery-noir` → Environment → `VITE_SITE_URL` = `https://your-domain.co.za`. The
redeploy updates link previews, canonical URLs, `robots.txt` and the sitemap.

## 4. Open accounts to everyone

1. [Resend](https://resend.com) → Domains → **Add domain**, and add its DNS records.
2. When it shows **Verified**: Render → `gallery-noir-api` → Environment → `EMAIL_FROM` =
   `Gallery Noir <studio@your-domain.co.za>`.
3. Register with an address that is not the Resend account's. The code should arrive, and the
   "opening soon" notice no longer appears.
4. The artist can now register too. Add their address to `ADMIN_EMAILS`.

Resend only sends. To receive mail at `studio@your-domain.co.za` you also need a mailbox or
forwarding. Until then, replies go to the address in `frontend/src/config/site.js`.

## 5. Finish

- [ ] If Cloudflare Turnstile is on, add the new hostname to its widget.
- [ ] Change the studio's public email in `frontend/src/config/site.js`, if it has a new one.
- [ ] Send a contact message, save a work to the wishlist and publish a journal entry.
- [ ] Share a link on WhatsApp: the preview picture should appear.
- [ ] Add the domain to [Google Search Console](https://search.google.com/search-console) and
      submit `https://your-domain.co.za/sitemap.xml`.
- [ ] After a few days, switch off the `onrender.com` address of the site in Render and remove it
      from `CORS_ORIGINS`.

## Later: the API on the same domain

Moving the API to `api.your-domain.co.za` makes sign-in sessions safer, because the token can then
live in an `HttpOnly` cookie. It needs code changes as well as a new `VITE_API_URL`, and the new
address in the Content-Security-Policy in `render.yaml`.
