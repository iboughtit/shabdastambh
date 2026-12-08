import React, { useEffect } from 'react';
import { Article } from '../types';
import { useNews } from '../context/NewsContext';
import { MediaImage } from './MediaImage';

interface ArticleReaderModalProps {
  article: Article | null;
  onClose: () => void;
  onSelectArticle: (article: Article) => void;
}

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  article,
  onClose,
  onSelectArticle,
}) => {
  const { articles, savedArticleIds, toggleArticleSave, showToast } = useNews();

  useEffect(() => {
    if (!article) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [article, onClose]);

  if (!article) return null;

  const isSaved = savedArticleIds.has(article.id);
  const paragraphs = article.body.split('\n\n').filter((p) => p.trim().length > 0);
  const related = articles
    .filter((a) => a.status === 'Published' && a.id !== article.id)
    .sort((a, b) => (a.category === article.category ? -1 : 1) - (b.category === article.category ? -1 : 1))
    .slice(0, 3);

  const handleShare = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(`${article.title} — SHABDastambh News`);
    }
    showToast('Article link copied to clipboard', 'success');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-headline"
      className="fixed inset-0 z-50 bg-light-primary/70 flex items-center justify-center p-0 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-light-surface-container-lowest border border-light-outline-variant sm:rounded-md w-full max-w-3xl max-h-screen sm:max-h-[90vh] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Sticky Reader Bar */}
        <div className="sticky top-0 z-10 bg-light-surface-container-lowest border-b border-light-outline-variant px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase tracking-wider shrink-0">
              {article.category}
            </span>
            <span className="font-mono text-mono-meta text-light-on-surface-variant tabular-nums truncate">
              {article.publishedLabel} • {article.readTime}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleArticleSave(article.id)}
              aria-label={isSaved ? 'Remove bookmark' : 'Bookmark article'}
              className={`w-9 h-9 rounded border flex items-center justify-center transition-colors duration-state-change ${
                isSaved
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[18px] ${isSaved ? 'material-symbols-filled' : ''}`}
                aria-hidden="true"
              >
                bookmark
              </span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share article"
              className="w-9 h-9 rounded bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container flex items-center justify-center transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                share
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close reader"
              className="w-9 h-9 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container flex items-center justify-center transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        {/* Reader Content */}
        <article className="p-5 sm:p-8 flex flex-col gap-5">
          <h1
            id="reader-headline"
            className={`${
              article.language === 'hi'
                ? 'font-devanagari text-headline-lg leading-snug'
                : 'font-display text-display-lg-mobile sm:text-headline-lg'
            } text-light-on-surface text-balance`}
          >
            {article.title}
          </h1>

          {article.excerpt && (
            <p
              className={`${
                article.language === 'hi' ? 'font-devanagari text-devanagari-body' : 'font-body text-body-lg'
              } text-light-on-surface-variant text-pretty`}
            >
              {article.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 py-3 border-y border-light-outline-variant">
            <span className="font-label text-label-lg text-light-on-surface">
              By {article.author}
            </span>
            <span className="font-mono text-mono-meta text-light-on-surface-variant">
              SHABDastambh Newsroom • {article.language === 'hi' ? 'हिन्दी संस्करण' : 'English Edition'}
            </span>
          </div>

          {article.imageUrl && (
            <figure className="flex flex-col gap-2">
              <div className="aspect-video w-full rounded overflow-hidden bg-light-surface-container">
                <MediaImage
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="font-mono text-mono-meta text-light-on-surface-variant">
                SHABDastambh Photo Desk • {article.category}
              </figcaption>
            </figure>
          )}

          <div className="flex flex-col gap-4 max-w-prose">
            {paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={`${
                  article.language === 'hi'
                    ? 'font-devanagari text-devanagari-body leading-relaxed'
                    : 'font-body text-body-lg leading-relaxed'
                } text-light-on-surface`}
              >
                {para}
              </p>
            ))}
          </div>

          {/* Related Reports */}
          <div className="mt-4 pt-6 border-t border-light-outline-variant flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              More from SHABDastambh News
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectArticle(rel)}
                  className="text-left bg-light-surface-container-low border border-light-outline-variant rounded p-3.5 hover:bg-light-surface-container transition-colors flex flex-col gap-1.5"
                >
                  <span className="font-label text-label-sm text-light-secondary uppercase">
                    {rel.category}
                  </span>
                  <span
                    className={`${
                      rel.language === 'hi' ? 'font-devanagari' : 'font-headline'
                    } text-body-md font-semibold text-light-on-surface line-clamp-3`}
                  >
                    {rel.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
