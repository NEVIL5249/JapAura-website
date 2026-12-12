import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { MANTRAS } from '../data/mantras.js';

/*
  Try it here — a working copy of the app's counter. Tap (or click, or press Space) on the
  screen to count; at 108 a mala is completed and the count starts again. Phones that
  support it get a short vibration on every tap and a longer one for each mala.
*/

const MALA = 108;
const R = 132; // ring radius in the 400×600 screen's units
const APP_FONT = { fontFamily: 'Roboto, "Segoe UI", system-ui, sans-serif' };

function buzz(pattern) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
}

export default function TryIt() {
  const [mantraIdx, setMantraIdx] = useState(0);
  const [count, setCount] = useState(0);
  const [malas, setMalas] = useState(0);
  const [ripples, setRipples] = useState([]);
  const [glow, setGlow] = useState(0);
  const screenRef = useRef(null);
  const nextId = useRef(0);

  const m = MANTRAS[mantraIdx];

  const tap = (x, y) => {
    if (count + 1 >= MALA) {
      setCount(0);
      setMalas((n) => n + 1);
      setGlow((g) => g + 1);
      buzz([40, 60, 40]);
    } else {
      setCount(count + 1);
      buzz(12);
    }
    const id = nextId.current++;
    setRipples((r) => [...r.slice(-4), { id, x, y }]);
    setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 1100);
  };

  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const rect = screenRef.current.getBoundingClientRect();
    tap(((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100);
  };

  const onKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      tap(50, 42);
    }
  };

  const reset = () => {
    setCount(0);
    setMalas(0);
  };

  const pickMantra = (i) => {
    setMantraIdx(i);
    reset();
  };

  return (
    <section id="try" aria-labelledby="try-title" className="bg-[#fbf7f2] px-6 pb-28 sm:pb-36">
      <div className="mx-auto grid max-w-5xl items-center gap-14 lg:grid-cols-[1fr_380px] lg:gap-20">
        <div>
          <h2
            id="try-title"
            data-reveal
            className="reveal font-display text-[40px] font-semibold leading-[1.08] tracking-[-0.035em] text-stone-900 sm:text-5xl lg:text-[56px]"
          >
            Try it here.
          </h2>
          <p data-reveal className="reveal mt-5 max-w-md text-[17px] leading-[1.6] text-stone-500">
            This is the JapAura counter. Tap anywhere on the screen to count, and complete a mala at 108. On Android phones,
            every tap gives a gentle vibration.
          </p>

          <div data-reveal className="reveal mt-10">
            <p className="text-[14px] font-medium text-stone-900">Choose a mantra</p>
            <div role="radiogroup" aria-label="Mantra" className="mt-4 flex flex-wrap gap-3">
              {MANTRAS.map((mt, i) => {
                const on = i === mantraIdx;
                return (
                  <button
                    key={mt.name}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={mt.name}
                    title={mt.name}
                    onClick={() => pickMantra(i)}
                    className={`relative h-14 w-14 overflow-hidden rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbf7f2] ${
                      on ? 'ring-2 ring-saffron-500 ring-offset-[3px] ring-offset-[#fbf7f2]' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={mt.img} alt="" width={56} height={56} loading="lazy" className="h-full w-full object-cover object-[50%_18%]" />
                  </button>
                );
              })}
            </div>
            <p className="mt-4 text-[15px] font-medium text-stone-700">{m.name}</p>
          </div>
        </div>

        {/* The counter screen */}
        <div data-reveal className="reveal mx-auto w-full max-w-[380px]">
          <div
            ref={screenRef}
            className="relative aspect-[2/3] w-full select-none overflow-hidden rounded-[32px] shadow-[0_2px_4px_rgba(60,30,10,0.06),0_50px_90px_-40px_rgba(90,40,10,0.6)] ring-1 ring-black/5"
            style={{ backgroundColor: m.tone, ...APP_FONT }}
          >
            <img
              key={m.img}
              src={m.img}
              alt=""
              width={720}
              height={1080}
              loading="lazy"
              draggable="false"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `linear-gradient(to bottom, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 58%, ${m.tone}e6 100%)`,
              }}
            />

            {/* Mantra name */}
            <p className={`pointer-events-none absolute inset-x-4 top-[7%] text-center font-bold leading-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.35)] ${
                m.name.length > 18 ? 'text-[19px] sm:text-[21px]' : 'text-[28px] sm:text-[30px]'
              }`}>
              {m.name}
            </p>

            {/* Ring */}
            <svg viewBox="0 0 400 600" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <circle cx="200" cy="262" r={R} fill="rgba(0,0,0,0.22)" />
              <circle cx="200" cy="262" r={R} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="3" />
              <circle
                cx="200"
                cy="262"
                r={R}
                fill="none"
                stroke="#fdb64c"
                strokeWidth="8"
                strokeLinecap="round"
                pathLength={MALA}
                strokeDasharray={MALA}
                strokeDashoffset={MALA - count}
                transform="rotate(-90 200 262)"
                className="transition-[stroke-dashoffset] duration-300 ease-out"
                style={{ opacity: count === 0 ? 0 : 1 }}
              />
              {glow > 0 && (
                <circle key={glow} cx="200" cy="262" r={R} fill="none" stroke="#fdb64c" strokeWidth="8" className="mala-flash" />
              )}
            </svg>

            {/* Count */}
            <div className="pointer-events-none absolute inset-x-0 top-[43.7%] flex -translate-y-1/2 flex-col items-center">
              <span key={count} className="count-pop text-[64px] font-bold leading-none text-white tabular-nums">
                {count}
              </span>
              <span className="mt-2 text-[16px] text-white/80">/ {MALA}</span>
            </div>

            {/* Mala completed */}
            <div className="pointer-events-none absolute inset-x-0 top-[70%] flex flex-col items-center">
              <span className="text-[14px] tracking-[0.02em] text-white/85">Mala Completed</span>
              <span key={malas} className="count-pop mt-1 text-[30px] font-bold leading-none text-[#fdb64c] tabular-nums">
                {malas}
              </span>
            </div>

            {/* Hint pill */}
            <span className="pointer-events-none absolute bottom-[5.5%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-white/15 px-5 py-2.5 text-[14px] text-white backdrop-blur-sm">
              Tap anywhere to count
            </span>

            {/* The whole screen is the tap target, like in the app */}
            <div
              role="button"
              tabIndex={0}
              aria-label={`Count one Jap. ${count} of ${MALA}, ${malas} ${malas === 1 ? 'mala' : 'malas'} completed.`}
              onPointerDown={onPointerDown}
              onKeyDown={onKeyDown}
              className="absolute inset-0 z-10 cursor-pointer rounded-[32px] [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-saffron-400/70"
            />

            {/* Reset */}
            <button
              type="button"
              aria-label="Reset count"
              onClick={reset}
              className="absolute z-20 bottom-[4.5%] right-[5%] flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#fdb64c] text-[#3b2405] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)] transition-transform active:scale-95"
            >
              <RotateCcw className="h-[18px] w-[18px]" strokeWidth={2.4} />
            </button>

            {/* Tap ripples */}
            {ripples.map((p) => (
              <span
                key={p.id}
                className="tap-ripple pointer-events-none absolute z-20 -ml-7 -mt-7 h-14 w-14 rounded-full"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
