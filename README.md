# J&S Excavation LLC — Website

Static multi-page site for J&S Excavation LLC, built from the design in `docs/Complete Design/` and deployed to [Render](https://render.com) as a static site.

## Pages

| Route | File |
|-------|------|
| Home | `/` → `index.html` |
| Services | `/services.html` |
| Our Work | `/gallery.html` |
| Contact | `/contact.html` |

## Local development

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview   # optional — serve dist locally
```

Output goes to `dist/`.

## Deploy to Render

### Option A — Cursor + Render MCP

This project includes Render MCP at `.cursor/mcp.json` pointing to `https://mcp.render.com/mcp`.

1. Open **Cursor Settings → MCP** and confirm the **render** server is listed.
2. Click **Connect** next to Render and complete OAuth in your browser.
   - Or use Render’s [Cursor install deeplink](cursor://anysphere.cursor-deeplink/mcp/install?name=render&config=eyJ1cmwiOiJodHRwczovL21jcC5yZW5kZXIuY29tL21jcCIsImF1dGgiOnsiQ0xJRU5UX0lEIjoiY3Vyc29yIn19).
3. In chat, ask the agent to deploy, e.g. *Set my Render workspace to [name]* then *Create a static site from this repo using render.yaml*.

See [Render MCP docs](https://render.com/docs/mcp-server).

### Option B — Render Dashboard

1. Push this repo to GitHub (or GitLab/Bitbucket).
2. In Render: **New → Static Site**.
3. Connect the repo.
4. Settings:
   - **Build command:** `npm install && npm run build`
   - **Publish directory:** `dist`
5. Deploy.

Alternatively, use the included `render.yaml` blueprint: **New → Blueprint** and point it at this repo.

## Updating content from design files

Design source files live in `docs/Complete Design/*.dc.html`. To regenerate the site pages after design changes:

```bash
node scripts/convert-dc.mjs
npm run build
```

## Assets

Site images live in `public/assets/` (copied from `docs/Complete Design/assets/`). Vite serves them at `/assets/…`.

## Contact form

The contact form is a demo — it shows a success message in the browser but does not send email. Wire it to a backend (Formspree, Render web service, etc.) before launch.
