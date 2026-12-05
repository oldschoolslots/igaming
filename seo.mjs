export const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function seoHead({ origin, pathname, title, description, lang, crumbs, kind, schema = [], indexable = false }) {
  const canonical = new URL(pathname, origin).href;
  const graph = [
    { '@type': 'WebSite', name: kind, url: new URL(crumbs[0].href, origin).href, inLanguage: lang },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem', position: index + 1, name: crumb.label, item: new URL(crumb.href, origin).href,
    })) },
    ...schema,
  ];
  return `<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="robots" content="${indexable ? 'index,follow' : 'noindex,follow'}">
<link rel="canonical" href="${escape(canonical)}">
<meta property="og:type" content="${schema.some(item => item['@type'] === 'Article') ? 'article' : 'website'}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${escape(canonical)}">
<meta property="og:locale" content="${lang.replace('-', '_')}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>`;
}
