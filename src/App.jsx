import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ChevronRight, Download, ArrowRight } from 'lucide-react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

function PlayStoreIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4FC3F7" d="M3.61 1.81 13.79 12 3.61 22.19c-.31-.33-.49-.83-.49-1.47V3.28c0-.64.18-1.14.49-1.47Z" />
      <path fill="#34A853" d="M3.61 1.81c.39-.41 1.04-.45 1.76-.04l11.74 6.69L13.79 12 3.61 1.81Z" />
      <path fill="#EA4335" d="M13.79 12l3.32 3.54-11.74 6.69c-.72.41-1.37.37-1.76-.04L13.79 12Z" />
      <path fill="#FBBC04" d="m17.11 8.46 3.89 2.21c1.1.63 1.1 2.03 0 2.66l-3.89 2.21L13.79 12l3.32-3.54Z" />
    </svg>
  );
}

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeScreenshot, setActiveScreenshot] = useState(0);

  const journeyRef = useRef(null);
  const startSlotRef = useRef(null);
  const endSlotRef = useRef(null);
  const flyerRef = useRef(null);

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const screenshots = ['/p1.png', '/p2.png'];

  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.35, rootMargin: '0px 0px -10% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Lenis smooth scroll + scroll-linked "phone journey" (hero → statement), one rAF loop
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = window.matchMedia('(min-width: 1280px)');
    const lenis = reduceMotion
      ? null
      : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true });

    const PHONE_RATIO = 1481 / 720;
    const ease = (t) => -(Math.cos(Math.PI * t) - 1) / 2; // easeInOutSine
    const lerp = (a, b, t) => a + (b - a) * t;
    // Cubic bézier point + derivative (1-D)
    const bez = (a, b, c, d, t) => {
      const u = 1 - t;
      return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
    };
    const bezD = (a, b, c, d, t) => {
      const u = 1 - t;
      return 3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c);
    };
    let last = '';

    const updateFlyer = () => {
      const wrap = journeyRef.current;
      const start = startSlotRef.current;
      const end = endSlotRef.current;
      const flyer = flyerRef.current;
      if (!wrap || !start || !end || !flyer || !desktop.matches) return;

      const w = wrap.getBoundingClientRect();
      const s = start.getBoundingClientRect();
      const e = end.getBoundingClientRect();

      // Centres relative to the journey wrapper
      const sx = s.left - w.left + s.width / 2;
      const sy = s.top - w.top + s.height / 2;
      const ex = e.left - w.left + e.width / 2;
      const ey = e.top - w.top + e.height / 2;

      // 0 at the top of the page → 1 when the statement's bottom edge meets the viewport bottom
      const section = end.closest('section').getBoundingClientRect();
      const endScroll = Math.max(1, section.bottom + window.scrollY - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / endScroll));
      const t = ease(p);

      // Bézier S-curve: drops straight down out of the hero, glides left through the
      // sunset, then sinks vertically into its resting spot at the bottom-left.
      const dy = ey - sy;
      const c1x = sx, c1y = sy + dy * 0.18;
      const c2x = ex, c2y = sy + dy * 0.38;
      const x = bez(sx, c1x, c2x, ex, t);
      const y = bez(sy, c1y, c2y, ey, t);

      // Bank gently into the curve (zero at both ends, where the path is vertical)
      const tx = bezD(sx, c1x, c2x, ex, t);
      const ty = bezD(sy, c1y, c2y, ey, t);
      const bank = (tx / (Math.hypot(tx, ty) || 1)) * 7;

      const scale = lerp(1, e.width / s.width, t);
      const rot = lerp(3, -8, t) + bank;

      const width = s.width;
      const height = width * PHONE_RATIO;
      const key = `${x.toFixed(2)}|${y.toFixed(2)}|${scale.toFixed(4)}|${rot.toFixed(3)}|${width}`;
      if (key === last) return;
      last = key;
      flyer.style.width = `${width}px`;
      flyer.style.transform = `translate3d(${x - width / 2}px, ${y - height / 2}px, 0) rotate(${rot}deg) scale(${scale})`;
    };

    let id;
    const loop = (time) => {
      lenis?.raf(time);
      updateFlyer();
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(id);
      lenis?.destroy();
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveScreenshot(prev => (prev + 1) % screenshots.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [screenshots.length]);


  const features = [
    { icon: "📿", title: "Mantra Counting", desc: "Track repetitions with the traditional 108 bead mala system" },
    { icon: "🎶", title: "Background Audio", desc: "Immerse yourself with soothing mantra soundtracks" },
    { icon: "🎨", title: "Dynamic Themes", desc: "Each mantra has its own beautiful, unique interface" },
    { icon: "📈", title: "Progress Tracking", desc: "Monitor your daily counts, completed malas, and streaks" },
    { icon: "🔄", title: "Simple Interaction", desc: "Just tap anywhere on screen to count - no complicated buttons" },
    { icon: "🔔", title: "Smart Reminders", desc: "Gentle notifications to maintain your spiritual practice" }
  ];

  const mantras = [
    { name: "Radhe Radhe", color: "from-amber-600 to-amber-400", desc: "Divine love" },
    { name: "Om Namah Shivay", color: "from-blue-600 to-blue-400", desc: "Inner peace" },
    { name: "Shree Ram Jay Ram", color: "from-orange-600 to-orange-400", desc: "Devotion" },
    { name: "Om Namo Bhagwate", color: "from-purple-600 to-purple-400", desc: "Surrender" }
  ];


  const navLinks = [
    { href: '#features', label: 'Features' },
    { href: '#mantras', label: 'Mantras' },
    { href: '#experience', label: 'Experience' },
    { href: 'https://nevilgadhia.in', label: 'Contact', external: true },
  ];

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/downloads/app-release.apk';
    link.download = 'JapAura.apk';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-white font-sans text-stone-900 antialiased">
      {/* Navigation — flat & transparent at the top, morphs into a floating frosted pill on scroll */}
      <header
        className={`intro-nav fixed inset-x-0 top-0 z-50 px-4 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
          <a href="#top" className="flex items-center gap-2.5">
            <img src="/logo.png" width={28} height={28} alt="" className="h-7 w-7" />
            <span className="font-display text-[19px] font-semibold tracking-[-0.03em] text-stone-900">
              JapAura
            </span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((l) => (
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
            <button
              onClick={handleDownload}
              className="btn-dark btn-sm hidden sm:inline-flex"
            >
              <Download size={16} strokeWidth={2} />
              Download
            </button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-800 transition-colors hover:bg-stone-900/5 md:hidden"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {isMenuOpen && (
          <div className="mx-auto mt-2 max-w-5xl rounded-3xl border border-white/70 bg-white/80 p-2 shadow-[0_20px_50px_-20px_rgba(124,45,18,0.3)] backdrop-blur-xl backdrop-saturate-150 md:hidden">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                {...(l.external && { target: '_blank', rel: 'noopener noreferrer' })}
                onClick={() => setIsMenuOpen(false)}
                className="block rounded-2xl px-4 py-3 text-[15px] font-medium text-stone-700 hover:bg-stone-900/5"
              >
                {l.label}
              </a>
            ))}
            <button
              onClick={() => { handleDownload(); setIsMenuOpen(false); }}
              className="btn-dark mt-1 w-full justify-center"
            >
              <Download size={16} />
              Download for Android
            </button>
          </div>
        )}
      </header>

      <div ref={journeyRef} className="relative overflow-clip">
      {/* Hero */}
      <section id="top" className="hero-bg relative overflow-hidden">
        <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-32 sm:pb-28 lg:pb-16 lg:min-h-[min(100svh,880px)] lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:pt-24">
          {/* Copy */}
          <div className="text-center lg:pb-8 lg:text-left">
            <h1 className="font-display text-[46px] font-semibold leading-[1.02] tracking-[-0.04em] text-stone-900 sm:text-[64px] lg:text-[76px]">
              <span className="sr-only">Nam Jap. Daily. Peacefully.</span>
              <span aria-hidden="true">
                {['Nam', 'Jap.', 'Daily.'].map((w, i) => (
                  <React.Fragment key={w}>
                    <span className="intro-word" style={{ '--d': `${120 + i * 90}ms` }}>{w}</span>{' '}
                  </React.Fragment>
                ))}
                <br />
                <span className="intro-word text-saffron-700" style={{ '--d': '420ms' }}>Peacefully.</span>
              </span>
            </h1>

            <p className="intro mx-auto mt-6 max-w-[34rem] text-[17px] leading-[1.65] text-stone-600 sm:text-lg lg:mx-0" style={{ '--d': '620ms' }}>
              A peaceful way to practice Nam Jap, count your Jap, and stay consistent.
              Choose your mantra, begin your Jap, and let JapAura take care of the counting.
            </p>

            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <button onClick={handleDownload} className="btn-dark intro group" style={{ '--d': '760ms' }}>
                <PlayStoreIcon size={18} />
                Download for Android
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>
              <a href="#features" className="btn-light intro" style={{ '--d': '840ms' }}>
                See how it works
              </a>
            </div>
          </div>

          {/* Phones */}
          <div className="relative h-[400px] sm:h-[520px] lg:h-auto lg:pb-10">
            <div className="intro-glow absolute left-1/2 top-1/2 h-[70%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-saffron-400/40 blur-[110px]" style={{ '--d': '300ms' }} aria-hidden="true" />
            <div className="relative flex items-start justify-center">
              <div className="intro-phone relative mt-12 w-[44%] max-w-[250px] translate-x-[14%]" style={{ '--d': '480ms' }}>
                <img
                src="/screens/mantras.webp"
                alt="JapAura mantra selection screen"
                width={720}
                height={1481}
                className="w-full -rotate-[7deg] drop-shadow-[0_30px_40px_rgba(124,45,18,0.4)]"
              />
              </div>
              {/* Start slot for the travelling phone (desktop). On mobile the phone simply lives here. */}
              <div ref={startSlotRef} className="intro-phone relative z-10 aspect-[720/1481] w-[48%] max-w-[275px] -translate-x-[4%]" style={{ '--d': '620ms' }}>
                <img
                  src="/screens/counter.webp"
                  alt="JapAura Jap counter screen showing Radhe Radhe at 51 of 108"
                  width={720}
                  height={1481}
                  className="w-full rotate-[3deg] drop-shadow-[0_40px_50px_rgba(124,45,18,0.5)] xl:invisible"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statement — calm pause after the hero */}
      <section className="sunset-sky relative">
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />

        {/* Landing slot for the travelling phone: bottom-left, bleeding off the section edge */}
        <div
          ref={endSlotRef}
          className="absolute bottom-0 left-[5%] hidden aspect-[720/1481] w-[clamp(240px,19vw,320px)] translate-y-[28%] xl:block 2xl:left-[5%]"
          aria-hidden="true"
        />

        <div className="relative z-40 mx-auto max-w-4xl px-6 pb-32 pt-[300px] text-center sm:pb-40 sm:pt-[330px] lg:pb-[150px] lg:pt-[220px]">
          <div>
          <h2 className="font-display text-[40px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-6xl lg:text-[68px] xl:text-[72px]">
            <span data-reveal className="reveal block text-[#fbf3ec]">One Jap at a time.</span>
            <span data-reveal className="reveal block text-[#fbf3ec]/55" style={{ transitionDelay: '120ms' }}>One mala at a time.</span>
            <span data-reveal className="reveal block text-saffron-400" style={{ transitionDelay: '240ms' }}>One day at a time.</span>
          </h2>
          <p data-reveal className="reveal mx-auto mt-10 max-w-lg text-[17px] leading-[1.7] text-[#c9bcb2]" style={{ transitionDelay: '380ms' }}>
            No complicated setup. No unnecessary distractions. Just choose your mantra,
            begin your Jap, and take a moment for yourself.
          </p>
          </div>
        </div>
      </section>

      {/* The travelling phone — scroll-linked from the hero into the statement (desktop only) */}
      <div
        ref={flyerRef}
        className="pointer-events-none absolute left-0 top-0 z-30 hidden origin-center will-change-transform xl:block"
        aria-hidden="true"
      >
        <div className="intro-fade" style={{ '--d': '620ms' }}>
          <img
            src="/screens/counter.webp"
            alt=""
            width={720}
            height={1481}
            className="w-full drop-shadow-[0_40px_50px_rgba(60,20,5,0.55)]"
          />
        </div>
      </div>
      </div>

      {/* Features Section */}
      <section id="features" className="py-24 px-6 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span className="bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold">
                POWERFUL FEATURES
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              Everything You Need for Daily Practice
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              JapAura blends ancient tradition with modern technology for a seamless spiritual experience
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
                <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">{feature.icon}</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* App Experience Carousel */}
      <section id="experience" className="py-20 px-6 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-block mb-4">
              <span className="bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold">
                APP PREVIEW
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Experience JapAura</h2>
            <p className="text-xl text-gray-600">See the beautiful interface in action</p>
          </div>
          <div
            className="relative overflow-hidden rounded-3xl shadow-2xl bg-gray-900"
            onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
            onTouchMove={(e) => (touchEndX.current = e.touches[0].clientX)}
            onTouchEnd={() => {
              if (touchStartX.current - touchEndX.current > 50) {
                setActiveScreenshot((prev) => (prev + 1) % screenshots.length);
              }
              if (touchStartX.current - touchEndX.current < -50) {
                setActiveScreenshot((prev) => (prev - 1 + screenshots.length) % screenshots.length);
              }
            }}
          >
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${activeScreenshot * 100}%)` }}
            >
              {screenshots.map((src, idx) => (
                <img key={idx} src={src} alt={`JapAura App Screenshot ${idx + 1}`} className="w-full h-[500px] object-cover flex-shrink-0" />
              ))}
            </div>
            <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 flex space-x-3">
              {screenshots.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveScreenshot(idx)}
                  className={`w-3 h-3 rounded-full transition-all ${idx === activeScreenshot ? "bg-orange-600 w-8" : "bg-white/50 hover:bg-white/75"}`}
                  aria-label={`View screenshot ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mantras Showcase */}
      <section id="mantras" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span className="bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold">
                SACRED MANTRAS
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              Unique Themes for Each Mantra
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Every mantra features its own carefully crafted visual theme and audio backdrop
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mantras.map((mantra, idx) => (
              <div key={idx} className={`relative overflow-hidden rounded-3xl p-8 min-h-[280px] flex flex-col items-center justify-center bg-gradient-to-br ${mantra.color} text-white shadow-xl hover:shadow-2xl transition-all hover:scale-105 cursor-pointer group`}>
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all" />
                <div className="relative z-10 text-center">
                  <div className="text-2xl font-bold mb-3">{mantra.name}</div>
                  <div className="opacity-90 text-sm mb-4 italic">{mantra.desc}</div>
                  <div className="text-xs opacity-75">Tap to begin counting</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-24 px-6 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-block mb-4">
            <span className="bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold">
              TECHNOLOGY
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            Built with Modern Tech
          </h2>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Powered by cutting-edge technologies for a smooth, reliable experience
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            {["Flutter", "Shared Preferences", "Modern UI/UX", "Cross-Platform", "Offline Support"].map((tech, idx) => (
              <div key={idx} className="bg-white px-8 py-4 rounded-2xl shadow-md border border-gray-100 font-semibold text-gray-700 hover:border-orange-500 hover:text-orange-600 hover:scale-105 transition-all">
                {tech}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="download" className="py-24 px-6 bg-gradient-to-br from-orange-600 to-orange-500 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')" }} />
        </div>
        <div className="max-w-4xl mx-auto text-center text-white relative z-10">
          <h2 className="text-4xl sm:text-5xl font-bold mb-6">
            Start Your Spiritual Journey Today
          </h2>
          <p className="text-xl mb-8 opacity-95">
            Join thousands practicing mindful mantra chanting daily with JapAura
          </p>
          <button onClick={handleDownload} className="group inline-flex items-center justify-center bg-white text-orange-600 px-10 py-5 rounded-full font-bold text-lg shadow-2xl hover:shadow-3xl hover:scale-105 transition-all">
            <Download className="mr-3" size={24} />
            Download JapAura Now
            <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" size={24} />
          </button>
          <p className="mt-6 text-sm opacity-90">
            Free Forever • No Ads • No Sign-up Required
          </p>
        </div>
      </section>

      {/* Footer */}
      {/* <footer className="bg-gray-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
            <div className="flex items-center space-x-3">
              <img src='./logo.png' width={32} height={32} alt="JapAura" />
              <span className="text-2xl font-bold">JapAura</span>
            </div>
            <div className="flex flex-wrap justify-center gap-8">
              <a href="/privacy-policy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
              <a href="#features" className="text-gray-400 hover:text-white transition-colors">Features</a>
              <a href="#mantras" className="text-gray-400 hover:text-white transition-colors">Mantras</a>
              <a href="#download" className="text-gray-400 hover:text-white transition-colors">Download</a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400">
            <p>&copy; 2025 JapAura. All rights reserved. Made with devotion 🙏 for spiritual seekers.</p>
          </div>
        </div>
      </footer> */}

      <footer className="bg-gray-900 text-white py-12 px-6">
  <div className="max-w-7xl mx-auto">
    <div className="flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
      <div className="flex items-center space-x-3">
        <img src='./logo.png' width={32} height={32} alt="JapAura" />
        <span className="text-2xl font-bold">JapAura</span>
      </div>
      <div className="flex flex-wrap justify-center gap-8">
        <Link to="/privacy-policy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link>
        <a href="#features" className="text-gray-400 hover:text-white transition-colors">Features</a>
        <a href="#mantras" className="text-gray-400 hover:text-white transition-colors">Mantras</a>
        <a href="#download" className="text-gray-400 hover:text-white transition-colors">Download</a>
      </div>
    </div>
    <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400">
      {/* --- MODIFIED LINE BELOW --- */}
      <p>
        &copy; 2025 JapAura. All rights reserved. Made with devotion 🙏 by{' '}
        <a
          href="https://nevilgadhia.in" // <-- Put your website link here
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-gray-300 hover:text-white transition-colors"
        >
          NEVIL{/* <-- Put your name or company name here */}
        </a>
        .
      </p>
    </div>
  </div>
</footer>
    </div>
  );
}