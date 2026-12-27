import { useAsyncData } from '../../hooks/useAsyncData';
import { getLeadershipHierarchy } from '../../services/memberService';
import MemberCard from '../../components/cards/MemberCard';
import Button from '../../components/common/Button';
import SectionError from '../../components/common/SectionError';
import SectionHeading from '../../components/common/SectionHeading';
import SiteImage from '../../components/common/SiteImage';

export default function LeadershipSection({ showCta = true }) {
  const {
    data: hierarchy,
    error,
    retry,
  } = useAsyncData(getLeadershipHierarchy, {
    config: null,
    root: null,
    branches: [],
  });

  if (error) {
    return (
      <section id="members" className="py-section bg-pine-overlay">
        <div className="max-w-xl mx-auto px-gutter-lg">
          <SectionError message="Unable to load leadership hierarchy." onRetry={retry} light />
        </div>
      </section>
    );
  }

  if (!hierarchy.config || !hierarchy.root) {
    return <section id="members" className="py-section bg-pine-overlay" />;
  }

  const { config, root, branches } = hierarchy;

  return (
    <section id="members" className="relative overflow-hidden py-section bg-pine-overlay">
      <SiteImage
        src={config.backgroundPhoto}
        decorative
        className="absolute inset-0 w-full h-full object-cover object-center opacity-25"
      />
      <div
        className="absolute inset-0 bg-gradient-to-br from-pine-overlay/95 via-light-primary-container/90 to-pine-overlay/95 dark:from-dark-surface-container-lowest/95 dark:via-pine-overlay/90 dark:to-dark-surface-container-low/95"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin">
        <SectionHeading title={config.heading} subtitle={config.subtitle} light />

        <div className="flex flex-col items-center">
          {/* Tier 1: Executive Head */}
          <MemberCard member={root} variant="tree-root" />

          {/* Connector Stem */}
          <div className="w-0.5 h-6 bg-light-inverse-primary/60" aria-hidden="true" />
          <div className="hidden md:block w-1/2 h-0.5 bg-light-inverse-primary/60" aria-hidden="true" />

          {/* Tier 2 & 3: Branches derived from reportsTo */}
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-gutter-lg md:gap-gutter-xl items-start">
            {branches.map((branch) => (
              <div key={branch.lead.id} className="flex flex-col items-center">
                <div className="hidden md:block w-0.5 h-6 bg-light-inverse-primary/60" aria-hidden="true" />
                <MemberCard member={branch.lead} variant="tree-director" />

                {branch.subNodes.map((sub) => (
                  <div key={sub.id} className="w-full flex flex-col items-center">
                    <div className="w-0.5 h-5 bg-light-inverse-primary/50" aria-hidden="true" />
                    <MemberCard member={sub} variant="tree-subnode" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {showCta && (
          <div className="flex justify-center mt-gutter-xl">
            <Button variant="dark" to={config.ctaTo} className="gap-gutter-sm px-gutter-lg py-gutter-sm text-label-lg">
              <span>{config.ctaText}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
