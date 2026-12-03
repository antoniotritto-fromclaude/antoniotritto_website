'use client';

import { useMemo, useState } from 'react';
import { TrendingDown } from 'lucide-react';
import { CampoNumerico } from './Campi';
import { formatEuro, formatPercentuale } from '@/lib/finance';

const ORIZZONTI = [1, 3, 5, 10];

/**
 * Mostra quanto potere d'acquisto perde il denaro lasciato fermo (sul conto
 * corrente, sotto il materasso) a causa dell'inflazione.
 * Valore reale dopo n anni = importo / (1 + inflazione)^n.
 */
export default function ConfrontoInflazione() {
  const [importo, setImporto] = useState(10000);
  const [inflazione, setInflazione] = useState(2.5);

  const righe = useMemo(
    () =>
      ORIZZONTI.map((anni) => {
        const fattore = Math.pow(1 + inflazione / 100, anni);
        const valoreReale = importo / fattore;
        return {
          anni,
          valoreReale,
          perdita: importo - valoreReale,
          perditaPct: importo > 0 ? (1 - 1 / fattore) * 100 : 0,
          necessario: importo * fattore,
        };
      }),
    [importo, inflazione],
  );

  return (
    <section className="mt-20" aria-labelledby="titolo-inflazione">
      <div className="rounded-xl bg-navy text-white p-6 md:p-10">
        <p className="text-xs uppercase tracking-[0.3em] text-amber-500 font-bold mb-3">Il costo di non investire</p>
        <h2 id="titolo-inflazione" className="font-oswald text-3xl md:text-4xl font-bold uppercase mb-4">
          Quanto perde il denaro fermo sul conto?
        </h2>
        <p className="text-gray-300 leading-relaxed max-w-3xl mb-8">
          Sul conto corrente il saldo non cambia mai, ed è proprio questo l&apos;inganno. I prezzi intanto
          salgono, anno dopo anno, e con gli stessi euro compri sempre meno. Inserisci tutto il tuo denaro, o
          quello che tieni fermo sul conto, e guarda quanto vale davvero col passare del tempo.
        </p>

        <div className="bg-white rounded-lg p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
          <CampoNumerico label="Il tuo denaro fermo" valore={importo} onChange={setImporto} suffisso="€" />
          <CampoNumerico
            label="Inflazione media annua"
            valore={inflazione}
            onChange={setInflazione}
            suffisso="%"
            max={30}
            aiuto="Ipotesi di partenza: 2,5% l'anno"
          />
        </div>

        <div aria-live="polite" className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {righe.map((r) => (
            <div key={r.anni} className="rounded-lg bg-white/5 border border-white/10 p-5 flex flex-col">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-400 font-bold mb-3">
                Tra {r.anni} {r.anni === 1 ? 'anno' : 'anni'}
              </p>
              <p className="text-sm text-gray-400">Sul conto vedrai ancora</p>
              <p className="font-oswald text-xl font-bold tabular-nums mb-3">{formatEuro(importo)}</p>
              <p className="text-sm text-gray-400">ma varranno come oggi</p>
              <p className="font-oswald text-3xl font-bold text-amber-500 tabular-nums">{formatEuro(r.valoreReale)}</p>

              {/* Barra: quota di potere d'acquisto rimasta */}
              <div className="h-2 bg-white/10 rounded-full overflow-hidden my-4" aria-hidden="true">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(0, 100 - r.perditaPct)}%` }}
                />
              </div>

              <p className="flex items-center gap-2 text-red-300 font-bold tabular-nums">
                <TrendingDown className="w-4 h-4 shrink-0" />
                −{formatEuro(r.perdita)} ({formatPercentuale(r.perditaPct)})
              </p>
              <p className="text-xs text-gray-400 mt-3 leading-relaxed">
                Per comprare le stesse cose di oggi ti serviranno{' '}
                <span className="text-white font-bold tabular-nums">{formatEuro(r.necessario)}</span>.
              </p>
            </div>
          ))}
        </div>

        <p className="text-sm text-gray-400 mt-8 max-w-3xl leading-relaxed">
          Per non perdere terreno, il denaro deve rendere almeno quanto l&apos;inflazione, al netto di tasse e
          costi. Prova qui sopra il calcolatore dell&apos;interesse composto con un tasso uguale o superiore al{' '}
          {formatPercentuale(inflazione)} e confronta i due scenari.
        </p>
      </div>
    </section>
  );
}
