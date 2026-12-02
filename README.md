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

## Common updates

- **Team photo**: put the image in `assets/team/` and set `ph` for that person in `js/data.js` (e.g. `/assets/team/jayant.jpg`). Until the file exists, initials are shown.
- **Client logo**: put the image in `assets/clients/` with the file name used in `CLIENT_LOGOS` in `js/data.js`. Until then, the client's name is shown.
- **Job openings**: edit `VAC` in `js/data.js` (use `[]` for "no openings").
- **Internship certificates**: add entries to `CERTS` in `js/data.js`.

## Run locally

```bash
npx serve .
```

## Deploy

Hosted on Netlify. Every push to `main` redeploys the site automatically when the Netlify site is linked to this repository; otherwise deploy with `npx netlify-cli deploy --prod --dir .`.
