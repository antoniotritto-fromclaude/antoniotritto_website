import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Articolo } from '@/lib/articoli';

/** Griglia di schede articolo, usata per "Leggi anche", home e tools. */
export default function SchedeArticoli({ articoli }: { articoli: Articolo[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {articoli.map((a) => (
        <Link
          key={a.slug}
          href={`/articoli/${a.slug}`}
          className="group flex flex-col rounded-lg border border-gray-200 border-t-4 border-t-amber-500 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
        >
          <h3 className="font-oswald text-xl font-bold leading-snug text-navy mb-3 group-hover:text-amber-600">
            {a.titolo}
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed flex-1">{a.descrizione}</p>
          <span className="mt-4 inline-flex items-center text-sm font-bold text-amber-600">
            Leggi l&apos;articolo <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      ))}
    </div>
  );
}
