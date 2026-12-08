import Link from 'next/link';
import { ARTICOLI } from '@/lib/articoli';
import SchedeArticoli from '@/components/articoli/SchedeArticoli';

/** Sezione della home con gli ultimi articoli pubblicati sul sito. */
export default function UltimiArticoli() {
  if (ARTICOLI.length === 0) return null;
  return (
    <section id="articoli" className="py-20 md:py-28 bg-[#f8f9fa]">
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        <p className="text-gray-500 uppercase tracking-widest font-medium mb-3">Approfondimenti</p>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <h2 className="font-oswald text-4xl md:text-5xl font-bold uppercase text-navy">Ultimi articoli</h2>
          <Link href="/newsletter#articoli" className="font-bold text-amber-600 hover:text-amber-700">
            Tutti gli articoli →
          </Link>
        </div>
        <SchedeArticoli articoli={ARTICOLI.slice(0, 3)} />
      </div>
    </section>
  );
}
