// Articoli pubblicati direttamente sul sito (non su Substack).
//
// Ogni articolo si apre con la domanda che le persone cercano su Google e
// una risposta di due frasi: è la parte che Google legge per prima.
//
// Il testo si scrive in `corpo` con poche regole:
//   "## Titolo"   → sottotitolo (H2)
//   "- voce"      → elenco puntato (righe consecutive)
//   riga vuota    → nuovo paragrafo
//   **grassetto** → grassetto

export interface Articolo {
  slug: string;
  /** Vecchio indirizzo WordPress, che ora rimanda qui con un 301. */
  vecchioUrl?: string;
  titolo: string;
  descrizione: string;
  /** Data di prima pubblicazione, formato AAAA-MM-GG. */
  data: string;
  aggiornato?: string;
  domanda: { domanda: string; risposta: string };
  corpo: string;
}

export const ARTICOLI: Articolo[] = [];

export function trovaArticolo(slug: string) {
  return ARTICOLI.find((a) => a.slug === slug);
}
