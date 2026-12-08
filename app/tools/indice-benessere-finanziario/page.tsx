import type { Metadata } from 'next';
import PaginaTool, { type Domanda } from '@/components/tools/PaginaTool';
import QuizBenessere from '@/components/tools/QuizBenessere';
import { AltriTools, Avvertenza } from '@/components/tools/Campi';
import { OG_IMAGES } from '@/lib/site';

const TITOLO = 'Indice del benessere finanziario';
const DESCRIZIONE =
  'Test gratuito in 11 domande: misura il tuo benessere finanziario in 6 aree, dalla previdenza alla fiscalità, e ricevi un report personalizzato.';

export const metadata: Metadata = {
  title: 'Indice del benessere finanziario: il test gratuito',
  description: DESCRIZIONE,
  keywords: [
    'test benessere finanziario',
    'indice benessere finanziario',
    'test educazione finanziaria',
    'check-up finanziario gratuito',
    'quiz finanza personale',
  ],
  alternates: { canonical: '/tools/indice-benessere-finanziario' },
  openGraph: {
    title: 'Indice del benessere finanziario | Antonio Tritto',
    description: DESCRIZIONE,
    url: '/tools/indice-benessere-finanziario',
    images: OG_IMAGES,
  },
};

const DOMANDE_FREQUENTI: Domanda[] = [
  {
    domanda: 'Cosa misura l’Indice del benessere finanziario?',
    risposta:
      'Fotografa quanto è solida la tua situazione finanziaria in sei aree: previdenza, investimenti, immobiliare, protezione patrimoniale, passaggio generazionale e ottimizzazione fiscale. Il risultato è un punteggio da 0 a 100 con un giudizio sintetico e il dettaglio area per area.',
  },
  {
    domanda: 'Quanto tempo serve e quanto costa?',
    risposta:
      'Bastano circa tre minuti ed è gratuito. Il punteggio complessivo lo vedi subito; per sbloccare l’analisi delle sei aree e ricevere il report via email ti chiediamo nome, cognome ed email.',
  },
  {
    domanda: 'Che fine fanno i miei dati?',
    risposta:
      'Nome, email e risposte servono solo a inviarti il report e, se lo autorizzi con l’apposita casella facoltativa, a ricontattarti per i servizi di consulenza. Non vengono ceduti a terzi. Trovi tutti i dettagli nell’informativa privacy.',
  },
  {
    domanda: 'Il risultato è una consulenza finanziaria?',
    risposta:
      'No. È un’autovalutazione indicativa, basata sulle risposte che dai: serve a capire da dove partire. Per un’analisi vera della tua situazione serve un colloquio, e il primo è gratuito.',
  },
];

export default function IndiceBenesserePage() {
  return (
    <PaginaTool
      slug="indice-benessere-finanziario"
      titolo={TITOLO}
      occhiello="Tools · Test gratuito"
      sottotitolo="Scopri a che punto sei, in tre minuti"
      descrizioneSeo={DESCRIZIONE}
      domande={DOMANDE_FREQUENTI}
      intro={
        <>
          <p>
            Il conto in ordine non basta. Il benessere finanziario è quella sensazione di terreno solido sotto i
            piedi: sapere che un imprevisto non ti travolgerà, che la pensione non sarà una sorpresa amara, che
            ciò che hai costruito arriverà intatto a chi ami.
          </p>
          <p>
            Rispondi a 11 domande semplici, senza numeri da cercare né estratti conto da aprire. Alla fine
            l&apos;ago del tachimetro ti dirà dove ti trovi oggi, e quali aree meritano attenzione per prime.
          </p>
        </>
      }
    >
      <QuizBenessere />

      <Avvertenza>
        Il test è un&apos;autovalutazione a scopo indicativo e non costituisce consulenza finanziaria, fiscale o
        legale. Il punteggio dipende esclusivamente dalle risposte fornite.
      </Avvertenza>

      <AltriTools corrente="benessere" />
    </PaginaTool>
  );
}
