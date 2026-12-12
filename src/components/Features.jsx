import { useEffect, useRef, useState } from 'react';

/*
  Features — a bento grid. Every tile shows a small, live piece of the app's design
  (rebuilt in code so it stays crisp) instead of an emoji. Animations only run while a
  tile is on screen and are skipped entirely for reduced-motion users.
*/

const REDUCED =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useInView(ref, threshold = 0.3) {
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return inView;
}

function Tile({ className = '', delay = 0, title, desc, children, tileRef, bodyClass = 'items-center justify-center' }) {
  return (
    <div data-reveal className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      <div
        ref={tileRef}
        className="relative flex h-full flex-col overflow-hidden rounded-[28px] border border-stone-900/[0.06] bg-[#fffdf9] p-7 shadow-[0_1px_2px_rgba(60,30,10,0.04),0_18px_40px_-24px_rgba(124,45,18,0.2)] sm:p-8"
      >
        <div className="relative z-10">
          <h3 className="font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-stone-900">{title}</h3>
          <p className="mt-2 max-w-sm text-[15px] leading-[1.6] text-stone-500">{desc}</p>
        </div>
        <div className={`relative mt-7 flex flex-1 ${bodyClass}`}>{children}</div>
      </div>
    </div>
  );
}

const CARD_SHADOW = 'shadow-[0_1px_2px_rgba(60,30,10,0.04),0_18px_40px_-24px_rgba(124,45,18,0.2)]';

/* The app's own typeface on Android is Roboto; fall back to the system UI font. */
const APP_FONT = { fontFamily: 'Roboto, "Segoe UI", system-ui, sans-serif' };

/* 1 — a slice of the real counter screen. The ring and count are drawn live on top of
   the screenshot (counter-ring.webp has them painted out), so each tap really counts. */
const SHOT = { w: 656, h: 795 }; // counter-ring.webp, cropped from the 720×1481 screenshot
const RING = { cx: 323, cy: 310, r: 198 };
const TAP = { x: 520, y: 640 };

function CounterScreen({ count }) {
  const a = (count / 108) * Math.PI * 2 - Math.PI / 2;
  const knob = [RING.cx + RING.r * Math.cos(a), RING.cy + RING.r * Math.sin(a)];
  const at = { left: `${(TAP.x / SHOT.w) * 100}%`, top: `${(TAP.y / SHOT.h) * 100}%` };

  return (
    <div
      className="relative aspect-[656/795] w-full max-w-[310px] overflow-hidden rounded-[26px] bg-[#3a2a12] shadow-[0_2px_4px_rgba(60,30,10,0.06),0_40px_70px_-34px_rgba(90,40,10,0.55)] ring-1 ring-black/5"
      aria-hidden="true"
    >
      <img src="/screens/counter-ring.webp" alt="" width={SHOT.w} height={SHOT.h} loading="lazy" className="absolute inset-0 h-full w-full" />
      <svg viewBox={`0 0 ${SHOT.w} ${SHOT.h}`} className="absolute inset-0 h-full w-full" style={APP_FONT}>
        <circle cx={RING.cx} cy={RING.cy} r={RING.r} fill="none" stroke="rgba(255,255,255,0.26)" strokeWidth="4" />
        <circle
          cx={RING.cx}
          cy={RING.cy}
          r={RING.r}
          fill="none"
          stroke="#fdb64c"
          strokeWidth="12"
          strokeLinecap="round"
          pathLength="108"
          strokeDasharray="108"
          strokeDashoffset={108 - count}
          transform={`rotate(-90 ${RING.cx} ${RING.cy})`}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
        <circle cx={knob[0]} cy={knob[1]} r="7" fill="#fff" className="transition-all duration-500 ease-out" />
        <text
          key={count}
          x={RING.cx - 3}
          y={319}
          textAnchor="middle"
          fill="#fff"
          fontSize="96"
          fontWeight="700"
          className="count-pop tabular-nums"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          {count}
        </text>
      </svg>
      <span key={`r${count}`} className="tap-ripple absolute -ml-6 -mt-6 h-12 w-12 rounded-full" style={at} />
      <span key={`d${count}`} className="tap-dot absolute -ml-2.5 -mt-2.5 h-5 w-5 rounded-full" style={at} />
    </div>
  );
}

