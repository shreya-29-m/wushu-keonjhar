import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'btn-3d-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container',
  surface:
    'btn-3d-surface border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high',
  pill: 'btn-3d-pill border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface',
  light: 'btn-3d-light bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-variant',
  dark: 'btn-3d-dark border border-light-on-primary/45 bg-pine-overlay/75 text-light-on-primary hover:bg-pine-overlay',
};

export default function Button({ children, variant = 'primary', to, href, type = 'button', className = '', ...rest }) {
  const baseClass =
    `inline-flex items-center justify-center rounded font-label transition-colors duration-state-change ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={baseClass} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={baseClass} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={baseClass} {...rest}>
      {children}
    </button>
  );
}
