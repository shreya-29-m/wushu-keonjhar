import SiteImage from '../common/SiteImage';

export default function MemberCard({ member, variant = 'directory' }) {
  if (variant === 'tree-subnode') {
    return (
      <div className="w-full max-w-xs p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center">
        <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
          {member.officialTitle}
        </span>
        <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">{member.fullName}</p>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {member.shortBio}
        </p>
      </div>
    );
  }

  if (variant === 'tree-root') {
    return (
      <article className="w-full max-w-sm flex flex-col items-center text-center p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-inverse-primary dark:border-dark-primary gap-gutter-xs">
        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
          <SiteImage
            src={member.profilePhoto}
            alt={member.profilePhotoAlt || `${member.fullName}, ${member.officialTitle}`}
            className="w-full h-full object-cover object-top"
          />
        </div>
        <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-wider">
          {member.officialTitle}
        </span>
        <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">{member.fullName}</h3>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {member.shortBio}
        </p>
      </article>
    );
  }

  if (variant === 'tree-director') {
    return (
      <article className="w-full flex flex-col items-center text-center p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-xs">
        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
          <SiteImage
            src={member.profilePhoto}
            alt={member.profilePhotoAlt || `${member.fullName}, ${member.officialTitle}`}
            className="w-full h-full object-cover object-top"
          />
        </div>
        <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase tracking-wider">
          {member.officialTitle}
        </span>
        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">{member.fullName}</h3>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {member.shortBio}
        </p>
      </article>
    );
  }

  return (
    <article className="flex flex-col items-center text-center p-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant gap-gutter-sm">
      <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-light-primary dark:border-dark-primary">
        <SiteImage
          src={member.profilePhoto}
          alt={member.profilePhotoAlt || member.fullName}
          className="w-full h-full object-cover object-top"
        />
      </div>
      <span className="px-gutter-sm py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase">
        {member.roleCategory}
      </span>
      <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">{member.fullName}</h3>
      <p className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">{member.officialTitle}</p>
      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {member.shortBio}
      </p>
    </article>
  );
}
