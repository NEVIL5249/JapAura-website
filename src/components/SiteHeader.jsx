import { useEffect, useState } from 'react';
import { Menu, X, Download } from 'lucide-react';
import { downloadApp } from '../lib/download.js';

/*
  Site header. Flat and transparent at the top of the page, it morphs into a
  floating frosted pill once you scroll. Shared by the landing page and the
  inner pages so the whole site has one header.

  links    – [{ href, label, external? }]
  logoHref – where the logo goes ("#top" on the landing page, "/" elsewhere)
  intro    – play the gentle fade-in on first load (landing page only)
*/
export default function SiteHeader({ links, logoHref = '/', intro = false }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`${intro ? 'intro-nav ' : ''}fixed inset-x-0 top-0 z-50 px-4 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        scrolled ? 'pt-3' : 'pt-0'
      }`}
    >
      <nav
        className={`mx-auto flex items-center justify-between rounded-full border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'h-14 max-w-4xl border-white/70 bg-white/75 pl-4 pr-2 shadow-[0_10px_40px_-12px_rgba(124,45,18,0.25)] backdrop-blur-xl backdrop-saturate-150'
            : 'h-20 max-w-6xl border-transparent bg-transparent px-2 shadow-none sm:px-6'
        }`}
      >
        <a href={logoHref} className="flex items-center gap-2.5">
          <img src="/logo.png" width={28} height={28} alt="" className="h-7 w-7" />
          <span className="font-display text-[19px] font-semibold tracking-[-0.03em] text-stone-900">JapAura</span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              {...(l.external && { target: '_blank', rel: 'noopener noreferrer' })}
              className="text-[14px] font-medium text-stone-600 transition-colors hover:text-stone-900"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button type="button" onClick={downloadApp} className="btn-dark btn-sm hidden sm:inline-flex">
            <Download size={16} strokeWidth={2} />
            Download
          </button>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-800 transition-colors hover:bg-stone-900/5 md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="mx-auto mt-2 max-w-5xl rounded-3xl border border-white/70 bg-white/80 p-2 shadow-[0_20px_50px_-20px_rgba(124,45,18,0.3)] backdrop-blur-xl backdrop-saturate-150 md:hidden">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              {...(l.external && { target: '_blank', rel: 'noopener noreferrer' })}
              onClick={() => setOpen(false)}
              className="block rounded-2xl px-4 py-3 text-[15px] font-medium text-stone-700 hover:bg-stone-900/5"
            >
              {l.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              downloadApp();
              setOpen(false);
            }}
            className="btn-dark mt-1 w-full justify-center"
          >
            <Download size={16} />
            Download for Android
          </button>
        </div>
      )}
    </header>
  );
}
