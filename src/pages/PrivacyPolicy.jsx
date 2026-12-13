import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Mail } from 'lucide-react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';

const NAV_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#mantras', label: 'Mantras' },
  { href: '/#try', label: 'Try it' },
  { href: '/#faq', label: 'FAQ' },
  { href: 'https://nevilgadhia.in', label: 'Contact', external: true },
];

const sections = [
  {
    id: 'information-we-collect',
    number: '1',
    title: 'Information We Collect',
    intro: [
      'JapAura is designed to minimize the collection of personal information.',
    ],
    subsections: [
      {
        id: 'information-you-enter',
        number: '1.1',
        title: 'Information You Enter or Generate in the App',
        paragraphs: [
          'JapAura may store information generated through your use of the App, including:',
        ],
        list: [
          'Japa/mantra counts',
          'Completed mala counts',
          'Daily practice progress',
          'Practice streak information',
          'Selected mantra or devotional practice',
          'Selected mala size',
          'Sound preferences',
          'Vibration/haptic preferences',
          'Notification/reminder preferences',
          'Other app preferences and settings',
        ],
        after: [
          "This information is used to provide the App's counting, progress tracking, statistics, reminder, and personalization features.",
        ],
      },
      {
        id: 'personal-information',
        number: '1.2',
        title: 'Personal Information',
        paragraphs: [
          'JapAura does not currently require you to create an account and does not require you to provide information such as your:',
        ],
        list: [
          'Name',
          'Email address',
          'Phone number',
          'Home address',
          'Contacts',
          'Photos',
          'Location',
          'Financial or payment information',
        ],
        after: [
          'We do not intentionally collect personal information that is not necessary for the functionality of JapAura.',
        ],
      },
      {
        id: 'device-information',
        number: '1.3',
        title: 'Device Information',
        paragraphs: [
          "JapAura may use certain device capabilities required for the App's functionality, such as:",
        ],
        list: [
          'Audio playback',
          'Vibration/haptic feedback',
          'Local notification functionality',
          'Local device storage',
        ],
        after: [
          'JapAura does not use these capabilities to build a personal profile about you.',
        ],
      },
    ],
  },
  {
    id: 'how-information-is-stored',
    number: '2',
    title: 'How Your Information Is Stored',
    paragraphs: [
      'JapAura is designed so that your japa counts, practice progress, preferences, and related app data are stored locally on your device.',
      'The App uses local device storage to remember information such as your:',
    ],
    list: [
      'Japa count',
      'Mala progress',
      'Daily practice history',
      'Selected mantra',
      'App settings and preferences',
    ],
    after: [
      'JapAura does not currently require an online account or cloud synchronization for these features.',
      "Because this information is stored locally, uninstalling the App, clearing the App's storage, or otherwise deleting the App's local data may permanently remove locally stored practice information.",
    ],
  },
  {
    id: 'how-we-use-information',
    number: '3',
    title: 'How We Use Information',
    paragraphs: [
      "Information stored by JapAura is used solely to provide and improve the App's functionality.",
      'For example, your information may be used to:',
    ],
    list: [
      'Maintain your current japa count',
      'Track completed malas',
      'Maintain your daily practice progress',
      'Calculate practice streaks',
      'Display weekly or monthly statistics',
      'Remember your selected mantra',
      'Remember your preferred mala size',
      'Remember sound and vibration preferences',
      'Schedule local practice reminders',
      'Provide a personalized practice experience',
    ],
    after: [
      'We do not use your japa or devotional practice data for advertising or behavioral profiling.',
    ],
  },
  {
    id: 'notifications',
    number: '4',
    title: 'Notifications',
    paragraphs: [
      'JapAura may provide optional local notifications to remind you about your practice.',
      'The App may provide reminders at configured times, such as morning, afternoon, and evening.',
      'These reminders are generated through the notification functionality of your device.',
      "You can enable or disable notifications through the App's settings and/or your device's notification settings.",
      'JapAura does not use notifications to collect personal information.',
    ],
  },
  {
    id: 'audio-and-vibration',
    number: '5',
    title: 'Audio and Vibration',
    paragraphs: [
      'JapAura provides optional audio and haptic feedback during your practice.',
      'Audio may be used for:',
    ],
    list: [
      'Mantra-related sounds',
      'Practice feedback',
      'Mala completion sounds',
    ],
    after: ['Vibration may be used for:'],
    list2: [
      'Japa counting feedback',
      'Mala completion feedback',
      'Other interaction feedback',
    ],
    closing: [
      "These features operate as part of the App's functionality and are not used to collect personal information.",
      "JapAura does not use your device's microphone to record conversations or collect audio from you.",
    ],
  },
  {
    id: 'information-we-do-not-sell',
    number: '6',
    title: 'Information We Do Not Sell',
    paragraphs: [
      'We do not sell, rent, or trade your personal information.',
      'We do not use your practice history, japa counts, or devotional preferences for targeted advertising.',
      'We do not create or maintain advertising profiles based on your spiritual or devotional activity.',
    ],
  },
  {
    id: 'sharing-of-information',
    number: '7',
    title: 'Sharing of Information',
    paragraphs: [
      'JapAura does not currently share your locally stored japa counts, practice history, preferences, or other locally stored App data with third parties.',
      'Because the current version of JapAura does not require an online account or cloud-based synchronization for its core practice features, your locally stored practice data remains on your device.',
      'We may disclose information if we are legally required to do so, such as to comply with a valid legal process, applicable law, regulation, or governmental request.',
      "If JapAura's data practices change in the future, we will update this Privacy Policy accordingly.",
    ],
  },
  {
    id: 'third-party-services',
    number: '8',
    title: 'Third-Party Services and Libraries',
    paragraphs: [
      'JapAura may use third-party software libraries and platform services to provide functionality within the App.',
      'These may include libraries or services used for:',
    ],
    list: [
      'Local data storage',
      'Audio playback',
      'Haptic feedback',
      'Local notifications',
      'Time-zone handling',
      'Charts and statistics',
      'Other core App functionality',
    ],
    after: [
      <>
        The current App architecture uses Flutter libraries including{' '}
        <code className="rounded-md bg-stone-900/[0.05] px-1.5 py-0.5 font-mono text-[13.5px] text-stone-800">shared_preferences</code>,{' '}
        <code className="rounded-md bg-stone-900/[0.05] px-1.5 py-0.5 font-mono text-[13.5px] text-stone-800">audioplayers</code>,{' '}
        <code className="rounded-md bg-stone-900/[0.05] px-1.5 py-0.5 font-mono text-[13.5px] text-stone-800">vibration</code>,{' '}
        <code className="rounded-md bg-stone-900/[0.05] px-1.5 py-0.5 font-mono text-[13.5px] text-stone-800">flutter_local_notifications</code>,{' '}
        <code className="rounded-md bg-stone-900/[0.05] px-1.5 py-0.5 font-mono text-[13.5px] text-stone-800">timezone</code>, and{' '}
        <code className="rounded-md bg-stone-900/[0.05] px-1.5 py-0.5 font-mono text-[13.5px] text-stone-800">fl_chart</code>{' '}
        for these purposes.
      </>,
      'These libraries are used to provide the functionality described in this Privacy Policy.',
      'If we introduce third-party services that collect or process personal information in the future, we will update this Privacy Policy and our Google Play Data Safety disclosures as required.',
    ],
  },
  {
    id: 'data-security',
    number: '9',
    title: 'Data Security',
    paragraphs: [
      'We take reasonable measures to protect information handled by JapAura.',
      'Because the current version of JapAura primarily stores practice-related information locally on your device, the security of that information is also affected by the security of your device and operating system.',
      'We recommend keeping your device updated and using appropriate device security measures such as a screen lock or other available security controls.',
      'No method of electronic storage or transmission can be guaranteed to be completely secure. Therefore, while we take reasonable measures to protect information, we cannot guarantee absolute security.',
    ],
  },
  {
    id: 'data-retention',
    number: '10',
    title: 'Data Retention and Deletion',
    paragraphs: [
      "JapAura retains locally stored practice information for as long as it remains stored on your device and is needed to provide the App's functionality.",
      'You can remove locally stored JapAura data by:',
    ],
    list: [
      'Using any available data-reset or deletion functionality within the App, where provided;',
      "Clearing the App's storage/data through your device settings; or",
      'Uninstalling JapAura from your device.',
    ],
    after: [
      'Because the current version of JapAura does not require an online account for its core functionality, there is currently no server-side account containing your japa history that needs to be deleted.',
      'If future versions introduce accounts, cloud synchronization, or server-side storage, we will provide an appropriate mechanism for accessing and deleting that data and will update this Privacy Policy accordingly.',
    ],
  },
  {
    id: 'childrens-privacy',
    number: '11',
    title: "Children's Privacy",
    paragraphs: [
      'JapAura is not specifically directed toward children.',
      'We do not knowingly collect personal information from children.',
      'If you believe that a child has provided personal information to us, please contact us so that we can review the situation and take appropriate action.',
    ],
  },
  {
    id: 'your-privacy-choices',
    number: '12',
    title: 'Your Privacy Choices',
    paragraphs: [
      'You have control over several aspects of your experience with JapAura.',
      'You can:',
    ],
    list: [
      'Enable or disable notifications',
      'Enable or disable sound',
      'Enable or disable vibration/haptic feedback',
      'Change your selected mantra',
      'Change your mala size',
      'Delete locally stored App data through available device/App controls',
    ],
    after: [
      'You may also stop all collection or storage of App-generated information by discontinuing use of the App and removing its local data.',
    ],
  },
  {
    id: 'changes',
    number: '13',
    title: 'Changes to This Privacy Policy',
    paragraphs: [
      'We may update this Privacy Policy from time to time to reflect changes to JapAura, applicable laws, technology, or our data practices.',
      'When we make changes, we will update the “Last Updated” date at the top of this Privacy Policy.',
      'If we make material changes to how we collect, use, or share personal information, we will provide appropriate notice where required by applicable law.',
      'We encourage you to review this Privacy Policy periodically.',
    ],
  },
  {
    id: 'contact',
    number: '14',
    title: 'Contact Us',
    paragraphs: [
      "If you have questions, concerns, or requests regarding this Privacy Policy or JapAura's privacy practices, you can contact us at:",
    ],
    contact: true,
  },
  {
    id: 'governing-practices',
    number: '15',
    title: 'Governing Privacy Practices',
    paragraphs: [
      'This Privacy Policy applies specifically to the JapAura mobile application and its related services.',
      'If you access other websites or services operated by JapAura, those services may have separate privacy notices or terms that apply to them.',
    ],
  },
];

