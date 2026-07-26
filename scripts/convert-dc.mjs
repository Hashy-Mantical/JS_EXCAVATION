import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const designDir = join(root, 'docs', 'Complete Design');

const pages = [
  { src: 'index.dc.html', dest: 'index.html', active: 'home' },
  { src: 'services.dc.html', dest: 'services.html', active: 'services' },
  { src: 'gallery.dc.html', dest: 'gallery.html', active: 'gallery' },
  { src: 'contact.dc.html', dest: 'contact.html', active: 'contact' },
];

function convert(raw, active) {
  let html = raw;

  // Extract helmet block into real head content
  const helmetMatch = html.match(/<helmet>([\s\S]*?)<\/helmet>/i);
  const helmet = helmetMatch ? helmetMatch[1].trim() : '';

  // Extract body content from x-dc
  const bodyMatch = html.match(/<x-dc>([\s\S]*?)<\/x-dc>/i);
  let body = bodyMatch ? bodyMatch[1].replace(/<helmet>[\s\S]*?<\/helmet>/i, '').trim() : '';

  // Remove DC script blocks
  body = body.replace(/<script type="text\/x-dc"[\s\S]*?<\/script>/gi, '');

  // Unwrap sc-if blocks (defaults shown in design)
  body = body.replace(/<sc-if[^>]*>([\s\S]*?)<\/sc-if>/gi, '$1');

  // Fix DC template expressions in attributes
  body = body.replace(/\s+onSubmit="\{\{ submit \}\}"/gi, '');
  body = body.replace(/\s+onClick="\{\{ reset \}\}"/gi, ' data-contact-reset');

  // Fix page links
  body = body.replace(/index\.dc\.html/g, '/');
  body = body.replace(/services\.dc\.html/g, '/services.html');
  body = body.replace(/gallery\.dc\.html/g, '/gallery.html');
  body = body.replace(/contact\.dc\.html/g, '/contact.html');

  // Fix asset paths for Vite public folder
  body = body.replace(/src="assets\//g, 'src="/assets/');

  // Nav active states
  const navLinks = {
    home: { href: '/', weight: active === 'home' ? '600' : 'normal', color: active === 'home' ? '#17120E' : '#6B6154' },
    services: { href: '/services.html', weight: active === 'services' ? '600' : 'normal', color: active === 'services' ? '#17120E' : '#6B6154' },
    gallery: { href: '/gallery.html', weight: active === 'gallery' ? '600' : 'normal', color: active === 'gallery' ? '#17120E' : '#6B6154' },
    contact: { href: '/contact.html', weight: active === 'contact' ? '600' : 'normal', color: active === 'contact' ? '#17120E' : '#6B6154' },
  };

  for (const [key, { href, weight, color }] of Object.entries(navLinks)) {
    const labels = { home: 'Home', services: 'Services', gallery: 'Our Work', contact: 'Contact' };
    const re = new RegExp(
      `<a href="${href.replace(/\//g, '\\/')}" style="text-decoration:none;color:[^"]*"([^>]*)>${labels[key]}</a>`,
      'g'
    );
    body = body.replace(
      re,
      `<a href="${href}" style="text-decoration:none;color:${color};font-weight:${weight}"$1>${labels[key]}</a>`
    );
  }

  // Contact form: split success vs form panels for vanilla JS
  if (active === 'contact') {
    body = body.replace(
      /<div style="background:#EDE4D5;padding:clamp\(26px,3.4vw,44px\);border-radius:2px">\s*([\s\S]*?)<\/div>\s*(?=<\/section>)/,
      (_, inner) => {
        const formMatch = inner.match(/<form[\s\S]*?<\/form>/);
        const successMatch = inner.match(
          /<div style="min-height:420px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:16px">[\s\S]*?<\/div>/
        );
        if (!formMatch || !successMatch) return _;
        const form = formMatch[0].replace('<form', '<form id="contact-form"');
        const success = successMatch[0].replace(
          '<button type="button"',
          '<button type="button" id="contact-reset"'
        );
        return `<div style="background:#EDE4D5;padding:clamp(26px,3.4vw,44px);border-radius:2px" id="contact-panel">
          <div id="contact-success" hidden>${success}</div>
          <div id="contact-form-wrap">${form}</div>
        </div>`;
      }
    );
  }

  if (active === 'gallery') {
    body = body.replace(
      /<section style="max-width:1240px;margin:0 auto;padding:0 clamp\(20px,5vw,56px\) clamp\(64px,8vw,110px\);display:grid;grid-template-columns:repeat\(auto-fit,minmax\(300px,1fr\)\);gap:clamp\(20px,3vw,36px\)">/,
      '<section class="gallery-grid" style="max-width:1240px;margin:0 auto;padding:0 clamp(20px,5vw,56px) clamp(64px,8vw,110px)">'
    );
    body = body.replace(
      /<figure style="margin:0">\s*<img src="(\/assets\/[^"]+)" alt="([^"]*)" style="width:100%;aspect-ratio:3\/4;object-fit:cover;border-radius:2px">/g,
      '<figure><div class="gallery-photo"><img src="$1" width="1200" height="1600" alt="$2"></div>'
    );
  }

  const scripts = active === 'contact'
    ? '    <script type="module" src="/src/main.js"></script>\n    <script type="module" src="/src/contact.js"></script>'
    : '    <script type="module" src="/src/main.js"></script>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
${helmet.split('\n').map((l) => '    ' + l.trim()).join('\n')}
    <link rel="stylesheet" href="/src/styles/global.css">
</head>
<body>
${body}
${scripts}
</body>
</html>
`;
}

mkdirSync(join(root, 'scripts'), { recursive: true });

for (const page of pages) {
  const raw = readFileSync(join(designDir, page.src), 'utf8');
  const out = convert(raw, page.active);
  writeFileSync(join(root, page.dest), out, 'utf8');
  console.log('Wrote', page.dest);
}
