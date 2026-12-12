import { useState } from 'react';
import { FAQS, IMAGES, INQUIRY_TOPICS } from '../data/homeData';
import { useCarousel } from '../hooks/useCarousel';

export default function LeadershipSponsorsFaqsContact() {
  const sponsorsCarousel = useCarousel();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [contactStatus, setContactStatus] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const matched = INQUIRY_TOPICS.find((t) => t.value === topic);
    const label = matched ? matched.label : 'your';
    setContactStatus(
      `Thank you. Your "${label}" inquiry has been received—our district office will respond within 24 hours.`,
    );
    setName('');
    setContact('');
    setTopic('');
    setMessage('');
  }

  return (
    <>
      {/* Members & Leadership Hierarchy Tree */}
      <section id="members" className="relative overflow-hidden py-section bg-pine-overlay">
        <img
          src={IMAGES.bgForest}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-25"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-pine-overlay/95 via-light-primary-container/90 to-pine-overlay/95 dark:from-dark-surface-container-lowest/95 dark:via-pine-overlay/90 dark:to-dark-surface-container-low/95"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-primary text-balance">
              Association Leadership Tree
            </h2>
            <p className="font-body text-body-md text-light-on-primary/85 text-pretty">
              Organizational hierarchy guiding Wushu governance, Taolu forms, and Sanda training across Keonjhar
              District.
            </p>
          </div>

          <div className="flex flex-col items-center">
            {/* Tier 1: Executive Head */}
            <article className="w-full max-w-sm flex flex-col items-center text-center p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-inverse-primary dark:border-dark-primary gap-gutter-xs">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
                <img
                  src={IMAGES.medalistMale}
                  alt="Debashis Mohanty, General Secretary"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-wider">
                General Secretary
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Debashis Mohanty
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                NIS Certified Coach &amp; National Judge · District Head
              </p>
            </article>

            {/* Connector Stem */}
            <div className="w-0.5 h-6 bg-light-inverse-primary/60" aria-hidden="true" />
            <div className="hidden md:block w-1/2 h-0.5 bg-light-inverse-primary/60" aria-hidden="true" />

            {/* Tier 2: Technical Wing Directors */}
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-gutter-lg md:gap-gutter-xl items-start">
              {/* Left Branch: Taolu Wing */}
              <div className="flex flex-col items-center">
                <div className="hidden md:block w-0.5 h-6 bg-light-inverse-primary/60" aria-hidden="true" />
                <article className="w-full flex flex-col items-center text-center p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-xs">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
                    <img
                      src={IMAGES.medalistFemale}
                      alt="Susmita Panda, Chief Taolu Coach"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase tracking-wider">
                    Chief Taolu Coach
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Susmita Panda
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Former National Gold Medalist · Changquan &amp; Taijiquan Wing
                  </p>
                </article>

                <div className="w-0.5 h-5 bg-light-inverse-primary/50" aria-hidden="true" />
                <div className="w-full max-w-xs p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                    Anandapur Dojo Lead
                  </span>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Ananya Patra
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Junior Taolu &amp; Weapons Instructor
                  </p>
                </div>
              </div>

              {/* Right Branch: Sanda Wing */}
              <div className="flex flex-col items-center">
                <div className="hidden md:block w-0.5 h-6 bg-light-inverse-primary/60" aria-hidden="true" />
                <article className="w-full flex flex-col items-center text-center p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-xs">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
                    <img
                      src={IMAGES.medalistJunior}
                      alt="Rajeshwar Munda, Sanda Director"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase tracking-wider">
                    Sanda Director
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Rajeshwar Munda
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    State Sanda Referee · Barbil Conditioning &amp; Sparring Wing
                  </p>
                </article>

                <div className="w-0.5 h-5 bg-light-inverse-primary/50" aria-hidden="true" />
                <div className="w-full max-w-xs p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center">
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                    Joda Block Lead
                  </span>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Satyajit Nayak
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Youth Sanda &amp; Women&apos;s Batch Coach
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-gutter-xl">
            <a
              href="#members"
              className="btn-3d-dark inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded border border-light-on-primary/40 bg-pine-overlay/75 text-light-on-primary font-label text-label-lg hover:bg-pine-overlay"
            >
              <span>View Full Committee</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Supported By: Horizontal Logo Carousel Strip */}
      <section
        id="sponsors-section"
        aria-label="Supported By"
        className="py-gutter-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-y border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="flex items-center justify-center mb-gutter-lg">
            <p className="font-label text-label-md uppercase tracking-widest text-center text-light-on-surface dark:text-dark-on-surface">
              Supported By:
            </p>
          </div>

          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={sponsorsCarousel.handlePrev}
              aria-label="Previous supporting organizations"
              className="btn-3d-surface shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chevron_left
              </span>
            </button>

            <div
              ref={sponsorsCarousel.trackRef}
              onMouseEnter={sponsorsCarousel.pauseAuto}
              onMouseLeave={sponsorsCarousel.resumeAuto}
              onFocus={sponsorsCarousel.pauseAuto}
              onBlur={sponsorsCarousel.resumeAuto}
              className="flex-1 flex items-center gap-gutter-xl overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar py-gutter-xs"
            >
              <div className="shrink-0 w-[calc(50%-16px)] sm:w-[calc(33.333%-22px)] lg:w-[calc(20%-26px)] snap-start flex flex-col items-center text-center gap-gutter-xs">
                <span className="inline-flex items-center justify-center w-24 h-14 rounded bg-white border border-light-outline-variant/60 px-2 py-1 shadow-sm">
                  <svg viewBox="0 0 64 48" className="w-14 h-11" fill="none" aria-hidden="true">
                    <path d="M12 20 L32 6 L52 20 V42 H12 Z" stroke="#7F1D1D" strokeWidth="2" fill="#FEF2F2" />
                    <circle cx="32" cy="17" r="3.5" fill="#991B1B" />
                    <path d="M22 25 Q32 21 42 25 L36 33 H28 Z" fill="#991B1B" />
                    <path d="M20 35 L28 31 M44 35 L36 31" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Wushu Assoc. of India
                </span>
              </div>

              <div className="shrink-0 w-[calc(50%-16px)] sm:w-[calc(33.333%-22px)] lg:w-[calc(20%-26px)] snap-start flex flex-col items-center text-center gap-gutter-xs">
                <span className="inline-flex items-center justify-center w-24 h-14 rounded bg-white border border-light-outline-variant/60 px-2 py-1 shadow-sm">
                  <svg viewBox="0 0 72 36" className="w-16 h-9" fill="none" strokeWidth="2.5" aria-hidden="true">
                    <circle cx="16" cy="14" r="8" stroke="#0081C8" />
                    <circle cx="36" cy="14" r="8" stroke="#111827" />
                    <circle cx="56" cy="14" r="8" stroke="#EE334E" />
                    <circle cx="26" cy="22" r="8" stroke="#FCB131" />
                    <circle cx="46" cy="22" r="8" stroke="#00A651" />
                  </svg>
                </span>
                <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Intl. Olympic Committee
                </span>
              </div>

              <div className="shrink-0 w-[calc(50%-16px)] sm:w-[calc(33.333%-22px)] lg:w-[calc(20%-26px)] snap-start flex flex-col items-center text-center gap-gutter-xs">
                <span className="inline-flex items-center justify-center w-24 h-14 rounded bg-white border border-light-outline-variant/60 px-2 py-1 shadow-sm">
                  <svg viewBox="0 0 64 40" className="w-16 h-10" fill="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="twg-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#A855F7" />
                        <stop offset="55%" stopColor="#0EA5E9" />
                        <stop offset="100%" stopColor="#84CC16" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M10 10 V24 A10 10 0 0 0 30 24 V12 A10 10 0 0 1 50 12 V24 A10 10 0 0 1 30 24"
                      stroke="url(#twg-grad)"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  The World Games
                </span>
              </div>

              <div className="shrink-0 w-[calc(50%-16px)] sm:w-[calc(33.333%-22px)] lg:w-[calc(20%-26px)] snap-start flex flex-col items-center text-center gap-gutter-xs">
                <span className="inline-flex items-center justify-center w-24 h-14 rounded bg-white border border-light-outline-variant/60 px-2 py-1 shadow-sm">
                  <svg viewBox="0 0 72 44" className="w-16 h-10" fill="none" aria-hidden="true">
                    <path d="M16 9 Q36 3 56 9" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
                    <path d="M18 14 Q36 9 54 14" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
                    <text
                      x="36"
                      y="25"
                      textAnchor="middle"
                      fontFamily="sans-serif"
                      fontWeight="800"
                      fontSize="9"
                      fill="#1E1B4B"
                      letterSpacing="1"
                    >
                      INDIA
                    </text>
                    <circle cx="22" cy="34" r="4" stroke="#0081C8" strokeWidth="1.6" />
                    <circle cx="36" cy="34" r="4" stroke="#111827" strokeWidth="1.6" />
                    <circle cx="50" cy="34" r="4" stroke="#EE334E" strokeWidth="1.6" />
                    <circle cx="29" cy="38" r="4" stroke="#FCB131" strokeWidth="1.6" />
                    <circle cx="43" cy="38" r="4" stroke="#00A651" strokeWidth="1.6" />
                  </svg>
                </span>
                <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Team India · IOA
                </span>
              </div>

              <div className="shrink-0 w-[calc(50%-16px)] sm:w-[calc(33.333%-22px)] lg:w-[calc(20%-26px)] snap-start flex flex-col items-center text-center gap-gutter-xs">
                <span className="inline-flex items-center justify-center w-24 h-14 rounded bg-white border border-light-outline-variant/60 px-2 py-1 shadow-sm">
                  <svg viewBox="0 0 48 44" className="w-11 h-10" fill="none" aria-hidden="true">
                    <circle cx="24" cy="14" r="6" stroke="#1F2937" strokeWidth="2" />
                    <path d="M17 14 H31 M24 8 V20" stroke="#1F2937" strokeWidth="1.5" />
                    <path d="M14 23 H34 L31 31 H17 Z" fill="#374151" />
                    <circle cx="24" cy="27" r="2" fill="#FFFFFF" />
                    <path d="M12 36 H36" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  MYAS · Govt. of India
                </span>
              </div>

              <div className="shrink-0 w-[calc(50%-16px)] sm:w-[calc(33.333%-22px)] lg:w-[calc(20%-26px)] snap-start flex flex-col items-center text-center gap-gutter-xs">
                <span className="inline-flex items-center justify-center w-24 h-14 rounded bg-white border border-light-outline-variant/60 px-2 py-1 shadow-sm">
                  <svg viewBox="0 0 72 40" className="w-16 h-9" fill="none" aria-hidden="true">
                    <text
                      x="32"
                      y="28"
                      textAnchor="middle"
                      fontFamily="sans-serif"
                      fontWeight="900"
                      fontSize="22"
                      fill="#1E1B4B"
                      letterSpacing="1"
                    >
                      SAI
                    </text>
                    <path d="M48 12 Q55 6 58 14" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M51 15 Q58 10 61 17" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  SAI · India
                </span>
              </div>

              <div className="shrink-0 w-[calc(50%-16px)] sm:w-[calc(33.333%-22px)] lg:w-[calc(20%-26px)] snap-start flex flex-col items-center text-center gap-gutter-xs">
                <span className="inline-flex items-center justify-center w-24 h-14 rounded bg-white border border-light-outline-variant/60 px-2 py-1 shadow-sm">
                  <svg viewBox="0 0 44 44" className="w-10 h-10" fill="none" aria-hidden="true">
                    <path
                      d="M22 4 L38 11 V22 C38 31 31 37 22 40 C13 37 6 31 6 22 V11 Z"
                      fill="#ECFDF5"
                      stroke="#005D42"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M15 22 L20 27 L30 16"
                      stroke="#9B4500"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Odisha State Wushu
                </span>
              </div>

              <div className="shrink-0 w-[calc(50%-16px)] sm:w-[calc(33.333%-22px)] lg:w-[calc(20%-26px)] snap-start flex flex-col items-center text-center gap-gutter-xs">
                <span className="inline-flex items-center justify-center w-24 h-14 rounded bg-white border border-light-outline-variant/60 px-2 py-1 shadow-sm">
                  <svg viewBox="0 0 44 44" className="w-10 h-10" fill="none" aria-hidden="true">
                    <circle cx="22" cy="17" r="9" fill="#FFF7ED" stroke="#9B4500" strokeWidth="2.2" />
                    <path
                      d="M16 25 L13 39 L22 34 L31 39 L28 25"
                      stroke="#005D42"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Keonjhar Olympic
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={sponsorsCarousel.handleNext}
              aria-label="Next supporting organizations"
              className="btn-3d-surface shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section
        id="faqs"
        aria-labelledby="faqs-heading"
        className="py-section bg-wushu-faqs border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60"
      >
        <div className="max-w-4xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-xl">
            <h2
              id="faqs-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {FAQS.map((item) => (
              <details
                key={item.q}
                open={Boolean(item.defaultOpen)}
                className="group rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-gutter-md p-gutter-lg cursor-pointer list-none text-center">
                  <span className="w-6 shrink-0" aria-hidden="true" />
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface flex-1">
                    {item.q}
                  </span>
                  <span
                    className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary transition-transform duration-state-change group-open:rotate-180 shrink-0"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <div className="px-gutter-xl pb-gutter-lg text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl mx-auto text-pretty">
                    {item.a}
                  </p>
                </div>
              </details>
            ))}
          </div>

          <div className="flex justify-center mt-gutter-xl">
            <a
              href="#faqs"
              className="btn-3d-primary inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-gradient-to-r from-light-primary to-light-primary-container dark:from-dark-primary dark:to-dark-inverse-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            >
              <span>View More FAQs</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        className="relative overflow-hidden py-section bg-gradient-to-b from-light-surface-container-lowest via-light-surface-container-low to-light-surface-variant/75 dark:from-dark-surface dark:via-dark-surface-container-low dark:to-dark-surface-container"
      >
        <img
          src={IMAGES.dojoInterior}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.06] dark:opacity-[0.09] pointer-events-none"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            {/* Office Details + HQ Location Map */}
            <div className="h-full flex flex-col items-center justify-between text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-md">
              <div className="flex flex-col items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-headline-lg text-light-primary dark:text-dark-primary" aria-hidden="true">
                  location_on
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  District Headquarters
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Keonjhar Indoor Stadium, Mining Road
                  <br />
                  Keonjhar, Odisha 758001
                </p>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Mon–Sat · 06:00–10:00 &amp; 16:30–19:30
                </span>
              </div>
              <div className="w-full h-36 rounded overflow-hidden bg-light-surface-variant/60 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant relative">
                <svg viewBox="0 0 360 150" className="w-full h-full" aria-label="Keonjhar Indoor Stadium location map">
                  <path
                    d="M20 40 H340 M20 105 H340 M110 15 V135 M245 15 V135"
                    className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                    strokeWidth="2"
                  />
                  <circle cx="180" cy="72" r="14" className="fill-light-primary/20 dark:fill-dark-primary/25" />
                  <circle cx="180" cy="72" r="6" className="fill-light-primary dark:fill-dark-primary" />
                </svg>
                <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-sm border border-light-outline-variant/60">
                  Mining Road · Keonjhar
                </span>
              </div>
            </div>

            {/* Centered Inquiry Form */}
            <form
              onSubmit={handleSubmit}
              className="h-full flex flex-col items-center text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-md"
            >
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Send a Message
              </h3>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                aria-label="Full Name"
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md text-center"
              />
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Email or Phone"
                aria-label="Email or Phone"
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md text-center"
              />

              <select
                name="topic"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                aria-label="Select Inquiry Topic"
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md text-center"
              >
                <option value="">Select Inquiry Topic</option>
                {INQUIRY_TOPICS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>

              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your inquiry (dojo batch, camp, or event)"
                aria-label="Your inquiry"
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm font-body text-body-md text-center"
              />
              <button
                type="submit"
                className="btn-3d-primary inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                <span>Send Message</span>
              </button>
              {contactStatus && (
                <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary">
                  {contactStatus}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Balanced Multi-Column Footer */}
      <footer className="bg-gradient-to-r from-pine-overlay via-light-primary-container to-pine-overlay dark:from-dark-surface-container-lowest dark:via-pine-overlay dark:to-dark-surface-container-lowest text-light-on-primary py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl text-center">
            {/* Column 1: Brand */}
            <div className="flex flex-col items-center gap-gutter-sm">
              <h3 className="font-headline text-headline-md text-light-on-primary">
                Keonjhar District Wushu Association
              </h3>
              <p className="font-body text-body-sm text-light-on-primary/80 max-w-xs text-pretty">
                Dedicated to grassroots martial arts development, certified coaching, and fair play across Keonjhar
                District.
              </p>
            </div>

            {/* Column 2: Quick Links */}
            <div className="flex flex-col items-center gap-gutter-sm">
              <h3 className="font-title text-title-md text-light-on-primary">Quick Links</h3>
              <div className="grid grid-cols-2 gap-x-gutter-xl gap-y-gutter-xs">
                <a href="#about" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                  About
                </a>
                <a href="#news" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                  News
                </a>
                <a href="#events" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                  Events
                </a>
                <a href="#gallery" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                  Gallery
                </a>
                <a
                  href="#achievements"
                  className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary"
                >
                  Achievements
                </a>
                <a href="#dojos" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                  Dojos
                </a>
              </div>
            </div>

            {/* Column 3: Contact Info */}
            <div className="flex flex-col items-center gap-gutter-sm">
              <h3 className="font-title text-title-md text-light-on-primary">Contact Office</h3>
              <p className="font-body text-body-sm text-light-on-primary/80">
                Keonjhar Indoor Stadium, Mining Road
                <br />
                Keonjhar, Odisha 758001
              </p>
              <p className="font-body text-body-sm text-light-on-primary/90 tabular-nums">
                contact@keonjharwushu.org · +91 6766 254 810
              </p>
            </div>
          </div>

          <div className="mt-gutter-xl pt-gutter-lg border-t border-light-on-primary/20 text-center">
            <p className="font-body text-body-sm text-light-on-primary/70">
              © 2026 Keonjhar District Wushu Association. Affiliated to Odisha State Wushu Association.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
