import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  desktop: {
    active:
      'px-gutter-sm py-gutter-xs rounded font-label text-label-lg text-light-primary dark:text-dark-primary bg-light-surface-variant/60 dark:bg-dark-surface-variant/60',
    inactive:
      'px-gutter-sm py-gutter-xs rounded font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-variant/40 dark:hover:bg-dark-surface-variant/40 transition-colors duration-state-change',
  },
  mobile: {
    active: 'py-gutter-xs rounded font-label text-label-md text-light-primary dark:text-dark-primary',
    inactive:
      'py-gutter-xs rounded font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant',
  },
  dropdown: {
    active:
      'block px-gutter-md py-gutter-sm font-label text-label-lg text-light-primary dark:text-dark-primary bg-light-surface-variant/40 dark:bg-dark-surface-variant/40 hover:bg-light-surface-container dark:hover:bg-dark-surface-container',
    inactive:
      'block px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container',
  },
  footer: {
    active: 'font-body text-body-sm text-light-on-primary',
    inactive: 'font-body text-body-sm text-light-on-primary/80 hover:text-light-on-primary',
  },
};

export default function NavLink({ to, children, active = false, variant = 'desktop', onClick, className = '' }) {
  const styles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.desktop;
  const resolvedClass = `${active ? styles.active : styles.inactive} ${className}`.trim();

  return (
    <Link to={to} onClick={onClick} aria-current={active ? 'page' : undefined} className={resolvedClass}>
      {children}
    </Link>
  );
}
