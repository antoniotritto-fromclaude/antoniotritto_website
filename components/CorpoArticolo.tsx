import { Fragment } from 'react';

/** Trasforma **testo** in grassetto. */
function inline(testo: string) {
  return testo.split(/(\*\*[^*]+\*\*)/g).map((pezzo, i) =>
    pezzo.startsWith('**') && pezzo.endsWith('**') ? (
      <strong key={i}>{pezzo.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{pezzo}</Fragment>
    ),
  );
}

/** Rende il testo di un articolo scritto con le regole descritte in lib/articoli.ts. */
export default function CorpoArticolo({ testo }: { testo: string }) {
  const blocchi = testo.trim().split(/\n\s*\n/);
  return (
    <>
      {blocchi.map((blocco, i) => {
        const righe = blocco.trim().split('\n');
        if (righe[0].startsWith('## ')) {
          return (
            <Fragment key={i}>
              <h2 className="font-oswald text-2xl md:text-3xl font-bold text-navy mt-12 mb-4 leading-snug">
                {righe[0].slice(3)}
              </h2>
              {righe.length > 1 && <p>{inline(righe.slice(1).join(' '))}</p>}
            </Fragment>
          );
        }
        if (righe.every((r) => r.startsWith('- '))) {
          return (
            <ul key={i} className="list-disc pl-6 space-y-2">
              {righe.map((r, j) => (
                <li key={j}>{inline(r.slice(2))}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{inline(righe.join(' '))}</p>;
      })}
    </>
  );
}
