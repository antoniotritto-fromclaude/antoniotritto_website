import type { ReactNode } from 'react';

/** Grassetto, corsivo e link dentro una riga di testo. */
function inline(testo: string): ReactNode[] {
  const regex = /\*\*(.+?)\*\*|\*(.+?)\*|_(.+?)_|\[([^\]]+)\]\(([^)\s]+)\)/g;
  const nodi: ReactNode[] = [];
  let ultimo = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(testo))) {
    if (m.index > ultimo) nodi.push(testo.slice(ultimo, m.index));
    const k = nodi.length;
    if (m[1] !== undefined) nodi.push(<strong key={k}>{inline(m[1])}</strong>);
    else if (m[2] !== undefined || m[3] !== undefined) nodi.push(<em key={k}>{inline(m[2] ?? m[3])}</em>);
    else {
      const href = m[5];
      const esterno = /^https?:/.test(href);
      nodi.push(
        <a
          key={k}
          href={href}
          className="underline text-navy hover:text-amber-600"
          {...(esterno ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {m[4]}
        </a>,
      );
    }
    ultimo = regex.lastIndex;
  }
  if (ultimo < testo.length) nodi.push(testo.slice(ultimo));
  return nodi;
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
            <h2 key={i} className="font-oswald text-2xl md:text-3xl font-bold text-navy pt-6 leading-snug">
              {inline(righe[0].slice(3))}
            </h2>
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
        if (righe.every((r) => /^\d+\.\s/.test(r))) {
          return (
            <ol key={i} className="list-decimal pl-6 space-y-2">
              {righe.map((r, j) => (
                <li key={j}>{inline(r.replace(/^\d+\.\s+/, ''))}</li>
              ))}
            </ol>
          );
        }
        if (righe.every((r) => r.startsWith('>'))) {
          return (
            <blockquote key={i} className="border-l-4 border-amber-500 pl-5 italic text-gray-800">
              {inline(righe.map((r) => r.replace(/^>\s?/, '')).join(' '))}
            </blockquote>
          );
        }
        return <p key={i}>{inline(righe.join(' '))}</p>;
      })}
    </>
  );
}
