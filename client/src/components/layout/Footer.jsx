import { Link } from 'react-router-dom';

export default function Footer() {
  return (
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
              <Link to="/#about" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                About
              </Link>
              <Link to="/news" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                News
              </Link>
              <Link to="/events" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                Events
              </Link>
              <Link to="/gallery" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                Gallery
              </Link>
              <Link
                to="/achievements"
                className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary"
              >
                Achievements
              </Link>
              <Link to="/dojos" className="font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary">
                Dojos
              </Link>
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
  );
}
