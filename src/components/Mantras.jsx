/*
  Mantras — the five mantras in the app, each with its own deity artwork and colour.
  A row of five on desktop; a sideways, snap-scrolling strip on smaller screens.
*/

import { MANTRAS } from '../data/mantras.js';

function MantraCard({ m, i }) {
  return (
    <li
      data-reveal
      className="reveal w-[68vw] max-w-[260px] shrink-0 snap-start lg:w-auto lg:max-w-none"
      style={{ transitionDelay: `${i * 70}ms` }}
    >
      <figure
        className="group relative aspect-[2/3] overflow-hidden rounded-[24px] ring-1 ring-white/[0.08] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
        style={{ backgroundColor: m.tone, boxShadow: `0 30px 60px -30px ${m.tone}` }}
      >
        <img
          src={m.img}
          alt={`${m.deity}, the artwork for ${m.name} in JapAura`}
          width={720}
          height={1080}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[55%]"
          style={{ background: `linear-gradient(to top, ${m.tone} 8%, ${m.tone}cc 38%, transparent)` }}
          aria-hidden="true"
        />
        <figcaption className="absolute inset-x-0 bottom-0 p-5">
          <p className="font-display text-[19px] font-semibold leading-[1.2] tracking-[-0.01em] text-white">{m.name}</p>
          <p className="mt-1.5 text-[13px] text-white/65">{m.deity}</p>
        </figcaption>
      </figure>
    </li>
  );
}

export default function Mantras() {
  return (
    <section id="mantras" aria-labelledby="mantras-title" className="bg-[#fbf7f2] px-3 pb-24 sm:px-6 sm:pb-32">
      <div className="mx-auto max-w-[1320px] overflow-hidden rounded-[36px] bg-[#140d09] py-20 sm:rounded-[44px] sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2
            id="mantras-title"
            data-reveal
            className="reveal max-w-xl font-display text-[40px] font-semibold leading-[1.08] tracking-[-0.035em] text-[#fbf3ec] sm:text-5xl lg:text-[56px]"
          >
            Chant the name you love.
          </h2>
          <p data-reveal className="reveal mt-5 max-w-md text-[16px] leading-[1.6] text-[#c9bcb2] sm:text-[17px]">
            Five mantras, each with its own deity artwork and colour. Pick one and begin.
          </p>
        </div>

        <ul className="no-scrollbar mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-4 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-5 lg:overflow-visible lg:pb-0">
          {MANTRAS.map((m, i) => (
            <MantraCard key={m.name} m={m} i={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
