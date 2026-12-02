# lucianapaes.github.io

Portfolio site, published with GitHub Pages at https://lucianapaes.github.io.

## Structure

```
index.html            the whole site (EN/PT, all case studies)
<page>/index.html     generated copies so /account/, /about/... open directly (don't edit)
404.html              generated copy: unknown addresses fall back to the home
scripts/              gerar-paginas.mjs, which regenerates the copies above
img/                  case study screenshots and the cover photo
icons/                favicon variants referenced in <head>
favicon.ico           kept at the root: browsers request it there
apple-touch-icon.png  kept at the root: iOS requests it there
.nojekyll             serves files as-is, without Jekyll
```

New images go in `img/` and are referenced as `/img/name.png` in `index.html` (with the leading slash, since pages live in subfolders).

After any change to `index.html`, run `node scripts/gerar-paginas.mjs` before publishing.
