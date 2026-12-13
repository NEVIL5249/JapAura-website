import { useId, useState } from 'react';

/*
  FAQ — short, honest answers drawn from what the app actually does
  (settings_screen.dart, namjap_screen.dart, mantra_data.dart).
*/

const FAQS = [
  {
    q: 'Is JapAura free?',
    a: 'Yes. JapAura is free to download and use. There are no ads, and you don’t need to sign up.',
  },
  {
    q: 'Do I need an account or the internet?',
    a: 'No. There is no account to create. Your counts, malas and streak are saved on your phone, so you can chant anywhere, even without a connection.',
  },
  {
    q: 'Which mantras can I chant?',
    a: 'Radhe Radhe, Om Namah Shivay, Shree Ram Jay Ram, Om Namo Bhagwate Vasudevay and Om Gan Ganpate Namo Namah. Each one has its own deity artwork and colour.',
  },
  {
    q: 'Can I change the mala size?',
    a: 'Yes. In Settings you can choose a mala of 27, 54, 108 or 216 beads. JapAura counts each round and adds it to your completed malas.',
  },
  {
    q: 'Will it remind me to chant?',
    a: 'If you like. JapAura sends gentle reminders in the morning, afternoon and evening. You can turn them off in Settings at any time.',
  },
  {
    q: 'Can I turn off the sound or vibration?',
    a: 'Yes. Sound and vibration on each tap can each be switched on or off in Settings.',
  },
  {
    q: 'Does it keep track of my progress?',
    a: 'Yes. You can see today’s count and your daily streak at the top of the screen, and look back at your past days in your progress history.',
  },
  {
    q: 'Is JapAura available on iPhone?',
    a: 'Not yet. JapAura is available for Android phones right now.',
  },
];

function Item({ item, open, onToggle }) {
  const id = useId();
  return (
    <li className="border-b border-stone-900/[0.08]">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-a`}
          id={`${id}-q`}
          onClick={onToggle}
          className="group flex w-full items-center justify-between gap-6 py-6 text-left focus-visible:outline-none"
        >
          <span
            className={`font-display text-[18px] font-medium leading-snug tracking-[-0.01em] transition-colors duration-300 sm:text-[19px] ${
              open ? 'text-stone-900' : 'text-stone-700 group-hover:text-stone-900'
            } group-focus-visible:underline group-focus-visible:decoration-saffron-500 group-focus-visible:underline-offset-4`}
          >
            {item.q}
          </span>
          <span
            className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
              open ? 'border-saffron-500 bg-saffron-500' : 'border-stone-900/15 group-hover:border-stone-900/30'
            }`}
            aria-hidden="true"
          >
            <span className={`absolute h-[1.5px] w-3 rounded-full transition-colors ${open ? 'bg-white' : 'bg-stone-700'}`} />
            <span
              className={`absolute h-3 w-[1.5px] rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                open ? 'rotate-90 bg-white opacity-0' : 'bg-stone-700'
              }`}
            />
          </span>
        </button>
      </h3>
      <div
        id={`${id}-a`}
        role="region"
        aria-labelledby={`${id}-q`}
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <p className="max-w-xl pb-7 pr-12 text-[16px] leading-[1.7] text-stone-500">{item.a}</p>
        </div>
      </div>
    </li>
  );
}

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-[#fbf7f2] px-6 pb-28 pt-4 sm:pb-36">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2
            id="faq-title"
            data-reveal
            className="reveal font-display text-[40px] font-semibold leading-[1.08] tracking-[-0.035em] text-stone-900 sm:text-5xl lg:text-[56px]"
          >
            Questions, answered.
          </h2>
          <p data-reveal className="reveal mt-5 max-w-sm text-[17px] leading-[1.6] text-stone-500">
            Everything you need to know before you begin. Still have a question?{' '}
            <a
              href="https://nevilgadhia.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-stone-900 underline decoration-stone-900/25 underline-offset-4 transition-colors hover:decoration-saffron-500"
            >
              Get in touch
            </a>
            .
          </p>
        </div>

        <ul data-reveal className="reveal border-t border-stone-900/[0.08]">
          {FAQS.map((item, i) => (
            <Item key={item.q} item={item} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </ul>
      </div>
    </section>
  );
}