const BODY = 'text-[16.5px] leading-[1.8] text-stone-600';

function PolicyList({ items }) {
  return (
    <ul className="my-5 space-y-2.5">
      {items.map((item) => (
        <li key={item} className={`flex gap-3.5 ${BODY}`}>
          <span className="mt-[0.72em] h-1.5 w-1.5 shrink-0 rounded-full bg-saffron-400" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function PolicyParagraphs({ items }) {
  if (!items?.length) return null;
  return items.map((text, index) => (
    <p key={index} className={`mt-4 first:mt-0 ${BODY}`}>
      {text}
    </p>
  ));
}

/* Highlights the section currently being read in the contents list */
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const SECTION_IDS = sections.map((s) => s.id);

function Contents({ active, onNavigate }) {
  return (
    <ol className="space-y-px">
      {sections.map((section) => {
        const on = active === section.id;
        return (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              onClick={onNavigate}
              aria-current={on ? 'location' : undefined}
              className={`flex gap-3 rounded-lg px-3 py-[5px] text-[14px] leading-snug transition-colors ${
                on ? 'bg-stone-900/[0.05] font-medium text-stone-900' : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <span className={`w-5 shrink-0 tabular-nums ${on ? 'text-saffron-600' : 'text-stone-400'}`}>{section.number}</span>
              <span>{section.title}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export default function PrivacyPolicy() {
  const active = useActiveSection(SECTION_IDS);
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.title = 'Privacy Policy — JapAura';
    document.documentElement.style.scrollBehavior = 'smooth';
    window.scrollTo(0, 0);
    return () => {
      document.title = previousTitle;
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    };
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#fbf7f2] font-sans text-stone-900 antialiased">
      <SiteHeader links={NAV_LINKS} logoHref="/" />

      <main>
        {/* Page header */}
        <header className="page-hero-bg px-6 pb-16 pt-36 sm:pb-24 sm:pt-44">
          <div className="mx-auto max-w-6xl">
            <nav aria-label="Breadcrumb" className="text-[14px] text-stone-500">
              <Link to="/" className="transition-colors hover:text-stone-900">
                Home
              </Link>
              <span className="mx-2 text-stone-300" aria-hidden="true">/</span>
              <span className="text-stone-700" aria-current="page">Privacy Policy</span>
            </nav>
            <h1 className="mt-5 font-display text-[44px] font-semibold leading-[1.05] tracking-[-0.035em] text-stone-900 sm:text-[60px] lg:text-[68px]">
              Privacy Policy
            </h1>
            <p className="mt-5 text-[15px] text-stone-500">
              Last Updated: <time dateTime="2026-08-31" className="text-stone-700">August 31, 2026</time>
            </p>
          </div>
        </header>

        <div className="border-t border-stone-900/[0.08] px-6">
          <div className="mx-auto grid max-w-6xl gap-12 pb-24 pt-12 sm:pb-32 sm:pt-16 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-20">
            {/* Contents — sticky on desktop */}
            <aside className="hidden lg:block">
              <nav aria-label="Table of contents" className="sticky top-24">
                <p className="px-3 text-[13px] font-medium uppercase tracking-[0.08em] text-stone-400">On this page</p>
                <div className="no-scrollbar mt-3 max-h-[calc(100vh-10rem)] overflow-y-auto pb-4">
                  <Contents active={active} />
                </div>
              </nav>
            </aside>

            <article className="min-w-0 max-w-[720px]">
              {/* Introduction */}
              <div className="space-y-5 text-[17px] leading-[1.75] text-stone-700 sm:text-[18px]">
                <p>
                  JapAura (“JapAura”, “we”, “us”, or “our”) respects your privacy and is committed to
                  protecting your personal information.
                </p>
                <p>
                  This Privacy Policy explains how JapAura handles information when you use the JapAura
                  mobile application (the “App”) and related services.
                </p>
                <p>
                  JapAura is designed as a simple and private companion for mantra chanting, japa
                  counting, mala tracking, practice progress, reminders, and related spiritual practice
                  features.
                </p>
                <p>By using JapAura, you acknowledge the practices described in this Privacy Policy.</p>
              </div>

              {/* Contents — collapsible on mobile and tablet */}
              <nav aria-label="Table of contents" className="mt-10 rounded-2xl border border-stone-900/[0.08] bg-[#fffdf9] lg:hidden">
                <button
                  type="button"
                  onClick={() => setTocOpen(!tocOpen)}
                  aria-expanded={tocOpen}
                  aria-controls="toc-mobile"
                  className="flex w-full items-center justify-between px-5 py-4 text-left font-display text-[16px] font-medium text-stone-900"
                >
                  Contents
                  <ChevronDown size={18} className={`text-stone-500 transition-transform duration-300 ${tocOpen ? 'rotate-180' : ''}`} />
                </button>
                {tocOpen && (
                  <div id="toc-mobile" className="border-t border-stone-900/[0.06] px-2 py-3">
                    <Contents active={active} onNavigate={() => setTocOpen(false)} />
                  </div>
                )}
              </nav>

              {/* Sections */}
              <div className="mt-6">
                {sections.map((section) => (
                  <section key={section.id} id={section.id} className="scroll-mt-28 border-b border-stone-900/[0.08] py-12 last:border-b-0">
                    <h2 className="flex items-baseline gap-3 font-display text-[24px] font-semibold leading-snug tracking-[-0.02em] text-stone-900 sm:text-[26px]">
                      <span className="text-[17px] tabular-nums text-saffron-600">{section.number}.</span>
                      <span>{section.title}</span>
                    </h2>

                    {section.intro && (
                      <div className="mt-5">
                        <PolicyParagraphs items={section.intro} />
                      </div>
                    )}

                    {section.paragraphs && (
                      <div className="mt-5">
                        <PolicyParagraphs items={section.paragraphs} />
                      </div>
                    )}

                    {section.list && <PolicyList items={section.list} />}
                    {section.after && <PolicyParagraphs items={section.after} />}
                    {section.list2 && <PolicyList items={section.list2} />}
                    {section.closing && <PolicyParagraphs items={section.closing} />}

                    {section.subsections?.map((sub) => (
                      <div key={sub.id} id={sub.id} className="mt-10 scroll-mt-28">
                        <h3 className="font-display text-[18px] font-semibold tracking-[-0.01em] text-stone-900">
                          <span className="mr-2 tabular-nums text-stone-400">{sub.number}</span>
                          {sub.title}
                        </h3>
                        <div className="mt-3">
                          <PolicyParagraphs items={sub.paragraphs} />
                        </div>
                        {sub.list && <PolicyList items={sub.list} />}
                        {sub.after && <PolicyParagraphs items={sub.after} />}
                      </div>
                    ))}

                    {section.contact && (
                      <address className="mt-7 flex items-start gap-4 rounded-2xl border border-stone-900/[0.08] bg-[#fffdf9] p-5 not-italic shadow-[0_1px_2px_rgba(28,25,23,0.04)] sm:p-6">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-saffron-500/10 text-saffron-600" aria-hidden="true">
                          <Mail size={18} />
                        </span>
                        <div className="text-[16px] leading-relaxed">
                          <div className="font-display font-semibold text-stone-900">JapAura</div>
                          <div className="mt-0.5 text-stone-600">
                            Privacy Contact:{' '}
                            <a
                              href="mailto:nevilg8690@gmail.com"
                              className="font-medium text-stone-900 underline decoration-stone-900/25 underline-offset-4 transition-colors hover:decoration-saffron-500"
                            >
                              nevilg8690@gmail.com
                            </a>
                          </div>
                        </div>
                      </address>
                    )}
                  </section>
                ))}
              </div>
            </article>
          </div>
        </div>
      </main>

      <SiteFooter base="/" animate={false} />
    </div>
  );
}
