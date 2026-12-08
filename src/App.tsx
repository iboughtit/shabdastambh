import React, { useEffect, useState } from 'react';
import { AdminCmsDashboard } from './components/AdminCmsDashboard';
import { ArticleReaderModal } from './components/ArticleReaderModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicHomepage } from './components/PublicHomepage';
import { VideoReelsPlayer } from './components/VideoReelsPlayer';
import { NewsProvider, useNews } from './context/NewsContext';
import { Article, ViewMode } from './types';

function readInitialView(): ViewMode {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'reels' || hash === 'videos') return 'reels';
  if (hash === 'cms' || hash === 'admin') return 'cms';
  return 'home';
}

const NewsAppShell: React.FC = () => {
  const { toast } = useNews();
  const [view, setView] = useState<ViewMode>(readInitialView);
  const [selectedReelId, setSelectedReelId] = useState<string | null>(null);
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setView(readInitialView());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (nextView: ViewMode, options?: { reelId?: string }) => {
    setView(nextView);
    setSelectedReelId(options?.reelId || null);
    window.history.replaceState(null, '', `#${nextView}`);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <>
      {view === 'home' && (
        <PublicHomepage
          onNavigate={handleNavigate}
          onOpenArticle={(article) => setReadingArticle(article)}
        />
      )}

      {view === 'reels' && (
        <VideoReelsPlayer
          initialReelId={selectedReelId}
          onNavigate={handleNavigate}
          onOpenArticle={(article) => setReadingArticle(article)}
        />
      )}

      {view === 'cms' && (
        <AdminCmsDashboard
          onNavigate={handleNavigate}
          onOpenArticle={(article) => setReadingArticle(article)}
        />
      )}

      <ArticleReaderModal
        article={readingArticle}
        onClose={() => setReadingArticle(null)}
        onSelectArticle={(article) => setReadingArticle(article)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-md border flex items-center gap-2.5 shadow-lg ${
            toast.tone === 'success'
              ? 'bg-light-primary text-light-on-primary border-success'
              : toast.tone === 'warning'
                ? 'bg-light-primary text-light-on-primary border-warning'
                : 'bg-light-primary text-light-on-primary border-light-primary-container'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[18px] shrink-0 ${
              toast.tone === 'success'
                ? 'text-success'
                : toast.tone === 'warning'
                  ? 'text-warning'
                  : 'text-light-secondary'
            }`}
            aria-hidden="true"
          >
            {toast.tone === 'success'
              ? 'check_circle'
              : toast.tone === 'warning'
                ? 'info'
                : 'notifications'}
          </span>
          <span className="font-body text-body-md text-light-on-primary">
            {toast.text}
          </span>
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <NewsProvider>
        <NewsAppShell />
      </NewsProvider>
    </ErrorBoundary>
  );
}
