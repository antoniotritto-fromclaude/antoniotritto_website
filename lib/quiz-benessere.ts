// Indice del Benessere Finanziario: domande, punteggi e verdetti.
//
// Riprende il quiz originale di Antonio Tritto (10 domande, risposte da 10, 7,
// 4 e 1 punti) con l'aggiunta, a metà, della domanda "Come stai costruendo il
// tuo futuro?". Il punteggio finale è riportato in centesimi, così la scala
// 0-100 e le soglie dei verdetti restano quelle originali.

export type Area = 'previdenza' | 'investimenti' | 'immobiliare' | 'protezione' | 'successione' | 'fiscale';

export interface Opzione {
  testo: string;
  punti: number;
}

export interface Domanda {
  id: string;
  testo: string;
  /** Area dell'analisi dettagliata a cui contribuisce (nessuna per lavoro e consulenza). */
  area?: Area;
  opzioni: Opzione[];
}

export const DOMANDE: Domanda[] = [
  {
    id: 'lavoro',
    testo: 'Qual è la tua situazione lavorativa attuale?',
    opzioni: [
      { testo: 'Dipendente', punti: 10 },
      { testo: 'Autonomo o libero professionista', punti: 7 },
      { testo: 'Imprenditore', punti: 4 },
      { testo: 'Precario o discontinuo', punti: 1 },
    ],
  },
  {
    id: 'emergenza',
    testo: 'Se domani perdessi tutte le tue entrate, per quanto tempo potresti mantenere il tuo tenore di vita?',
    area: 'investimenti',
    opzioni: [
      { testo: 'Oltre 12 mesi, ho un fondo emergenza solido', punti: 10 },
      { testo: 'Circa 6 mesi, ho dei risparmi da parte', punti: 7 },
      { testo: '1-2 mesi al massimo', punti: 4 },
      { testo: 'Non ho risparmi di emergenza', punti: 1 },
    ],
  },
  {
    id: 'previdenza',
    testo: 'Come stai costruendo la tua pensione integrativa?',
    area: 'previdenza',
    opzioni: [
      { testo: 'Ho un fondo pensione attivo da anni con versamenti regolari', punti: 10 },
      { testo: 'Ho iniziato da poco ad accantonare qualcosa', punti: 7 },
      { testo: 'Ci ho pensato ma non ho ancora agito', punti: 4 },
      { testo: 'Non ho mai considerato la previdenza integrativa', punti: 1 },
    ],
  },
  {
    id: 'investimenti',
    testo: 'Come gestisci i tuoi risparmi e investimenti?',
    area: 'investimenti',
    opzioni: [
      { testo: 'Ho una strategia diversificata tra più asset class', punti: 10 },
      { testo: 'Investo principalmente in titoli di stato o obbligazioni', punti: 7 },
      { testo: 'Tengo tutto in liquidità sul conto corrente', punti: 4 },
      { testo: 'Non ho risparmi da investire', punti: 1 },
    ],
  },
  {
    id: 'immobiliare',
    testo: 'Qual è la tua situazione abitativa?',
    area: 'immobiliare',
    opzioni: [
      { testo: 'Casa di proprietà senza mutuo', punti: 10 },
      { testo: 'Casa di proprietà con mutuo sotto controllo (rata < 30% reddito)', punti: 7 },
      { testo: 'Vivo in affitto', punti: 4 },
      { testo: 'Mutuo pesante o situazione abitativa instabile', punti: 1 },
    ],
  },
  {
    // Domanda nuova, richiesta da Antonio (dicembre 2026).
    id: 'futuro',
    testo: 'Come stai costruendo il tuo futuro?',
    area: 'investimenti',
    opzioni: [
      { testo: 'Non sto facendo nulla', punti: 1 },
      { testo: 'Sto accumulando il denaro sul conto corrente', punti: 4 },
      { testo: 'Ho iniziato a creare un piano di accumulo', punti: 10 },
      { testo: 'Non so da dove partire', punti: 1 },
    ],
  },
  {
    id: 'fiscale',
    testo: "Come gestisci l'ottimizzazione fiscale?",
    area: 'fiscale',
    opzioni: [
      { testo: 'Sfrutto ogni deduzione e detrazione disponibile con strategia', punti: 10 },
      { testo: 'Utilizzo le detrazioni più comuni (spese mediche, ristrutturazioni)', punti: 7 },
      { testo: 'Conosco le agevolazioni ma non le sfrutto appieno', punti: 4 },
      { testo: 'Non conosco le opportunità fiscali disponibili', punti: 1 },
    ],
  },
  {
    id: 'tutela',
    testo: 'Come proteggi il tuo patrimonio da rischi e imprevisti?',
    area: 'protezione',
    opzioni: [
      { testo: 'Ho strutture dedicate (fondo patrimoniale, trust, holding)', punti: 10 },
      { testo: 'Ho polizze assicurative e separazione dei beni', punti: 7 },
      { testo: 'Ci ho pensato ma non ho ancora implementato nulla', punti: 4 },
      { testo: 'Non ho alcuna protezione patrimoniale', punti: 1 },
    ],
  },
  {
    id: 'protezione',
    testo: 'Come ti proteggi da eventi imprevisti come malattie o infortuni?',
    area: 'protezione',
    opzioni: [
      { testo: 'Ho coperture complete: TCM, LTC, polizza sanitaria', punti: 10 },
      { testo: 'Ho alcune polizze base (infortuni, sanitaria aziendale)', punti: 7 },
      { testo: 'Solo le coperture obbligatorie (RC auto, ecc.)', punti: 4 },
      { testo: 'Non ho alcuna copertura assicurativa personale', punti: 1 },
    ],
  },
  {
    id: 'successione',
    testo: 'Hai pianificato il passaggio del tuo patrimonio alle generazioni future?',
    area: 'successione',
    opzioni: [
      { testo: 'Sì, ho un piano successorio strutturato (testamento, donazioni, ecc.)', punti: 10 },
      { testo: 'Ne ho discusso in famiglia ma senza formalizzare', punti: 7 },
      { testo: 'Ci penso ogni tanto ma non ho fatto nulla di concreto', punti: 4 },
      { testo: "Non ho mai affrontato l'argomento", punti: 1 },
    ],
  },
  {
    id: 'consulenza',
    testo: 'Qual è il tuo rapporto con la consulenza finanziaria professionale?',
    opzioni: [
      { testo: 'Ho già un consulente finanziario di fiducia', punti: 10 },
      { testo: 'Sono molto interessato a farmi affiancare da un professionista', punti: 7 },
      { testo: 'Preferisco il fai-da-te, anche se a volte ho dei dubbi', punti: 4 },
      { testo: 'Non credo nel valore della consulenza finanziaria', punti: 1 },
    ],
  },
];

