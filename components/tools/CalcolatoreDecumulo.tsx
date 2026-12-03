'use client';

import { useMemo, useState } from 'react';
import BarChart from './BarChart';
import { CampoNumerico, CampoScelta, Sezione } from './Campi';
import {
  ANNI_MAX_DECUMULO,
  ANNI_PROIEZIONE_PERPETUA,
  calcolaDecumulo,
  formatEuro,
  formatPercentuale,
  type MomentoPrelievo,
} from '@/lib/finance';

const COLORI = {
  capitale: '#0a1128',
  prelievi: '#f59e0b',
};

const OPZIONI_MOMENTO: { value: MomentoPrelievo; label: string }[] = [
  { value: 'inizio', label: "A inizio anno" },
  { value: 'fine', label: "A fine anno" },
];

function anniTesto(anni: number) {
  return `${anni} ${anni === 1 ? 'anno' : 'anni'}`;
}

export default function CalcolatoreDecumulo() {
  const [capitale, setCapitale] = useState(100000);
  const [tassoAnnuo, setTasso] = useState(3);
  const [prelievoAnnuo, setPrelievo] = useState(8000);
  const [inflazione, setInflazione] = useState(0);
  const [momento, setMomento] = useState<MomentoPrelievo>('inizio');

  const r = useMemo(
    () => calcolaDecumulo({ capitale, tassoAnnuo, prelievoAnnuo, inflazione, momento }),
    [capitale, tassoAnnuo, prelievoAnnuo, inflazione, momento],
  );

  const siEsaurisce = r.annoEsaurimento !== null;
  const ultimaRiga = r.righe[r.righe.length - 1];

  return (
    <div>
      <form
        className="bg-gray-50 border border-gray-200 rounded-lg p-6 md:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Parametri del piano di decumulo"
      >
        <CampoNumerico label="Capitale disponibile" valore={capitale} onChange={setCapitale} suffisso="€" />
        <CampoNumerico
          label="Rendimento annuo"
          valore={tassoAnnuo}
          onChange={setTasso}
          suffisso="%"
          max={50}
          aiuto="Il rendimento netto atteso del capitale investito"
        />
        <CampoNumerico label="Prelievo annuo" valore={prelievoAnnuo} onChange={setPrelievo} suffisso="€" />
        <CampoNumerico
          label="Adeguamento del prelievo all'inflazione"
          valore={inflazione}
          onChange={setInflazione}
          suffisso="%"
          max={30}
          aiuto="Facoltativo: di quanto aumenta il prelievo ogni anno (0 = sempre uguale)"
        />
        <CampoScelta label="Quando prelevi" valore={momento} opzioni={OPZIONI_MOMENTO} onChange={setMomento} />
      </form>

      <div aria-live="polite">
        {/* Esito principale */}
        <div
          className={`mt-10 rounded-lg p-8 ${siEsaurisce ? 'bg-navy text-white' : 'bg-amber-50 border border-amber-200 text-navy'}`}
        >
          {siEsaurisce ? (
            <>
              <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-bold mb-2">
                Il capitale si azzera in
              </p>
              <p className="font-oswald text-4xl md:text-5xl font-bold mb-3">
                {anniTesto(r.annoEsaurimento!)}
              </p>
              <p className="text-gray-300 leading-relaxed max-w-2xl">
                L&apos;ultimo prelievo, nel {r.annoEsaurimento}° anno, sarebbe di{' '}
                {formatEuro(ultimaRiga?.prelievo ?? 0)}
                . In tutto avrai ritirato <strong className="text-white">{formatEuro(r.prelieviTotali)}</strong>, di
                cui <strong className="text-white">{formatEuro(r.interessiTotali)}</strong> generati dai rendimenti.
              </p>
            </>
          ) : (
            <>
              <p className="text-xs uppercase tracking-[0.2em] text-amber-700 font-bold mb-2">Buone notizie</p>
              <p className="font-oswald text-3xl md:text-4xl font-bold mb-3">Il capitale non si esaurisce</p>
              <p className="text-gray-700 leading-relaxed max-w-2xl">
                {inflazione > 0
                  ? `Anche aumentando il prelievo ogni anno, il capitale resiste per oltre ${ANNI_MAX_DECUMULO} anni.`
                  : `Il rendimento annuo copre interamente il prelievo: il capitale resta intatto o continua a crescere.`}{' '}
                Qui sotto trovi la proiezione dei prossimi {ANNI_PROIEZIONE_PERPETUA} anni: dopo{' '}
                {ANNI_PROIEZIONE_PERPETUA} anni di prelievi il capitale vale ancora{' '}
                <strong className="text-navy">{formatEuro(ultimaRiga?.capitaleFinale ?? 0)}</strong>.
              </p>
            </>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg border border-gray-200 p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 font-bold mb-2">Prelievo iniziale</p>
            <p className="font-oswald text-2xl font-bold text-navy tabular-nums">
              {formatEuro(prelievoAnnuo)}
              <span className="text-base font-normal text-gray-500"> / anno</span>
            </p>
            <p className="text-sm text-gray-500 mt-1">circa {formatEuro(prelievoAnnuo / 12)} al mese</p>
          </div>
          <div className="rounded-lg border border-gray-200 p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 font-bold mb-2">Tasso di prelievo</p>
            <p className="font-oswald text-2xl font-bold text-navy tabular-nums">
              {capitale > 0 ? formatPercentuale((prelievoAnnuo / capitale) * 100) : '—'}
            </p>
            <p className="text-sm text-gray-500 mt-1">del capitale iniziale, ogni anno</p>
          </div>
          <div className="rounded-lg border border-gray-200 p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 font-bold mb-2">
              Prelievo che non intacca il capitale
            </p>
            <p className="font-oswald text-2xl font-bold text-amber-600 tabular-nums">
              {formatEuro(r.prelievoSostenibile)}
              <span className="text-base font-normal text-gray-500"> / anno</span>
            </p>
            <p className="text-sm text-gray-500 mt-1">vivendo solo dei rendimenti, senza inflazione</p>
          </div>
        </div>

        <Sezione titolo="Il capitale anno per anno">
          <BarChart
            ariaLabel={
              siEsaurisce
                ? `Grafico del capitale residuo: da ${formatEuro(capitale)} a zero in ${anniTesto(r.annoEsaurimento!)}`
                : `Grafico del capitale residuo nei prossimi ${ANNI_PROIEZIONE_PERPETUA} anni`
            }
            labels={r.righe.map((x) => `Anno ${x.anno}`)}
            serie={[
              { label: 'Capitale residuo', color: COLORI.capitale, values: r.righe.map((x) => x.capitaleFinale) },
            ]}
            marcatori={[
              {
                label: 'Prelievi cumulati',
                color: COLORI.prelievi,
                values: r.righe.map((x) => x.prelieviCumulati),
                linea: true,
              },
            ]}
          />
        </Sezione>

        <Sezione titolo="Proiezione dettagliata">
          <div className="overflow-x-auto max-h-[560px] overflow-y-auto border border-gray-200 rounded-md">
            <table className="w-full text-sm border-collapse tabular-nums">
              <thead className="sticky top-0">
                <tr className="bg-navy text-white">
                  <th className="p-2 text-left">Anno</th>
                  <th className="p-2 text-right">Capitale a inizio anno</th>
                  <th className="p-2 text-right">Prelievo</th>
                  <th className="p-2 text-right">Rendimento</th>
                  <th className="p-2 text-right">Capitale a fine anno</th>
                </tr>
              </thead>
              <tbody>
                {r.righe.map((x) => (
                  <tr
                    key={x.anno}
                    className={x.capitaleFinale === 0 ? 'bg-amber-50 font-bold' : 'even:bg-gray-50'}
                  >
                    <td className="p-2 border-b border-gray-100">{x.anno}</td>
                    <td className="p-2 text-right border-b border-gray-100">{formatEuro(x.capitaleIniziale)}</td>
                    <td className="p-2 text-right border-b border-gray-100 text-red-700">
                      −{formatEuro(x.prelievo)}
                    </td>
                    <td className="p-2 text-right border-b border-gray-100 text-green-700">
                      +{formatEuro(x.interessi)}
                    </td>
                    <td className="p-2 text-right border-b border-gray-100 font-medium">
                      {formatEuro(x.capitaleFinale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Sezione>
      </div>
    </div>
  );
}
