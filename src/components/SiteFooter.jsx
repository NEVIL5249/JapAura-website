import { Link } from 'react-router-dom';
import PlayStoreIcon from './PlayStoreIcon.jsx';
import { downloadApp } from '../lib/download.js';

/*
  Closing chapter, in the spirit of the original site: a warm saffron
  invitation to download, then a quiet footer. The CTA is one contained
  card with the real app screen rising out of it; the footer is two
  calm rows on the page's own cream ground.

  base    – prefix for the section links ("" on the landing page, "/" elsewhere)
  animate – use the landing page's scroll reveal (off on inner pages)
*/

const LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#mantras', label: 'Mantras' },
  { href: '#try', label: 'Try it' },
  { href: '#faq', label: 'FAQ' },
];

export default function SiteFooter({ onDownload = downloadApp, base = '', animate = true }) {
  const year = new Date().getFullYear();
  // Reveal hooks only where the landing page's observer will pick them up
  const rv = (cls = '') => (animate ? { 'data-reveal': true, className: `reveal ${cls}` } : { className: cls });

  return (
    <div className="bg-[#fbf7f2] px-4 sm:px-6">
      {/* ── Download CTA ─────────────────────────────────────────── */}
      <section
        id="download"
        aria-labelledby="download-title"
        className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] sm:rounded-[40px]"
        style={{
          background:
            'radial-gradient(120% 90% at 85% 110%, #f9ad72 0%, rgba(249,173,114,0) 55%), linear-gradient(160deg, #f27c34 0%, #e8631c 55%, #cf5214 100%)',
        }}
      >
        {/* fine top highlight so the card reads as a lit surface */}
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]" aria-hidden="true" />

        <div className="relative grid items-center gap-10 px-7 pt-14 sm:px-12 sm:pt-16 lg:grid-cols-[1fr_auto] lg:gap-16 lg:px-16 lg:py-0">
          <div className="text-center lg:py-20 lg:text-left">
            <h2
              id="download-title"
              {...rv('font-display text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] text-white sm:text-[52px] lg:text-[60px]')}
            >
              Begin your Jap today.
            </h2>
            <p {...rv('mx-auto mt-5 max-w-md text-[17px] leading-[1.6] text-white/85 lg:mx-0')}>
              Choose your mantra, tap to count, and let JapAura keep track of every mala.
            </p>

            <div {...rv('mt-9 flex justify-center lg:justify-start')}>
              <button type="button" onClick={onDownload} className="btn-cream">
                <PlayStoreIcon size={18} />
                Download for Android
              </button>
            </div>
          </div>

          {/* App screen rising from the bottom edge of the card */}
          <div className="relative mx-auto h-[300px] w-[230px] self-end sm:h-[340px] sm:w-[260px] lg:mt-14 lg:h-[380px] lg:w-[290px]">
            <img
              src="/screens/counter.webp"
              alt="JapAura counter screen showing Radhe Radhe at 51 of 108"
              width={720}
              height={1481}
              loading="lazy"
              className="absolute inset-x-0 top-0 w-full drop-shadow-[0_24px_40px_rgba(90,30,5,0.45)]"
            />
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="mx-auto max-w-6xl pb-10 pt-16 sm:pt-20">
        <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
          <a href={base ? '/' : '#top'} className="flex items-center gap-3" aria-label={base ? 'JapAura home' : 'JapAura, back to top'}>
            <img src="/logo.png" alt="" width={40} height={40} className="h-10 w-10" />
            <span className="font-display text-[22px] font-semibold tracking-[-0.02em] text-stone-900">JapAura</span>
          </a>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-[15px] text-stone-500">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={base + l.href} className="transition-colors hover:text-stone-900">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <Link to="/privacy-policy" className="transition-colors hover:text-stone-900">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-center gap-2 border-t border-stone-900/[0.08] pt-8 text-[14px] text-stone-400 sm:flex-row sm:justify-between">
          <p>&copy; {year} JapAura. All rights reserved.</p>
          <p>
            Made with devotion by{' '}
            <a
              href="https://nevilgadhia.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-stone-600 transition-colors hover:text-stone-900"
            >
              NEVIL
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
