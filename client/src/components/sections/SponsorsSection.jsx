import { useCarousel } from '../../hooks/useCarousel';

export default function SponsorsSection() {
  const sponsorsCarousel = useCarousel();

  return (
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
  );
}
