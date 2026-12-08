import React, { useMemo, useState } from 'react';
import { useNews } from '../context/NewsContext';
import { MEDIA_ASSETS, MEDIA_LIBRARY_ITEMS } from '../data/seedContent';
import {
  ALL_CATEGORIES,
  ALL_PLACEMENTS,
  Article,
  ArticlePlacement,
  ArticleStatus,
  CategoryBeat,
  Reel,
  ReelCategory,
  ReelFormat,
  ViewMode,
} from '../types';
import { MediaImage } from './MediaImage';

type CmsView =
  | 'overview'
  | 'videos'
  | 'articles'
  | 'breaking'
  | 'layout'
  | 'categories'
  | 'media'
  | 'settings';

interface AdminCmsDashboardProps {
  onNavigate: (view: ViewMode, options?: { reelId?: string }) => void;
  onOpenArticle: (article: Article) => void;
}

const REEL_CATEGORIES: ReelCategory[] = [
  'Maharashtra',
  'National',
  'Politics',
  'Business',
  'Local News',
  'Entertainment',
  'Sports',
  'Technology',
  'Prime Bulletin',
  'Field Dispatch',
  'Explainer',
  'Culture',
];

export const AdminCmsDashboard: React.FC<AdminCmsDashboardProps> = ({
  onNavigate,
  onOpenArticle,
}) => {
  const {
    user,
    isAdmin,
    articles,
    reels,
    breakingAlerts,
    settings,
    signInWithGoogle,
    signOutUser,
    syncSeedToCloud,
    saveArticle,
    deleteArticle,
    saveReel,
    deleteReel,
    addBreakingAlert,
    toggleBreakingAlert,
    deleteBreakingAlert,
    updateSiteSettings,
    showToast,
  } = useNews();

  const [activeView, setActiveView] = useState<CmsView>('overview');
  const [cmsSearch, setCmsSearch] = useState('');
  const [articleStatusFilter, setArticleStatusFilter] = useState<'All' | ArticleStatus>('All');
  const [newBreakingText, setNewBreakingText] = useState('');
  const [newBreakingArticleId, setNewBreakingArticleId] = useState('art-konkan-rail');

  // Video / Reel Composer State
  const [editingReelId, setEditingReelId] = useState<string | null>(null);
  const [reelTitle, setReelTitle] = useState('');
  const [reelDesc, setReelDesc] = useState('');
  const [reelFormat, setReelFormat] = useState<ReelFormat>('9:16 Vertical Reel');
  const [reelCategory, setReelCategory] = useState<ReelCategory>('Maharashtra');
  const [reelDuration, setReelDuration] = useState('0:55');
  const [reelReporter, setReelReporter] = useState('Rajesh Kulkarni');
  const [reelPosterUrl, setReelPosterUrl] = useState(MEDIA_ASSETS.reelKonkanRail);
  const [reelLinkedArticleId, setReelLinkedArticleId] = useState('art-konkan-rail');

  // Article Composer Modal State
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [artTitle, setArtTitle] = useState('');
  const [artExcerpt, setArtExcerpt] = useState('');
  const [artBody, setArtBody] = useState('');
  const [artCategory, setArtCategory] = useState<CategoryBeat>('Maharashtra');
  const [artAuthor, setArtAuthor] = useState('Rajesh Kulkarni');
  const [artPlacement, setArtPlacement] = useState<ArticlePlacement>('Latest');
  const [artStatus, setArtStatus] = useState<ArticleStatus>('Published');
  const [artImageUrl, setArtImageUrl] = useState(MEDIA_ASSETS.heroMain);
  const [artReadTime, setArtReadTime] = useState('4 MIN READ');

  // Settings Form State
  const [settingsForm, setSettingsForm] = useState(settings);

  // Derived KPI Metrics (adding base archive offset or exact live counts cleanly)
  const publishedCount = useMemo(
    () => articles.filter((a) => a.status === 'Published').length,
    [articles]
  );
  const draftCount = useMemo(
    () => articles.filter((a) => a.status === 'Draft').length,
    [articles]
  );
  const scheduledCount = useMemo(
    () => articles.filter((a) => a.status === 'Scheduled').length,
    [articles]
  );
  const liveReelsCount = useMemo(
    () => reels.filter((r) => r.status === 'Published' && r.format === '9:16 Vertical Reel').length,
    [reels]
  );

  // Filtered Lists
  const filteredArticles = useMemo(() => {
    const q = cmsSearch.trim().toLowerCase();
    return articles.filter((a) => {
      if (articleStatusFilter !== 'All' && a.status !== articleStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q) ||
        a.placement.toLowerCase().includes(q)
      );
    });
  }, [articles, cmsSearch, articleStatusFilter]);

  const filteredReels = useMemo(() => {
    const q = cmsSearch.trim().toLowerCase();
    if (!q) return reels;
    return reels.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.reporter.toLowerCase().includes(q)
    );
  }, [reels, cmsSearch]);

  const openNewArticleModal = (prefillImage?: string) => {
    setEditingArticleId(null);
    setArtTitle('');
    setArtExcerpt('');
    setArtBody('');
    setArtCategory('Maharashtra');
    setArtAuthor(user?.displayName || 'Rajesh Kulkarni');
    setArtPlacement('Latest');
    setArtStatus('Published');
    setArtImageUrl(prefillImage || MEDIA_ASSETS.heroMain);
    setArtReadTime('4 MIN READ');
    setArticleModalOpen(true);
  };

  const openEditArticleModal = (art: Article) => {
    setEditingArticleId(art.id);
    setArtTitle(art.title);
    setArtExcerpt(art.excerpt);
    setArtBody(art.body);
    setArtCategory(art.category);
    setArtAuthor(art.author);
    setArtPlacement(art.placement);
    setArtStatus(art.status);
    setArtImageUrl(art.imageUrl);
    setArtReadTime(art.readTime);
    setArticleModalOpen(true);
  };

  const handleSaveArticleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (artTitle.trim().length < 5) {
      showToast('Headline must be at least 5 characters.', 'warning');
      return;
    }
    const language: 'en' | 'hi' = /[\u0900-\u097F]/.test(artTitle) ? 'hi' : 'en';
    await saveArticle({
      id: editingArticleId || undefined,
      title: artTitle.trim(),
      excerpt: artExcerpt.trim() || artBody.trim().slice(0, 160),
      body:
        artBody.trim().length >= 10
          ? artBody.trim()
          : `${artExcerpt.trim() || artTitle.trim()}\n\nFiled by ${artAuthor.trim()} for SHABDastambh News.`,
      category: artCategory,
      author: artAuthor.trim() || 'SHABDastambh Desk',
      placement: artPlacement,
      status: artStatus,
      language,
      imageUrl: artImageUrl.trim() || MEDIA_ASSETS.heroMain,
      readTime: artReadTime.trim() || '3 MIN READ',
      publishedLabel: artStatus === 'Published' ? 'Just now' : artStatus,
    });
    setArticleModalOpen(false);
  };

  const handleQuickPublishArticle = async (art: Article) => {
    await saveArticle({
      ...art,
      status: 'Published',
      publishedLabel: 'Just now',
    });
  };

  const handleUpdatePlacement = async (art: Article, nextPlacement: ArticlePlacement) => {
    await saveArticle({
      ...art,
      placement: nextPlacement,
    });
  };

  const loadReelIntoForm = (reel: Reel) => {
    setEditingReelId(reel.id);
    setReelTitle(reel.title);
    setReelDesc(reel.description);
    setReelFormat(reel.format);
    setReelCategory(reel.category);
    setReelDuration(reel.duration);
    setReelReporter(reel.reporter);
    setReelPosterUrl(reel.posterUrl);
    setReelLinkedArticleId(reel.linkedArticleId || 'art-konkan-rail');
    setActiveView('videos');
  };

  const resetReelForm = () => {
    setEditingReelId(null);
    setReelTitle('');
    setReelDesc('');
    setReelFormat('9:16 Vertical Reel');
    setReelCategory('Maharashtra');
    setReelDuration('0:55');
    setReelReporter(user?.displayName || 'Rajesh Kulkarni');
    setReelPosterUrl(MEDIA_ASSETS.reelKonkanRail);
    setReelLinkedArticleId('art-konkan-rail');
  };

  const handleSaveReel = async (status: 'Published' | 'Draft') => {
    if (reelTitle.trim().length < 5) {
      showToast('Reel title must be at least 5 characters.', 'warning');
      return;
    }
    const language: 'en' | 'hi' = /[\u0900-\u097F]/.test(reelTitle) ? 'hi' : 'en';
    const existing = reels.find((r) => r.id === editingReelId);
    await saveReel({
      id: editingReelId || undefined,
      title: reelTitle.trim(),
      description:
        reelDesc.trim() ||
        '60-second ground update from SHABDastambh News.',
      category: reelCategory,
      format: reelFormat,
      duration: reelDuration.trim() || '0:55',
      posterUrl: reelPosterUrl.trim() || MEDIA_ASSETS.reelKonkanRail,
      reporter: reelReporter.trim() || 'SHABDastambh Desk',
      language,
      status,
      likesCount: existing?.likesCount ?? 120,
      linkedArticleId: reelLinkedArticleId,
    });
    resetReelForm();
  };

  const handleAddBreaking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBreakingText.trim()) return;
    await addBreakingAlert(newBreakingText, undefined, newBreakingArticleId);
    setNewBreakingText('');
  };

  const sidebarItems: {
    id: CmsView;
    label: string;
    icon: string;
    badge?: string;
    dot?: boolean;
  }[] = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'videos', label: 'Video & Reels', icon: 'smart_display', badge: String(reels.length) },
    { id: 'articles', label: 'News Articles', icon: 'article', badge: String(articles.length) },
    { id: 'breaking', label: 'Breaking News', icon: 'campaign', dot: true },
    { id: 'layout', label: 'Homepage Layout', icon: 'view_quilt' },
    { id: 'categories', label: 'Categories', icon: 'category' },
    { id: 'media', label: 'Media Library', icon: 'perm_media' },
    { id: 'settings', label: 'Site Settings', icon: 'settings' },
  ];

  const userInitials = user?.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AK';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* MOBILE ADMIN HEADER (< lg) matching AdminCmsMobile.html */}
      <header className="lg:hidden sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-sm bg-light-secondary flex items-center justify-center text-light-on-secondary font-headline text-headline-sm">
            श
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-light-on-surface leading-none">
              SHABDastambh
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Admin CMS
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openNewArticleModal()}
            className="px-3 py-1.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-sm whitespace-nowrap"
          >
            + Publish
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="View public mobile site"
            className="w-9 h-9 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              open_in_new
            </span>
          </button>
        </div>
      </header>

      {/* MOBILE CMS SECTION TABS (< lg) */}
      <nav
        aria-label="Mobile CMS Sections"
        className="lg:hidden px-gutter-md py-2.5 bg-light-surface-container-low border-b border-light-outline-variant flex items-center gap-2 overflow-x-auto no-scrollbar"
      >
        {sidebarItems.slice(0, 6).map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={`shrink-0 px-3 py-1 rounded-full font-label text-label-sm whitespace-nowrap transition-colors ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* PERSISTENT LEFT CMS SIDEBAR (240px, >= lg) matching AdminCmsDesktop.html */}
      <aside className="hidden lg:flex w-60 shrink-0 min-h-screen sticky top-0 h-screen bg-light-surface-container-lowest border-r border-light-outline-variant flex-col justify-between overflow-y-auto">
        <div className="flex flex-col">
          {/* CMS Brand Header */}
          <div className="px-5 py-4 border-b border-light-outline-variant flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-light-secondary flex items-center justify-center text-light-on-secondary font-headline text-headline-sm">
              श
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-on-surface leading-tight">
                SHABDastambh
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                Admin CMS
              </span>
            </div>
          </div>

          {/* Role Indicator */}
          <div className="px-5 py-3 border-b border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Role
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm">
              {isAdmin ? 'Super Admin' : user ? 'Editor' : 'Super Admin'}
            </span>
          </div>

          {/* Primary CMS Navigation */}
          <nav aria-label="Admin Navigation" className="p-3 flex flex-col gap-1">
            {sidebarItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded font-label text-label-lg text-left transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        !active && item.id === 'breaking' ? 'text-light-secondary' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`font-mono text-mono-meta px-1.5 py-0.5 rounded tabular-nums ${
                        active
                          ? 'bg-light-primary-container text-light-on-primary'
                          : 'bg-light-surface-container text-light-on-surface'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.dot && (
                    <span
                      className="w-2 h-2 rounded-full bg-light-secondary"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Public Site Link & User */}
        <div className="p-4 border-t border-light-outline-variant flex flex-col gap-3">
          {!user ? (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                login
              </span>
              <span>Sign in for Cloud Sync</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                logout
              </span>
              <span>Sign Out</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              open_in_new
            </span>
            <span>View Public Website</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-sm shrink-0">
              {userInitials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-sm text-light-on-surface truncate">
                {user?.displayName || 'Aarav Kulkarni'}
              </span>
              <span className="font-mono text-mono-meta text-light-on-surface-variant truncate">
                {user?.email ? (isAdmin ? 'Verified Admin' : user.email) : 'Editor-in-Chief'}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CMS WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Top Action Header */}
        <header className="hidden lg:flex sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg py-3.5 items-center justify-between gap-4">
          <div className="relative w-full max-w-md flex items-center">
            <span
              className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={cmsSearch}
              onChange={(e) => setCmsSearch(e.target.value)}
              placeholder="Search articles, reels, reporters..."
              aria-label="Search CMS content"
              className="w-full pl-10 pr-4 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
            />
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                resetReelForm();
                setActiveView('videos');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
            >
              <span
                className="material-symbols-outlined text-[18px] text-light-secondary"
                aria-hidden="true"
              >
                video_call
              </span>
              <span>Upload Video / Reel</span>
            </button>
            <button
              type="button"
              onClick={() => openNewArticleModal()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-secondary-container transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>New Article</span>
            </button>
          </div>
        </header>

        {/* Workspace Content */}
        <main className="p-gutter-md lg:p-gutter-lg flex flex-col gap-5 lg:gap-6">
          {/* Cloud Sync Banner if Admin not yet signed in */}
          {!isAdmin && (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[20px] text-light-secondary">
                  cloud_sync
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  You are exploring CMS in live session mode. Sign in with your Admin Google account to persist edits directly to Firestore.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors shrink-0 w-fit"
              >
                Sign in with Google
              </button>
            </div>
          )}

          {/* VIEW 1: OVERVIEW */}
          {activeView === 'overview' && (
            <section className="flex flex-col gap-5 lg:gap-6">
              <div className="hidden lg:flex items-center justify-between gap-4">
                <div>
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    Newsroom Overview
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Live publishing status across SHABDastambh News web, mobile, and video reels.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => void syncSeedToCloud()}
                      className="px-3.5 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors"
                    >
                      Sync Catalog to Firestore
                    </button>
                  )}
                  <span className="font-mono text-mono-meta text-light-on-surface-variant tabular-nums">
                    SYNCED • 08 DEC 2026
                  </span>
                </div>
              </div>

              {/* 5 KPI Metric Cards (2x2 on mobile, 5-col on desktop) */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-gutter-md">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 lg:p-4 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Published News
                  </span>
                  <span className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface tabular-nums">
                    {(1265 + publishedCount).toLocaleString()}
                  </span>
                  <span className="font-mono text-mono-meta text-success">
                    +{publishedCount} active
                  </span>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 lg:p-4 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Draft Articles
                  </span>
                  <span className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface tabular-nums">
                    {23 + draftCount}
                  </span>
                  <span className="font-mono text-mono-meta text-light-on-surface-variant">
                    {draftCount} in desk
                  </span>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 lg:p-4 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Videos &amp; Reels
                  </span>
                  <span className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface tabular-nums">
                    {179 + reels.length}
                  </span>
                  <span className="font-mono text-mono-meta text-light-secondary">
                    {39 + liveReelsCount} Reels live
                  </span>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3.5 lg:p-4 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Scheduled
                  </span>
                  <span className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface tabular-nums">
                    {8 + scheduledCount}
                  </span>
                  <span className="font-mono text-mono-meta text-warning">
                    Next: 14:00 IST
                  </span>
                </div>
                <div className="hidden lg:flex bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Categories
                  </span>
                  <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    {ALL_CATEGORIES.length}
                  </span>
                  <span className="font-mono text-mono-meta text-light-on-surface-variant">
                    All active
                  </span>
                </div>
              </div>

              {/* Two-Column Management Area: Video & Reels Queue + Breaking News Ticker */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-gutter-lg items-start">
                {/* Video & Reels Publishing Queue (7 cols) */}
                <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                  <div className="px-4 lg:px-5 py-3.5 lg:py-4 border-b border-light-outline-variant flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-[20px] text-light-secondary"
                        aria-hidden="true"
                      >
                        smart_display
                      </span>
                      <h2 className="font-title text-title-md text-light-on-surface">
                        Video News &amp; 9:16 Reels
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveView('videos')}
                      className="font-label text-label-sm text-light-secondary hover:underline uppercase"
                    >
                      Manage All →
                    </button>
                  </div>
                  <div className="divide-y divide-light-outline-variant">
                    {filteredReels.slice(0, 4).map((reel) => (
                      <div
                        key={reel.id}
                        className="p-3.5 lg:p-4 flex items-center justify-between gap-3 lg:gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <MediaImage
                            src={reel.posterUrl}
                            alt={reel.title}
                            className={`${
                              reel.format === '9:16 Vertical Reel'
                                ? 'w-10 h-14'
                                : 'w-14 h-10'
                            } rounded object-cover shrink-0`}
                          />
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span
                              className={`${
                                reel.language === 'hi' ? 'font-devanagari' : 'font-title'
                              } text-title-md text-light-on-surface truncate`}
                            >
                              {reel.title}
                            </span>
                            <span className="font-mono text-mono-meta text-light-on-surface-variant">
                              {reel.format === '9:16 Vertical Reel' ? '9:16 Reel' : '16:9 Studio'} •{' '}
                              {reel.category} • {reel.duration}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`hidden sm:inline-flex px-2 py-0.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm ${
                              reel.status === 'Published'
                                ? 'text-success'
                                : 'text-light-on-surface-variant'
                            }`}
                          >
                            {reel.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => loadReelIntoForm(reel)}
                            aria-label={`Edit ${reel.title}`}
                            className="p-1.5 rounded hover:bg-light-surface-container-low text-light-on-surface-variant"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              edit
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Breaking News Live Ticker Control (5 cols) */}
                <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                  <div className="px-4 lg:px-5 py-3.5 lg:py-4 border-b border-light-outline-variant flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full bg-light-secondary"
                        aria-hidden="true"
                      />
                      <h2 className="font-title text-title-md text-light-on-surface">
                        Breaking News Ticker
                      </h2>
                    </div>
                    <span className="px-2 py-0.5 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase">
                      Live
                    </span>
                  </div>
                  <div className="p-4 flex flex-col gap-3">
                    {breakingAlerts.slice(0, 3).map((alert) => (
                      <div
                        key={alert.id}
                        className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex items-start justify-between gap-2"
                      >
                        <p
                          className={`${
                            alert.language === 'hi' ? 'font-devanagari' : 'font-body'
                          } text-body-md text-light-on-surface text-balance`}
                        >
                          {alert.headline}
                        </p>
                        <button
                          type="button"
                          onClick={() => void toggleBreakingAlert(alert)}
                          className={`font-label text-label-sm shrink-0 ${
                            alert.active
                              ? 'text-success'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {alert.active ? 'Active' : 'Paused'}
                        </button>
                      </div>
                    ))}
                    <form className="flex gap-2 pt-2" onSubmit={handleAddBreaking}>
                      <input
                        type="text"
                        value={newBreakingText}
                        onChange={(e) => setNewBreakingText(e.target.value)}
                        placeholder="Add breaking headline (EN / हिन्दी)..."
                        className="flex-1 min-w-0 px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
                      />
                      <button
                        type="submit"
                        className="shrink-0 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                      >
                        Add
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* Recent Published Articles Table */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">
                    Recent Articles &amp; Homepage Placement
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveView('articles')}
                    className="font-mono text-mono-meta text-light-on-surface-variant hover:text-light-secondary"
                  >
                    SHOWING {Math.min(6, filteredArticles.length)} OF {filteredArticles.length} →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                        <th className="px-5 py-3 font-label text-label-sm text-light-on-surface-variant uppercase">
                          Headline
                        </th>
                        <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase">
                          Category
                        </th>
                        <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase">
                          Author
                        </th>
                        <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase">
                          Placement
                        </th>
                        <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase">
                          Status
                        </th>
                        <th className="px-5 py-3 font-label text-label-sm text-light-on-surface-variant uppercase text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {filteredArticles.slice(0, 6).map((art) => (
                        <tr
                          key={art.id}
                          className="hover:bg-light-surface-container-low/60 transition-colors"
                        >
                          <td
                            className={`px-5 py-3.5 text-title-md text-light-on-surface max-w-md ${
                              art.language === 'hi' ? 'font-devanagari' : 'font-title'
                            }`}
                          >
                            {art.title}
                          </td>
                          <td className="px-4 py-3.5 font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                            {art.category}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                            {art.author}
                          </td>
                          <td
                            className={`px-4 py-3.5 font-mono text-mono-meta whitespace-nowrap ${
                              art.placement === 'Hero Lead'
                                ? 'text-light-secondary'
                                : 'text-light-on-surface-variant'
                            }`}
                          >
                            {art.placement}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-sm font-label text-label-sm border ${
                                art.status === 'Published'
                                  ? 'bg-light-surface-container-lowest border-light-outline-variant text-success'
                                  : art.status === 'Scheduled'
                                    ? 'bg-light-surface-container-lowest border-light-outline-variant text-warning'
                                    : 'bg-light-surface-container border-transparent text-light-on-surface-variant'
                              }`}
                            >
                              {art.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right font-label text-label-sm text-light-on-surface whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditArticleModal(art)}
                              className="hover:text-light-secondary hover:underline"
                            >
                              Edit
                            </button>
                            <span className="mx-1.5 text-light-outline-variant">•</span>
                            {art.status !== 'Published' ? (
                              <button
                                type="button"
                                onClick={() => void handleQuickPublishArticle(art)}
                                className="text-light-secondary hover:underline"
                              >
                                Publish
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onOpenArticle(art)}
                                className="hover:text-light-secondary hover:underline"
                              >
                                Preview
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* VIEW 2: VIDEO & REELS MANAGER */}
          {activeView === 'videos' && (
            <section className="flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    Video &amp; Reels Manager
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Upload 9:16 vertical news reels, embed YouTube studio bulletins, and manage thumbnails.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('reels')}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors shrink-0"
                >
                  Open Live Reels Player →
                </button>
              </div>

              {/* Upload / Edit Video or Reel Form */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 lg:p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {editingReelId ? 'Edit Video or Reel' : 'Publish New Video or Reel'}
                  </h2>
                  {editingReelId && (
                    <button
                      type="button"
                      onClick={resetReelForm}
                      className="font-label text-label-sm text-light-secondary hover:underline"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface uppercase">
                      Title (English / हिन्दी)
                    </span>
                    <input
                      type="text"
                      value={reelTitle}
                      onChange={(e) => setReelTitle(e.target.value)}
                      placeholder="e.g. Konkan Coastal Rail 60s Update"
                      className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface uppercase">
                      Format
                    </span>
                    <select
                      value={reelFormat}
                      onChange={(e) => setReelFormat(e.target.value as ReelFormat)}
                      className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
                    >
                      <option value="9:16 Vertical Reel">9:16 Vertical Reel</option>
                      <option value="16:9 Studio Bulletin">16:9 Studio Bulletin</option>
                      <option value="YouTube Embed">YouTube Embed</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface uppercase">
                      Category
                    </span>
                    <select
                      value={reelCategory}
                      onChange={(e) => setReelCategory(e.target.value as ReelCategory)}
                      className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
                    >
                      {REEL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface uppercase">
                      Caption / Description
                    </span>
                    <input
                      type="text"
                      value={reelDesc}
                      onChange={(e) => setReelDesc(e.target.value)}
                      placeholder="Short deck shown on the reel overlay"
                      className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface uppercase">
                      Reporter &amp; Duration
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={reelReporter}
                        onChange={(e) => setReelReporter(e.target.value)}
                        placeholder="Reporter"
                        className="flex-1 min-w-0 px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
                      />
                      <input
                        type="text"
                        value={reelDuration}
                        onChange={(e) => setReelDuration(e.target.value)}
                        placeholder="0:55"
                        className="w-20 px-2.5 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-meta text-light-on-surface outline-none focus:border-light-primary"
                      />
                    </div>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface uppercase">
                      Poster Thumbnail Preset
                    </span>
                    <select
                      value={reelPosterUrl}
                      onChange={(e) => setReelPosterUrl(e.target.value)}
                      className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
                    >
                      {MEDIA_LIBRARY_ITEMS.map((m) => (
                        <option key={m.id} value={m.url}>
                          {m.label} ({m.aspect})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => void handleSaveReel('Draft')}
                    className="px-4 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container transition-colors"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSaveReel('Published')}
                    className="px-5 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-secondary-container transition-colors"
                  >
                    {editingReelId ? 'Update Reel' : 'Publish to Reels'}
                  </button>
                </div>
              </div>

              {/* Full Video & Reels Catalog */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
                  <h2 className="font-title text-title-md text-light-on-surface">
                    Published &amp; Draft Videos ({filteredReels.length})
                  </h2>
                </div>
                <div className="divide-y divide-light-outline-variant">
                  {filteredReels.map((reel) => (
                    <div
                      key={reel.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <MediaImage
                          src={reel.posterUrl}
                          alt={reel.title}
                          className={`${
                            reel.format === '9:16 Vertical Reel' ? 'w-12 h-20' : 'w-20 h-12'
                          } rounded object-cover shrink-0`}
                        />
                        <div className="flex flex-col gap-1 min-w-0">
                          <span
                            className={`${
                              reel.language === 'hi' ? 'font-devanagari' : 'font-title'
                            } text-title-md text-light-on-surface`}
                          >
                            {reel.title}
                          </span>
                          <span className="font-mono text-mono-meta text-light-on-surface-variant">
                            {reel.format} • {reel.category} • {reel.duration} • By {reel.reporter}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-sm border font-label text-label-sm ${
                            reel.status === 'Published'
                              ? 'border-light-outline-variant text-success'
                              : 'bg-light-surface-container border-transparent text-light-on-surface-variant'
                          }`}
                        >
                          {reel.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate('reels', { reelId: reel.id })}
                          className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
                        >
                          Play
                        </button>
                        <button
                          type="button"
                          onClick={() => loadReelIntoForm(reel)}
                          className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteReel(reel.id)}
                          aria-label={`Delete ${reel.title}`}
                          className="p-1.5 rounded hover:bg-light-error-container text-light-error transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* VIEW 3: NEWS ARTICLES MANAGER */}
          {activeView === 'articles' && (
            <section className="flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    News Articles
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Create, schedule, edit, and publish bilingual English &amp; Hindi stories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openNewArticleModal()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg w-fit"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                  <span>New Article</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['All', 'Published', 'Scheduled', 'Draft'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setArticleStatusFilter(status)}
                    className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                      articleStatusFilter === status
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                        <th className="px-5 py-3 font-label text-label-sm text-light-on-surface-variant uppercase">
                          Headline
                        </th>
                        <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase">
                          Category
                        </th>
                        <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase">
                          Placement
                        </th>
                        <th className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant uppercase">
                          Status
                        </th>
                        <th className="px-5 py-3 font-label text-label-sm text-light-on-surface-variant uppercase text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {filteredArticles.map((art) => (
                        <tr key={art.id} className="hover:bg-light-surface-container-low/60">
                          <td className="px-5 py-3.5 max-w-md">
                            <div className="flex flex-col gap-0.5">
                              <span
                                className={`${
                                  art.language === 'hi' ? 'font-devanagari' : 'font-title'
                                } text-title-md text-light-on-surface`}
                              >
                                {art.title}
                              </span>
                              <span className="font-mono text-mono-meta text-light-on-surface-variant">
                                By {art.author} • {art.publishedLabel}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                            {art.category}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-mono-meta text-light-on-surface-variant whitespace-nowrap">
                            {art.placement}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-sm font-label text-label-sm border ${
                                art.status === 'Published'
                                  ? 'border-light-outline-variant text-success'
                                  : art.status === 'Scheduled'
                                    ? 'border-light-outline-variant text-warning'
                                    : 'bg-light-surface-container border-transparent text-light-on-surface-variant'
                              }`}
                            >
                              {art.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2 font-label text-label-sm">
                              <button
                                type="button"
                                onClick={() => openEditArticleModal(art)}
                                className="hover:text-light-secondary hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenArticle(art)}
                                className="hover:text-light-secondary hover:underline"
                              >
                                Preview
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteArticle(art.id)}
                                className="text-light-error hover:underline"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* VIEW 4: BREAKING NEWS MANAGER */}
          {activeView === 'breaking' && (
            <section className="flex flex-col gap-6">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Breaking News Ticker Manager
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Control real-time breaking alerts shown on the SHABDastambh News top ticker bar.
                </p>
              </div>

              <form
                onSubmit={handleAddBreaking}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 flex flex-col gap-4"
              >
                <h2 className="font-title text-title-md text-light-on-surface">
                  Broadcast New Breaking Headline
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <input
                    type="text"
                    value={newBreakingText}
                    onChange={(e) => setNewBreakingText(e.target.value)}
                    placeholder="Enter breaking news alert in English or हिन्दी..."
                    className="md:col-span-7 px-3.5 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
                  />
                  <select
                    value={newBreakingArticleId}
                    onChange={(e) => setNewBreakingArticleId(e.target.value)}
                    className="md:col-span-3 px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
                  >
                    {articles.slice(0, 10).map((a) => (
                      <option key={a.id} value={a.id}>
                        Link: {a.title.slice(0, 36)}...
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="md:col-span-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-secondary-container transition-colors"
                  >
                    Push Live
                  </button>
                </div>
              </form>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
                {breakingAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-1">
                      <span
                        className={`${
                          alert.language === 'hi' ? 'font-devanagari' : 'font-title'
                        } text-title-md text-light-on-surface`}
                      >
                        {alert.headline}
                      </span>
                      <span className="font-mono text-mono-meta text-light-on-surface-variant uppercase">
                        {alert.language === 'hi' ? 'Hindi' : 'English'} •{' '}
                        {alert.active ? 'Broadcasting on ticker' : 'Paused'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void toggleBreakingAlert(alert)}
                        className={`px-3 py-1.5 rounded font-label text-label-sm border ${
                          alert.active
                            ? 'bg-light-surface-container-lowest border-success text-success'
                            : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant'
                        }`}
                      >
                        {alert.active ? 'Active' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteBreakingAlert(alert.id)}
                        className="p-1.5 rounded hover:bg-light-error-container text-light-error"
                        aria-label="Delete breaking alert"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* VIEW 5: HOMEPAGE LAYOUT MANAGER */}
          {activeView === 'layout' && (
            <section className="flex flex-col gap-5">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Homepage Layout &amp; Slots
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Assign published stories to Hero Lead, Hero Side, Top Stories, Trending, and Latest placements.
                </p>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
                {articles
                  .filter((a) => a.status === 'Published')
                  .slice(0, 12)
                  .map((art) => (
                    <div
                      key={art.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span
                          className={`${
                            art.language === 'hi' ? 'font-devanagari' : 'font-title'
                          } text-title-md text-light-on-surface truncate`}
                        >
                          {art.title}
                        </span>
                        <span className="font-mono text-mono-meta text-light-on-surface-variant">
                          {art.category} • By {art.author}
                        </span>
                      </div>
                      <select
                        value={art.placement}
                        onChange={(e) =>
                          void handleUpdatePlacement(art, e.target.value as ArticlePlacement)
                        }
                        aria-label={`Placement for ${art.title}`}
                        className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-meta text-light-on-surface shrink-0"
                      >
                        {ALL_PLACEMENTS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* VIEW 6: CATEGORIES */}
          {activeView === 'categories' && (
            <section className="flex flex-col gap-5">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Editorial Beats &amp; Categories
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Active journalism desks across Maharashtra and National editions.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ALL_CATEGORIES.map((cat) => {
                  const count = articles.filter((a) => a.category === cat).length;
                  return (
                    <div
                      key={cat}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-headline text-headline-sm text-light-on-surface">
                          {cat}
                        </span>
                        <span className="font-mono text-mono-meta text-light-secondary tabular-nums">
                          {count} stories
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCmsSearch(cat);
                          setActiveView('articles');
                        }}
                        className="text-left font-label text-label-sm text-light-on-surface-variant hover:text-light-secondary"
                      >
                        Filter Desk Articles →
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* VIEW 7: MEDIA LIBRARY */}
          {activeView === 'media' && (
            <section className="flex flex-col gap-5">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Newsroom Media Library
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Verified photojournalism frames and 9:16 vertical reel covers ready for publishing.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {MEDIA_LIBRARY_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col"
                  >
                    <div className="aspect-video bg-light-surface-container overflow-hidden">
                      <MediaImage
                        src={item.url}
                        alt={item.label}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5 flex flex-col gap-2">
                      <span className="font-title text-body-md font-semibold text-light-on-surface truncate">
                        {item.label}
                      </span>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-mono-meta text-light-on-surface-variant">
                          {item.aspect}
                        </span>
                        <button
                          type="button"
                          onClick={() => openNewArticleModal(item.url)}
                          className="font-label text-label-sm text-light-secondary hover:underline"
                        >
                          Use in Story
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* VIEW 8: SITE SETTINGS */}
          {activeView === 'settings' && (
            <section className="flex flex-col gap-6 max-w-2xl">
              <div>
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  Site Settings
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Configure global publication branding, desk contact, and reel autoplay preferences.
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void updateSiteSettings(settingsForm);
                }}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4"
              >
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface uppercase">
                    Publication Name
                  </span>
                  <input
                    type="text"
                    value={settingsForm.publicationName}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, publicationName: e.target.value }))
                    }
                    className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface uppercase">
                    Editorial Tagline
                  </span>
                  <textarea
                    rows={2}
                    value={settingsForm.tagline}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, tagline: e.target.value }))
                    }
                    className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface uppercase">
                      Newsroom Desk Email
                    </span>
                    <input
                      type="email"
                      value={settingsForm.deskEmail}
                      onChange={(e) =>
                        setSettingsForm((s) => ({ ...s, deskEmail: e.target.value }))
                      }
                      className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface uppercase">
                      Instagram Handle
                    </span>
                    <input
                      type="text"
                      value={settingsForm.instagramHandle}
                      onChange={(e) =>
                        setSettingsForm((s) => ({ ...s, instagramHandle: e.target.value }))
                      }
                      className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
                    />
                  </label>
                </div>
                <label className="flex items-center gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    checked={settingsForm.autoplayReels}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, autoplayReels: e.target.checked }))
                    }
                    className="rounded border-light-outline-variant text-light-secondary focus:ring-light-secondary"
                  />
                  <span className="font-body text-body-md text-light-on-surface">
                    Enable Autoplay in Video Reels Player by default
                  </span>
                </label>
                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                  >
                    Save Settings
                  </button>
                </div>
              </form>
            </section>
          )}
        </main>
      </div>

      {/* ARTICLE COMPOSER / EDITOR MODAL */}
      {articleModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-composer-title"
          className="fixed inset-0 z-50 bg-light-primary/70 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setArticleModalOpen(false)}
        >
          <form
            onSubmit={handleSaveArticleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2
                id="article-composer-title"
                className="font-headline text-headline-md text-light-on-surface"
              >
                {editingArticleId ? 'Edit News Article' : 'Publish New Article'}
              </h2>
              <button
                type="button"
                onClick={() => setArticleModalOpen(false)}
                aria-label="Close composer"
                className="p-1.5 rounded hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface uppercase">
                Headline (English / हिन्दी)
              </span>
              <input
                type="text"
                required
                value={artTitle}
                onChange={(e) => setArtTitle(e.target.value)}
                placeholder="Enter breaking or feature headline..."
                className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface outline-none focus:border-light-primary"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface uppercase">
                  Category
                </span>
                <select
                  value={artCategory}
                  onChange={(e) => setArtCategory(e.target.value as CategoryBeat)}
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface uppercase">
                  Placement
                </span>
                <select
                  value={artPlacement}
                  onChange={(e) => setArtPlacement(e.target.value as ArticlePlacement)}
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
                >
                  {ALL_PLACEMENTS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface uppercase">
                  Status
                </span>
                <select
                  value={artStatus}
                  onChange={(e) => setArtStatus(e.target.value as ArticleStatus)}
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
                >
                  <option value="Published">Published</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Draft">Draft</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface uppercase">
                  Reporter / Byline
                </span>
                <input
                  type="text"
                  value={artAuthor}
                  onChange={(e) => setArtAuthor(e.target.value)}
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface uppercase">
                  Cover Photo
                </span>
                <select
                  value={artImageUrl}
                  onChange={(e) => setArtImageUrl(e.target.value)}
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
                >
                  {MEDIA_LIBRARY_ITEMS.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface uppercase">
                Deck / Summary Excerpt
              </span>
              <textarea
                rows={2}
                value={artExcerpt}
                onChange={(e) => setArtExcerpt(e.target.value)}
                placeholder="Two-sentence summary shown on homepage cards..."
                className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface uppercase">
                Full Report Body
              </span>
              <textarea
                rows={5}
                value={artBody}
                onChange={(e) => setArtBody(e.target.value)}
                placeholder="Write the full editorial dispatch..."
                className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md"
              />
            </label>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setArticleModalOpen(false)}
                className="px-4 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg text-light-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-secondary-container transition-colors"
              >
                {editingArticleId ? 'Save Changes' : 'Save Article'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
