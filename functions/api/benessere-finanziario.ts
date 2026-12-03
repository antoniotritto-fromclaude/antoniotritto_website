// Cloudflare Pages Function: POST /api/benessere-finanziario
//
// Riceve i dati del quiz "Indice del Benessere Finanziario" dal sito, li
// controlla, ricalcola il punteggio (così nessuno può inviare numeri falsi) e
// li inoltra al foglio Google Sheets di Antonio tramite la Web App di Google
// Apps Script. L'indirizzo della Web App resta sul server: il browser parla
// solo con antoniotritto.com.
//
// Variabili d'ambiente (Cloudflare Pages → Settings → Variables and Secrets):
// - GOOGLE_SHEETS_WEBHOOK_URL: URL della Web App Apps Script (…/exec).
//   Se manca si usa quello già usato dalla versione originale del quiz.
// - GOOGLE_SHEETS_SECRET (facoltativa): parola segreta che lo script verifica
//   prima di scrivere sul foglio.

import { AREE, DOMANDE, calcolaRisultato, type Risposte } from '../../lib/quiz-benessere';

interface Env {
  GOOGLE_SHEETS_WEBHOOK_URL?: string;
  GOOGLE_SHEETS_SECRET?: string;
}

interface Contesto {
  request: Request;
  env: Env;
}

const WEBHOOK_PREDEFINITO =
  'https://script.google.com/macros/s/AKfycbygxZpnOt7TOHz_uRR3yMNuTo-KViHDkIwDHIWNZWuSJ57E34sksgmW5-FRqXSHCj1NkQ/exec';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function risposta(stato: number, corpo: Record<string, unknown>) {
  return new Response(JSON.stringify(corpo), {
    status: stato,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function testo(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim().replace(/\s+/g, ' ');
  return t.length > 0 && t.length <= max ? t : null;
}

export async function onRequestPost({ request, env }: Contesto): Promise<Response> {
  let dati: Record<string, unknown>;
  try {
    dati = (await request.json()) as Record<string, unknown>;
  } catch {
    return risposta(400, { ok: false, errore: 'Richiesta non valida.' });
  }

  // Campo trappola invisibile: lo compilano solo i bot.
  if (typeof dati.sito === 'string' && dati.sito.trim() !== '') {
    return risposta(200, { ok: true });
  }

  const nome = testo(dati.nome, 80);
  const cognome = testo(dati.cognome, 80);
  const email = testo(dati.email, 254)?.toLowerCase() ?? null;
  if (!nome || !cognome || !email || !EMAIL.test(email)) {
    return risposta(400, { ok: false, errore: 'Controlla nome, cognome ed email.' });
  }
  if (dati.privacy !== true) {
    return risposta(400, { ok: false, errore: "Per ricevere il report serve la presa visione dell'informativa privacy." });
  }

  const ricevute = (dati.risposte ?? {}) as Record<string, unknown>;
  const risposte: Risposte = {};
  for (const d of DOMANDE) {
    const i = ricevute[d.id];
    if (typeof i !== 'number' || !Number.isInteger(i) || i < 0 || i >= d.opzioni.length) {
      return risposta(400, { ok: false, errore: 'Il questionario non è completo.' });
    }
    risposte[d.id] = i;
  }

  const risultato = calcolaRisultato(risposte);
  const areaScores = Object.fromEntries(AREE.map((a) => [a.id, risultato.aree[a.id]]));

  // Stessi nomi di campo della versione originale del quiz (così lo script già
  // pubblicato continua a funzionare), più i dettagli nuovi.
  const payload = {
    secret: env.GOOGLE_SHEETS_SECRET ?? '',
    dataOra: new Date().toISOString(),
    nome,
    cognome,
    email,
    totalScore: risultato.punteggio,
    verdict: risultato.verdetto.etichetta,
    messaggioVerdetto: risultato.verdetto.messaggio,
    areaScores,
    consensoMarketing: dati.marketing === true,
    risposte: Object.fromEntries(DOMANDE.map((d) => [d.testo, d.opzioni[risposte[d.id]].testo])),
    fonte: 'antoniotritto.com/tools/indice-benessere-finanziario',
  };

  try {
    const res = await fetch(env.GOOGLE_SHEETS_WEBHOOK_URL || WEBHOOK_PREDEFINITO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });
    const corpo = await res.text();
    // Lo script aggiornato risponde {"ok":false} se qualcosa va storto.
    if (!res.ok || /"ok"\s*:\s*false/.test(corpo)) {
      console.error('Google Sheets ha risposto', res.status, corpo.slice(0, 300));
      return risposta(502, { ok: false, errore: 'Non siamo riusciti a salvare i dati. Riprova tra poco.' });
    }
  } catch (e) {
    console.error('Invio a Google Sheets non riuscito', e);
    return risposta(502, { ok: false, errore: 'Non siamo riusciti a salvare i dati. Riprova tra poco.' });
  }

  return risposta(200, { ok: true, aree: areaScores });
}

export async function onRequest(): Promise<Response> {
  return risposta(405, { ok: false, errore: 'Metodo non consentito.' });
}
