import type { Metadata } from 'next';
import Link from 'next/link';
import { TrendingUp, Hourglass, Gauge } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Tools: test e calcolatori finanziari gratuiti',
  description:
    'Test e calcolatori finanziari gratuiti: indice del benessere finanziario, interesse composto e PAC, piano di decumulo. Numeri chiari e grafici.',
  alternates: { canonical: '/tools' },
};

const TOOLS = [
  {
    href: '/tools/indice-benessere-finanziario',
    titolo: 'Indice del benessere finanziario',
    testo:
      'Undici domande, tre minuti, un tachimetro che non mente: scopri a che punto sei in 6 aree della tua vita finanziaria.',
    icona: <Gauge className="w-10 h-10 text-amber-500" />,
  },
  {
    href: '/tools/interesse-composto',
    titolo: 'Interesse composto e PAC',
    testo:
      'Quanto può valere domani il denaro che investi oggi? Aggiungi un versamento periodico e guarda la palla di neve crescere, anno dopo anno.',
    icona: <TrendingUp className="w-10 h-10 text-amber-500" />,
  },
  {
    href: '/tools/piano-di-decumulo',
    titolo: 'Piano di decumulo',
    testo:
      'Hai un capitale e vuoi trasformarlo in un reddito? Scopri per quanti anni può sostenere il prelievo che hai in mente, e quando arriva a zero.',
    icona: <Hourglass className="w-10 h-10 text-amber-500" />,
  },
];

export default function ToolsPage() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Test e calcolatori finanziari gratuiti',
      url: `${SITE_URL}/tools`,
      inLanguage: 'it',
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: TOOLS.map((t, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${SITE_URL}${t.href}`,
          name: t.titolo,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
      ],
    },
  ];

  return (
    <main className="min-h-screen flex flex-col bg-white">
      {jsonLd.map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
      <Navbar />

      <section className="pt-20 md:pt-28 pb-24 bg-white">
        <div className="max-w-5xl mx-auto px-6 lg:px-12">
          <p className="text-gray-500 uppercase tracking-widest font-medium mb-4 text-center">Strumenti gratuiti</p>
          <h1 className="font-oswald text-5xl md:text-6xl font-bold uppercase leading-[1.05] mb-6 text-navy text-center">
            Tools
          </h1>
          <p className="text-xl md:text-2xl font-light text-gray-700 mb-8 text-center max-w-3xl mx-auto">
            Strumenti gratuiti per dare un volto ai numeri: quanto è solida la tua situazione, come cresce un investimento, quanto dura un capitale.
          </p>
          <div className="w-24 h-1 bg-amber-500 mx-auto mb-16" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {TOOLS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="group bg-white p-10 rounded-xl shadow-sm hover:shadow-lg transition-all border border-gray-100 flex flex-col"
              >
                <div className="mb-6">{t.icona}</div>
                <h2 className="font-oswald text-2xl font-bold uppercase mb-3 text-navy group-hover:text-amber-600 transition-colors">
                  {t.titolo}
                </h2>
                <p className="text-gray-600 leading-relaxed font-light mb-6 flex-1">{t.testo}</p>
                <span className="font-bold text-navy uppercase text-sm tracking-wider group-hover:text-amber-600 transition-colors">
                  Apri lo strumento →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
