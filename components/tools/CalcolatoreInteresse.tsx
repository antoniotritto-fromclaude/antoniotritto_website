'use client';

import { useMemo, useState } from 'react';
import BarChart from './BarChart';
import { CampoNumerico, CampoScelta, Sezione } from './Campi';
import {
  FREQUENZE,
  calcolaInteresse,
  formatEuro,
  formatPercentuale,
  type Frequenza,
} from '@/lib/finance';

const COLORI = {
  deposito: '#0a1128',
  versamenti: '#f59e0b',
  interessi: '#6fa8c7',
  semplice: '#b91c1c',
};

export default function CalcolatoreInteresse() {
  const [depositoIniziale, setDeposito] = useState(10000);
  const [anni, setAnni] = useState(20);
  const [tassoAnnuo, setTasso] = useState(5);
  const [versamento, setVersamento] = useState(200);
  const [frequenzaVersamenti, setFreqVersamenti] = useState<Frequenza>('mensile');
  const [frequenzaCapitalizzazione, setFreqCapitalizzazione] = useState<Frequenza>('mensile');

  const r = useMemo(
    () =>
      calcolaInteresse({
        depositoIniziale,
        anni,
        tassoAnnuo,
        versamento,
        frequenzaVersamenti,
        frequenzaCapitalizzazione,
      }),
    [depositoIniziale, anni, tassoAnnuo, versamento, frequenzaVersamenti, frequenzaCapitalizzazione],
  );

  const etichettaFreq = (f: Frequenza) => FREQUENZE.find((x) => x.value === f)?.label.toLowerCase();
  const opzioniFreq = FREQUENZE.map(({ value, label }) => ({ value, label }));
  const guadagnoComposto = r.interessiComposti - r.interessiSemplici;

  return (
    <div>
      {/* Parametri */}
      <form
        className="bg-gray-50 border border-gray-200 rounded-lg p-6 md:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Parametri del calcolo"
      >
        <CampoNumerico label="Deposito iniziale" valore={depositoIniziale} onChange={setDeposito} suffisso="€" />
        <CampoNumerico
          label="Durata in anni"
          valore={anni}
          onChange={setAnni}
          suffisso="anni"
          min={1}
          max={60}
          decimali={false}
        />
        <CampoNumerico
          label="Tasso di interesse annuo"
          valore={tassoAnnuo}
          onChange={setTasso}
          suffisso="%"
          max={50}
        />
        <CampoNumerico
          label="Versamento aggiuntivo (PAC)"
          valore={versamento}
          onChange={setVersamento}
          suffisso="€"
          aiuto="Metti 0 se vuoi investire solo il deposito iniziale"
        />
        <CampoScelta
          label="Periodicità versamenti"
          valore={frequenzaVersamenti}
          opzioni={opzioniFreq}
          onChange={setFreqVersamenti}
        />
        <CampoScelta
          label="Periodicità calcolo interessi"
          valore={frequenzaCapitalizzazione}
          opzioni={opzioniFreq}
          onChange={setFreqCapitalizzazione}
        />
      </form>

      <div aria-live="polite">
        {/* Sintesi */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg bg-navy text-white p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-bold mb-2">
              Capitale finale dopo {anni} {anni === 1 ? 'anno' : 'anni'}
            </p>
            <p className="font-oswald text-3xl md:text-4xl font-bold tabular-nums">
              {formatEuro(r.capitaleFinaleComposto)}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 font-bold mb-2">Hai versato in tutto</p>
            <p className="font-oswald text-3xl font-bold text-navy tabular-nums">
              {formatEuro(depositoIniziale + r.versamentiTotali)}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 font-bold mb-2">Interessi maturati</p>
            <p className="font-oswald text-3xl font-bold text-amber-600 tabular-nums">
              {formatEuro(r.interessiComposti)}
            </p>
          </div>
        </div>

        <Sezione titolo="Parametri">
          <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-gray-700">
            <div>
              <dt className="inline font-bold text-navy">Deposito iniziale: </dt>
              <dd className="inline">{formatEuro(depositoIniziale)}</dd>
            </div>
            <div>
              <dt className="inline font-bold text-navy">Durata: </dt>
              <dd className="inline">
                {anni} {anni === 1 ? 'anno' : 'anni'}
              </dd>
            </div>
            <div>
              <dt className="inline font-bold text-navy">Tasso annuo: </dt>
              <dd className="inline">{formatPercentuale(tassoAnnuo)}</dd>
            </div>
            <div>
              <dt className="inline font-bold text-navy">Versamento aggiuntivo: </dt>
              <dd className="inline">
                {formatEuro(versamento)} ({etichettaFreq(frequenzaVersamenti)})
              </dd>
            </div>
            <div>
              <dt className="inline font-bold text-navy">Calcolo interessi: </dt>
              <dd className="inline">{etichettaFreq(frequenzaCapitalizzazione)}</dd>
            </div>
            <div>
              <dt className="inline font-bold text-navy">Interesse effettivo annuo: </dt>
              <dd className="inline">{formatPercentuale(r.tassoEffettivo)}</dd>
            </div>
          </dl>
        </Sezione>

        <Sezione titolo="Risultati">
          <div className="overflow-x-auto">
            <table className="w-full max-w-2xl text-sm md:text-base border-collapse">
              <thead>
                <tr>
                  <th className="p-3" />
                  <th className="p-3 bg-navy text-white text-right font-bold">Interesse semplice</th>
                  <th className="p-3 bg-navy text-white text-right font-bold">Interesse composto</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {[
                  ['Capitale iniziale', depositoIniziale, depositoIniziale],
                  ['Totale versamenti aggiuntivi', r.versamentiTotali, r.versamentiTotali],
                  ['Totale interessi', r.interessiSemplici, r.interessiComposti],
                  ['Capitale finale', r.capitaleFinaleSemplice, r.capitaleFinaleComposto],
                ].map(([label, a, b], i, arr) => (
                  <tr key={label as string} className={i === arr.length - 1 ? 'font-bold' : ''}>
                    <th scope="row" className="p-3 text-left bg-gray-50 border border-gray-200 text-navy">
                      {label}
                    </th>
                    <td className="p-3 text-right border border-gray-200">{formatEuro(a as number)}</td>
                    <td className="p-3 text-right border border-gray-200">{formatEuro(b as number)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {guadagnoComposto > 0.5 && (
            <p className="mt-6 max-w-2xl text-gray-700 leading-relaxed">
              Grazie alla capitalizzazione, gli interessi che maturano producono a loro volta altri
              interessi: in {anni} {anni === 1 ? 'anno' : 'anni'} fanno{' '}
              <strong className="text-navy">{formatEuro(guadagnoComposto)}</strong> in più rispetto
              all&apos;interesse semplice. È l&apos;effetto &ldquo;palla di neve&rdquo;, e diventa sempre più
              evidente quanto più lungo è l&apos;orizzonte.
            </p>
          )}
        </Sezione>

        <Sezione titolo="Come cresce anno per anno">
          <BarChart
            ariaLabel={`Grafico della crescita del capitale in ${anni} anni: da ${formatEuro(depositoIniziale)} a ${formatEuro(r.capitaleFinaleComposto)} con interesse composto`}
            labels={r.righe.map((x) => `Anno ${x.anno}`)}
            serie={[
              { label: 'Deposito iniziale', color: COLORI.deposito, values: r.righe.map((x) => x.depositoIniziale) },
              {
                label: 'Totale versamenti aggiuntivi',
                color: COLORI.versamenti,
                values: r.righe.map((x) => x.versamentiCumulati),
              },
              {
                label: 'Interessi composti maturati',
                color: COLORI.interessi,
                values: r.righe.map((x) => x.interessiComposti),
              },
            ]}
            marcatori={[
              {
                label: 'Capitale finale con interesse semplice',
                color: COLORI.semplice,
                values: r.righe.map((x) => x.capitaleSemplice),
              },
            ]}
          />

          <details className="mt-8 group">
            <summary className="cursor-pointer font-bold text-navy hover:text-amber-600 transition-colors">
              Mostra il dettaglio anno per anno
            </summary>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm border-collapse tabular-nums">
                <thead>
                  <tr className="bg-navy text-white">
                    <th className="p-2 text-left">Anno</th>
                    <th className="p-2 text-right">Versato in totale</th>
                    <th className="p-2 text-right">Capitale (int. semplice)</th>
                    <th className="p-2 text-right">Capitale (int. composto)</th>
                    <th className="p-2 text-right">Interessi composti</th>
                  </tr>
                </thead>
                <tbody>
                  {r.righe.map((x) => (
                    <tr key={x.anno} className="even:bg-gray-50">
                      <td className="p-2 border-b border-gray-100">{x.anno}</td>
                      <td className="p-2 text-right border-b border-gray-100">
                        {formatEuro(x.depositoIniziale + x.versamentiCumulati)}
                      </td>
                      <td className="p-2 text-right border-b border-gray-100">{formatEuro(x.capitaleSemplice)}</td>
                      <td className="p-2 text-right border-b border-gray-100 font-medium">
                        {formatEuro(x.capitaleComposto)}
                      </td>
                      <td className="p-2 text-right border-b border-gray-100">{formatEuro(x.interessiComposti)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Sezione>
      </div>
    </div>
  );
}
