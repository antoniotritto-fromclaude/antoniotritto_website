import fs from 'node:fs';
import path from 'node:path';

// Articoli pubblicati direttamente sul sito (non su Substack).
//
// Ogni articolo è un file .md in content/articoli/. In testa al file, fra due
// righe "---", vanno i dati della pagina (titolo, descrizione, data, domanda
// e risposta in evidenza, eventuale vecchio indirizzo). Sotto, il testo:
//   "## Titolo"     → sottotitolo (H2)
//   "- voce"        → elenco puntato; "1. voce" → elenco numerato
//   "> testo"       → citazione
//   riga vuota      → nuovo paragrafo
//   **grassetto**, *corsivo*, [testo](link)

export interface Articolo {
  slug: string;
  titolo: string;
  descrizione: string;
  /** Data di prima pubblicazione, formato AAAA-MM-GG. */
  data: string;
  aggiornato?: string;
  /** Vecchi indirizzi del sito WordPress che ora rimandano qui (301). */
  vecchiUrl: string[];
  domanda: { domanda: string; risposta: string };
  corpo: string;
}

const CARTELLA = path.join(process.cwd(), 'content', 'articoli');

function leggi(file: string): Articolo {
  const testo = fs.readFileSync(path.join(CARTELLA, file), 'utf8');
  const m = testo.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`Intestazione mancante in ${file}`);
  const dati: Record<string, string> = {};
  for (const riga of m[1].split('\n')) {
    const i = riga.indexOf(':');
    if (i > 0) dati[riga.slice(0, i).trim()] = riga.slice(i + 1).trim();
  }
  for (const campo of ['titolo', 'descrizione', 'data', 'domanda', 'risposta']) {
    if (!dati[campo]) throw new Error(`Campo "${campo}" mancante in ${file}`);
  }
  return {
    slug: file.replace(/\.md$/, ''),
    titolo: dati.titolo,
    descrizione: dati.descrizione,
    data: dati.data,
    aggiornato: dati.aggiornato || undefined,
    vecchiUrl: dati.vecchiUrl ? dati.vecchiUrl.split(',').map((u) => u.trim()) : [],
    domanda: { domanda: dati.domanda, risposta: dati.risposta },
    corpo: m[2].trim(),
  };
}

export const ARTICOLI: Articolo[] = fs
  .readdirSync(CARTELLA)
  .filter((f) => f.endsWith('.md'))
  .map(leggi)
  .sort((a, b) => b.data.localeCompare(a.data));

export function trovaArticolo(slug: string) {
  return ARTICOLI.find((a) => a.slug === slug);
}
