import { useAsyncData } from '../../hooks/useAsyncData';
import { useBranding } from '../../hooks/useBranding';
import { getFooterData } from '../../services/siteConfigService';
import NavLink from '../common/NavLink';
import SiteImage from '../common/SiteImage';

export default function Footer() {
  const branding = useBranding({
    associationFullName: 'Keonjhar District Wushu Association',
    associationLogo: 'home/kdwa-emblem.svg',
  });
  const { data: footer } = useAsyncData(getFooterData, {
    shortIntro: '',
    officeAddressLines: [],
    officialEmail: '',
    officialPhone: '',
    quickLinksTitle: 'Quick Links',
    contactOfficeTitle: 'Contact Office',
    copyrightLine: '',
    quickLinks: [],
  });

  return (
    <footer className="bg-gradient-to-r from-pine-overlay via-light-primary-container to-pine-overlay dark:from-dark-surface-container-lowest dark:via-pine-overlay dark:to-dark-surface-container-lowest text-light-on-primary py-section">
      <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl text-center">
          {/* Column 1: Brand */}
          <div className="flex flex-col items-center gap-gutter-sm">
            {branding.associationLogo && (
              <SiteImage
                src={branding.associationLogo}
                alt={`${branding.associationFullName} logo`}
                width={56}
                height={56}
                className="h-14 w-14 rounded-full bg-light-surface-container-lowest/95 p-1 object-contain shadow-sm"
              />
            )}
            <h3 className="font-headline text-headline-md text-light-on-primary">{branding.associationFullName}</h3>
            <p className="font-body text-body-sm text-light-on-primary/80 max-w-xs text-pretty">{footer.shortIntro}</p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="flex flex-col items-center gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-primary">{footer.quickLinksTitle}</h3>
            <div className="grid grid-cols-2 gap-x-gutter-xl gap-y-gutter-xs">
              {footer.quickLinks.map((link) => (
                <NavLink key={link.id} to={link.to} variant="footer">
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Column 3: Contact Info */}
          <div className="flex flex-col items-center gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-primary">{footer.contactOfficeTitle}</h3>
            <p className="font-body text-body-sm text-light-on-primary/80">
              {footer.officeAddressLines[0]}
              {footer.officeAddressLines[1] && (
                <>
                  <br />
                  {footer.officeAddressLines[1]}
                </>
              )}
            </p>
            <p className="font-body text-body-sm text-light-on-primary/90 tabular-nums">
              {footer.officialEmail} · {footer.officialPhone}
            </p>
          </div>
        </div>

        <div className="mt-gutter-xl pt-gutter-lg border-t border-light-on-primary/20 text-center">
          <p className="font-body text-body-sm text-light-on-primary/70">{footer.copyrightLine}</p>
        </div>
      </div>
    </footer>
  );
}
