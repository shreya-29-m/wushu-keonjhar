import { useCallback, useState } from 'react';
import MemberCard from '../components/cards/MemberCard';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import LeadershipSection from '../features/home/LeadershipSection';
import SponsorsSection from '../features/home/SponsorsSection';
import useAsyncData from '../hooks/useAsyncData';
import { getMemberRoles, getMembers } from '../services/memberService';

export default function MembersPage() {
  const [activeRole, setActiveRole] = useState('All Members');

  const loadRoles = useCallback(() => getMemberRoles(), []);
  const { data: roles, error: rolesError, retry: retryRoles } = useAsyncData(loadRoles, []);

  const loadMembers = useCallback(() => getMembers({ roleCategory: activeRole }), [activeRole]);
  const { data: visibleMembers, loading, error, retry: retryMembers } = useAsyncData(loadMembers, []);
  const loadError = error || rolesError;

  return (
    <div className="bg-wushu-members min-h-[70vh]">
      <SubpageBreadcrumb pageName="Members" icon="groups" subtitle="Leadership & Certified Coaches" />

      <section className="py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Members Directory
            </h2>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {roles.map((role) => (
                <Button
                  key={role}
                  variant={activeRole === role ? 'primary' : 'pill'}
                  onClick={() => setActiveRole(role)}
                  className="px-gutter-md py-1.5 text-label-md"
                >
                  {role}
                </Button>
              ))}
            </div>
          </div>

          {loadError && (
            <EmptyState
              icon="error"
              title="Unable to load members"
              description="Please check your connection and try again."
              resetLabel="Retry"
              onReset={() => {
                if (error) retryMembers();
                if (rolesError) retryRoles();
              }}
            />
          )}

          {loading && visibleMembers.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loading members directory...
            </p>
          ) : (
            <div
              className={
                visibleMembers.length === 1
                  ? 'max-w-md mx-auto grid grid-cols-1 gap-gutter-lg'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg'
              }
            >
              {visibleMembers.map((member) => (
                <MemberCard key={member.id} member={member} variant="directory" />
              ))}
            </div>
          )}
        </div>
      </section>

      <LeadershipSection showCta={false} />

      <SponsorsSection />
    </div>
  );
}
