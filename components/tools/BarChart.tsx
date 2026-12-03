'use client';

import { useEffect, useRef, useState } from 'react';
import { formatEuro, formatEuroTondo } from '@/lib/finance';

export interface Serie {
  label: string;
  color: string;
  values: number[];
}

export interface Marcatore extends Serie {
  /** Se true i punti vengono collegati da una linea. */
  linea?: boolean;
}

interface Props {
  labels: string[];
  /** Serie impilate, dal basso verso l'alto. */
  serie: Serie[];
  /** Valori disegnati come punti (ed eventualmente linea) sopra le barre. */
  marcatori?: Marcatore[];
  ariaLabel: string;
  altezza?: number;
}

const MARGINE = { top: 16, right: 16, bottom: 36, left: 72 };

// Sceglie 4-6 tacche "tonde" sull'asse verticale (es. 0, 20.000, 40.000...).
function tacche(max: number): number[] {
  if (max <= 0) return [0];
  const grezzo = max / 5;
  const potenza = Math.pow(10, Math.floor(Math.log10(grezzo)));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * potenza).find((p) => max / p <= 6) ?? 10 * potenza;
  const out: number[] = [];
  for (let v = 0; v <= max + passo * 0.001; v += passo) out.push(v);
  if (out[out.length - 1] < max) out.push(out[out.length - 1] + passo);
  return out;
}

