import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Menu, X, Download, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadApp } from '../lib/download.js';
import PlayStoreIcon from './PlayStoreIcon.jsx';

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
            onClick={() => setOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-800 transition-colors hover:bg-stone-900/5 md:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <Menu size={20} />
          </button>
        </div>
      </nav>

      <MobileMenu open={open} onClose={() => setOpen(false)} links={links} logoHref={logoHref} />
    </header>
  );
}

/*
  Off-canvas menu for phones and tablets: a cream panel that slides in from
  the right over a dimmed, blurred page. Escape, the backdrop, the close
  button or any link closes it; the page behind doesn't scroll while open.
*/
function MobileMenu({ open, onClose, links, logoHref }) {
  const closeRef = useRef(null);
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);

  // Mount, then animate in; animate out, then unmount
  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), 450);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  // Move focus into the panel once it is on screen
  useEffect(() => {
    if (shown) closeRef.current?.focus({ preventScroll: true });
  }, [shown]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] md:hidden" data-lenis-prevent>
      <div
        className={`absolute inset-0 bg-[#140d09]/35 backdrop-blur-[6px] transition-opacity duration-500 ${shown ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-y-0 right-0 flex w-[min(86vw,380px)] flex-col overflow-y-auto rounded-l-[28px] bg-[#fbf7f2] shadow-[-24px_0_60px_-20px_rgba(20,13,9,0.35)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          shown ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 pb-2 pt-5">
          <a href={logoHref} onClick={onClose} className="flex items-center gap-2.5">
            <img src="/logo.png" width={28} height={28} alt="" className="h-7 w-7" />
            <span className="font-display text-[19px] font-semibold tracking-[-0.03em] text-stone-900">JapAura</span>
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-900/10 text-stone-800 transition-colors hover:bg-stone-900/5"
          >
            <X size={18} />
          </button>
        </div>

        {/* Links */}
        <nav aria-label="Mobile" className="mt-6 px-6">
          <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-stone-400">Menu</p>
          <ul className="mt-3">
            {links.map((l, i) => (
              <li
                key={l.href}
                className={`border-b border-stone-900/[0.07] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  shown ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'
                }`}
                style={{ transitionDelay: shown ? `${120 + i * 45}ms` : '0ms' }}
              >
                <a
                  href={l.href}
                  {...(l.external && { target: '_blank', rel: 'noopener noreferrer' })}
                  onClick={onClose}
                  className="group flex items-center justify-between py-4 font-display text-[24px] font-medium tracking-[-0.02em] text-stone-900"
                >
                  {l.label}
                  <ArrowUpRight
                    size={20}
                    className={`text-stone-400 transition-all duration-300 group-hover:text-saffron-600 ${
                      l.external ? '' : 'rotate-45'
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Download + legal */}
        <div className="mt-auto px-6 pb-8 pt-10">
          <div className="rounded-[22px] border border-stone-900/[0.06] bg-[#fffdf9] p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
            <p className="font-display text-[18px] font-semibold tracking-[-0.02em] text-stone-900">Begin your Jap today.</p>
            <button
              type="button"
              onClick={() => {
                downloadApp();
                onClose();
              }}
              className="btn-dark mt-4 w-full justify-center"
            >
              <PlayStoreIcon size={18} />
              Download for Android
            </button>
          </div>
          <div className="mt-6 flex items-center justify-between text-[13px] text-stone-400">
            <span>&copy; {new Date().getFullYear()} JapAura</span>
            <Link to="/privacy-policy" onClick={onClose} className="transition-colors hover:text-stone-700">
              Privacy Policy
            </Link>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
