import type { Metadata } from 'next';
import Parser from 'rss-parser';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { ARTICOLI } from '@/lib/articoli';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/site';
import { Calendar, ExternalLink, ArrowRight } from 'lucide-react';

type CustomItem = {
  title: string;
  link: string;
  pubDate: string;
  contentSnippet?: string;
  content?: string;
  isoDate?: string;
};

async function getNewsletterFeed() {
  const parser = new Parser();
  try {
    const feed = await parser.parseURL('https://antoniotritto.substack.com/feed');
    return feed.items as CustomItem[];
  } catch (error) {
    console.error('Error fetching RSS feed:', error);
    return [];
  }
}

export const metadata: Metadata = {
  title: 'Articoli su patrimonio e investimenti',
  description:
    'Articoli e newsletter di Antonio Tritto, Private Banker: holding, family office, mercati privati, fondi pensione, PIR e interesse composto spiegati in chiaro.',
  alternates: { canonical: '/newsletter' },
};

function dataIt(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default async function NewsletterPage() {
  const posts = await getNewsletterFeed();

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Articoli e newsletter di Antonio Tritto',
      url: `${SITE_URL}/newsletter`,
      inLanguage: 'it',
      author: { '@type': 'Person', name: 'Antonio Tritto', url: SITE_URL },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: ARTICOLI.map((a, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${SITE_URL}/articoli/${a.slug}`,
          name: a.titolo,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Newsletter', item: `${SITE_URL}/newsletter` },
      ],
    },
  ];

  return (
    <main className="min-h-screen flex flex-col bg-white">
      {jsonLd.map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-40 pb-20 bg-gray-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 text-center">
          <h1 className="font-oswald text-5xl md:text-7xl font-bold uppercase mb-6 tracking-tight text-navy">
            NEWSLETTER
          </h1>
          <div className="w-24 h-1 bg-amber-500 mx-auto mb-8"></div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto font-light leading-relaxed text-justify hyphens-auto">
            Resta aggiornato sulle ultime analisi di mercato, strategie di gestione patrimoniale e consigli esclusivi direttamente dalla mia newsletter su Substack.
          </p>
          
          <div className="mt-12">
            <a 
              href="https://antoniotritto.substack.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-navy text-white px-8 py-4 rounded-md font-bold hover:bg-amber-500 transition-colors shadow-lg"
            >
              Iscriviti su Substack
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
          {ARTICOLI.length > 0 && (
            <nav aria-label="Sezioni" className="mt-8 flex justify-center gap-6 text-sm font-bold uppercase tracking-widest">
              <a href="#articoli" className="text-navy hover:text-amber-500 transition-colors">Articoli sul sito</a>
              <span className="text-gray-300">|</span>
              <a href="#newsletter" className="text-navy hover:text-amber-500 transition-colors">Dalla newsletter</a>
            </nav>
          )}
        </div>
      </section>

      {/* Articoli pubblicati sul sito */}
      {ARTICOLI.length > 0 && (
        <section id="articoli" className="py-24 bg-white scroll-mt-24">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <p className="text-amber-500 text-xs font-bold uppercase tracking-[0.3em] mb-3">Sul sito</p>
            <h2 className="font-oswald text-4xl md:text-5xl font-bold uppercase tracking-tight text-navy mb-4">
              Articoli
            </h2>
            <p className="text-gray-600 text-lg font-light max-w-2xl mb-14">
              Gli approfondimenti su patrimonio, impresa e pianificazione: si leggono qui, per intero.
            </p>

            {/* Il più recente in evidenza */}
            <Link
              href={`/articoli/${ARTICOLI[0].slug}`}
              className="group grid md:grid-cols-[1fr_auto] gap-8 items-end bg-navy text-white rounded-2xl p-10 md:p-14 mb-12 shadow-lg hover:shadow-2xl transition-all"
            >
              <div>
                <div className="flex items-center gap-2 text-amber-500 text-xs font-bold uppercase tracking-widest mb-5">
                  <Calendar className="w-4 h-4" />
                  {dataIt(ARTICOLI[0].data)}
                </div>
                <h3 className="font-oswald text-3xl md:text-4xl font-bold uppercase mb-5 leading-tight group-hover:text-amber-500 transition-colors">
                  {ARTICOLI[0].titolo}
                </h3>
                <p className="text-gray-300 font-light leading-relaxed max-w-3xl">{ARTICOLI[0].descrizione}</p>
              </div>
              <span className="inline-flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-widest whitespace-nowrap">
                Leggi l&apos;articolo
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {ARTICOLI.slice(1).map((a) => (
                <Link
                  key={a.slug}
                  href={`/articoli/${a.slug}`}
                  className="group flex flex-col bg-white border border-gray-100 border-t-4 border-t-amber-500 rounded-2xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
                >
                  <div className="flex items-center gap-2 text-amber-500 text-xs font-bold uppercase tracking-widest mb-4">
                    <Calendar className="w-4 h-4" />
                    {dataIt(a.data)}
                  </div>
                  <h3 className="font-oswald text-2xl font-bold uppercase mb-4 text-navy group-hover:text-amber-500 transition-colors">
                    {a.titolo}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-8 font-light">{a.descrizione}</p>
                  <span className="mt-auto inline-flex items-center gap-2 text-navy font-bold text-xs uppercase tracking-widest group-hover:text-amber-500 transition-colors">
                    Leggi l&apos;articolo
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Post della newsletter su Substack */}
      <section id="newsletter" className="py-24 bg-gray-50 border-t border-gray-100 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
            <div>
              <p className="text-amber-500 text-xs font-bold uppercase tracking-[0.3em] mb-3">Su Substack</p>
              <h2 className="font-oswald text-4xl md:text-5xl font-bold uppercase tracking-tight text-navy mb-4">
                Dalla newsletter
              </h2>
              <p className="text-gray-600 text-lg font-light max-w-2xl">
                Storie vere di denaro, imprese e decisioni, ogni due settimane nella tua casella email.
              </p>
            </div>
            <a
              href="https://antoniotritto.substack.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start md:self-auto border-2 border-navy text-navy px-6 py-3 rounded-md font-bold text-sm hover:bg-navy hover:text-white transition-colors"
            >
              Iscriviti gratis
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post, index) => (
                <a
                  key={index}
                  href={post.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all"
                >
                  <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase tracking-widest mb-4">
                    <Calendar className="w-4 h-4" />
                    {post.pubDate
                      ? new Date(post.pubDate).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
                      : 'Data non disponibile'}
                  </div>
                  <h3 className="font-oswald text-2xl font-bold uppercase mb-4 text-navy line-clamp-2 group-hover:text-amber-500 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-8 line-clamp-3 font-light">
                    {post.contentSnippet || "Leggi l'ultimo aggiornamento sulla mia newsletter."}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-2 text-navy font-bold text-xs uppercase tracking-widest group-hover:text-amber-500 transition-colors">
                    Leggi su Substack
                    <ExternalLink className="w-4 h-4" />
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg italic">Il feed della newsletter non è disponibile in questo momento.</p>
              <a href="https://antoniotritto.substack.com" className="text-amber-500 underline mt-4 inline-block">
                Leggila direttamente su Substack
              </a>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
