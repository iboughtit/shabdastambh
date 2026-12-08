import React, { useEffect, useMemo, useState } from 'react';
import { useNews } from '../context/NewsContext';
import {
  ALL_CATEGORIES,
  Article,
  CategoryBeat,
  ViewMode,
} from '../types';
import { MediaImage } from './MediaImage';

interface PublicHomepageProps {
  onNavigate: (view: ViewMode, options?: { reelId?: string }) => void;
  onOpenArticle: (article: Article) => void;
}

export const PublicHomepage: React.FC<PublicHomepageProps> = ({
  onNavigate,
  onOpenArticle,
}) => {
  const {
    articles,
    reels,
    breakingAlerts,
    settings,
    subscribeNewsletter,
    showToast,
  } = useNews();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langFilter, setLangFilter] = useState<'all' | 'en' | 'hi'>('all');
  const [breakingIdx, setBreakingIdx] = useState(0);
  const [showAllLatest, setShowAllLatest] = useState(false);
  const [selectedBeat, setSelectedBeat] = useState<CategoryBeat>('National');
  const [activeNav, setActiveNav] = useState<string>('Home');

  // Video bulletin state
  const studioBulletins = useMemo(
    () => reels.filter((r) => r.status === 'Published' && r.format !== '9:16 Vertical Reel'),
    [reels]
  );
  const verticalReels = useMemo(
    () => reels.filter((r) => r.status === 'Published' && r.format === '9:16 Vertical Reel'),
    [reels]
  );

  const [activeVideoId, setActiveVideoId] = useState<string>('');
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(14);
  const [videoMuted, setVideoMuted] = useState(false);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const publishedArticles = useMemo(() => {
    return articles.filter((a) => {
      if (a.status !== 'Published') return false;
      if (langFilter !== 'all' && a.language !== langFilter) return false;
      return true;
    });
  }, [articles, langFilter]);

  const activeBreaking = useMemo(
    () => breakingAlerts.filter((b) => b.active),
    [breakingAlerts]
  );

  const safeBreakingIdx =
    activeBreaking.length > 0 ? breakingIdx % activeBreaking.length : 0;
  const currentBreaking = activeBreaking[safeBreakingIdx];

  // Auto-advance breaking ticker every 9s
  useEffect(() => {
    if (activeBreaking.length <= 1) return;
    const timer = window.setInterval(() => {
      setBreakingIdx((prev) => (prev + 1) % activeBreaking.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [activeBreaking.length]);

  // Simulate video playback progress when playing
  useEffect(() => {
    if (!isVideoPlaying) return;
    const timer = window.setInterval(() => {
      setVideoProgress((prev) => (prev >= 100 ? 0 : prev + 1.2));
    }, 300);
    return () => window.clearInterval(timer);
  }, [isVideoPlaying]);

  const activeVideo = useMemo(() => {
    const found = studioBulletins.find((v) => v.id === activeVideoId);
    return found || studioBulletins[0] || reels[0];
  }, [studioBulletins, activeVideoId, reels]);

  const playlistVideos = useMemo(() => {
    return studioBulletins.filter((v) => v.id !== activeVideo?.id).slice(0, 3);
  }, [studioBulletins, activeVideo]);

  // Editorial placement buckets
  const heroLead = useMemo(
    () =>
      publishedArticles.find((a) => a.placement === 'Hero Lead') ||
      publishedArticles[0],
    [publishedArticles]
  );

  const heroSides = useMemo(
    () =>
      publishedArticles
        .filter((a) => a.id !== heroLead?.id && a.placement === 'Hero Side')
        .slice(0, 3),
    [publishedArticles, heroLead]
  );

  const topStories = useMemo(
    () =>
      publishedArticles
        .filter((a) => a.placement === 'Top Stories')
        .slice(0, 2),
    [publishedArticles]
  );

  const trendingStories = useMemo(
    () =>
      publishedArticles
        .filter((a) => a.placement === 'Trending')
        .slice(0, 4),
    [publishedArticles]
  );

  const latestStories = useMemo(
    () => publishedArticles.filter((a) => a.placement === 'Latest'),
    [publishedArticles]
  );

  const beatStories = useMemo(() => {
    const exact = publishedArticles.filter((a) => a.category === selectedBeat);
    if (exact.length >= 3) return exact.slice(0, 3);
    const pad = publishedArticles.filter(
      (a) => a.category !== selectedBeat && !exact.some((e) => e.id === a.id)
    );
    return [...exact, ...pad].slice(0, 3);
  }, [publishedArticles, selectedBeat]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return articles
      .filter(
        (a) =>
          a.status === 'Published' &&
          (a.title.toLowerCase().includes(q) ||
            a.excerpt.toLowerCase().includes(q) ||
            a.category.toLowerCase().includes(q) ||
            a.author.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [articles, searchQuery]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavClick = (label: string, beat?: CategoryBeat) => {
    setActiveNav(label);
    setMobileMenuOpen(false);
    if (label === 'Videos') {
      onNavigate('reels');
      return;
    }
    if (label === 'Home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (label === 'Latest News' || label === 'Latest') {
      scrollToSection('latest-news');
      return;
    }
    if (beat) {
      setSelectedBeat(beat);
      scrollToSection('categories');
    }
  };

  const handleOpenBreakingArticle = () => {
    if (!currentBreaking) return;
    const found =
      articles.find((a) => a.id === currentBreaking.linkedArticleId) || heroLead;
    if (found) onOpenArticle(found);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await subscribeNewsletter(newsletterEmail);
    if (ok) {
      setNewsletterDone(true);
      setNewsletterEmail('');
    }
  };

  const navItems: { label: string; beat?: CategoryBeat }[] = [
    { label: 'Home' },
    { label: 'Latest News' },
    { label: 'National', beat: 'National' },
    { label: 'Politics', beat: 'Politics' },
    { label: 'Maharashtra', beat: 'Maharashtra' },
    { label: 'Local', beat: 'Local News' },
    { label: 'Business', beat: 'Business' },
    { label: 'Entertainment', beat: 'Entertainment' },
    { label: 'Sports', beat: 'Sports' },
    { label: 'Tech', beat: 'Technology' },
    { label: 'Videos' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Utility Bar (Desktop & Tablet) */}
      <div className="hidden md:block bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-mono text-mono-meta text-light-on-surface-variant tabular-nums">
              TUESDAY, 08 DEC 2026 • MUMBAI &amp; NEW DELHI
            </span>
            <span className="text-light-outline-variant" aria-hidden="true">
              |
            </span>
            <div className="flex items-center gap-1.5 font-label text-label-sm">
              <button
                type="button"
                onClick={() => setLangFilter(langFilter === 'en' ? 'all' : 'en')}
                className={`transition-colors duration-state-change ${
                  langFilter === 'en'
                    ? 'text-light-secondary underline'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                EN
              </button>
              <span className="text-light-outline-variant">/</span>
              <button
                type="button"
                onClick={() => setLangFilter(langFilter === 'hi' ? 'all' : 'hi')}
                className={`font-devanagari transition-colors duration-state-change ${
                  langFilter === 'hi'
                    ? 'text-light-secondary underline'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                हिन्दी
              </button>
              {langFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setLangFilter('all')}
                  className="ml-1 text-light-on-surface-variant hover:text-light-on-surface underline"
                >
                  All
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="#social-section"
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
            >
              {settings.instagramHandle}
            </a>
            <button
              type="button"
              onClick={() => scrollToSection('newsletter')}
              className="font-label text-label-sm text-light-secondary hover:text-light-secondary-container transition-colors duration-state-change"
            >
              Subscribe
            </button>
            <span className="text-light-outline-variant" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => onNavigate('cms')}
              className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface hover:text-light-secondary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                dashboard
              </span>
              <span>Admin CMS</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-3 lg:py-4 flex items-center justify-between gap-4 lg:gap-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNavClick('Home')}
            className="flex items-center gap-2.5 lg:gap-3 shrink-0 text-left"
          >
            <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-sm bg-light-secondary flex items-center justify-center text-light-on-secondary font-headline text-headline-sm">
              श
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface tracking-tight leading-none">
                SHABD<span className="text-light-secondary">astambh</span>
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider lg:tracking-widest mt-0.5">
                News <span className="hidden sm:inline">• <span className="font-devanagari">शब्दस्तंभ</span></span>
              </span>
            </div>
          </button>

          {/* Desktop Primary Navigation */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-4 xl:gap-5 flex-wrap">
            {navItems.map((item) => {
              const isActive = activeNav === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.label, item.beat)}
                  className={`font-label text-label-lg pb-1 whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                    isActive
                      ? 'text-light-secondary border-b-2 border-light-secondary'
                      : 'text-light-on-surface hover:text-light-secondary'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Search & Menu Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search news"
              aria-expanded={searchOpen}
              className="inline-flex items-center justify-center w-9 h-9 lg:w-10 lg:h-10 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                search
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Scrollable Category Strip */}
        <nav
          aria-label="Mobile Categories"
          className="lg:hidden px-gutter-md py-2 border-t border-light-outline-variant flex items-center gap-3.5 overflow-x-auto no-scrollbar bg-light-surface-container-low"
        >
          {[
            { label: 'Home' },
            { label: 'Latest' },
            { label: 'National', beat: 'National' as CategoryBeat },
            { label: 'Maharashtra', beat: 'Maharashtra' as CategoryBeat },
            { label: 'Politics', beat: 'Politics' as CategoryBeat },
            { label: 'Business', beat: 'Business' as CategoryBeat },
            { label: 'Videos' },
          ].map((item) => {
            const isActive =
              activeNav === item.label ||
              (item.label === 'Latest' && activeNav === 'Latest News');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.label, item.beat)}
                className={`shrink-0 font-label text-label-sm pb-0.5 whitespace-nowrap ${
                  isActive
                    ? 'text-light-secondary border-b-2 border-light-secondary'
                    : 'text-light-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onNavigate('cms')}
            className="shrink-0 font-label text-label-sm text-light-on-surface-variant pb-0.5 whitespace-nowrap"
          >
            Admin CMS
          </button>
        </nav>

        {/* Mobile Slide-down Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-4 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.label, item.beat)}
                  className="text-left px-3 py-2 rounded bg-light-surface-container-low font-label text-label-lg text-light-on-surface hover:text-light-secondary"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLangFilter('all')}
                  className={`px-2.5 py-1 rounded text-label-sm font-label ${
                    langFilter === 'all'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setLangFilter('en')}
                  className={`px-2.5 py-1 rounded text-label-sm font-label ${
                    langFilter === 'en'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLangFilter('hi')}
                  className={`px-2.5 py-1 rounded text-label-sm font-devanagari ${
                    langFilter === 'hi'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('cms');
                }}
                className="px-3.5 py-1.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-sm"
              >
                Open Admin CMS
              </button>
            </div>
          </div>
        )}

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-light-outline-variant bg-light-surface-container-low">
            <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-3 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="relative flex-1 flex items-center">
                  <span
                    className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    placeholder="Search articles in English or हिन्दी..."
                    className="w-full pl-10 pr-4 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchOpen(false);
                  }}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg shrink-0"
                >
                  Close
                </button>
              </div>

              {searchQuery.trim().length > 0 && (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded divide-y divide-light-outline-variant">
                  {searchResults.length === 0 ? (
                    <p className="p-4 font-body text-body-md text-light-on-surface-variant">
                      No matching stories found for &ldquo;{searchQuery}&rdquo;.
                    </p>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => {
                          onOpenArticle(res);
                          setSearchOpen(false);
                        }}
                        className="w-full text-left p-3.5 hover:bg-light-surface-container-low flex items-center justify-between gap-4 transition-colors"
                      >
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-label text-label-sm text-light-secondary uppercase">
                            {res.category} • {res.author}
                          </span>
                          <span
                            className={`${
                              res.language === 'hi' ? 'font-devanagari' : 'font-headline'
                            } text-title-md text-light-on-surface truncate`}
                          >
                            {res.title}
                          </span>
                        </div>
                        <span className="font-mono text-mono-meta text-light-on-surface-variant shrink-0">
                          {res.publishedLabel}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Breaking News Bar */}
      {currentBreaking && (
        <div className="bg-light-primary text-light-on-primary border-b border-light-primary-container">
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-2.5 flex items-center justify-between gap-3 lg:gap-4">
            <div className="flex items-center gap-2.5 lg:gap-3 min-w-0">
              <span
                role="status"
                className="shrink-0 inline-flex items-center gap-1.5 px-2 lg:px-2.5 py-0.5 lg:py-1 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase tracking-wider"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-light-on-secondary" aria-hidden="true" />
                <span className="hidden sm:inline">Breaking News</span>
                <span className="sm:hidden">Live</span>
              </span>
              <button
                type="button"
                onClick={handleOpenBreakingArticle}
                className={`text-left text-body-md text-light-on-primary hover:underline truncate ${
                  currentBreaking.language === 'hi' ? 'font-devanagari' : 'font-body'
                }`}
              >
                {currentBreaking.headline}
              </button>
            </div>
            {activeBreaking.length > 1 && (
              <div className="hidden sm:flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setBreakingIdx(
                      (prev) => (prev - 1 + activeBreaking.length) % activeBreaking.length
                    )
                  }
                  aria-label="Previous breaking headline"
                  className="p-1 rounded hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBreakingIdx((prev) => (prev + 1) % activeBreaking.length)
                  }
                  aria-label="Next breaking headline"
                  className="p-1 rounded hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Editorial Content */}
      <main id="top" className="flex-1">
        {/* Section 1: Hero News Section */}
        <section
          id="hero-story"
          className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg pt-4 lg:pt-8 pb-8 lg:pb-section border-b border-light-outline-variant"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-gutter-lg items-stretch">
            {/* Lead Featured Story (8 cols) */}
            {heroLead && (
              <article className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpenArticle(heroLead)}
                  className="block aspect-video w-full overflow-hidden bg-light-surface-container text-left"
                >
                  <MediaImage
                    src={heroLead.imageUrl}
                    alt={heroLead.title}
                    className="w-full h-full object-cover hover:scale-[1.01] transition-transform duration-surface-enter"
                  />
                </button>
                <div className="p-4 lg:p-6 flex flex-col gap-3 flex-1 justify-between">
                  <div className="flex flex-col gap-2.5 lg:gap-3">
                    <div className="flex items-center justify-between lg:justify-start gap-3">
                      <span className="inline-flex items-center lg:px-2.5 lg:py-1 lg:rounded-sm lg:bg-light-secondary lg:text-light-on-secondary text-light-secondary font-label text-label-sm uppercase tracking-wider">
                        {heroLead.category}
                      </span>
                      <span className="font-mono text-mono-meta text-light-on-surface-variant tabular-nums">
                        {heroLead.publishedLabel} • {heroLead.readTime}
                      </span>
                    </div>
                    <h1
                      className={`${
                        heroLead.language === 'hi'
                          ? 'font-devanagari text-display-lg-mobile lg:text-headline-lg'
                          : 'font-display text-display-lg-mobile lg:text-display-lg'
                      } text-light-on-surface text-balance`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenArticle(heroLead)}
                        className="text-left hover:text-light-secondary transition-colors duration-state-change"
                      >
                        {heroLead.title}
                      </button>
                    </h1>
                    <p
                      className={`${
                        heroLead.language === 'hi'
                          ? 'font-devanagari text-devanagari-body'
                          : 'font-body text-body-md lg:text-body-lg'
                      } text-light-on-surface-variant text-pretty`}
                    >
                      {heroLead.excerpt}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <span className="font-label text-label-lg text-light-on-surface">
                      By {heroLead.author}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenArticle(heroLead)}
                      className="font-label text-label-sm text-light-secondary uppercase tracking-wider hover:underline"
                    >
                      Read Full Report →
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* 3 Supporting Hero Cards (4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-3 lg:gap-gutter-md justify-between">
              {heroSides.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => onOpenArticle(story)}
                  className="group text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 lg:p-4 flex gap-3 lg:gap-4 items-start hover:bg-light-surface-container-low transition-colors duration-state-change flex-1"
                >
                  <MediaImage
                    src={story.imageUrl}
                    alt={story.title}
                    className="w-20 h-20 lg:w-24 lg:h-24 rounded object-cover shrink-0"
                  />
                  <div className="flex flex-col gap-1 lg:gap-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-label text-label-sm text-light-secondary uppercase">
                        {story.category}
                      </span>
                      <span className="font-mono text-mono-meta text-light-on-surface-variant tabular-nums">
                        {story.publishedLabel}
                      </span>
                    </div>
                    <h2
                      className={`${
                        story.language === 'hi'
                          ? 'font-devanagari text-title-md lg:text-headline-sm'
                          : 'font-headline text-title-md lg:text-headline-sm'
                      } text-light-on-surface group-hover:text-light-secondary transition-colors duration-state-change text-balance`}
                    >
                      {story.title}
                    </h2>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Top Stories & Trending News */}
        <section className="bg-light-surface-container-low border-b border-light-outline-variant py-8 lg:py-section">
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-gutter-xl">
            {/* Top Stories (8 cols) */}
            <div className="lg:col-span-8 flex flex-col gap-5 lg:gap-6">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Top Stories
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                  Editor&apos;s Selection
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md lg:gap-gutter-lg items-stretch">
                {topStories.map((story) => (
                  <article
                    key={story.id}
                    onClick={() => onOpenArticle(story)}
                    className="group cursor-pointer bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col h-full hover:border-light-outline transition-colors"
                  >
                    <div className="aspect-video w-full overflow-hidden bg-light-surface-container">
                      <MediaImage
                        src={story.imageUrl}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-surface-enter"
                      />
                    </div>
                    <div className="p-4 lg:p-5 flex flex-col gap-2 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-light-secondary uppercase tracking-wider font-label text-label-sm">
                          {story.category}
                        </span>
                        <span className="font-mono text-mono-meta text-light-on-surface-variant tabular-nums">
                          {story.publishedLabel}
                        </span>
                      </div>
                      <h3
                        className={`${
                          story.language === 'hi' ? 'font-devanagari' : 'font-headline'
                        } text-headline-sm text-light-on-surface group-hover:text-light-secondary transition-colors text-balance`}
                      >
                        {story.title}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        {story.excerpt}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Trending News Sidebar (4 cols) */}
            <aside className="lg:col-span-4 flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Trending Now
                </h2>
                <span
                  className="material-symbols-outlined text-[20px] text-light-secondary"
                  aria-hidden="true"
                >
                  trending_up
                </span>
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md divide-y divide-light-outline-variant">
                {trendingStories.map((story, idx) => (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => onOpenArticle(story)}
                    className="w-full text-left p-4 flex items-start gap-3 hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <span className="font-headline text-headline-md text-light-secondary tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                        {story.category}
                      </span>
                      <p
                        className={`${
                          story.language === 'hi' ? 'font-devanagari' : 'font-title'
                        } text-title-md text-light-on-surface text-balance`}
                      >
                        {story.title}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </section>

        {/* Section 3: Latest News Grid with Load More */}
        <section
          id="latest-news"
          className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-8 lg:py-section border-b border-light-outline-variant"
        >
          <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant pb-3 mb-6">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Latest News
            </h2>
            <span className="font-mono text-mono-meta text-light-on-surface-variant tabular-nums shrink-0">
              UPDATED 10 MINS AGO
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-gutter-lg items-stretch">
            {(showAllLatest ? latestStories : latestStories.slice(0, 3)).map((story) => (
              <article
                key={story.id}
                onClick={() => onOpenArticle(story)}
                className="group cursor-pointer bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 lg:p-5 flex flex-col justify-between gap-3 hover:border-light-outline transition-colors"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-light-secondary uppercase">
                      {story.category}
                    </span>
                    <span className="font-mono text-mono-meta text-light-on-surface-variant tabular-nums">
                      {story.publishedLabel}
                    </span>
                  </div>
                  <h3
                    className={`${
                      story.language === 'hi' ? 'font-devanagari' : 'font-headline'
                    } text-headline-sm text-light-on-surface group-hover:text-light-secondary transition-colors text-balance`}
                  >
                    {story.title}
                  </h3>
                  {story.excerpt && (
                    <p
                      className={`${
                        story.language === 'hi'
                          ? 'font-devanagari text-devanagari-body'
                          : 'font-body text-body-md'
                      } text-light-on-surface-variant`}
                    >
                      {story.excerpt}
                    </p>
                  )}
                </div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  By {story.author}
                </span>
              </article>
            ))}
          </div>

          {latestStories.length > 3 && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                disabled={showAllLatest}
                onClick={() => setShowAllLatest(true)}
                className={`inline-flex items-center justify-center px-6 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ${
                  showAllLatest
                    ? 'opacity-60 cursor-not-allowed'
                    : 'hover:bg-light-primary-container'
                }`}
              >
                {showAllLatest ? 'All Latest Stories Loaded' : 'Load More Stories'}
              </button>
            </div>
          )}
        </section>

        {/* Section 4: Category Sections (Interactive Tabs across all 8 beats) */}
        <section
          id="categories"
          className="bg-light-surface-container-low border-b border-light-outline-variant py-8 lg:py-section"
        >
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-light-outline-variant pb-4 mb-6">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Explore by Beat
              </h2>
              <div
                className="flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label="News Categories"
              >
                {ALL_CATEGORIES.map((beat) => {
                  const active = selectedBeat === beat;
                  return (
                    <button
                      key={beat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedBeat(beat)}
                      className={`px-3.5 py-1.5 rounded-full font-label text-label-sm whitespace-nowrap transition-colors duration-state-change ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                      }`}
                    >
                      {beat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
              {beatStories.map((story) => (
                <article
                  key={story.id}
                  onClick={() => onOpenArticle(story)}
                  className="group cursor-pointer bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col hover:border-light-outline transition-colors"
                >
                  <div className="aspect-video w-full overflow-hidden bg-light-surface-container">
                    <MediaImage
                      src={story.imageUrl}
                      alt={story.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-surface-enter"
                    />
                  </div>
                  <div className="p-4 flex flex-col gap-2">
                    <span className="font-label text-label-sm text-light-secondary uppercase">
                      {story.category}
                    </span>
                    <h3
                      className={`${
                        story.language === 'hi' ? 'font-devanagari' : 'font-headline'
                      } text-headline-sm text-light-on-surface group-hover:text-light-secondary transition-colors text-balance`}
                    >
                      {story.title}
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5: SHABDastambh Video News & 9:16 Reels */}
        <section
          id="video-news"
          className="bg-light-primary text-light-on-primary py-8 lg:py-section"
        >
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg">
            <div className="flex items-center justify-between gap-4 border-b border-light-primary-container pb-4 mb-6">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-light-secondary shrink-0"
                  aria-hidden="true"
                />
                <h2 className="font-headline text-headline-md text-light-on-primary">
                  SHABDastambh Video News
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reels')}
                className="font-label text-label-lg text-light-on-primary hover:underline shrink-0"
              >
                All Videos →
              </button>
            </div>

            {activeVideo && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
                {/* Featured Embedded Video Player (7 cols) */}
                <div
                  id="video-player"
                  className="lg:col-span-7 bg-light-primary-container rounded-md overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-video w-full bg-light-on-surface overflow-hidden">
                    <MediaImage
                      src={activeVideo.posterUrl}
                      alt={activeVideo.title}
                      className={`w-full h-full object-cover transition-transform duration-500 ${
                        isVideoPlaying ? 'scale-105 opacity-95' : 'opacity-90'
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />

                    {/* Center Play / Pause Button */}
                    <button
                      type="button"
                      onClick={() => setIsVideoPlaying((p) => !p)}
                      aria-label={isVideoPlaying ? 'Pause news bulletin' : 'Play featured news bulletin'}
                      className="absolute inset-0 m-auto w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center hover:bg-light-secondary-container transition-colors duration-state-change"
                    >
                      <span
                        className="material-symbols-outlined material-symbols-filled text-[28px] lg:text-[32px]"
                        aria-hidden="true"
                      >
                        {isVideoPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </button>

                    {/* Studio Playback Bar */}
                    <div className="absolute bottom-0 inset-x-0 px-4 py-3 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setVideoMuted((m) => !m)}
                        aria-label="Toggle mute"
                        className="w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center shrink-0"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {videoMuted ? 'volume_off' : 'volume_up'}
                        </span>
                      </button>
                      <div className="flex-1 h-1.5 rounded-full bg-white/25 overflow-hidden">
                        <div
                          className="h-full bg-light-secondary transition-all duration-300"
                          style={{ width: `${videoProgress}%` }}
                        />
                      </div>
                      <span className="font-mono text-mono-meta text-white tabular-nums shrink-0">
                        {activeVideo.duration}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 lg:p-5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase">
                          {activeVideo.category}
                        </span>
                        <span className="font-mono text-mono-meta text-light-on-primary-container tabular-nums">
                          {activeVideo.duration} • HD
                        </span>
                      </div>
                      <span className="font-mono text-mono-meta text-light-on-primary-container">
                        By {activeVideo.reporter}
                      </span>
                    </div>
                    <h3 className="font-headline text-headline-sm lg:text-headline-md text-light-on-primary text-balance">
                      {activeVideo.title}
                    </h3>
                  </div>
                </div>

                {/* Video Playlist Cards (5 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-3 lg:gap-4 justify-between">
                  {playlistVideos.map((vid) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => {
                        setActiveVideoId(vid.id);
                        setIsVideoPlaying(true);
                        setVideoProgress(5);
                      }}
                      className="text-left bg-light-primary-container rounded-md p-3.5 lg:p-4 flex gap-3.5 lg:gap-4 items-center hover:bg-light-on-surface transition-colors duration-state-change"
                    >
                      <div className="relative w-32 lg:w-36 aspect-video rounded overflow-hidden shrink-0">
                        <MediaImage
                          src={vid.posterUrl}
                          alt={vid.title}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className="material-symbols-outlined material-symbols-filled text-[20px] text-light-on-primary absolute inset-0 m-auto w-8 h-8 rounded-full bg-light-secondary flex items-center justify-center"
                          aria-hidden="true"
                        >
                          play_arrow
                        </span>
                      </div>
                      <div className="flex flex-col gap-1.5 min-w-0">
                        <span className="inline-flex items-center w-fit px-2 py-0.5 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase">
                          {vid.category}
                        </span>
                        <p className="font-title text-body-md lg:text-title-md text-light-on-primary text-balance line-clamp-2">
                          {vid.title}
                        </p>
                        <span className="font-mono text-mono-meta text-light-on-primary-container tabular-nums">
                          {vid.duration}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Vertical 9:16 News Reels Strip */}
            <div className="mt-8 pt-6 border-t border-light-primary-container">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-[20px] text-light-secondary"
                    aria-hidden="true"
                  >
                    bolt
                  </span>
                  <h3 className="font-title text-title-md text-light-on-primary">
                    SHABDastambh News Reels (60s)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('reels')}
                  className="font-label text-label-sm text-light-on-primary-container hover:text-light-on-primary uppercase tracking-wider"
                >
                  Open Reel Player →
                </button>
              </div>

              {/* Mobile 3-col Vertical Poster Grid (faithful to Mobile Stitch HTML) */}
              <div className="grid grid-cols-3 gap-2.5 sm:hidden">
                {verticalReels.slice(0, 3).map((reel) => (
                  <button
                    key={reel.id}
                    type="button"
                    onClick={() => onNavigate('reels', { reelId: reel.id })}
                    className="relative aspect-[9/16] rounded overflow-hidden bg-light-primary-container"
                  >
                    <MediaImage
                      src={reel.posterUrl}
                      alt={reel.title}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className="material-symbols-outlined material-symbols-filled text-[20px] text-light-on-primary absolute inset-0 m-auto w-8 h-8 rounded-full bg-light-secondary flex items-center justify-center"
                      aria-hidden="true"
                    >
                      play_arrow
                    </span>
                  </button>
                ))}
              </div>

              {/* Desktop / Tablet Horizontal Reel Cards (faithful to Desktop Stitch HTML) */}
              <div className="hidden sm:grid sm:grid-cols-3 gap-gutter-lg">
                {verticalReels.slice(0, 3).map((reel) => (
                  <button
                    key={reel.id}
                    type="button"
                    onClick={() => onNavigate('reels', { reelId: reel.id })}
                    className="group text-left bg-light-primary-container rounded-md overflow-hidden flex items-center gap-4 p-3 hover:bg-light-on-surface transition-colors duration-state-change"
                  >
                    <div className="relative w-20 aspect-[9/16] rounded overflow-hidden shrink-0">
                      <MediaImage
                        src={reel.posterUrl}
                        alt={reel.title}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className="material-symbols-outlined material-symbols-filled text-[18px] text-light-on-primary absolute inset-0 m-auto w-7 h-7 rounded-full bg-light-secondary flex items-center justify-center"
                        aria-hidden="true"
                      >
                        play_arrow
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="inline-flex items-center w-fit px-2 py-0.5 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase">
                        Reel • {reel.duration}
                      </span>
                      <p
                        className={`${
                          reel.language === 'hi' ? 'font-devanagari' : 'font-title'
                        } text-title-md text-light-on-primary text-balance line-clamp-3`}
                      >
                        {reel.title}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Newsletter & Social Section */}
        <section
          id="social-section"
          className="bg-light-surface-container-low border-b border-light-outline-variant py-10 lg:py-section"
        >
          <div
            id="newsletter"
            className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-gutter-xl items-center"
          >
            <div className="lg:col-span-6 flex flex-col gap-2">
              <span className="font-label text-label-sm text-light-secondary uppercase tracking-wider">
                Morning Briefing
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Get verified Maharashtra &amp; National headlines at 7 AM
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Follow {settings.publicationName} on Instagram, YouTube, and WhatsApp for real-time bulletins.
              </p>
            </div>
            <div className="lg:col-span-6 flex flex-col gap-4">
              {newsletterDone ? (
                <div className="p-4 rounded bg-light-surface-container-lowest border border-success/40 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[20px] text-success">
                      check_circle
                    </span>
                    <span className="font-body text-body-md text-light-on-surface">
                      You&apos;re subscribed to the 7 AM Morning Briefing.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewsletterDone(false)}
                    className="font-label text-label-sm text-light-secondary hover:underline"
                  >
                    Add another
                  </button>
                </div>
              ) : (
                <form
                  className="flex flex-col sm:flex-row gap-3"
                  onSubmit={handleNewsletterSubmit}
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Email address for daily briefing"
                    className="flex-1 px-4 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-secondary-container transition-colors duration-state-change shrink-0"
                  >
                    Subscribe Free
                  </button>
                </form>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://www.instagram.com/shabdhastambhnews/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-[16px] text-light-secondary"
                    aria-hidden="true"
                  >
                    photo_camera
                  </span>
                  <span>Instagram</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('reels')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-[16px] text-light-secondary"
                    aria-hidden="true"
                  >
                    smart_display
                  </span>
                  <span>YouTube Channel</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    showToast('SHABDastambh WhatsApp Channel invite link copied', 'success')
                  }
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-[16px] text-success"
                    aria-hidden="true"
                  >
                    chat
                  </span>
                  <span>WhatsApp Channel</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant py-8 lg:py-10">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-6 lg:gap-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 flex flex-col gap-3">
              <span className="font-headline text-headline-md text-light-on-surface">
                SHABD<span className="text-light-secondary">astambh</span> News
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                {settings.tagline}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('cms')}
                className="mt-1 inline-flex items-center gap-2 px-3.5 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors w-fit"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span>Open Newsroom Admin CMS</span>
              </button>
            </div>
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-light-on-surface uppercase">
                  Publication
                </span>
                <button
                  type="button"
                  onClick={() => showToast('SHABDastambh News: Independent Maharashtra & India desk.', 'info')}
                  className="text-left font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  About Us
                </button>
                <a
                  href={`mailto:${settings.deskEmail}`}
                  className="font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  Contact Us
                </a>
                <button
                  type="button"
                  onClick={() => showToast(`Advertising enquiries: ${settings.deskEmail}`, 'info')}
                  className="text-left font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  Advertise With Us
                </button>
              </div>
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-light-on-surface uppercase">
                  Standards
                </span>
                <button
                  type="button"
                  onClick={() => showToast('Two-source verification required for all SHABDastambh dispatches.', 'info')}
                  className="text-left font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  Editorial Policy
                </button>
                <button
                  type="button"
                  onClick={() => showToast('Zero third-party ad tracking. Reader privacy first.', 'info')}
                  className="text-left font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => showToast('SHABDastambh Digital Publishing Terms (2026).', 'info')}
                  className="text-left font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  Terms &amp; Conditions
                </button>
              </div>
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-light-on-surface uppercase">
                  Connect
                </span>
                <a
                  href="https://www.instagram.com/shabdhastambhnews/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  Instagram
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('reels')}
                  className="text-left font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  YouTube &amp; Reels
                </button>
                <button
                  type="button"
                  onClick={() => showToast('WhatsApp Channel: @shabdhastambhnews', 'info')}
                  className="text-left font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface"
                >
                  WhatsApp
                </button>
              </div>
            </div>
          </div>
          <div className="pt-6 border-t border-light-outline-variant flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="font-mono text-mono-meta text-light-on-surface-variant">
              © 2026 {settings.publicationName}. All rights reserved.
            </span>
            <span className="font-mono text-mono-meta text-light-on-surface-variant">
              Newsroom Desk: {settings.deskEmail}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
