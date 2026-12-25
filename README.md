# Hima Harshitha Janjanam — Portfolio

A static portfolio website made with HTML, CSS, vanilla JavaScript and JSON. No build step.

## What each file does

| File | What it does |
|---|---|
| `index.html` | The empty page layout: navigation, sections, footer |
| `css/style.css` | Colours, layout, light and dark themes, mobile design |
| `js/main.js` | Reads the JSON and builds the page; filters, search, popup, theme |
| `data/portfolio.json` | All your content. **Edit this to update the site** |
| `assets/` | Photo, résumé, favicon, project illustrations |
| `.nojekyll` | Tells GitHub Pages to publish files as they are |

**How it works:** browser opens `index.html` → `main.js` fetches `portfolio.json` → JavaScript creates the sections.

## Run on your computer

Double-clicking `index.html` will **not** work, because browsers block `fetch` for local files.

- **VS Code:** install the Live Server extension, right-click `index.html`, choose *Open with Live Server*.
- **Python:** in this folder run `python -m http.server 8000`, then open `http://localhost:8000`.

## Deploy with GitHub Pages

1. Create a **public** repository, for example `portfolio`.
2. Upload the **contents** of this folder (not the folder itself), so `index.html` is at the top level.
3. Commit to the `main` branch.
4. Go to **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
5. Wait a few minutes, then open `https://hima-prog.github.io/portfolio/`.
6. Test the résumé download, links, theme and popup on your phone.

`.nojekyll` is a hidden file. If it is missing after upload, create an empty file with that name on GitHub.

## Editing content

- Change text in `data/portfolio.json`, and update `lastUpdated`.
- JSON rules: use double quotes, put commas between items, no comma after the last item.
- To add a project link, fill `links.github` or `links.demo`. The button appears automatically.
- To add your own part in a project, fill `contribution`.
- To hide your phone number, set `"phone": ""`. It is also inside `resume.pdf`.
- To replace the résumé or photo, keep the same file names.
- For a real contact form, create a form on Formspree and paste its URL into `formspreeEndpoint`.
  Without it, the form opens the visitor's email app.

The page title and preview text for search engines are in `index.html`, not in the JSON.
After deployment, you can change `og:image` in `index.html` to the full photo URL so link previews show it.
