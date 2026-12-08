import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { ARTICOLI } from '@/lib/articoli';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  // Data dell'ultimo articolo: cambia la home ("Ultimi articoli") e /newsletter.
  const ultimoArticolo = ARTICOLI.map((a) => a.aggiornato ?? a.data).sort().at(-1);
  return [
    { url: `${SITE_URL}/`, lastModified: ultimoArticolo },
    { url: `${SITE_URL}/libro` },
    { url: `${SITE_URL}/newsletter`, lastModified: ultimoArticolo },
    { url: `${SITE_URL}/podcast` },
    { url: `${SITE_URL}/tools` },
    { url: `${SITE_URL}/tools/indice-benessere-finanziario` },
    { url: `${SITE_URL}/tools/interesse-composto` },
    { url: `${SITE_URL}/tools/piano-di-decumulo` },
    { url: `${SITE_URL}/privacy-policy` },
    { url: `${SITE_URL}/cookie-policy` },
    ...ARTICOLI.map((a) => ({ url: `${SITE_URL}/articoli/${a.slug}`, lastModified: a.aggiornato ?? a.data })),
  ];
}
