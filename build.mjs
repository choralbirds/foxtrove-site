// Builds the Foxtrove website into docs/, which is the folder that gets published.
// Run it with: node build.mjs
//
// - src/index.html is the landing page; src/privacy.html, terms.html and support.html are the other pages.
//   Each holds only its own content: this script adds the shared header, footer and <head>.
// - static/ is copied across as it is (styles, fonts, images).
// Links are relative, so the site works at a domain's root and inside a folder alike.

import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'docs');

/** The address the site is published at. Used for the share image and the canonical links, which must be absolute. */
const SITE = 'https://www.foxtrove.app';
const EMAIL = 'support@foxtrove.app';

const PAGES = [
  { file: 'index.html', path: '', title: 'Foxtrove: know what it’s worth before you buy it', description: 'Photograph any object in a charity shop or at a car boot and see what it really sells for. Real sold prices, with the listings behind them.' },
  { file: 'privacy.html', path: 'privacy/', title: 'Privacy policy · Foxtrove', description: 'What personal information Foxtrove uses, why, and what you can do about it.' },
  { file: 'terms.html', path: 'terms/', title: 'Terms of use · Foxtrove', description: 'The agreement between you and Foxtrove for using the app.' },
  { file: 'support.html', path: 'support/', title: 'Support · Foxtrove', description: 'Contact Foxtrove, cancel a subscription or delete your account.' },
];

function layout(page, content) {
  // How to get back to the top of the site from this page.
  const up = page.path ? '../' : '';
  const body = page.path ? `<article class="doc">\n${content}\n</article>` : content;
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page.title}</title>
<meta name="description" content="${page.description}">
<link rel="canonical" href="${SITE}/${page.path}">
<meta property="og:type" content="website">
<meta property="og:title" content="${page.title}">
<meta property="og:description" content="${page.description}">
<meta property="og:url" content="${SITE}/${page.path}">
<meta property="og:image" content="${SITE}/assets/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#00C76B">
<link rel="icon" type="image/png" href="${up}favicon.png">
<link rel="apple-touch-icon" href="${up}assets/icon-180.png">
<link rel="stylesheet" href="${up}assets/style.css">
</head>
<body>
<div class="wrap">
<header class="top">
  <a class="brand" href="${up || './'}"><img src="${up}assets/fox.svg" width="34" height="34" alt="">Foxtrove</a>
  <nav><a href="${up}support/">Support</a></nav>
</header>
<main>
${body}
</main>
<footer class="foot">
  <div class="row">
    <div><a href="${up}privacy/">Privacy policy</a><a href="${up}terms/">Terms</a><a href="${up}support/">Support</a><a href="mailto:${EMAIL}">${EMAIL}</a></div>
    <div>© 2026 Foxtrove</div>
  </div>
  <p>Foxtrove is independent. It is not affiliated with, sponsored by or endorsed by eBay, Vinted, Etsy or Facebook, whose names are trade marks of their owners.</p>
</footer>
</div>
</body>
</html>
`;
}

// Empty the folder without removing it, so a preview server that is serving it does not block the build.
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) rmSync(join(out, name), { recursive: true, force: true });
cpSync(join(here, 'static'), out, { recursive: true });

for (const page of PAGES) {
  const content = readFileSync(join(here, 'src', page.file), 'utf8').trim();
  const folder = join(out, page.path);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'index.html'), layout(page, content));
}

// A page for addresses that do not exist. It can be reached from any depth, so its links are absolute.
writeFileSync(
  join(out, '404.html'),
  layout({ path: '', title: 'Page not found · Foxtrove', description: 'That page does not exist.' }, `<article class="doc"><h1>That page isn't here</h1><p>It may have moved. Try the <a href="/">home page</a> or <a href="/support/">support</a>.</p></article>`)
    .replaceAll('href="assets/', 'href="/assets/')
    .replaceAll('src="assets/', 'src="/assets/')
    .replaceAll('href="favicon.png"', 'href="/favicon.png"')
    .replaceAll('href="./"', 'href="/"')
    .replace(/href="(privacy|terms|support)\/"/g, 'href="/$1/"'),
);

console.log(`Built ${PAGES.length} pages into docs/`);
