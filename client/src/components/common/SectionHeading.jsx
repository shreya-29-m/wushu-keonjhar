export default function SectionHeading({
  title,
  subtitle,
  as: HeadingTag = 'h2',
  light = false,
  className = 'mb-gutter-xl',
}) {
  const titleColor = light ? 'text-light-on-primary' : 'text-light-on-surface dark:text-dark-on-surface';
  const subColor = light
    ? 'text-light-on-primary/85'
    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';

  return (
    <div className={`max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm ${className}`}>
      <HeadingTag className={`font-headline text-headline-lg-mobile md:text-headline-lg text-balance ${titleColor}`}>
        {title}
      </HeadingTag>
      {subtitle && <p className={`font-body text-body-md text-pretty ${subColor}`}>{subtitle}</p>}
    </div>
  );
}
