import { useMemo, useState } from 'react';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import LeadershipSection from '../components/sections/LeadershipSection';
import SponsorsSection from '../components/sections/SponsorsSection';
import { IMAGES } from '../data/mediaUrls';

const ROLE_FILTERS = ['All Members', 'Executive Board', 'Head Coaches', 'Referees & Judges'];

const MEMBERS_LIST = [
  {
    name: 'Debashis Mohanty',
    role: 'Executive Board',
    title: 'General Secretary',
    bio: 'NIS Certified Coach & National Judge · District Head',
    image: IMAGES.medalistMale,
  },
  {
    name: 'Susmita Panda',
    role: 'Head Coaches',
    title: 'Chief Taolu Coach',
    bio: 'Former National Gold Medalist · Changquan & Taijiquan Wing',
    image: IMAGES.medalistFemale,
  },
  {
    name: 'Rajeshwar Munda',
    role: 'Head Coaches',
    title: 'Sanda Director',
    bio: 'State Sanda Referee · Barbil Conditioning & Sparring Wing',
    image: IMAGES.medalistJunior,
  },
  {
    name: 'Pravat Kumar Sahoo',
    role: 'Referees & Judges',
    title: 'Chief District Referee',
    bio: 'WAI Certified Judge · Taolu & Sanda Scoring Panel',
    image: IMAGES.medalistMale,
  },
  {
    name: 'Manasi Swain',
    role: 'Referees & Judges',
    title: 'State Sanda Judge',
    bio: 'Women’s Division Official · Keonjhar Indoor Stadium',
    image: IMAGES.medalistFemale,
  },
  {
    name: 'Satyajit Nayak',
    role: 'Executive Board',
    title: 'Joda Block Lead',
    bio: "Youth Sanda & Women's Batch Coach",
    image: IMAGES.medalistJunior,
  },
];

export default function MembersPage() {
  const [activeRole, setActiveRole] = useState('All Members');

  const visibleMembers = useMemo(
    () => (activeRole === 'All Members' ? MEMBERS_LIST : MEMBERS_LIST.filter((m) => m.role === activeRole)),
    [activeRole],
  );

  return (
    <div className="bg-wushu-members min-h-[70vh]">
      <SubpageBreadcrumb pageName="Members" icon="groups" subtitle="Leadership & Certified Coaches" />

      <LeadershipSection />

      <section className="py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Members Directory
            </h2>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {ROLE_FILTERS.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setActiveRole(role)}
                  className={
                    activeRole === role
                      ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md'
                      : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                  }
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div
            className={
              visibleMembers.length === 1
                ? 'max-w-md mx-auto grid grid-cols-1 gap-gutter-lg'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg'
            }
          >
            {visibleMembers.map((member) => (
              <article
                key={member.name}
                className="flex flex-col items-center text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-sm"
              >
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
                  <img src={member.image} alt={member.name} className="w-full h-full object-cover object-top" />
                </div>
                <span className="px-gutter-sm py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase">
                  {member.role}
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {member.name}
                </h3>
                <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">{member.title}</p>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {member.bio}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SponsorsSection />
    </div>
  );
}
