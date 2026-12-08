import type { Metadata } from 'next';
import PaginaTool, { type Domanda } from '@/components/tools/PaginaTool';
import CalcolatoreDecumulo from '@/components/tools/CalcolatoreDecumulo';
import { AltriTools, Avvertenza } from '@/components/tools/Campi';
import { OG_IMAGES } from '@/lib/site';

const TITOLO = 'Calcolatore piano di decumulo';
const DESCRIZIONE =
  'Per quanti anni il tuo capitale può sostenere un prelievo annuo? Inserisci capitale, rendimento e cifra da prelevare: tabella e grafico gratuiti.';

export const metadata: Metadata = {
  title: TITOLO,
  description: DESCRIZIONE,
  keywords: [
    'piano di decumulo',
    'calcolo decumulo',
    'quanto dura il mio capitale',
    'rendita dal capitale',
    'prelievo sostenibile',
  ],
  alternates: { canonical: '/tools/piano-di-decumulo' },
  openGraph: {
    title: `${TITOLO} | Antonio Tritto`,
    description: DESCRIZIONE,
    url: '/tools/piano-di-decumulo',
    images: OG_IMAGES,
  },
};

const DOMANDE: Domanda[] = [
  {
    domanda: 'Cos’è un piano di decumulo?',
    risposta:
      'È il percorso inverso del piano di accumulo: invece di versare, si preleva periodicamente una somma da un capitale che nel frattempo resta investito. È lo strumento tipico di chi vuole integrare la pensione o trasformare un patrimonio in un reddito.',
  },
  {
    domanda: 'Perché il capitale dura più di “capitale diviso prelievo”?',
    risposta:
      'Perché la parte non ancora prelevata continua a rendere. Con 100.000 € e 10.000 € l’anno, senza rendimento il capitale durerebbe 10 anni esatti; con un rendimento del 3% annuo dura qualche anno in più.',
  },
  {
    domanda: 'Quando il capitale non si esaurisce mai?',
    risposta:
      'Quando il prelievo annuo è pari o inferiore a quanto il capitale rende ogni anno. In quel caso vivi dei soli rendimenti e il capitale resta intatto, o addirittura cresce. Il calcolatore te lo segnala e ti mostra la proiezione dei successivi 30 anni.',
  },
  {
    domanda: 'A cosa serve l’adeguamento all’inflazione?',
    risposta:
      'Con il passare degli anni la stessa cifra compra meno cose. Se indichi un adeguamento, per esempio del 2%, il prelievo aumenta ogni anno di quella percentuale per mantenere il tuo potere d’acquisto, e il capitale si esaurisce prima.',
  },
];

export default function PianoDecumuloPage() {
  return (
    <PaginaTool
      slug="piano-di-decumulo"
      titolo={TITOLO}
      occhiello="Tools · Rendita"
      sottotitolo="Per quanti anni il tuo capitale può lavorare per te"
      descrizioneSeo={DESCRIZIONE}
      domande={DOMANDE}
      intro={
        <>
          <p>
            Dopo anni passati a costruire un patrimonio arriva il momento di goderselo. La domanda, a quel
            punto, cambia: non più &ldquo;quanto riesco a mettere da parte?&rdquo;, ma &ldquo;quanto posso
            prelevare ogni anno, e per quanto tempo, senza restare a secco?&rdquo;.
          </p>
          <p>
            Inserisci il capitale, il rendimento che ti aspetti e la cifra che vorresti usare ogni anno.
            Il calcolatore ti mostra, anno per anno, quanto resta e il momento esatto in cui il conto
            arriva a zero. Oppure ti dice che non ci arriverà mai.
          </p>
        </>
      }
    >
      <CalcolatoreDecumulo />

      <Avvertenza>
        Il calcolo che viene sviluppato è solo a scopo indicativo: ipotizza un rendimento costante ogni
        anno, al lordo di imposte e costi, e non costituisce una consulenza finanziaria. Sui mercati reali
        i rendimenti variano da un anno all&apos;altro, e l&apos;ordine con cui si presentano anni buoni e
        anni difficili può cambiare in modo sensibile la durata del capitale.
      </Avvertenza>

      <AltriTools corrente="decumulo" />
    </PaginaTool>
  );
}
