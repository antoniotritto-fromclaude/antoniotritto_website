// Calcoli finanziari usati dalla sezione Tools.
//
// Il calcolatore dell'interesse segue lo stesso criterio del calcolatore della
// Banca d'Italia (economiapertutti.bancaditalia.it):
// - i versamenti aggiuntivi vengono effettuati alla FINE di ogni periodo
//   (mensile, trimestrale, semestrale, annuale);
// - l'interesse composto si capitalizza con la periodicità scelta, mentre
//   l'interesse semplice matura sempre e solo sul capitale versato;
// - "interesse effettivo annuo" = (1 + tasso / n)^n - 1, con n = numero di
//   capitalizzazioni in un anno.
//
// Controllo di riferimento (stesso esempio del sito Banca d'Italia):
// 1.000 € iniziali, 10 anni, 5%, 1.000 € al mese, capitalizzazione mensile
// -> interesse semplice 30.250,00 €, interesse composto 35.929,28 €,
//    interesse effettivo annuo 5,12%.

export type Frequenza = 'mensile' | 'trimestrale' | 'semestrale' | 'annuale';

export const FREQUENZE: { value: Frequenza; label: string; perAnno: number }[] = [
  { value: 'mensile', label: 'Mensile', perAnno: 12 },
  { value: 'trimestrale', label: 'Trimestrale', perAnno: 4 },
  { value: 'semestrale', label: 'Semestrale', perAnno: 2 },
  { value: 'annuale', label: 'Annuale', perAnno: 1 },
];

export function periodiPerAnno(f: Frequenza): number {
  return FREQUENZE.find((x) => x.value === f)?.perAnno ?? 12;
}

export interface InteresseInput {
  depositoIniziale: number;
  anni: number;
  tassoAnnuo: number; // in percentuale, es. 5 = 5%
  versamento: number;
  frequenzaVersamenti: Frequenza;
  frequenzaCapitalizzazione: Frequenza;
}

export interface RigaInteresse {
  anno: number;
  depositoIniziale: number;
  versamentiCumulati: number;
  capitaleSemplice: number;
  capitaleComposto: number;
  interessiComposti: number;
}

export interface InteresseRisultato {
  tassoEffettivo: number; // in percentuale
  versamentiTotali: number;
  interessiSemplici: number;
  interessiComposti: number;
  capitaleFinaleSemplice: number;
  capitaleFinaleComposto: number;
  righe: RigaInteresse[];
}

