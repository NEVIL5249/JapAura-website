import { useEffect, useRef, useState } from 'react';
import { RotateCw, PartyPopper } from 'lucide-react';
import { MANTRAS } from '../data/mantras.js';

/*
  Try it here — a working copy of the app's Nam Jap screen (namjap_screen.dart).
  The screen is laid out on the app's own 360dp grid and scaled with container-query
  units, so every size, colour and animation matches the Flutter widget tree.
*/

const MALA = 108;
const APP_FONT = { fontFamily: 'Roboto, "Segoe UI", system-ui, sans-serif' };
const u = (n) => `${(n / 3.6).toFixed(3)}cqw`; // 1 Flutter dp on a 360dp-wide screen

function buzz(ms) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(ms);
}

function GradientButton({ m, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center font-semibold text-white transition-opacity hover:opacity-90"
      style={{
        height: u(48),
        borderRadius: u(12),
        fontSize: u(16),
        background: `linear-gradient(90deg, ${m.grad[0]}, ${m.grad[1]})`,
      }}
    >
      {children}
    </button>
  );
}

function Dialog({ onClose, children, label }) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50" style={{ padding: u(24) }} onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="dialog-in w-full bg-white"
        style={{ borderRadius: u(20), padding: u(24) }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export default function TryIt() {
  const [mantraIdx, setMantraIdx] = useState(0);
  const [count, setCount] = useState(0);
  const [mala, setMala] = useState(0);
  const [taps, setTaps] = useState(0); // drives the title pulse
  const [modal, setModal] = useState(null); // 'mala' | 'reset' | null
  const [ripples, setRipples] = useState([]);
  const screenRef = useRef(null);
  const nextId = useRef(0);

  const m = MANTRAS[mantraIdx];
  const long = m.name.length > 20;

  useEffect(() => {
    if (!modal) return;
    const onKey = (e) => e.key === 'Escape' && setModal(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal]);

  const increment = (x, y) => {
    setTaps((t) => t + 1);
    if (count + 1 >= MALA) {
      setCount(0);
      setMala((n) => n + 1);
      buzz(500);
      setModal('mala');
    } else {
      setCount(count + 1);
      buzz(50);
    }
    const id = nextId.current++;
    setRipples((r) => [...r.slice(-4), { id, x, y }]);
    setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 1100);
  };

  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const rect = screenRef.current.getBoundingClientRect();
    increment(((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100);
  };

  const onKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      increment(50, 45);
    }
  };

  const resetAll = () => {
    setCount(0);
    setMala(0);
  };

  const pickMantra = (i) => {
    setMantraIdx(i);
    resetAll();
    setModal(null);
  };

  const R = 116; // CircularProgressPainter: (240 - stroke 8) / 2

  return (
    <section id="try" aria-labelledby="try-title" className="bg-[#fbf7f2] px-6 pb-28 sm:pb-36">
      <div className="mx-auto grid max-w-5xl items-center gap-14 lg:grid-cols-[1fr_340px] lg:gap-20">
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

        {/* The Nam Jap screen */}
        <div data-reveal className="reveal mx-auto w-full max-w-[340px]">
          <div
            ref={screenRef}
            className="relative aspect-[360/600] w-full select-none overflow-hidden rounded-[34px] shadow-[0_2px_4px_rgba(60,30,10,0.06),0_50px_90px_-40px_rgba(90,40,10,0.6)] ring-1 ring-black/5"
            style={{ containerType: 'inline-size', backgroundColor: m.tone, ...APP_FONT }}
          >
            {/* _buildBackground + _buildOverlay */}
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
              style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.4), rgba(0,0,0,0.6))' }}
            />

            {/* _buildMainContent */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-white" style={{ paddingBottom: u(40) }}>
              <p
                key={`t${taps}`}
                className="title-pulse text-center font-semibold leading-tight"
                style={{
                  fontSize: u(long ? 28 : 36),
                  letterSpacing: u(1.5),
                  padding: `0 ${u(20)}`,
                  textShadow: `0 ${u(3)} ${u(8)} rgba(0,0,0,0.2)`,
                }}
              >
                {m.name}
              </p>
              <div style={{ height: u(long ? 44 : 60) }} />

              {/* _buildProgressCircle */}
              <div className="relative" style={{ width: u(240), height: u(240) }}>
                {/* BoxShadow(secondary 0.3, blur 20, spread 5): Flutter paints it under the circle too */}
                <div
                  className="absolute rounded-full"
                  style={{ inset: `-${u(5)}`, backgroundColor: `${m.accent}4d`, filter: `blur(${u(10)})` }}
                />
                <div className="absolute inset-0 rounded-full bg-black/30" style={{ border: `${u(2)} solid rgba(255,255,255,0.3)` }} />
                <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <circle cx="120" cy="120" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                  <defs>
                    <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={m.accent} stopOpacity="0.8" />
                      <stop offset="50%" stopColor={m.accent} stopOpacity="1" />
                      <stop offset="100%" stopColor={m.accent} stopOpacity="0.9" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="120"
                    cy="120"
                    r={R}
                    fill="none"
                    stroke="url(#arcGrad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    pathLength={MALA}
                    strokeDasharray={MALA}
                    strokeDashoffset={MALA - count}
                    transform="rotate(-90 120 120)"
                    className="transition-[stroke-dashoffset] duration-300 ease-out"
                    style={{ opacity: count === 0 ? 0 : 1 }}
                  />
                  {count > 0 && (
                    <circle
                      cx={120 + R * Math.cos((count / MALA) * Math.PI * 2 - Math.PI / 2)}
                      cy={120 + R * Math.sin((count / MALA) * Math.PI * 2 - Math.PI / 2)}
                      r="4"
                      fill="#fff"
                    />
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-bold leading-none tabular-nums" style={{ fontSize: u(58), textShadow: `0 ${u(2)} ${u(10)} rgba(0,0,0,0.5)` }}>
                    {count}
                  </span>
                  <span className="text-white/80" style={{ fontSize: u(18), letterSpacing: u(0.5), marginTop: u(6) }}>
                    / {MALA}
                  </span>
                </div>
              </div>


              <div style={{ height: u(44) }} />

              {/* _buildTapInstruction */}
              <span
                className="whitespace-nowrap border border-white/20 bg-white/10"
                style={{ padding: `${u(12)} ${u(24)}`, borderRadius: u(25), fontSize: u(16), letterSpacing: u(0.5) }}
              >
                Tap anywhere to count
              </span>
            </div>

            {/* GestureDetector(onTap: _increment) — the whole screen */}
            <div
              role="button"
              tabIndex={0}
              aria-label={`Count one Jap. ${count} of ${MALA}, ${mala} ${mala === 1 ? 'mala' : 'malas'} completed.`}
              onPointerDown={onPointerDown}
              onKeyDown={onKeyDown}
              className="absolute inset-0 z-10 cursor-pointer rounded-[34px] [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white/50"
            />

            {/* floatingActionButton — only once there is progress to reset */}
            {(mala > 0 || count > 0) && (
              <button
                type="button"
                aria-label="Reset progress"
                onClick={() => setModal('reset')}
                className="fab-in absolute z-20 flex items-center justify-center text-white"
                style={{
                  right: u(16),
                  bottom: u(16),
                  width: u(56),
                  height: u(56),
                  borderRadius: u(16),
                  backgroundColor: m.accent,
                  boxShadow: `0 ${u(4)} ${u(12)} rgba(0,0,0,0.35)`,
                }}
              >
                <RotateCw style={{ width: u(20), height: u(20) }} strokeWidth={2.6} />
              </button>
            )}

            {/* Tap ripples */}
            {ripples.map((p) => (
              <span
                key={p.id}
                className="tap-ripple pointer-events-none absolute z-20 -ml-7 -mt-7 h-14 w-14 rounded-full"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              />
            ))}

            {/* _showMalaCompleteDialog */}
            {modal === 'mala' && (
              <Dialog onClose={() => setModal(null)} label="Mala complete">
                <div className="flex flex-col items-center text-center" style={{ paddingTop: u(4) }}>
                  <span className="flex items-center justify-center rounded-full" style={{ padding: u(12), backgroundColor: m.soft }}>
                    <PartyPopper style={{ width: u(32), height: u(32), color: m.deep }} />
                  </span>
                  <p className="font-bold" style={{ marginTop: u(12), fontSize: u(22), color: m.deep }}>
                    Mala Complete!
                  </p>
                  <p className="text-stone-900" style={{ marginTop: u(16), fontSize: u(18) }}>
                    Congratulations!
                  </p>
                  <p className="text-stone-500" style={{ marginTop: u(8), fontSize: u(16), lineHeight: 1.4 }}>
                    You have completed {mala} mala(s) of {m.name} today!
                  </p>
                  <div className="w-full" style={{ marginTop: u(24) }}>
                    <GradientButton m={m} onClick={() => setModal(null)}>
                      Continue
                    </GradientButton>
                  </div>
                </div>
              </Dialog>
            )}

            {/* _reset */}
            {modal === 'reset' && (
              <Dialog onClose={() => setModal(null)} label="Reset progress">
                <div className="flex items-center" style={{ gap: u(12) }}>
                  <span className="flex items-center justify-center" style={{ padding: u(8), borderRadius: u(12), backgroundColor: `${m.soft}80` }}>
                    <RotateCw style={{ width: u(22), height: u(22), color: m.deep }} />
                  </span>
                  <span className="font-bold" style={{ fontSize: u(20), color: m.deep }}>
                    Reset Progress?
                  </span>
                </div>
                <p className="text-stone-500" style={{ marginTop: u(16), fontSize: u(16), lineHeight: 1.4 }}>
                  This will reset today&apos;s count and mala progress for {m.name}. Are you sure?
                </p>
                <div className="flex" style={{ marginTop: u(24), gap: u(12) }}>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="flex-1 font-semibold transition-colors hover:bg-black/[0.03]"
                    style={{ height: u(48), borderRadius: u(12), fontSize: u(16), color: m.deep, border: `1px solid ${m.soft}` }}
                  >
                    Cancel
                  </button>
                  <div className="flex-1">
                    <GradientButton
                      m={m}
                      onClick={() => {
                        resetAll();
                        setModal(null);
                      }}
                    >
                      Reset
                    </GradientButton>
                  </div>
                </div>
              </Dialog>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
