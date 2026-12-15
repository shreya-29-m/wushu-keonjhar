import { formatIsoDate } from '../../utils/dateUtils';
import { classifyActionDestination } from '../../utils/urlUtils';
import Button from '../common/Button';
import Modal from '../common/Modal';
import SiteImage from '../common/SiteImage';

export default function NewsArticleModal({ article, onClose }) {
  const hasPhoto = Boolean(article?.coverPhoto && article.coverPhoto.trim());
  const bodyParagraphs = (article?.fullContent || article?.shortSummary || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const actionDestination = classifyActionDestination(article?.actionButtonDestination);

  return (
    <Modal
      isOpen={Boolean(article)}
      onClose={onClose}
      labelledBy="news-article-title"
      id="news-article-modal"
      maxWidth="max-w-3xl"
    >
      {article && (
        <article className="flex flex-col max-h-[85vh] overflow-y-auto text-left">
          {/* Newspaper Masthead Header */}
          <header className="flex items-start justify-between gap-gutter-md px-gutter-xl py-gutter-md bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary dark:text-dark-secondary">
                  {article.category}
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
                  ·
                </span>
                <time
                  dateTime={article.publishDate}
                  className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                >
                  {formatIsoDate(article.publishDate)}
                </time>
              </div>
              <h2
                id="news-article-title"
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
              >
                {article.headline}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close news article"
              className="shrink-0 w-9 h-9 inline-flex items-center justify-center rounded-sm border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </header>

          {/* Editorial Body */}
          <div className="p-gutter-xl flex flex-col gap-gutter-lg">
            {hasPhoto && (
              <figure className="rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container">
                <div className="aspect-video w-full overflow-hidden">
                  <SiteImage
                    src={article.coverPhoto}
                    alt={article.coverAlt || article.headline}
                    className={`w-full h-full object-cover ${article.objectTop ? 'object-top' : ''}`}
                  />
                </div>
                {article.coverAlt && (
                  <figcaption className="px-gutter-md py-gutter-xs font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                    {article.coverAlt}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="flex flex-col gap-gutter-md border-l-2 border-light-primary dark:border-dark-primary pl-gutter-md">
              {article.shortSummary && (
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {article.shortSummary}
                </p>
              )}
              {bodyParagraphs.map((paragraph, idx) =>
                paragraph === article.shortSummary ? null : (
                  <p
                    key={`${article.id}-para-${idx}`}
                    className="font-body text-body-md leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty"
                  >
                    {paragraph}
                  </p>
                ),
              )}
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {article.whereToShow || 'KDWA News Bulletin'}
              </span>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {article.actionButtonText?.trim() && actionDestination && (
                  <Button
                    variant="surface"
                    {...(actionDestination.kind === 'external'
                      ? { href: actionDestination.href, target: '_blank', rel: 'noopener noreferrer' }
                      : { to: actionDestination.to, onClick: onClose })}
                    className="px-gutter-lg py-gutter-xs text-label-md"
                  >
                    {article.actionButtonText}
                  </Button>
                )}
                <Button variant="primary" onClick={onClose} className="px-gutter-lg py-gutter-xs text-label-md">
                  Close Article
                </Button>
              </div>
            </footer>
          </div>
        </article>
      )}
    </Modal>
  );
}
