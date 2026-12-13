import Button from '../components/common/Button';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] bg-light-surface dark:bg-dark-surface">
      <SubpageBreadcrumb pageName="404" icon="error_outline" subtitle="Page Not Found" />

      <section className="py-section">
        <div className="max-w-2xl mx-auto px-gutter-lg md:px-page-margin text-center flex flex-col items-center gap-gutter-md">
          <span
            className="material-symbols-outlined text-display-md text-light-primary dark:text-dark-primary"
            aria-hidden="true"
          >
            explore_off
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Page Not Found
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            The page you requested does not exist or may have moved. Use the navigation menu above or return to the
            Keonjhar District Wushu Association home page.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-gutter-md mt-gutter-sm">
            <Button variant="primary" to="/" className="px-gutter-lg py-gutter-sm text-label-lg">
              Return to Home
            </Button>
            <Button variant="surface" to="/events" className="px-gutter-lg py-gutter-sm text-label-lg">
              Explore Events
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
