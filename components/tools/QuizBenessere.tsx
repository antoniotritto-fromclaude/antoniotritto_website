'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CalendarDays, Check, CircleCheck, Clock, FileText, Lock, Loader2 } from 'lucide-react';
import { AREE, DOMANDE, calcolaRisultato, type Risposte, type Risultato } from '@/lib/quiz-benessere';

const CALENDLY_URL = 'https://calendly.com/antoniotritto/appuntamento';

type Fase = 'intro' | 'domande' | 'risultato';

// ---------------------------------------------------------------------------
// Tachimetro
// ---------------------------------------------------------------------------

// Fasce del tachimetro, allineate alle soglie dei verdetti.
const FASCE = [
  { da: 0, a: 61, colore: '#b91c1c' },
  { da: 61, a: 71, colore: '#ea580c' },
  { da: 71, a: 81, colore: '#f59e0b' },
  { da: 81, a: 91, colore: '#65a30d' },
  { da: 91, a: 100, colore: '#15803d' },
];

const CX = 150;
const CY = 150;
const R = 118;

function punto(valore: number, raggio = R) {
  const angolo = Math.PI - (valore / 100) * Math.PI;
  return { x: CX + raggio * Math.cos(angolo), y: CY - raggio * Math.sin(angolo) };
}

function arco(da: number, a: number) {
  const p0 = punto(da);
  const p1 = punto(a);
  return `M ${p0.x} ${p0.y} A ${R} ${R} 0 0 1 ${p1.x} ${p1.y}`;
}

function Tachimetro({ valore }: { valore: number }) {
  const [mostrato, setMostrato] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setMostrato(valore), 250);
    return () => clearTimeout(t);
  }, [valore]);

  return (
    <svg viewBox="0 0 300 175" className="w-full max-w-[340px] mx-auto" role="img" aria-label={`Indice: ${valore} su 100`}>
      {FASCE.map((f) => (
        <path key={f.da} d={arco(f.da + 0.6, f.a - 0.6)} stroke={f.colore} strokeWidth={26} fill="none" />
      ))}
      {[0, 25, 50, 75, 100].map((v) => {
        const p = punto(v, R + 24);
        return (
          <text key={v} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fontSize={11} className="fill-gray-400">
            {v}
          </text>
        );
      })}
      <g
        style={{
          transform: `rotate(${-90 + mostrato * 1.8}deg)`,
          transformOrigin: `${CX}px ${CY}px`,
          transition: 'transform 1.4s cubic-bezier(0.34, 1.3, 0.64, 1)',
        }}
      >
        <polygon points={`${CX},${CY - 100} ${CX - 7},${CY} ${CX + 7},${CY}`} fill="#0a1128" />
      </g>
      <circle cx={CX} cy={CY} r={16} fill="#0a1128" />
      <circle cx={CX} cy={CY} r={6} fill="#f59e0b" />
    </svg>
  );
}

