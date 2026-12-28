// Собирает index.html и tk/index.html из текстов в content.mjs.
import { mkdirSync, writeFileSync } from 'node:fs'
import { contacts, pages } from './content.mjs'

const site = 'https://shop.atajan.org'
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const arrow = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>'
const dot = '<i class="dot" aria-hidden="true"></i>'
const ext = 'target="_blank" rel="noreferrer"'

const page = (c) => `<!doctype html>
<html lang="${c.lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#0c0d0f" />
    <title>${esc(c.title)}</title>
    <meta name="description" content="${esc(c.description)}" />
    <link rel="canonical" href="${site}${c.path}" />
    <link rel="alternate" hreflang="ru" href="${site}/" />
    <link rel="alternate" hreflang="tk" href="${site}/tk/" />
    <link rel="alternate" hreflang="x-default" href="${site}/" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="${c.locale}" />
    <meta property="og:title" content="${esc(c.title)}" />
    <meta property="og:description" content="${esc(c.description)}" />
    <meta property="og:url" content="${site}${c.path}" />
    <meta property="og:image" content="${site}/social-${c.lang}.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preload" href="/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin />
    <noscript><style>.panel-in{opacity:1!important}.tags{display:none}</style></noscript>
    <script type="module" src="/src/main.js"></script>
  </head>
  <body>
    <a class="skip" href="#chats">${c.skip}</a>
    <canvas class="stage" aria-hidden="true"></canvas>
    <div class="tags" aria-hidden="true">${c.tags.map(([n, p, s]) => `<div class="tag"><b>${n}</b><span class="mono">${p} <em>${s}</em></span></div>`).join('')}</div>

    <header class="topbar">
      <a class="brand mono" href="#top">shop<span class="accent">.</span>atajan<span class="accent">.</span>org</a>
      <nav aria-label="${c.lang === 'ru' ? 'Разделы' : 'Bölümler'}">${c.nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
      <div class="lang mono"><a href="/" hreflang="ru" lang="ru"${c.lang === 'ru' ? ' aria-current="true"' : ''}>ru</a><a href="/tk/" hreflang="tk" lang="tk"${c.lang === 'tk' ? ' aria-current="true"' : ''}>tm</a></div>
    </header>

    <main id="top">
      <section class="panel hero" style="--len: 1.35">
        <div class="panel-in">
          <h1 class="h1-${c.lang}">${c.h1[0]}<br />${c.h1[1]}${dot}</h1>
          <p class="lead">${c.lead}</p>
          <p class="now mono"><i aria-hidden="true"></i><span class="muted">${c.now[0]}</span> ${c.now[1]}</p>
          <div class="actions"><a class="button primary" href="#contact">${c.ask}</a><a class="button" href="#chats">${c.look}</a></div>
        </div>
      </section>

      <section class="panel" id="chats" style="--len: 2.4">
        <div class="panel-in"><h2>${c.chats[0]}</h2><p>${c.chats[1]}</p></div>
      </section>

      <section class="panel" id="shelf" style="--len: 3.6">
        <div class="panel-in"><h2>${c.shelf[0]}</h2><p>${c.shelf[1]}</p></div>
      </section>

      <section class="panel" id="buyer" style="--len: 3.2">
        <div class="panel-in"><h2>${c.buyer[0]}</h2><ol class="steps">${c.buyer[1].map((s) => `<li>${s}</li>`).join('')}</ol></div>
      </section>

      <section class="panel right" id="seller" style="--len: 1.9">
        <div class="panel-in"><h2>${c.seller[0]}</h2><p>${c.seller[1]}</p></div>
      </section>

      <section class="panel" id="qr" style="--len: 1.9">
        <div class="panel-in"><h2>${c.code[0]}</h2><p>${c.code[1]}</p><p class="small">${c.code[2]}</p></div>
      </section>

      <section class="panel wide" id="features" style="--len: 1.6">
        <div class="panel-in"><h2>${c.features[0]}</h2><dl>${c.features[1].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div>
      </section>

      <section class="panel end" id="contact" style="--len: 1.25">
        <div class="panel-in">
          <h2>${c.end[0]}</h2>
          <p>${c.end[1]}</p>
          <div class="actions"><a class="button primary" href="${contacts.telegram}" ${ext}>${c.write}</a><a class="button" href="${contacts.whatsapp}" ${ext}>WhatsApp</a><a class="button" href="tel:${contacts.tel}">${contacts.phone}</a></div>
          <p class="links"><a href="mailto:${contacts.email}">${contacts.email}</a><a href="https://atajan.org${c.lang === 'tk' ? '/tk/' : '/'}">${c.works} ${arrow}</a></p>
          <footer class="footer"><span>© 2026 ${c.owner}</span><span>${c.note}</span></footer>
        </div>
      </section>
    </main>
    <script type="application/json" id="scene-data">${JSON.stringify({ bubbles: c.bubbles, screens: [0, 1, 2, 3].map((n) => `/screens/${c.lang}-${n}.webp`) }).replaceAll('<', '\\u003c')}</script>
  </body>
</html>
`

mkdirSync('tk', { recursive: true })
for (const c of Object.values(pages)) writeFileSync(c.file, page(c))
