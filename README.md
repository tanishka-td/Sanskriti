# Sanskriti

A static guide to Delhi's heritage: 22 monuments and historic sites in one browsable page, from Qutub Minar and the Red Fort to Chor Minar and Satpula Bridge.

This was my first project. I wrote it while I was learning HTML, CSS and JavaScript, before any formal coursework in web development, and it is where I started.

## What it does

- **22 sites.** `sites.json` holds each site's name, photo, description, location and category.
- **Search.** The search box filters the cards by site name or location as you type.
- **Category filters.** Buttons switch between All, Popular (12 sites) and Hidden Gems (10 sites).
- **Detail popup.** Clicking a card opens a popup with the full description, an embedded Google Map, a strip of nearby places and, where the site has one, a local legend.
- **Fullscreen viewer.** Clicking the photo in the popup opens it full screen.

## Run it locally

There is no build step, but the page loads `sites.json` with `fetch`, so it needs to be served over HTTP rather than opened from disk.

```sh
cd Sanskriti
python -m http.server 8000
```

Then open http://localhost:8000.

## Files

- `index.html` — the page: header, Home / About / Feedback tabs, search, filters, and the popup and image viewer markup.
- `style.css` — all styling.
- `script.js` — loads `sites.json` and handles rendering, search, filters, the popup and the fullscreen viewer.
- `sites.json` — the 22 sites.
- `assets/` — photos and the logo.

Built by Tanishka Dass and Vrinda Bhatt.