function arrotonda(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calcolaInteresse(input: InteresseInput): InteresseRisultato {
  const anni = Math.max(0, Math.floor(input.anni));
  const tasso = input.tassoAnnuo / 100;
  const p = periodiPerAnno(input.frequenzaVersamenti);
  const m = periodiPerAnno(input.frequenzaCapitalizzazione);

  const tassoEffettivo = (Math.pow(1 + tasso / m, m) - 1) * 100;

  // Simuliamo mese per mese (12, 4, 2 e 1 sono tutti divisori di 12).
  // Dentro ogni periodo di capitalizzazione l'interesse matura in modo
  // semplice sul saldo di ciascun mese e viene accreditato (arrotondato al
  // centesimo) alla fine del periodo, come avviene su un conto reale. I
  // versamenti arrivano alla fine del loro periodo, dopo l'accredito.
  const mesiCapitalizzazione = 12 / m;
  const mesiVersamento = 12 / p;

  const righe: RigaInteresse[] = [];
  let composto = input.depositoIniziale;
  let interessiInMaturazione = 0;
  let versamentiCumulati = 0;

  for (let anno = 1; anno <= anni; anno++) {
    for (let mese = 1; mese <= 12; mese++) {
      interessiInMaturazione += (composto * tasso) / 12;
      if (mese % mesiCapitalizzazione === 0) {
        composto = arrotonda(composto + interessiInMaturazione);
        interessiInMaturazione = 0;
      }
      if (mese % mesiVersamento === 0) {
        composto += input.versamento;
        versamentiCumulati += input.versamento;
      }
    }
    // Interesse semplice maturato fino alla fine dell'anno corrente:
    // deposito iniziale per "anno" anni + ogni versamento per il tempo
    // trascorso dalla sua data alla fine dell'anno.
    const nVersamenti = anno * p;
    // somma dei periodi residui: 0 + 1 + ... + (n - 1)
    const periodiResidui = (nVersamenti * (nVersamenti - 1)) / 2;
    const interessiSempliciVersamenti = input.versamento * tasso * (periodiResidui / p);
    const interessiSemplici = input.depositoIniziale * tasso * anno + interessiSempliciVersamenti;

    righe.push({
      anno,
      depositoIniziale: input.depositoIniziale,
      versamentiCumulati,
      capitaleSemplice: arrotonda(input.depositoIniziale + versamentiCumulati + interessiSemplici),
      capitaleComposto: arrotonda(composto),
      interessiComposti: arrotonda(composto - input.depositoIniziale - versamentiCumulati),
    });
  }

  const ultima = righe[righe.length - 1];
  const capitaleFinaleSemplice = ultima ? ultima.capitaleSemplice : input.depositoIniziale;
  const capitaleFinaleComposto = ultima ? ultima.capitaleComposto : input.depositoIniziale;

  return {
    tassoEffettivo,
    versamentiTotali: versamentiCumulati,
    interessiSemplici: arrotonda(capitaleFinaleSemplice - input.depositoIniziale - versamentiCumulati),
    interessiComposti: arrotonda(capitaleFinaleComposto - input.depositoIniziale - versamentiCumulati),
    capitaleFinaleSemplice,
    capitaleFinaleComposto,
    righe,
  };
}

// ---------------------------------------------------------------------------
// Piano di decumulo
// ---------------------------------------------------------------------------

export type MomentoPrelievo = 'inizio' | 'fine';

export interface DecumuloInput {
  capitale: number;
  tassoAnnuo: number; // in percentuale
  prelievoAnnuo: number;
  inflazione: number; // in percentuale, adeguamento annuo del prelievo
  momento: MomentoPrelievo;
}

export interface RigaDecumulo {
  anno: number;
  capitaleIniziale: number;
  prelievo: number;
  interessi: number;
  capitaleFinale: number;
  prelieviCumulati: number;
}

export interface DecumuloRisultato {
  righe: RigaDecumulo[];
  /** Anno in cui il capitale si azzera; null se non si esaurisce mai. */
  annoEsaurimento: number | null;
  prelieviTotali: number;
  interessiTotali: number;
  /** Prelievo annuo massimo sostenibile "per sempre" (solo rendita). */
  prelievoSostenibile: number;
}

export const ANNI_MAX_DECUMULO = 100;
export const ANNI_PROIEZIONE_PERPETUA = 30;

export function calcolaDecumulo(input: DecumuloInput): DecumuloRisultato {
  const tasso = input.tassoAnnuo / 100;
  const inflazione = input.inflazione / 100;
  const righe: RigaDecumulo[] = [];
  let capitale = input.capitale;
  let prelievoCorrente = input.prelievoAnnuo;
  let prelieviCumulati = 0;
  let interessiTotali = 0;
  let annoEsaurimento: number | null = null;

  for (let anno = 1; anno <= ANNI_MAX_DECUMULO; anno++) {
    const capitaleIniziale = capitale;
    let prelievo: number;
    let interessi: number;

    if (input.momento === 'inizio') {
      prelievo = Math.min(prelievoCorrente, capitale);
      const residuo = capitale - prelievo;
      interessi = residuo * tasso;
      capitale = residuo + interessi;
    } else {
      interessi = capitale * tasso;
      const disponibile = capitale + interessi;
      prelievo = Math.min(prelievoCorrente, disponibile);
      capitale = disponibile - prelievo;
    }

    prelieviCumulati += prelievo;
    interessiTotali += interessi;
    if (capitale < 0.005) capitale = 0;

    righe.push({
      anno,
      capitaleIniziale: arrotonda(capitaleIniziale),
      prelievo: arrotonda(prelievo),
      interessi: arrotonda(interessi),
      capitaleFinale: arrotonda(capitale),
      prelieviCumulati: arrotonda(prelieviCumulati),
    });

    if (capitale === 0) {
      annoEsaurimento = anno;
      break;
    }
    prelievoCorrente *= 1 + inflazione;
  }

  // Se il capitale non si esaurisce mostriamo una proiezione leggibile, non
  // cento anni di righe tutte uguali.
  const righeMostrate = annoEsaurimento === null ? righe.slice(0, ANNI_PROIEZIONE_PERPETUA) : righe;

  const prelievoSostenibile =
    input.momento === 'inizio'
      ? tasso > 0
        ? (input.capitale * tasso) / (1 + tasso)
        : 0
      : input.capitale * tasso;

  return {
    righe: righeMostrate,
    annoEsaurimento,
    prelieviTotali: arrotonda(righeMostrate.reduce((s, r) => s + r.prelievo, 0)),
    interessiTotali: arrotonda(righeMostrate.reduce((s, r) => s + r.interessi, 0)),
    prelievoSostenibile: arrotonda(prelievoSostenibile),
  };
}

// ---------------------------------------------------------------------------
// Formattazione e lettura dei numeri in formato italiano
// ---------------------------------------------------------------------------

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
const euroTondo = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
  useGrouping: 'always',
});
const numero = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: 'always',
});

export const formatEuro = (n: number) => euro.format(n);
export const formatEuroTondo = (n: number) => euroTondo.format(n);
export const formatNumero = (n: number) => numero.format(n);
export const formatPercentuale = (n: number) => `${numero.format(n)}%`;

/** Legge "1.000,50", "1000.50" o "1000" e restituisce un numero (NaN se non valido). */
export function parseNumeroIt(valore: string): number {
  const pulito = valore.replace(/\s|€|%/g, '');
  if (pulito === '') return NaN;
  let normalizzato = pulito;
  if (pulito.includes(',')) {
    normalizzato = pulito.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(pulito)) {
    // "1.000" o "100.000": il punto è un separatore delle migliaia
    normalizzato = pulito.replace(/\./g, '');
  }
  const n = Number(normalizzato);
  return Number.isFinite(n) ? n : NaN;
}
