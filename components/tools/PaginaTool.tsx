import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/site';
import { articoliPerStrumento } from '@/lib/articoli';
import SchedeArticoli from '@/components/articoli/SchedeArticoli';

export interface Domanda {
  domanda: string;
  risposta: string;
}

interface Props {
  slug: string;
  titolo: string;
  occhiello: string;
  sottotitolo: string;
  descrizioneSeo: string;
  intro: React.ReactNode;
  domande: Domanda[];
  /**
   * Facoltativa: la domanda che le persone cercano davvero su Google (presa
   * da Search Console, parola per parola). Viene mostrata come titolo subito
   * sotto l'introduzione, con la risposta nelle prime due frasi.
   */
  domandaInEvidenza?: Domanda;
  children: React.ReactNode;
}

/** Struttura comune alle pagine dei Tools: hero, calcolatore, FAQ, dati strutturati. */
export default function PaginaTool({
  slug,
  titolo,
  occhiello,
  sottotitolo,
  descrizioneSeo,
  intro,
  domande,
  domandaInEvidenza,
  children,
}: Props) {
  const tutteLeDomande = domandaInEvidenza ? [domandaInEvidenza, ...domande] : domande;
  const url = `${SITE_URL}/tools/${slug}`;
  const approfondimenti = articoliPerStrumento(`/tools/${slug}`);
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: titolo,
      description: descrizioneSeo,
      url,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      inLanguage: 'it',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      author: { '@type': 'Person', name: 'Antonio Tritto', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: titolo, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: tutteLeDomande.map((d) => ({
        '@type': 'Question',
        name: d.domanda,
        acceptedAnswer: { '@type': 'Answer', text: d.risposta },
      })),
    },
  ];

  return (
    <main className="min-h-screen flex flex-col bg-white">
      {jsonLd.map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
      <Navbar />

      <section className="pt-20 md:pt-28 pb-12 bg-white">
        <div className="max-w-5xl mx-auto px-6 lg:px-12">
          <nav aria-label="Percorso" className="text-sm text-gray-500 mb-8">
            <Link href="/" className="hover:text-amber-600">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/tools" className="hover:text-amber-600">
              Tools
            </Link>
            <span className="mx-2">/</span>
            <span className="text-navy">{titolo}</span>
          </nav>
          <p className="text-gray-500 uppercase tracking-widest font-medium mb-4">{occhiello}</p>
          <h1 className="font-oswald text-4xl md:text-6xl font-bold uppercase leading-[1.05] mb-6 text-navy">
            {titolo}
          </h1>
          <p className="text-xl md:text-2xl font-light text-gray-700 mb-8">{sottotitolo}</p>
          <div className="w-24 h-1 bg-amber-500 mb-8" />
          <div className="text-lg text-gray-700 leading-relaxed space-y-4 max-w-3xl">{intro}</div>

          {domandaInEvidenza && (
            <section className="mt-10 max-w-3xl border-l-4 border-amber-500 bg-[#f8f9fa] px-6 py-6 rounded-r-lg">
              <h2 className="font-oswald text-2xl md:text-3xl font-bold text-navy mb-3 leading-snug">
                {domandaInEvidenza.domanda}
              </h2>
              <p className="text-lg text-gray-700 leading-relaxed">{domandaInEvidenza.risposta}</p>
            </section>
          )}
        </div>
      </section>

      <section className="pb-24 bg-white">
        <div className="max-w-5xl mx-auto px-6 lg:px-12">
          {children}

          {approfondimenti.length > 0 && (
            <section className="mt-20">
              <h2 className="font-oswald text-2xl md:text-3xl font-bold uppercase tracking-tight text-navy mb-6">
                Approfondimenti
              </h2>
              <SchedeArticoli articoli={approfondimenti} />
            </section>
          )}

          <section className="mt-20">
            <h2 className="font-oswald text-2xl md:text-3xl font-bold uppercase tracking-tight text-navy mb-6">
              Domande frequenti
            </h2>
            <div className="divide-y divide-gray-200 border-y border-gray-200">
              {domande.map((d) => (
                <details key={d.domanda} className="group py-5">
                  <summary className="cursor-pointer list-none flex justify-between items-start gap-4 font-bold text-navy text-lg">
                    {/* La domanda è un vero titolo (h3): Google la legge come intestazione della risposta. */}
                    <h3 className="text-lg font-bold">{d.domanda}</h3>
                    <span className="text-amber-500 text-2xl leading-none group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-gray-700 leading-relaxed">{d.risposta}</p>
                </details>
              ))}
            </div>
          </section>

          <div className="mt-16 rounded-lg bg-[#f8f9fa] p-8 md:p-10 text-center">
            <p className="font-oswald text-2xl md:text-3xl font-bold uppercase text-navy mb-3">
              Vuoi un piano costruito sui tuoi numeri?
            </p>
            <p className="text-gray-700 mb-6 max-w-2xl mx-auto">
              Un calcolatore ti dà l&apos;ordine di grandezza. Tasse, costi, inflazione e obiettivi di vita
              fanno la differenza: parliamone insieme, il primo colloquio è gratuito.
            </p>
            <Link
              href="#contatti"
              className="inline-flex items-center bg-gradient-to-b from-[#fde68a] to-[#f59e0b] text-navy px-8 py-4 rounded-md font-bold shadow-lg hover:scale-105 transition-transform"
            >
              Prenota un colloquio
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