function etichettaAsse(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toLocaleString('it-IT', { maximumFractionDigits: 1 })} mln €`;
  return formatEuroTondo(v);
}

export default function BarChart({ labels, serie, marcatori = [], ariaLabel, altezza = 380 }: Props) {
  const contenitore = useRef<HTMLDivElement>(null);
  const [larghezza, setLarghezza] = useState(720);
  const [attivo, setAttivo] = useState<number | null>(null);

  useEffect(() => {
    const el = contenitore.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setLarghezza(Math.max(280, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = labels.length;
  if (n === 0) return null;

  const stretto = larghezza < 520;
  const margine = { ...MARGINE, left: stretto ? 58 : MARGINE.left };
  const w = larghezza - margine.left - margine.right;
  const h = altezza - margine.top - margine.bottom;

  const totali = labels.map((_, i) => serie.reduce((s, x) => s + Math.max(0, x.values[i] ?? 0), 0));
  const massimo = Math.max(...totali, ...marcatori.flatMap((m) => m.values));
  const asse = tacche(massimo);
  const yMax = asse[asse.length - 1] || 1;
  const y = (v: number) => margine.top + h - (v / yMax) * h;

  const banda = w / n;
  const larghezzaBarra = Math.max(2, Math.min(56, banda * 0.68));
  const xCentro = (i: number) => margine.left + banda * i + banda / 2;

  // Con molte colonne mostriamo solo un'etichetta ogni tot, per leggibilità.
  const spazioEtichetta = stretto ? 44 : 56;
  const ogni = Math.max(1, Math.ceil(spazioEtichetta / banda));

  return (
    <div className="w-full">
      {/* Legenda */}
      <ul className="flex flex-wrap gap-x-6 gap-y-2 mb-4 text-sm text-gray-700">
        {serie.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="inline-block w-4 h-3 rounded-sm" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
        {marcatori.map((m) => (
          <li key={m.label} className="flex items-center gap-2">
            <span className="relative inline-flex items-center w-5 h-3 justify-center">
              {m.linea && <span className="absolute w-5 h-0.5" style={{ background: m.color }} />}
              <span className="relative inline-block w-2.5 h-2.5 rounded-full" style={{ background: m.color }} />
            </span>
            {m.label}
          </li>
        ))}
      </ul>

      <div ref={contenitore} className="relative w-full" onMouseLeave={() => setAttivo(null)}>
        <svg
          width={larghezza}
          height={altezza}
          role="img"
          aria-label={ariaLabel}
          className="block max-w-full"
        >
          {/* Griglia orizzontale e asse Y */}
          {asse.map((v) => (
            <g key={v}>
              <line
                x1={margine.left}
                x2={margine.left + w}
                y1={y(v)}
                y2={y(v)}
                stroke={v === 0 ? '#9ca3af' : '#e5e7eb'}
                strokeWidth={1}
              />
              <text
                x={margine.left - 8}
                y={y(v)}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-gray-500"
                fontSize={stretto ? 10 : 12}
              >
                {etichettaAsse(v)}
              </text>
            </g>
          ))}

          {/* Evidenziazione colonna attiva */}
          {attivo !== null && (
            <rect
              x={margine.left + banda * attivo}
              y={margine.top}
              width={banda}
              height={h}
              fill="#0a1128"
              opacity={0.05}
            />
          )}

          {/* Barre impilate */}
          {labels.map((_, i) => {
            let base = 0;
            return (
              <g key={i}>
                {serie.map((s) => {
                  const v = Math.max(0, s.values[i] ?? 0);
                  const y0 = y(base);
                  base += v;
                  const y1 = y(base);
                  if (y0 - y1 < 0.01) return null;
                  return (
                    <rect
                      key={s.label}
                      x={xCentro(i) - larghezzaBarra / 2}
                      y={y1}
                      width={larghezzaBarra}
                      height={y0 - y1}
                      fill={s.color}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Marcatori (punti e linee) */}
          {marcatori.map((m) => (
            <g key={m.label}>
              {m.linea && (
                <polyline
                  fill="none"
                  stroke={m.color}
                  strokeWidth={2}
                  points={m.values.map((v, i) => `${xCentro(i)},${y(v)}`).join(' ')}
                />
              )}
              {(n <= 60 || !m.linea) &&
                m.values.map((v, i) => (
                  <circle
                    key={i}
                    cx={xCentro(i)}
                    cy={y(v)}
                    r={attivo === i ? 5 : 3.5}
                    fill={m.color}
                    stroke="#fff"
                    strokeWidth={1}
                  />
                ))}
            </g>
          ))}

          {/* Etichette asse X */}
          {labels.map((l, i) =>
            i % ogni === 0 || i === n - 1 ? (
              <text
                key={l}
                x={xCentro(i)}
                y={margine.top + h + 20}
                textAnchor="middle"
                className="fill-gray-500"
                fontSize={stretto ? 10 : 12}
              >
                {l}
              </text>
            ) : null,
          )}

          {/* Aree invisibili per l'hover / tocco */}
          {labels.map((l, i) => (
            <rect
              key={`hit-${l}`}
              x={margine.left + banda * i}
              y={margine.top}
              width={banda}
              height={h}
              fill="transparent"
              onMouseEnter={() => setAttivo(i)}
              onClick={() => setAttivo(i)}
            />
          ))}
        </svg>

        {/* Tooltip */}
        {attivo !== null && (
          <div
            className="pointer-events-none absolute top-2 z-10 bg-white border border-gray-200 shadow-lg rounded-md px-4 py-3 text-sm min-w-[220px]"
            style={
              xCentro(attivo) > larghezza / 2
                ? { right: larghezza - xCentro(attivo) + banda / 2 + 8 }
                : { left: xCentro(attivo) + banda / 2 + 8 }
            }
          >
            <p className="font-bold text-navy mb-2">{labels[attivo]}</p>
            {[...serie, ...marcatori].map((s) => (
              <p key={s.label} className="flex items-center justify-between gap-4 text-gray-700">
                <span className="flex items-center gap-2">
                  <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: s.color }} />
                  {s.label}
                </span>
                <span className="font-medium tabular-nums">{formatEuro(s.values[attivo] ?? 0)}</span>
              </p>
            ))}
            {serie.length > 1 && (
              <p className="flex items-center justify-between gap-4 text-navy font-bold border-t border-gray-200 mt-2 pt-2">
                <span>Totale</span>
                <span className="tabular-nums">
                  {formatEuro(serie.reduce((t, s) => t + (s.values[attivo] ?? 0), 0))}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
