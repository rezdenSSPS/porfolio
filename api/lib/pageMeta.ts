import { metaForPath, SITE_URL } from '../../src/data/pages.js'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Swap the home page's head tags in index.html for the requested page's own. */
export function withPageMeta(html: string, pathname: string): string {
  const m = metaForPath(pathname)
  if (!m) return html
  const url = `${SITE_URL}${m.path === '/' ? '/' : m.path}`
  const image = `${SITE_URL}${m.ogImage}`
  const setMeta = (out: string, attr: 'name' | 'property', key: string, value: string) => {
    const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`)
    const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`
    return re.test(out) ? out.replace(re, tag) : out.replace('</head>', `    ${tag}\n  </head>`)
  }
  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`)
  out = setMeta(out, 'name', 'description', m.description)
  out = setMeta(out, 'property', 'og:title', m.title)
  out = setMeta(out, 'property', 'og:description', m.description)
  out = setMeta(out, 'property', 'og:url', url)
  out = setMeta(out, 'property', 'og:image', image)
  out = setMeta(out, 'name', 'twitter:title', m.title)
  out = setMeta(out, 'name', 'twitter:description', m.description)
  out = setMeta(out, 'name', 'twitter:url', url)
  out = setMeta(out, 'name', 'twitter:image', image)
  out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`)
  if (m.jsonLd?.length) {
    const scripts = m.jsonLd
      .map((o) => `<script type="application/ld+json" data-page>${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`)
      .join('\n    ')
    out = out.replace('</head>', `    ${scripts}\n  </head>`)
  }
  // The app renders in the browser, so the raw HTML had an empty #root: no heading for
  // crawlers, link previews or audits that do not run JavaScript. Serve the page's H1 and
  // description there; React replaces the contents of #root on its first render.
  const h1 = m.h1 ?? m.title.replace(/\s*\|.*$/, '')
  out = out.replace(
    '<div id="root"></div>',
    `<div id="root"><main><h1>${esc(h1)}</h1><p>${esc(m.description)}</p></main></div>`,
  )
  return out
}