export const AREE: { id: Area; nome: string }[] = [
  { id: 'previdenza', nome: 'Previdenza' },
  { id: 'fiscale', nome: 'Ottimizzazione fiscale' },
  { id: 'immobiliare', nome: 'Immobiliare' },
  { id: 'investimenti', nome: 'Investimenti' },
  { id: 'protezione', nome: 'Protezione patrimoniale' },
  { id: 'successione', nome: 'Passaggio generazionale' },
];

export type LivelloVerdetto = 'eccellente' | 'buono' | 'sufficiente' | 'mediocre' | 'critico';

export interface Verdetto {
  livello: LivelloVerdetto;
  etichetta: string;
  messaggio: string;
  colore: string;
}

const VERDETTI: Record<LivelloVerdetto, Verdetto> = {
  eccellente: {
    livello: 'eccellente',
    etichetta: 'Eccellente',
    colore: '#15803d',
    messaggio:
      'Complimenti! La tua situazione finanziaria è solida e ben strutturata. Mantieni il monitoraggio periodico per preservare questi risultati nel tempo.',
  },
  buono: {
    livello: 'buono',
    etichetta: 'Buono',
    colore: '#4d9a3a',
    messaggio:
      'Hai costruito basi solide, ma esistono alcune inefficienze latenti che potrebbero essere ottimizzate. Una consulenza mirata può aiutarti a limare i dettagli.',
  },
  sufficiente: {
    livello: 'sufficiente',
    etichetta: 'Sufficiente',
    colore: '#d97706',
    messaggio:
      'Sei a metà del guado. Diverse aree richiedono attenzione per evitare che piccole criticità diventino problemi significativi.',
  },
  mediocre: {
    livello: 'mediocre',
    etichetta: 'Mediocre',
    colore: '#ea580c',
    messaggio:
      'Il tuo patrimonio è esposto a rischi di erosione. È importante intervenire per correggere le vulnerabilità prima che si aggravino.',
  },
  critico: {
    livello: 'critico',
    etichetta: 'Critico',
    colore: '#b91c1c',
    messaggio:
      'La tua situazione finanziaria presenta criticità importanti che richiedono un intervento professionale immediato per proteggere il tuo futuro.',
  },
};

export function verdetto(punteggio: number): Verdetto {
  if (punteggio >= 91) return VERDETTI.eccellente;
  if (punteggio >= 81) return VERDETTI.buono;
  if (punteggio >= 71) return VERDETTI.sufficiente;
  if (punteggio >= 61) return VERDETTI.mediocre;
  return VERDETTI.critico;
}

/** Risposte: per ogni domanda, l'indice dell'opzione scelta. */
export type Risposte = Record<string, number>;

export interface Risultato {
  /** Punteggio da 0 a 100. */
  punteggio: number;
  verdetto: Verdetto;
  /** Punteggio di ogni area, da 1 a 5. */
  aree: Record<Area, number>;
}

export function calcolaRisultato(risposte: Risposte): Risultato {
  let somma = 0;
  const perArea: Record<Area, { punti: number; max: number }> = {
    previdenza: { punti: 0, max: 0 },
    investimenti: { punti: 0, max: 0 },
    immobiliare: { punti: 0, max: 0 },
    protezione: { punti: 0, max: 0 },
    successione: { punti: 0, max: 0 },
    fiscale: { punti: 0, max: 0 },
  };

  for (const d of DOMANDE) {
    const scelta = d.opzioni[risposte[d.id]];
    const punti = scelta ? scelta.punti : 0;
    somma += punti;
    if (d.area) {
      perArea[d.area].punti += punti;
      perArea[d.area].max += 10;
    }
  }

  const punteggio = Math.round((somma / (DOMANDE.length * 10)) * 100);

  // Come nel quiz originale: ogni area va da 1 a 5 blocchi, arrotondando per eccesso.
  const aree = {} as Record<Area, number>;
  for (const { id } of AREE) {
    const { punti, max } = perArea[id];
    aree[id] = max > 0 ? Math.max(1, Math.min(5, Math.ceil((punti / max) * 5))) : 0;
  }

  return { punteggio, verdetto: verdetto(punteggio), aree };
}