function NumeroAnimato({ valore }: { valore: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let frame = 0;
    const inizio = performance.now();
    const durata = 1400;
    const passo = (t: number) => {
      const p = Math.min(1, (t - inizio) / durata);
      setN(Math.round(valore * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(passo);
    };
    frame = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(frame);
  }, [valore]);
  return <>{n}</>;
}

// ---------------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------------

export default function QuizBenessere() {
  const [fase, setFase] = useState<Fase>('intro');
  const [indice, setIndice] = useState(0);
  const [risposte, setRisposte] = useState<Risposte>({});
  const [risultato, setRisultato] = useState<Risultato | null>(null);
  const [inviato, setInviato] = useState(false);
  const inizioRef = useRef<HTMLDivElement>(null);

  const vaiInCima = () => inizioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const domanda = DOMANDE[indice];
  const scelta = risposte[domanda.id];
  const ultima = indice === DOMANDE.length - 1;

  const avanti = () => {
    if (scelta === undefined) return;
    if (ultima) {
      setRisultato(calcolaRisultato(risposte));
      setFase('risultato');
      vaiInCima();
    } else {
      setIndice((i) => i + 1);
    }
  };

  const ricomincia = () => {
    setRisposte({});
    setIndice(0);
    setRisultato(null);
    setInviato(false);
    setFase('intro');
    vaiInCima();
  };

  return (
    <div ref={inizioRef} className="scroll-mt-28">
      {fase === 'intro' && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 md:p-12 text-center">
          <h2 className="font-oswald text-3xl md:text-4xl font-bold uppercase text-navy mb-4">
            Misura il tuo benessere finanziario
          </h2>
          <p className="text-gray-700 leading-relaxed max-w-xl mx-auto mb-8">
            Il test analizza 6 aree fondamentali della tua vita finanziaria: previdenza, investimenti,
            immobiliare, protezione patrimoniale, passaggio generazionale e ottimizzazione fiscale. Rispondi con
            sincerità: il risultato ti mostrerà i tuoi punti di forza e le aree da migliorare.
          </p>
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3 mb-10 text-sm font-medium text-navy">
            <li className="flex items-center gap-2">
              <CircleCheck className="w-5 h-5 text-amber-500" /> {DOMANDE.length} domande
            </li>
            <li className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" /> 3 minuti
            </li>
            <li className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-500" /> Report personalizzato
            </li>
          </ul>
          <button
            type="button"
            onClick={() => setFase('domande')}
            className="inline-flex items-center gap-3 bg-gradient-to-b from-[#fde68a] to-[#f59e0b] text-navy px-10 py-4 rounded-md font-bold text-lg shadow-lg hover:scale-105 transition-transform"
          >
            Inizia il test <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {fase === 'domande' && (
        <div>
          <div className="flex justify-between text-sm font-medium text-gray-500 mb-2">
            <span>
              Domanda {indice + 1} di {DOMANDE.length}
            </span>
            <span>{Math.round(((indice + (scelta !== undefined ? 1 : 0)) / DOMANDE.length) * 100)}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-8" aria-hidden="true">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${((indice + (scelta !== undefined ? 1 : 0)) / DOMANDE.length) * 100}%` }}
            />
          </div>

          <fieldset key={domanda.id} className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 md:p-10 animate-[fadeIn_.35s_ease-out]">
            <legend className="sr-only">{domanda.testo}</legend>
            <p className="text-xs uppercase tracking-[0.25em] font-bold text-amber-600 mb-3">
              Domanda {indice + 1}
            </p>
            <p className="font-oswald text-2xl md:text-3xl font-bold text-navy leading-snug mb-8" aria-hidden="true">
              {domanda.testo}
            </p>
            <div className="space-y-3">
              {domanda.opzioni.map((o, i) => {
                const attiva = scelta === i;
                return (
                  <label
                    key={o.testo}
                    className={`flex items-center gap-4 p-4 md:p-5 rounded-lg border-2 cursor-pointer transition-all ${
                      attiva
                        ? 'border-navy bg-navy text-white shadow-md'
                        : 'border-gray-200 bg-white text-gray-800 hover:border-amber-400 hover:bg-amber-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={domanda.id}
                      className="sr-only"
                      checked={attiva}
                      onChange={() => setRisposte((r) => ({ ...r, [domanda.id]: i }))}
                    />
                    <span
                      className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        attiva ? 'border-amber-500 bg-amber-500' : 'border-gray-300'
                      }`}
                    >
                      {attiva && <Check className="w-4 h-4 text-navy" strokeWidth={3} />}
                    </span>
                    <span className="font-medium">{o.testo}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex justify-between items-center mt-10">
              {indice > 0 ? (
                <button
                  type="button"
                  onClick={() => setIndice((i) => i - 1)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md font-bold text-navy border-2 border-gray-200 hover:border-navy transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" /> Indietro
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={avanti}
                disabled={scelta === undefined}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md font-bold bg-amber-500 text-navy hover:bg-amber-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {ultima ? 'Scopri il tuo indice' : 'Avanti'} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </fieldset>
        </div>
      )}

      {fase === 'risultato' && risultato && (
        <div className="space-y-8">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 md:p-10 text-center">
            <Tachimetro valore={risultato.punteggio} />
            <p className="font-oswald text-6xl font-bold text-navy -mt-2 tabular-nums">
              <NumeroAnimato valore={risultato.punteggio} />
              <span className="text-2xl text-gray-400">/100</span>
            </p>
            <p className="text-xs uppercase tracking-[0.3em] font-bold text-gray-500 mt-1 mb-6">
              Livello di benessere
            </p>
            <span
              className="inline-block px-6 py-2 rounded-full text-white font-bold uppercase tracking-wider text-sm mb-4"
              style={{ background: risultato.verdetto.colore }}
            >
              {risultato.verdetto.etichetta}
            </span>
            <p className="text-gray-700 leading-relaxed max-w-xl mx-auto">{risultato.verdetto.messaggio}</p>
          </div>

          <AnalisiAree risultato={risultato} sbloccata={inviato} />

          {inviato && <RiepilogoRisposte risposte={risposte} />}

          {inviato ? (
            <div className="rounded-xl bg-navy text-white p-8 md:p-10 text-center" role="status">
              <div className="w-14 h-14 rounded-full bg-amber-500 flex items-center justify-center mx-auto mb-5">
                <Check className="w-8 h-8 text-navy" strokeWidth={3} />
              </div>
              <h3 className="font-oswald text-2xl md:text-3xl font-bold uppercase mb-3">Richiesta inviata!</h3>
              <p className="text-gray-300 max-w-lg mx-auto">
                Riceverai il report dettagliato all&apos;indirizzo email indicato entro 24 ore. Qui sopra trovi
                già l&apos;analisi delle 6 aree.
              </p>
            </div>
          ) : (
            <ModuloContatto risposte={risposte} onInviato={() => setInviato(true)} />
          )}

          <div className="rounded-xl bg-[#f8f9fa] p-8 md:p-10 text-center">
            <p className="text-lg text-gray-700 mb-6 max-w-xl mx-auto">
              Vuoi capire come <strong className="text-navy">migliorare il tuo punteggio</strong> e proteggere il
              tuo futuro finanziario?
            </p>
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-gradient-to-b from-[#fde68a] to-[#f59e0b] text-navy px-8 py-4 rounded-md font-bold shadow-lg hover:scale-105 transition-transform"
            >
              <CalendarDays className="w-5 h-5" /> Prenota il primo colloquio gratuito
            </a>
            <div className="mt-6">
              <button type="button" onClick={ricomincia} className="text-sm text-gray-500 underline hover:text-navy">
                Rifai il test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Analisi per aree (bloccata finché non si lasciano i dati)
// ---------------------------------------------------------------------------

function AnalisiAree({ risultato, sbloccata }: { risultato: Risultato; sbloccata: boolean }) {
  return (
    <div className="relative bg-white border border-gray-200 rounded-xl shadow-sm p-6 md:p-10 overflow-hidden">
      <h3 className="font-oswald text-2xl font-bold uppercase text-navy mb-6">Analisi delle 6 aree</h3>
      <ul className={`space-y-5 transition-all duration-700 ${sbloccata ? '' : 'blur-sm select-none'}`} aria-hidden={!sbloccata}>
        {AREE.map((a, riga) => {
          const valore = sbloccata ? risultato.aree[a.id] : 3;
          return (
            <li key={a.id} className="flex items-center gap-4">
              <span className="w-44 sm:w-56 shrink-0 font-medium text-navy text-sm sm:text-base">{a.nome}</span>
              <span className="flex gap-1.5 flex-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`h-4 flex-1 rounded-sm transition-colors duration-500 ${
                      i < valore ? (sbloccata ? 'bg-amber-500' : 'bg-gray-300') : 'bg-gray-100'
                    }`}
                    style={{ transitionDelay: sbloccata ? `${riga * 120 + i * 90}ms` : '0ms' }}
                  />
                ))}
              </span>
              <span className="w-10 text-right font-bold text-navy tabular-nums">{sbloccata ? `${valore}/5` : '?/5'}</span>
            </li>
          );
        })}
      </ul>
      {!sbloccata && (
        <div className="absolute inset-0 top-16 flex flex-col items-center justify-center text-center px-6 bg-white/40">
          <span className="w-12 h-12 rounded-full bg-navy flex items-center justify-center mb-3">
            <Lock className="w-6 h-6 text-amber-500" />
          </span>
          <p className="font-bold text-navy">Analisi dettagliata bloccata</p>
          <p className="text-sm text-gray-600 max-w-sm">Inserisci i tuoi dati qui sotto per sbloccare il risultato di ogni area.</p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Riepilogo delle risposte (senza punteggi)
// ---------------------------------------------------------------------------

function RiepilogoRisposte({ risposte }: { risposte: Risposte }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 md:p-10">
      <h3 className="font-oswald text-2xl font-bold uppercase text-navy mb-6">Le tue risposte</h3>
      <ol className="space-y-5">
        {DOMANDE.map((d, i) => (
          <li key={d.id} className="flex gap-4">
            <span className="shrink-0 w-8 h-8 rounded-full bg-navy text-amber-500 font-bold text-sm flex items-center justify-center">
              {i + 1}
            </span>
            <div>
              <p className="font-medium text-navy">{d.testo}</p>
              <p className="text-gray-600 mt-1">{d.opzioni[risposte[d.id]]?.testo}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Modulo contatto
// ---------------------------------------------------------------------------

const stileCampo =
  'w-full bg-white border border-gray-300 rounded-md px-3 py-3 text-navy text-base focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500';

function ModuloContatto({ risposte, onInviato }: { risposte: Risposte; onInviato: () => void }) {
  const [inInvio, setInInvio] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);

  const invia = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setInInvio(true);
    setErrore(null);
    try {
      const res = await fetch('/api/benessere-finanziario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: f.get('nome'),
          cognome: f.get('cognome'),
          email: f.get('email'),
          privacy: f.get('privacy') === 'on',
          marketing: f.get('marketing') === 'on',
          sito: f.get('sito'),
          risposte,
        }),
      });
      const dati = (await res.json().catch(() => ({}))) as { ok?: boolean; errore?: string };
      if (!res.ok || !dati.ok) throw new Error(dati.errore || 'Invio non riuscito. Riprova tra poco.');
      onInviato();
    } catch (err) {
      setErrore(err instanceof Error ? err.message : 'Invio non riuscito. Riprova tra poco.');
    } finally {
      setInInvio(false);
    }
  };

  return (
    <form onSubmit={invia} className="bg-white border-2 border-amber-500 rounded-xl shadow-sm p-6 md:p-10">
      <h3 className="font-oswald text-2xl md:text-3xl font-bold uppercase text-navy mb-2">Ricevi il report dettagliato</h3>
      <p className="text-gray-600 mb-8">Inserisci i tuoi dati: sblocchi subito l&apos;analisi delle 6 aree e ricevi il report via email.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
        <div>
          <label htmlFor="q-nome" className="block text-sm font-bold text-navy mb-1.5">Nome *</label>
          <input id="q-nome" name="nome" required maxLength={80} autoComplete="given-name" className={stileCampo} />
        </div>
        <div>
          <label htmlFor="q-cognome" className="block text-sm font-bold text-navy mb-1.5">Cognome *</label>
          <input id="q-cognome" name="cognome" required maxLength={80} autoComplete="family-name" className={stileCampo} />
        </div>
      </div>
      <div className="mb-6">
        <label htmlFor="q-email" className="block text-sm font-bold text-navy mb-1.5">Email *</label>
        <input id="q-email" name="email" type="email" required maxLength={254} autoComplete="email" className={stileCampo} />
      </div>

      {/* Campo trappola per i bot: invisibile alle persone */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="q-sito">Sito web</label>
        <input id="q-sito" name="sito" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="flex items-start gap-3 text-sm text-gray-700 mb-3 cursor-pointer">
        <input type="checkbox" name="privacy" required className="mt-1 w-4 h-4 accent-amber-500 shrink-0" />
        <span>
          Ho letto l&apos;
          <Link href="/privacy-policy#quiz" target="_blank" className="underline text-navy hover:text-amber-600">
            informativa privacy
          </Link>{' '}
          e chiedo di ricevere il report del test all&apos;indirizzo email indicato. *
        </span>
      </label>
      <label className="flex items-start gap-3 text-sm text-gray-700 mb-8 cursor-pointer">
        <input type="checkbox" name="marketing" className="mt-1 w-4 h-4 accent-amber-500 shrink-0" />
        <span>
          Acconsento a ricevere comunicazioni relative ai servizi di consulenza finanziaria di Antonio Tritto
          (facoltativo).
        </span>
      </label>

      {errore && (
        <p className="mb-5 p-3 rounded-md bg-red-50 text-red-700 text-sm" role="alert">
          {errore}
        </p>
      )}

      <button
        type="submit"
        disabled={inInvio}
        className="w-full sm:w-auto inline-flex justify-center items-center gap-2 bg-navy text-white px-8 py-4 rounded-md font-bold hover:bg-[#16224a] transition-colors disabled:opacity-60"
      >
        {inInvio && <Loader2 className="w-5 h-5 animate-spin" />}
        {inInvio ? 'Invio in corso…' : 'Invia e ricevi il report'}
      </button>
    </form>
  );
}
