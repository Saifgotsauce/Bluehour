// Search settings shared across pages: who Blue Hour is (Organization), the site itself (WebSite),
// and which pages stay out of Google.
//
// "Blue Hour" on its own is a crowded search term (photography, bands, bars), so the structured data says
// plainly that this Blue Hour is a supplement brand, and lists the other names people might type.

// Add each official profile URL here (Instagram, TikTok...). Google uses these to tie the profiles to the site.
export const SOCIALS = [
  // 'https://www.instagram.com/<handle>',
];

// Pages that are never indexed and stay out of the sitemap. Used by astro.config.mjs too.
// - 404, thank-you, welcome, tried: utility pages people only reach from an order, email or QR code
// - up-early: paid-ad landing page that repeats the homepage, so it would compete with it in search
export const NOINDEX = ['404', 'thank-you', 'welcome', 'tried', 'up-early'];

export const orgId = (site) => new URL('/#organization', site).href;
export const siteId = (site) => new URL('/#website', site).href;

export function organization(site) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': orgId(site),
    name: 'Blue Hour',
    alternateName: ['Blue Hour Nights', 'Blue Hour supplements'],
    url: site.href,
    logo: new URL('/favicon-512.png', site).href,
    description: 'Blue Hour makes nightly supplement pouches for people who stay out late and still show up the next day, from party people to overnight workers.',
    email: 'hello@bluehournights.com',
    ...(SOCIALS.length ? { sameAs: SOCIALS } : {}),
  };
}

export function website(site) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': siteId(site),
    name: 'Blue Hour',
    alternateName: ['Blue Hour Nights', 'bluehournights.com'],
    url: site.href,
    publisher: { '@id': orgId(site) },
  };
}
