import type { MiddlewareHandler } from 'hono'

// The services, industries and projects moved to Lowkey Studio; reznicek.xyz stays as a
// personal page. With STUDIO_REDIRECT=on every moved page answers 301 to the same path on
// lwkstudio.com. Leave it off until the studio site is live: browsers remember a 301.

const STUDIO = 'https://lwkstudio.com'

// Not listed on purpose, they stay here: home, about, contact, legal pages, /klient and
// /admin (their data is in this site's database). /ukazky/<file>.jpg are this site's images.
const MOVED =
  /^(?:\/en)?\/(?:services|projects|project\/[^/]+)\/?$|^\/(?:sluzby|obory|poptavka)(?:\/[^/.]+)?\/?$|^\/ukazky(?:\/[^/.]+)?\/?$|^\/(?:rezervace|kalkulacka|audit-webu)\/?$/

export const studioRedirectOn = () => process.env.STUDIO_REDIRECT === 'on'

/** The studio address for a moved page, or null when the page stays here. */
export const studioUrlFor = (pathname: string, search = ''): string | null =>
  MOVED.test(pathname) ? `${STUDIO}${pathname.replace(/\/+$/, '')}${search}` : null

export const studioRedirect: MiddlewareHandler = async (c, next) => {
  const url = new URL(c.req.url)
  const target = c.req.method === 'GET' || c.req.method === 'HEAD' ? studioUrlFor(url.pathname, url.search) : null
  if (target) return c.redirect(target, 301)
  await next()
}

// Links clicked inside the app never reach the server, so send those to the server too.
const clickScript = `<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.origin!==location.origin||!${MOVED}.test(a.pathname))return;e.preventDefault();location.assign(a.href)},true)</script>`

export const withStudioLinks = (html: string) => html.replace('</head>', () => `${clickScript}\n  </head>`)
