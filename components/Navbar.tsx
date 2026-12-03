'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';

type NavLink = { href: string; label: string; children?: { href: string; label: string }[] };

const NAV_LINKS: NavLink[] = [
  { href: '/#about', label: 'ANTONIO' },
  { href: '/#filosofia', label: 'LA FILOSOFIA' },
  { href: '/#servizi', label: 'SERVIZI' },
  { href: '/libro', label: 'LIBRO' },
  { href: '/newsletter', label: 'NEWSLETTER' },
  { href: '/podcast', label: 'PODCAST' },
  {
    href: '/tools',
    label: 'TOOLS',
    children: [
      { href: '/tools/indice-benessere-finanziario', label: 'Indice del benessere finanziario' },
      { href: '/tools/interesse-composto', label: 'Interesse composto e PAC' },
      { href: '/tools/piano-di-decumulo', label: 'Piano di decumulo' },
    ],
  },
  { href: '/#contatti', label: 'CONTATTI' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const isScrolled = window.scrollY > 20;
      setScrolled(isScrolled);
      // Se si torna in cima con schermo largo, richiudi il pannello: evita che
      // resti aperto sotto la navbar completa che riappare.
      if (!isScrolled) setOpen(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="w-full bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="flex h-20">
        {/* Left side - Black Logo Block */}
        <div className="bg-navy text-white flex items-center justify-end px-4 md:px-10 w-1/4 min-w-[180px] md:min-w-[250px]">
          <Link href="/" className="flex flex-col items-end group" onClick={() => setOpen(false)}>
            <div className="text-lg sm:text-xl md:text-4xl tracking-tighter flex items-baseline uppercase leading-none">
              <span className="font-light">antonio</span>
              <span className="font-bold">tritto</span>
            </div>
            <div className="text-[8px] md:text-[10px] uppercase tracking-[0.3em] text-amber-500 font-bold mt-1 opacity-80 group-hover:opacity-100 transition-opacity">
              Private Banker
            </div>
          </Link>
        </div>

        {/* Right side */}
        <div className="flex-1 flex items-center justify-between px-3 sm:px-6 lg:px-8 xl:px-12">
          {/* Desktop Navigation - visibile su schermi larghi solo finche' non si scorre */}
          <nav
            className={`${scrolled ? 'hidden' : 'hidden lg:flex'} items-center space-x-5 xl:space-x-8 text-sm font-medium text-gray-800 whitespace-nowrap`}
          >
            {NAV_LINKS.map((link) =>
              link.children ? (
                <div key={link.href} className="relative group">
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 hover:text-amber-500 transition-colors uppercase"
                    aria-haspopup="true"
                  >
                    {link.label}
                    <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                  </Link>
                  {/* Sottomenu: compare al passaggio del mouse o con la tastiera */}
                  <div className="absolute right-0 top-full pt-4 invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity">
                    <div className="bg-white border border-gray-100 shadow-xl rounded-md py-2 min-w-[260px]">
                      {link.children.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          className="block px-5 py-3 text-sm text-gray-800 normal-case hover:bg-gray-50 hover:text-amber-600 transition-colors"
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <Link key={link.href} href={link.href} className="hover:text-amber-500 transition-colors uppercase">
                  {link.label}
                </Link>
              ),
            )}
          </nav>

          {/* Toggle hamburger + CTA compatto - visibili quando la navigazione completa e' nascosta */}
          <div className="flex items-center gap-3 ml-auto">
            <Link
              href="#contatti"
              onClick={() => setOpen(false)}
              className={`${scrolled ? 'inline-flex' : 'inline-flex lg:hidden'} items-center px-4 py-2 bg-amber-500 text-navy rounded-md font-bold text-xs uppercase tracking-wider hover:bg-amber-400 transition-colors whitespace-nowrap`}
            >
              Contattami
            </Link>
            <button
              type="button"
              className={`${scrolled ? '' : 'lg:hidden'} p-2 text-navy`}
              aria-label={open ? 'Chiudi il menu' : 'Apri il menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
            </button>
          </div>
        </div>
      </div>

      {/* Pannello di navigazione a comparsa */}
      {open && (
        <nav className="flex flex-col bg-white border-t border-gray-100 px-6 py-6 space-y-1">
          {NAV_LINKS.map((link) => (
            <div key={link.href} className="flex flex-col border-b border-gray-50 last:border-0">
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-3 text-base font-medium text-gray-800 uppercase tracking-wide hover:text-amber-500 transition-colors"
              >
                {link.label}
              </Link>
              {link.children?.map((c) => (
                <Link
                  key={c.href}
                  href={c.href}
                  onClick={() => setOpen(false)}
                  className="py-2 pl-4 mb-1 text-sm text-gray-600 border-l-2 border-amber-500 hover:text-amber-500 transition-colors"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}
