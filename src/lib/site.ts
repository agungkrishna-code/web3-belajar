// A local preview can be mounted at / while the published book lives under /web3-belajar/.
const root = new URL(import.meta.env.SITE!.replace(/\/?$/, '/'));

export function pageUrl(series?: string) {
  return new URL(series ? `${series}/` : '', root).href;
}

export const socialIcon = new URL('assets/book-512.png', root).href;
export const sitemap = new URL('sitemap.xml', root).href;
