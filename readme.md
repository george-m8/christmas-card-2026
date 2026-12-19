# Christmas Card

A receipt-style Christmas card website to send in place of a real card.

1. The page prints a little "card order" box asking for your name and favourite thing.
2. On submit, an ASCII Christmas tree prints line by line and starts twinkling (lights, sparkles, a shimmering star) above **Merry Christmas {NAME}**.
3. After a short pause the receipt feeds on and prints one of three very sincere messages featuring their favourite thing, signed *With Love, George & Lucy xoxo*.

Styled with [receipt-css](https://github.com/george-m8/receipt-css), in the spirit of [chris-birthday-card](https://github.com/george-m8/chris-birthday-card).

## Files

- `index.html` - page markup
- `style.css` - card styles on top of receipt-css
- `card.js` - printer animation, tree generation, twinkling and messages
- `receipt-css/` - vendored copy of `text.css`, `layout.css` and `inputs.css` from receipt-css
- `netlify.toml` - Netlify config (no build step)

## Editing

- **Messages:** edit the `MESSAGES` array at the top of `card.js`. `{THING}` is replaced with their favourite thing.
- **Tree shape:** edit `TIERS` in `card.js` (row widths per tier).
- **Glyphs:** `LEAVES`, `LIGHT_GLYPHS`, `SPARKLE_CYCLE` and `STAR_CYCLE` in `card.js`.
- **Colours:** the `--xmas-*` variables at the top of `style.css`.

## Run locally

It's plain static files, so any static server works:

```bash
uv run python -m http.server 8000
```

Then open http://localhost:8000.

## Deploy to Netlify

1. Push this repo to GitHub.
2. In Netlify: **Add new site > Import an existing project**, pick the repo.
3. Leave the build command empty; the publish directory (`.`) comes from `netlify.toml`.

To pull in a newer receipt-css, copy the three CSS files over the ones in `receipt-css/`.
