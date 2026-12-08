import type { Metadata } from 'next';
import PaginaTool, { type Domanda } from '@/components/tools/PaginaTool';
import CalcolatoreInteresse from '@/components/tools/CalcolatoreInteresse';
import ConfrontoInflazione from '@/components/tools/ConfrontoInflazione';
import { AltriTools, Avvertenza } from '@/components/tools/Campi';
import { OG_IMAGES } from '@/lib/site';

const TITOLO = 'Calcolatore interesse composto e PAC';
const DESCRIZIONE =
  'Calcola quanto può valere il tuo investimento con l’interesse composto e un PAC: versamenti periodici, tabella e grafico anno per anno. Gratis.';

export const metadata: Metadata = {
  title: TITOLO,
  description: DESCRIZIONE,
  keywords: [
    'calcolatore interesse composto',
    'calcolo PAC',
    'piano di accumulo',
    'simulatore investimento',
    'interesse semplice e composto',
    'inflazione potere d\'acquisto',
    'quanto perdo tenendo i soldi sul conto',
  ],
  alternates: { canonical: '/tools/interesse-composto' },
  openGraph: {
    title: `${TITOLO} | Antonio Tritto`,
    description: DESCRIZIONE,
    url: '/tools/interesse-composto',
    images: OG_IMAGES,
  },
};

const DOMANDE: Domanda[] = [
  {
    domanda: 'Che differenza c’è tra interesse semplice e interesse composto?',
    risposta:
      'Con l’interesse semplice gli interessi maturano solo sul capitale versato. Con l’interesse composto, invece, gli interessi vengono aggiunti al capitale a ogni periodo e iniziano a loro volta a produrre interessi. Nei primi anni la differenza è piccola, ma su orizzonti lunghi diventa notevole.',
  },
  {
    domanda: 'Cos’è un PAC, il piano di accumulo del capitale?',
    risposta:
      'È un modo di investire versando una somma fissa a intervalli regolari, per esempio ogni mese, invece di investire tutto in una volta. Aiuta a costruire il capitale con costanza e a ridurre il rischio di entrare sul mercato nel momento sbagliato.',
  },
  {
    domanda: 'Cosa significa “periodicità calcolo interessi”?',
    risposta:
      'Indica ogni quanto gli interessi maturati vengono aggiunti al capitale (capitalizzazione). Più è frequente, più l’interesse effettivo annuo cresce: un 5% capitalizzato mensilmente equivale a circa il 5,12% annuo.',
  },
  {
    domanda: 'Quanto perdo tenendo i soldi fermi sul conto corrente?',
    risposta:
      'Il saldo resta uguale, ma l’inflazione erode il potere d’acquisto. Con un’inflazione media del 2,5% annuo, 10.000 € lasciati fermi valgono come circa 9.756 € di oggi dopo un anno e come circa 7.812 € dopo dieci anni: oltre un quinto in meno.',
  },
  {
    domanda: 'Il risultato tiene conto di tasse, costi e inflazione?',
    risposta:
      'No. Il calcolo è al lordo di imposte, commissioni e inflazione e ipotizza un tasso costante per tutta la durata, cosa che sui mercati reali non accade. Serve a farsi un’idea dell’ordine di grandezza, non a prevedere il risultato di un investimento.',
  },
];

export default function InteresseCompostoPage() {
  return (
    <PaginaTool
      slug="interesse-composto"
      titolo={TITOLO}
      occhiello="Tools · Accumulo"
      sottotitolo="Quanto può diventare il tuo denaro, se gli dai tempo"
      descrizioneSeo={DESCRIZIONE}
      domande={DOMANDE}
      intro={
        <>
          <p>
            Einstein, si dice, chiamava l&apos;interesse composto l&apos;ottava meraviglia del mondo. Che
            la frase sia sua o no, l&apos;idea è semplice: gli interessi di oggi diventano capitale domani,
            e quel capitale genera nuovi interessi. Anno dopo anno, la palla di neve si ingrossa.
          </p>
          <p>
            Inserisci quanto vuoi investire oggi, il rendimento annuo ipotizzato e per quanti anni. Se
            vuoi, aggiungi un versamento periodico (il tuo PAC) e osserva nel grafico come crescono, una
            sopra l&apos;altra, le tre componenti del tuo capitale.
          </p>
        </>
      }
    >
      <CalcolatoreInteresse />

      <ConfrontoInflazione />

      <Avvertenza>
        Il calcolo che viene sviluppato è solo a scopo indicativo, lo strumento funziona con lo stesso
        criterio del calcolatore della Banca d&apos;Italia che troverai qui{' '}
        <a
          href="https://economiapertutti.bancaditalia.it/strumenti/calcolatori/calcolatore-dell-interesse/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-amber-600 break-all"
        >
          https://economiapertutti.bancaditalia.it/strumenti/calcolatori/calcolatore-dell-interesse/
        </a>
      </Avvertenza>

      <AltriTools corrente="interesse" />
    </PaginaTool>
  );
}
