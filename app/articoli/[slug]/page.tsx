import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import CorpoArticolo from '@/components/CorpoArticolo';
import { ARTICOLI, NOMI_STRUMENTI, articoliCorrelati, trovaArticolo } from '@/lib/articoli';
import SchedeArticoli from '@/components/articoli/SchedeArticoli';
import { OG_IMAGES, SITE_URL } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICOLI.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = trovaArticolo(slug);
  if (!a) return {};
  return {
    title: a.titoloSeo ?? a.titolo,
    description: a.descrizione,
    alternates: { canonical: `/articoli/${a.slug}` },
    openGraph: {
      type: 'article',
      title: `${a.titolo} | Antonio Tritto`,
      description: a.descrizione,
      url: `/articoli/${a.slug}`,
      publishedTime: a.data,
      modifiedTime: a.aggiornato ?? a.data,
      images: OG_IMAGES,
    },
  };
}

function dataLeggibile(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default async function ArticoloPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = trovaArticolo(slug);
  if (!a) notFound();

  const url = `${SITE_URL}/articoli/${a.slug}`;
  const autore = { '@type': 'Person', name: 'Antonio Tritto', jobTitle: 'Private Banker', url: SITE_URL };
  const correlati = articoliCorrelati(a);
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: a.titolo,
      description: a.descrizione,
      datePublished: a.data,
      dateModified: a.aggiornato ?? a.data,
      inLanguage: 'it',
      mainEntityOfPage: url,
      image: `${SITE_URL}${OG_IMAGES[0].url}`,
      author: autore,
      publisher: autore,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: a.domanda.domanda,
          acceptedAnswer: { '@type': 'Answer', text: a.domanda.risposta },
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Newsletter', item: `${SITE_URL}/newsletter` },
        { '@type': 'ListItem', position: 3, name: 'Articoli', item: `${SITE_URL}/newsletter#articoli` },
        { '@type': 'ListItem', position: 4, name: a.titolo, item: url },
      ],
    },
  ];

  return (
    <main className="min-h-screen flex flex-col bg-white">
      {jsonLd.map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
      <Navbar />

      <article className="pt-20 md:pt-28 pb-24">
        <div className="max-w-3xl mx-auto px-6">
          <nav aria-label="Percorso" className="text-sm text-gray-500 mb-8">
            <Link href="/" className="hover:text-amber-600">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/newsletter" className="hover:text-amber-600">Newsletter</Link>
            <span className="mx-2">/</span>
            <Link href="/newsletter#articoli" className="hover:text-amber-600">Articoli</Link>
          </nav>
          <h1 className="font-oswald text-4xl md:text-5xl font-bold leading-[1.1] mb-4 text-navy">{a.titolo}</h1>
          <p className="text-sm text-gray-500 mb-8">
            Antonio Tritto · <time dateTime={a.data}>{dataLeggibile(a.data)}</time>
          </p>
          <div className="w-24 h-1 bg-amber-500 mb-10" />

          <section className="mb-12 border-l-4 border-amber-500 bg-[#f8f9fa] px-6 py-6 rounded-r-lg">
            <h2 className="font-oswald text-2xl md:text-3xl font-bold text-navy mb-3 leading-snug">
              {a.domanda.domanda}
            </h2>
            <p className="text-lg text-gray-700 leading-relaxed">{a.domanda.risposta}</p>
          </section>

          <div className="text-lg text-gray-700 leading-relaxed space-y-5">
            <CorpoArticolo testo={a.corpo} />
          </div>

          {a.strumento && (
            <aside className="mt-14 rounded-lg bg-navy text-white p-8 md:flex md:items-center md:justify-between gap-6">
              <div>
                <p className="text-amber-400 uppercase tracking-widest text-xs font-bold mb-2">Fai i tuoi conti</p>
                <p className="font-oswald text-2xl font-bold">{NOMI_STRUMENTI[a.strumento] ?? 'Prova il calcolatore'}</p>
                <p className="text-gray-300 mt-1">Inserisci i tuoi numeri e guarda il risultato in un grafico.</p>
              </div>
              <Link
                href={a.strumento}
                className="mt-6 md:mt-0 inline-flex shrink-0 items-center rounded-md bg-amber-500 px-6 py-3 font-bold text-navy hover:bg-amber-400"
              >
                Apri il calcolatore
              </Link>
            </aside>
          )}

          <div className="mt-16 rounded-lg bg-[#f8f9fa] p-8 text-center">
            <p className="font-oswald text-2xl font-bold uppercase text-navy mb-3">Vuoi parlarne per il tuo caso?</p>
            <p className="text-gray-700 mb-6">Il primo colloquio è gratuito e senza impegno.</p>
            <Link
              href="#contatti"
              className="inline-flex items-center bg-gradient-to-b from-[#fde68a] to-[#f59e0b] text-navy px-8 py-4 rounded-md font-bold shadow-lg hover:scale-105 transition-transform"
            >
              Prenota un colloquio
            </Link>
          </div>
        </div>

        {correlati.length > 0 && (
          <section aria-labelledby="leggi-anche" className="max-w-6xl mx-auto px-6 lg:px-12 mt-20">
            <h2 id="leggi-anche" className="font-oswald text-3xl font-bold uppercase text-navy mb-8">
              Leggi anche
            </h2>
            <SchedeArticoli articoli={correlati} />
          </section>
        )}
      </article>

      <Footer />
    </main>
  );
}