function CounterTile() {
  const ref = useRef(null);
  const inView = useInView(ref);
  const [count, setCount] = useState(51);

  useEffect(() => {
    if (!inView || REDUCED) return;
    const id = setInterval(() => setCount((c) => (c >= 58 ? 51 : c + 1)), 1500);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <div data-reveal className="reveal md:col-span-2 lg:col-span-4 lg:row-span-2">
      <div
        ref={ref}
        className={`grid h-full gap-8 rounded-[28px] border border-stone-900/[0.06] bg-[#fffdf9] p-7 sm:p-8 md:grid-cols-[1fr_minmax(0,310px)] lg:gap-10 lg:p-9 ${CARD_SHADOW}`}
      >
        <div className="flex flex-col">
          <h3 className="font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] text-stone-900 lg:text-[30px]">
            Simple way to practice
          </h3>
          <p className="mt-3 max-w-[320px] text-[15px] leading-[1.6] text-stone-500 lg:text-[16px]">
            Open the app and start counting. One tap, one Jap. No beads to hold, no numbers to remember.
          </p>
        </div>
        <div className="flex items-center justify-center md:justify-end">
          <CounterScreen count={count} />
        </div>
      </div>
    </div>
  );
}

/* 2 — mala size, as a bottom sheet in the app's own "Select Mantra" style */
const SIZES = [27, 54, 108];

function Check() {
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f0511f] shadow-[0_4px_10px_-4px_rgba(240,81,31,0.7)]">
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
    </span>
  );
}

