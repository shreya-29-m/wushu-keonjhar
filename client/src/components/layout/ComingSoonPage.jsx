import SubpageBreadcrumb from './SubpageBreadcrumb';

export default function ComingSoonPage({ label }) {
  return (
    <>
      <SubpageBreadcrumb label={label} />
      <main className="flex-1 grid place-items-center px-gutter-md py-section bg-light-background dark:bg-dark-background">
        <section className="max-w-2xl text-center">
          <p className="font-label text-label-md uppercase tracking-wider text-light-primary dark:text-dark-primary">
            Keonjhar District Wushu Association
          </p>
          <h1 className="mt-gutter-sm font-display text-display-md text-light-on-background dark:text-dark-on-background">
            {label}
          </h1>
          <p className="mt-gutter-md font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            This section is being prepared for the public website.
          </p>
        </section>
      </main>
    </>
  );
}
