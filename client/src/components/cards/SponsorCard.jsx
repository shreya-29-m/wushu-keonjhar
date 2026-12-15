import SiteImage from '../common/SiteImage';

export default function SponsorCard({ sponsor }) {
  return (
    <div className="shrink-0 w-[calc(50%-16px)] sm:w-[calc(33.333%-22px)] lg:w-[calc(20%-26px)] snap-start flex flex-col items-center text-center gap-gutter-xs">
      <span className="inline-flex items-center justify-center w-24 h-14 rounded bg-white border border-light-outline-variant/60 px-2 py-1 shadow-sm">
        <SiteImage
          src={sponsor.organizationLogo}
          alt={sponsor.logoAlt || sponsor.organizationName}
          className="w-16 h-11 object-contain"
        />
      </span>
      <span className="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {sponsor.organizationName}
      </span>
    </div>
  );
}