function PaceTile() {
  const ref = useRef(null);
  const inView = useInView(ref);
  const [size, setSize] = useState(108);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!inView || REDUCED || manual) return;
    const id = setInterval(() => setSize((s) => SIZES[(SIZES.indexOf(s) + 1) % SIZES.length]), 2600);
    return () => clearInterval(id);
  }, [inView, manual]);

  return (
    <Tile
      tileRef={ref}
      delay={80}
      className="lg:col-span-2 lg:row-span-2"
      title="Your own pace"
      desc="Set your own mala size and chant at a rhythm that feels right."
      bodyClass="items-end justify-center -mx-3 -mb-7 sm:-mb-8"
    >
      <div
        className="w-full max-w-[340px] rounded-t-[26px] border border-b-0 border-stone-900/[0.06] bg-white px-4 pb-5 pt-2.5 shadow-[0_-20px_50px_-30px_rgba(60,30,10,0.35)]"
        style={APP_FONT}
      >
        <div className="mx-auto h-1 w-9 rounded-full bg-stone-300" aria-hidden="true" />
        <div className="mt-4 flex items-center gap-3 px-1" aria-hidden="true">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#fde9e7] text-[#f0511f]">
            <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="currentColor">
              <circle cx="4" cy="5" r="1.4" /><circle cx="4" cy="10" r="1.4" /><circle cx="4" cy="15" r="1.4" />
              <rect x="7.5" y="4.2" width="10" height="1.6" rx=".8" /><rect x="7.5" y="9.2" width="10" height="1.6" rx=".8" /><rect x="7.5" y="14.2" width="10" height="1.6" rx=".8" />
            </svg>
          </span>
          <span className="text-[19px] font-bold text-[#404040]">Mala Size</span>
        </div>

        <div role="radiogroup" aria-label="Mala size" className="mt-4 space-y-2.5">
          {SIZES.map((s) => {
            const on = size === s;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setManual(true);
                  setSize(s);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors duration-300 ${
                  on ? 'border-[#f2b3a3] bg-[#fdeceb]' : 'border-[#eeeeee] bg-[#fafafa] hover:bg-[#f5f5f5]'
                }`}
              >
                <span>
                  <span className={`block text-[15px] font-bold tabular-nums ${on ? 'text-[#cf5a3a]' : 'text-[#404040]'}`}>
                    {s} beads
                  </span>
                  <span className={`mt-0.5 block text-[12.5px] ${on ? 'font-medium text-[#d77151]' : 'text-[#8f8f8f]'}`}>
                    {on ? 'Currently Selected' : 'Tap to select'}
                  </span>
                </span>
                <span className={`transition-all duration-300 ${on ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`} aria-hidden="true">
                  <Check />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Tile>
  );
}

/* 3 — streak: the app's own Today / Streak header, over its artwork */
function useCountUp(target, run, ms = 1100) {
  const [v, setV] = useState(REDUCED ? target : 0);
  useEffect(() => {
    if (!run || REDUCED) return;
    let raf;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, run, ms]);
  return v;
}

function HeaderIcon({ children }) {
  return <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-white/20 text-white">{children}</span>;
}

function StreakTile() {
  const ref = useRef(null);
  const inView = useInView(ref, 0.5);
  const today = useCountUp(159, inView);
  const streak = useCountUp(7, inView, 900);

  return (
    <Tile tileRef={ref} delay={120} className="lg:col-span-2" title="Stay consistent" desc="Track today's count and keep your daily streak going.">
      <div className="relative w-full max-w-[330px] overflow-hidden rounded-[22px] p-2.5 shadow-[0_24px_50px_-28px_rgba(90,40,10,0.55)]" aria-hidden="true">
        <div
          className="absolute -inset-6 bg-cover bg-no-repeat blur-[10px] saturate-[1.1]"
          style={{ backgroundImage: 'url(/screens/counter.webp)', backgroundPosition: '50% 4%', backgroundSize: '130% auto' }}
        />
        <div className="absolute inset-0 bg-[#6b4a1a]/20" />
        <div
          className="relative flex items-center justify-between rounded-[18px] border border-white/30 bg-white/[0.16] px-4 py-3"
          style={APP_FONT}
        >
          <div className="flex gap-7">
            <div>
              <div className="text-[12px] text-white/85">Today</div>
              <div className="mt-0.5 text-[20px] font-bold leading-tight text-white tabular-nums">{today}</div>
            </div>
            <div>
              <div className="text-[12px] text-white/85">Streak</div>
              <div className="mt-0.5 text-[20px] font-bold leading-tight text-[#f5b95b] tabular-nums">{streak}</div>
            </div>
          </div>
          <div className="flex gap-1.5">
            <HeaderIcon>
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
                <circle cx="4" cy="5" r="1.4" /><circle cx="4" cy="10" r="1.4" /><circle cx="4" cy="15" r="1.4" />
                <rect x="7.5" y="4.2" width="10" height="1.6" rx=".8" /><rect x="7.5" y="9.2" width="10" height="1.6" rx=".8" /><rect x="7.5" y="14.2" width="10" height="1.6" rx=".8" />
              </svg>
            </HeaderIcon>
            <HeaderIcon>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" />
              </svg>
            </HeaderIcon>
            <HeaderIcon>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" />
              </svg>
            </HeaderIcon>
          </div>
        </div>
      </div>
    </Tile>
  );
}

/* 4 — peaceful: the app's own artwork, drifting very slowly */
function PeaceTile() {
  return (
    <Tile delay={160} className="lg:col-span-2" title="Peaceful experience" desc="A calm, distraction-free space for your practice.">
      <div className="relative aspect-[644/300] w-full max-w-[330px] overflow-hidden rounded-[22px] bg-[#6b4a1a] shadow-[0_24px_50px_-28px_rgba(90,40,10,0.55)]" aria-hidden="true">
        <img
          src="/screens/art-radhe.webp"
          alt=""
          width={644}
          height={360}
          loading="lazy"
          className="art-drift absolute inset-0 h-full w-full object-cover object-[50%_30%]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent" />
      </div>
    </Tile>
  );
}

/* 5 — reminders: the app's real notifications, morning → afternoon → evening */
const NOTIFS = [
  { time: '8:00 AM', text: 'Begin your day with sacred vibrations 🕉️' },
  { time: '3:55 PM', text: 'Pause. Breathe. Chant. Reset your energy 🧘' },
  { time: '7:00 PM', text: 'Evening mantras bring peaceful closure 🌙' },
];

function ReminderTile() {
  const ref = useRef(null);
  const inView = useInView(ref);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!inView || REDUCED) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % NOTIFS.length), 3400);
    return () => clearInterval(id);
  }, [inView]);

  const n = NOTIFS[idx];

  return (
    <Tile
      tileRef={ref}
      delay={200}
      className="lg:col-span-2"
      title="Gentle reminders"
      desc="Soft reminders through the day: morning, afternoon and evening."
    >
      <div className="relative h-[110px] w-full max-w-[300px]" aria-hidden="true">
        <div className="absolute inset-x-6 top-5 h-[76px] rounded-2xl bg-white/60 shadow-[0_8px_24px_-16px_rgba(60,30,10,0.3)]" />
        <div className="absolute inset-x-3 top-2.5 h-[76px] rounded-2xl bg-white/80 shadow-[0_8px_24px_-16px_rgba(60,30,10,0.3)]" />
        <div
          key={idx}
          className="notif-in absolute inset-x-0 top-0 rounded-2xl border border-stone-900/[0.05] bg-white p-3.5 shadow-[0_12px_30px_-14px_rgba(60,30,10,0.35)]"
        >
          <div className="flex items-center gap-2 text-[12px] text-stone-500">
            <img src="/logo.png" alt="" width={16} height={16} className="h-4 w-4" />
            <span className="font-medium text-stone-700">JapAura</span>
            <span>·</span>
            <span>{n.time}</span>
          </div>
          <p className="mt-1.5 text-[14px] font-medium leading-snug text-stone-800">{n.text}</p>
        </div>
      </div>
    </Tile>
  );
}

export default function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="bg-[#fbf7f2] px-6 pb-28 pt-8 sm:pb-36">
      <div className="mx-auto max-w-6xl">
        <h2
          id="features-title"
          data-reveal
          className="reveal mx-auto max-w-2xl text-center font-display text-[40px] font-semibold leading-[1.08] tracking-[-0.035em] text-stone-900 sm:text-5xl lg:text-[56px]"
        >
          Made for your daily practice.
        </h2>

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:auto-rows-[minmax(210px,auto)] lg:grid-cols-6">
          <CounterTile />
          <PaceTile />
          <StreakTile />
          <PeaceTile />
          <ReminderTile />
        </div>
      </div>
    </section>
  );
}
