'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { formatNumero, parseNumeroIt } from '@/lib/finance';

const stileInput =
  'w-full bg-white border border-gray-300 rounded-md px-3 py-2.5 text-navy text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500';

interface CampoNumericoProps {
  label: string;
  valore: number;
  onChange: (v: number) => void;
  suffisso?: '€' | '%' | 'anni';
  min?: number;
  max?: number;
  decimali?: boolean;
  aiuto?: string;
}

/**
 * Campo numerico che accetta il formato italiano ("1.000,50") e, quando
 * l'utente esce dal campo, riscrive il valore formattato.
 */
export function CampoNumerico({
  label,
  valore,
  onChange,
  suffisso,
  min = 0,
  max,
  decimali = true,
  aiuto,
}: CampoNumericoProps) {
  const id = useId();
  const formatta = (v: number) => (decimali ? formatNumero(v) : String(v));
  const [testo, setTesto] = useState(formatta(valore));
  const [errore, setErrore] = useState<string | null>(null);

  const applica = (t: string) => {
    const n = parseNumeroIt(t);
    if (Number.isNaN(n)) {
      setErrore('Inserisci un numero valido');
      return;
    }
    if (n < min || (max !== undefined && n > max)) {
      setErrore(max !== undefined ? `Valore tra ${min} e ${max}` : `Valore minimo ${min}`);
      return;
    }
    setErrore(null);
    onChange(decimali ? n : Math.round(n));
  };

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold text-navy mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode={decimali ? 'decimal' : 'numeric'}
          autoComplete="off"
          className={`${stileInput} ${suffisso ? 'pr-14' : ''} ${errore ? 'border-red-500' : ''}`}
          value={testo}
          aria-invalid={errore ? true : undefined}
          aria-describedby={errore || aiuto ? `${id}-nota` : undefined}
          onChange={(e) => {
            setTesto(e.target.value);
            applica(e.target.value);
          }}
          onBlur={() => {
            const n = parseNumeroIt(testo);
            if (!Number.isNaN(n) && !errore) setTesto(formatta(decimali ? n : Math.round(n)));
          }}
        />
        {suffisso && (
          <span className="absolute inset-y-0 right-0 flex items-center px-3 text-sm font-bold text-gray-500 border-l border-gray-300">
            {suffisso}
          </span>
        )}
      </div>
      {(errore || aiuto) && (
        <p id={`${id}-nota`} className={`mt-1 text-xs ${errore ? 'text-red-600' : 'text-gray-500'}`}>
          {errore ?? aiuto}
        </p>
      )}
    </div>
  );
}

interface CampoSceltaProps<T extends string> {
  label: string;
  valore: T;
  opzioni: { value: T; label: string }[];
  onChange: (v: T) => void;
}

export function CampoScelta<T extends string>({ label, valore, opzioni, onChange }: CampoSceltaProps<T>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold text-navy mb-1.5">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className={`${stileInput} appearance-none pr-10 cursor-pointer`}
          value={valore}
          onChange={(e) => onChange(e.target.value as T)}
        >
          {opzioni.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-navy" />
      </div>
    </div>
  );
}

export function Sezione({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="font-oswald text-2xl md:text-3xl font-bold uppercase tracking-tight text-navy mb-6">
        {titolo}
      </h2>
      {children}
    </section>
  );
}

export function Avvertenza({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-16 pt-6 border-t border-gray-200 text-sm text-gray-500 leading-relaxed">{children}</p>
  );
}

const TOOLS = [
  {
    id: 'interesse',
    href: '/tools/interesse-composto',
    titolo: 'Interesse composto e PAC',
    testo: 'Guarda come cresce un investimento nel tempo, con o senza versamenti periodici.',
  },
  {
    id: 'decumulo',
    href: '/tools/piano-di-decumulo',
    titolo: 'Piano di decumulo',
    testo: 'Scopri per quanti anni il tuo capitale può sostenere un prelievo annuo.',
  },
  {
    id: 'benessere',
    href: '/tools/indice-benessere-finanziario',
    titolo: 'Indice del benessere finanziario',
    testo: 'Tre minuti di sincerità: scopri a che punto sei in 6 aree della tua vita finanziaria.',
  },
] as const;

export function AltriTools({ corrente }: { corrente: (typeof TOOLS)[number]['id'] }) {
  return (
    <div className="mt-16">
      <p className="text-xs uppercase tracking-[0.3em] text-amber-600 font-bold mb-4">Prova anche</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TOOLS.filter((t) => t.id !== corrente).map((t) => (
          <Link
            key={t.id}
            href={t.href}
            className="block rounded-lg bg-navy text-white p-8 hover:bg-[#121c3d] transition-colors group"
          >
            <p className="font-oswald text-2xl font-bold uppercase mb-2 group-hover:text-amber-400 transition-colors">
              {t.titolo} →
            </p>
            <p className="text-gray-300">{t.testo}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
