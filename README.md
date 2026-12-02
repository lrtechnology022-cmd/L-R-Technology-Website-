# L R Technology Services Pvt. Ltd. – Website

Static website for L R Technology (Bulk SMS, WhatsApp Business API, IVR, websites, apps, SEO, careers and election management). Plain HTML, CSS and JavaScript, with no build step.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | Page layout and sections |
| `css/styles.css` | All styles (light and dark theme) |
| `js/data.js` | **Content you edit**: services, products, team, client logos, vacancies, certificates, election services |
| `js/main.js` | Page behaviour (tabs, forms, page routing, animations) |
| `assets/` | Logo, favicon, team photos (`assets/team/`), client logos (`assets/clients/`) |

## Super admin panel

Click **LOGIN** on the website (or open `/admin/`) and sign in. From there you can add, edit, reorder and delete:

- Team members (with photo upload)
- Job openings
- Internship certificates (used by Verify Certificate)
- Client logos
- Products
- Election projects and impact figures

Click **Save and publish** and the live website updates immediately. No redeploy is needed.

How it works: Netlify Functions in `netlify/functions/` handle login and saving; content and uploaded images are stored in Netlify Blobs. Anything not saved from the admin panel falls back to the defaults in `js/data.js`.

Settings (Netlify → Site configuration → Environment variables):

| Variable | Purpose |
| --- | --- |
| `ADMIN_USER` | Admin username (default `admin`) |
| `ADMIN_PASSWORD` | First-time admin password. Once changed in the admin panel, the new password is used instead. |
| `SESSION_SECRET` | Signs login sessions. Changing it logs everyone out. |

If the admin password is lost: set a new `ADMIN_PASSWORD` in Netlify, delete the `auth` entry in the `site` blob store (Netlify → Blobs), and redeploy.

## Run locally

```bash
npm install
npx netlify-cli dev
```

## Deploy

```bash
npx netlify-cli deploy --prod --dir . --functions netlify/functions
```
