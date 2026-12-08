import React, { useEffect, useMemo, useState } from 'react';
import { useNews } from '../context/NewsContext';
import { formatCountShort } from '../data/seedContent';
import { Article, ViewMode } from '../types';
import { MediaImage } from './MediaImage';

interface VideoReelsPlayerProps {
  initialReelId?: string | null;
  onNavigate: (view: ViewMode) => void;
  onOpenArticle: (article: Article) => void;
}

export const VideoReelsPlayer: React.FC<VideoReelsPlayerProps> = ({
  initialReelId,
  onNavigate,
  onOpenArticle,
}) => {
  const {
    reels,
    articles,
    settings,
    likedReelIds,
    savedReelIds,
    toggleReelLike,
    toggleReelSave,
    showToast,
  } = useNews();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [autoplay, setAutoplay] = useState<boolean>(settings.autoplayReels);
  const [progress, setProgress] = useState<number>(0);

  const verticalReels = useMemo(() => {
    const published = reels.filter(
      (r) => r.status === 'Published' && r.format === '9:16 Vertical Reel'
    );
    return published.length > 0
      ? published
      : reels.filter((r) => r.status === 'Published');
  }, [reels]);

  const filterCategories = useMemo(() => {
    const cats = new Set<string>(['All', 'Maharashtra', 'Local News', 'Business']);
    verticalReels.forEach((r) => cats.add(r.category));
    return Array.from(cats);
  }, [verticalReels]);

  const filteredReels = useMemo(() => {
    if (categoryFilter === 'All') return verticalReels;
    const matched = verticalReels.filter((r) => r.category === categoryFilter);
    return matched.length > 0 ? matched : verticalReels;
  }, [verticalReels, categoryFilter]);

  // Select initial reel when navigated from homepage
  useEffect(() => {
    if (!initialReelId) return;
    const foundIdx = filteredReels.findIndex((r) => r.id === initialReelId);
    if (foundIdx >= 0) {
      setCurrentIdx(foundIdx);
      setProgress(0);
    }
  }, [initialReelId, filteredReels]);

  const safeIdx =
    filteredReels.length > 0 ? currentIdx % filteredReels.length : 0;
  const activeReel = filteredReels[safeIdx];

  const goPrev = () => {
    if (filteredReels.length <= 1) return;
    setCurrentIdx(
      (prev) => (prev - 1 + filteredReels.length) % filteredReels.length
    );
    setProgress(0);
  };

  const goNext = () => {
    if (filteredReels.length <= 1) return;
    setCurrentIdx((prev) => (prev + 1) % filteredReels.length);
    setProgress(0);
  };

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Playback progress ticker
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (autoplay && filteredReels.length > 1) {
            setCurrentIdx((idx) => (idx + 1) % filteredReels.length);
          }
          return 0;
        }
        return prev + 2;
      });
    }, 200);
    return () => window.clearInterval(timer);
  }, [playing, autoplay, filteredReels.length]);

  const handleOpenLinkedReport = () => {
    if (!activeReel) return;
    const matched =
      articles.find((a) => a.id === activeReel.linkedArticleId) ||
      articles.find((a) => a.status === 'Published');
    if (matched) onOpenArticle(matched);
  };

  const handleShare = () => {
    if (!activeReel) return;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(
        `${activeReel.title} — SHABDastambh News Reels`
      );
    }
    showToast('Reel share link copied to clipboard', 'success');
  };

  if (!activeReel) {
    return (
      <div className="min-h-screen bg-light-primary text-light-on-primary flex flex-col items-center justify-center p-6 gap-4">
        <p className="font-headline text-headline-md">No reels published yet.</p>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg"
        >
          Back to Homepage
        </button>
      </div>
    );
  }

  const isLiked = likedReelIds.has(activeReel.id);
  const isSaved = savedReelIds.has(activeReel.id);

  return (
    <div className="min-h-screen bg-light-primary text-light-on-primary flex flex-col">
      {/* FULL-BLEED MOBILE REELS EXPERIENCE (< md) matching VideoReelsMobile.html */}
      <div className="md:hidden min-h-screen relative flex flex-col justify-between overflow-hidden">
        <MediaImage
          src={activeReel.posterUrl}
          alt={activeReel.title}
          className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
            playing ? 'scale-105' : 'scale-100'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/80 pointer-events-none" />

        {/* Mobile Top Reel Header */}
        <header className="relative z-10 px-gutter-md pt-3 pb-4 bg-light-primary/85 flex flex-col gap-3">
          <div
            className="grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, filteredReels.length)}, minmax(0, 1fr))`,
            }}
          >
            {filteredReels.map((r, i) => (
              <span
                key={r.id}
                className="h-1 rounded-full bg-light-on-primary-container overflow-hidden"
              >
                <span
                  className="block h-full bg-light-secondary transition-all duration-200"
                  style={{
                    width:
                      i < safeIdx
                        ? '100%'
                        : i === safeIdx
                          ? `${Math.max(playing ? progress : 35, 12)}%`
                          : '0%',
                  }}
                />
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                aria-label="Back to home"
                className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_back
                </span>
              </button>
              <span className="font-title text-title-md text-light-on-primary">
                Reels
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase">
                {activeReel.category}
              </span>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label="Toggle sound"
                className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {muted ? 'volume_off' : 'volume_up'}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Center Play Control */}
        <div className="relative z-10 flex items-center justify-center my-auto">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause reel' : 'Play reel'}
            className={`w-16 h-16 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center transition-opacity ${
              playing ? 'opacity-70' : 'opacity-100'
            }`}
          >
            <span
              className="material-symbols-outlined material-symbols-filled text-[32px]"
              aria-hidden="true"
            >
              {playing ? 'pause' : 'play_arrow'}
            </span>
          </button>
        </div>

        {/* Mobile Bottom Caption & Right Floating Action Stack */}
        <div className="relative z-10 px-gutter-md pb-6 pt-4 bg-light-primary/95 border-t border-light-primary-container flex items-end justify-between gap-3">
          <div className="flex flex-col gap-2 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-label text-label-sm text-light-on-primary">
                {settings.instagramHandle}
              </span>
              <span className="font-mono text-mono-meta text-light-on-primary-container tabular-nums">
                {activeReel.duration}
              </span>
            </div>
            <h1
              className={`${
                activeReel.language === 'hi' ? 'font-devanagari' : 'font-headline'
              } text-headline-sm text-light-on-primary text-balance`}
            >
              {activeReel.title}
            </h1>
            <p className="font-body text-body-md text-light-on-primary-container">
              {activeReel.description}
            </p>
            <button
              type="button"
              onClick={handleOpenLinkedReport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-sm w-fit mt-1"
            >
              Read Full Story →
            </button>
          </div>

          <div className="flex flex-col items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={goNext}
              aria-label="Next reel"
              className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                keyboard_arrow_down
              </span>
            </button>
            <button
              type="button"
              onClick={() => void toggleReelLike(activeReel)}
              aria-label="Like reel"
              className={`flex flex-col items-center gap-0.5 ${
                isLiked ? 'text-light-secondary' : 'text-light-on-primary'
              }`}
            >
              <span className="w-10 h-10 rounded-full bg-light-primary-container flex items-center justify-center">
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    isLiked ? 'material-symbols-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  favorite
                </span>
              </span>
              <span className="font-mono text-mono-meta tabular-nums">
                {formatCountShort(activeReel.likesCount)}
              </span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share reel"
              className="flex flex-col items-center gap-0.5 text-light-on-primary"
            >
              <span className="w-10 h-10 rounded-full bg-light-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  share
                </span>
              </span>
              <span className="font-mono text-mono-meta">Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* DESKTOP / TABLET REELS WORKSPACE (>= md) matching VideoReelsDesktop.html */}
      <div className="hidden md:flex flex-col min-h-screen">
        {/* Shared Header Shell (Videos active) */}
        <header className="sticky top-0 z-40 bg-light-surface-container-lowest text-light-on-surface border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-gutter-lg py-4 flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 shrink-0 text-left"
            >
              <div className="w-9 h-9 rounded-sm bg-light-secondary flex items-center justify-center text-light-on-secondary font-headline text-headline-sm">
                श
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-light-on-surface tracking-tight leading-none">
                  SHABD<span className="text-light-secondary">astambh</span>
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-widest mt-0.5">
                  News • <span className="font-devanagari">शब्दस्तंभ</span>
                </span>
              </div>
            </button>

            <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-5 flex-wrap">
              {[
                'Home',
                'Latest News',
                'National',
                'Politics',
                'Maharashtra',
                'Local',
                'Business',
                'Entertainment',
                'Sports',
                'Tech',
              ].map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="font-label text-label-lg text-light-on-surface hover:text-light-secondary transition-colors duration-state-change pb-1 whitespace-nowrap"
                >
                  {label}
                </button>
              ))}
              <span className="font-label text-label-lg text-light-secondary border-b-2 border-light-secondary pb-1 whitespace-nowrap">
                Videos
              </span>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('cms')}
                aria-label="Open Admin CMS"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  dashboard
                </span>
                <span>CMS</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                aria-label="Back to Homepage"
                className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  home
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Reel Player Workspace */}
        <main
          id="reel-stage"
          className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-8 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
        >
          {/* Left/Center: Reel Stage + Vertical Action Rail (7 cols) */}
          <section className="lg:col-span-7 flex flex-col items-center gap-5">
            {/* Category Filter Strip */}
            <div className="w-full flex items-center justify-between gap-2 pb-3 border-b border-light-primary-container">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-light-on-secondary" aria-hidden="true" />
                  <span>News Reels</span>
                </span>
                {filterCategories.slice(0, 5).map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategoryFilter(cat);
                        setCurrentIdx(0);
                        setProgress(0);
                      }}
                      className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change ${
                        active
                          ? 'bg-light-primary-container text-light-on-primary'
                          : 'bg-light-primary text-light-on-primary-container border border-light-primary-container hover:text-light-on-primary'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-mono-meta text-light-on-primary-container tabular-nums shrink-0">
                {safeIdx + 1} / {filteredReels.length}
              </span>
            </div>

            {/* 9:16 Reel Frame + Side Controls */}
            <div className="flex items-end justify-center gap-4 w-full">
              {/* Vertical 9:16 Player */}
              <div className="relative w-full max-w-[360px] aspect-[9/16] rounded-md overflow-hidden bg-light-primary-container border border-light-primary-container flex flex-col justify-between">
                <MediaImage
                  src={activeReel.posterUrl}
                  alt={activeReel.title}
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
                    playing ? 'scale-105' : 'scale-100'
                  }`}
                />

                {/* Top Progress & Mute Controls */}
                <div className="relative z-10 p-3 flex flex-col gap-2.5 bg-light-primary/80">
                  <div
                    className="grid gap-1"
                    style={{
                      gridTemplateColumns: `repeat(${Math.max(1, filteredReels.length)}, minmax(0, 1fr))`,
                    }}
                  >
                    {filteredReels.map((r, i) => (
                      <span
                        key={r.id}
                        className="h-1 rounded-full bg-light-on-primary-container overflow-hidden"
                      >
                        <span
                          className="block h-full bg-light-secondary transition-all duration-200"
                          style={{
                            width:
                              i < safeIdx
                                ? '100%'
                                : i === safeIdx
                                  ? `${Math.max(playing ? progress : 45, 10)}%`
                                  : '0%',
                          }}
                        />
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase">
                      {activeReel.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label="Toggle audio"
                      className="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center hover:bg-light-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {muted ? 'volume_off' : 'volume_up'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Center Play/Pause Button */}
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause reel' : 'Play reel'}
                  className={`relative z-10 m-auto w-14 h-14 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center hover:bg-light-secondary-container transition-all duration-state-change ${
                    playing ? 'opacity-75 hover:opacity-100' : 'opacity-100'
                  }`}
                >
                  <span
                    className="material-symbols-outlined material-symbols-filled text-[28px]"
                    aria-hidden="true"
                  >
                    {playing ? 'pause' : 'play_arrow'}
                  </span>
                </button>

                {/* Bottom Editorial Caption Bar */}
                <div className="relative z-10 p-4 bg-light-primary/95 border-t border-light-primary-container flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-light-on-primary">
                      {settings.instagramHandle}
                    </span>
                    <span className="font-mono text-mono-meta text-light-on-primary-container tabular-nums">
                      {activeReel.duration}
                    </span>
                  </div>
                  <h1
                    className={`${
                      activeReel.language === 'hi' ? 'font-devanagari' : 'font-headline'
                    } text-headline-sm text-light-on-primary text-balance`}
                  >
                    {activeReel.title}
                  </h1>
                  <p className="font-body text-body-md text-light-on-primary-container">
                    {activeReel.description}
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenLinkedReport}
                    className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-primary underline mt-1 w-fit hover:text-light-secondary"
                  >
                    Read Full Report →
                  </button>
                </div>
              </div>

              {/* Vertical Reel Action Rail */}
              <div className="flex flex-col items-center gap-4 pb-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous reel"
                  className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center hover:bg-light-on-surface transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    keyboard_arrow_up
                  </span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next reel"
                  className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center hover:bg-light-on-surface transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    keyboard_arrow_down
                  </span>
                </button>
                <div className="h-px w-6 bg-light-primary-container" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => void toggleReelLike(activeReel)}
                  aria-label="Like reel"
                  className={`flex flex-col items-center gap-1 transition-colors duration-state-change ${
                    isLiked
                      ? 'text-light-secondary'
                      : 'text-light-on-primary hover:text-light-secondary'
                  }`}
                >
                  <span className="w-10 h-10 rounded-full bg-light-primary-container flex items-center justify-center">
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        isLiked ? 'material-symbols-filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      favorite
                    </span>
                  </span>
                  <span className="font-mono text-mono-meta tabular-nums">
                    {formatCountShort(activeReel.likesCount)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleReelSave(activeReel.id)}
                  aria-label="Save reel"
                  className={`flex flex-col items-center gap-1 transition-colors duration-state-change ${
                    isSaved
                      ? 'text-light-secondary'
                      : 'text-light-on-primary hover:text-light-secondary'
                  }`}
                >
                  <span className="w-10 h-10 rounded-full bg-light-primary-container flex items-center justify-center">
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        isSaved ? 'material-symbols-filled' : ''
                      }`}
                      aria-hidden="true"
                    >
                      bookmark
                    </span>
                  </span>
                  <span className="font-mono text-mono-meta">
                    {isSaved ? 'Saved' : 'Save'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share reel"
                  className="flex flex-col items-center gap-1 text-light-on-primary hover:text-light-secondary transition-colors duration-state-change"
                >
                  <span className="w-10 h-10 rounded-full bg-light-primary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      share
                    </span>
                  </span>
                  <span className="font-mono text-mono-meta">Share</span>
                </button>
              </div>
            </div>
          </section>

          {/* Right Panel: Up Next Queue & Related Story (5 cols) */}
          <aside className="lg:col-span-5 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-light-primary-container pb-3">
              <h2 className="font-headline text-headline-md text-light-on-primary">
                Up Next in Reels
              </h2>
              <button
                type="button"
                onClick={() => setAutoplay((a) => !a)}
                className={`font-mono text-mono-meta transition-colors ${
                  autoplay
                    ? 'text-light-on-primary'
                    : 'text-light-on-primary-container'
                }`}
              >
                AUTOPLAY {autoplay ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {filteredReels.map((reel, idx) => {
                const selected = idx === safeIdx;
                return (
                  <button
                    key={reel.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setProgress(0);
                    }}
                    className={`text-left bg-light-primary-container border rounded-md p-3 flex items-center gap-4 hover:bg-light-on-surface transition-colors duration-state-change ${
                      selected
                        ? 'border-light-secondary'
                        : 'border-light-primary-container'
                    }`}
                  >
                    <MediaImage
                      src={reel.posterUrl}
                      alt={reel.title}
                      className="w-16 aspect-[9/16] rounded object-cover shrink-0"
                    />
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="inline-flex items-center w-fit px-2 py-0.5 rounded-sm bg-light-secondary text-light-on-secondary font-label text-label-sm uppercase">
                        {reel.category} • {reel.duration}
                      </span>
                      <p
                        className={`${
                          reel.language === 'hi' ? 'font-devanagari' : 'font-title'
                        } text-title-md text-light-on-primary text-balance`}
                      >
                        {reel.title}
                      </p>
                      <span className="font-mono text-mono-meta text-light-on-primary-container">
                        By {reel.reporter}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Follow on Instagram Card */}
            <div className="bg-light-primary-container rounded-md p-5 flex flex-col gap-3 border border-light-primary-container">
              <span className="font-label text-label-sm text-light-on-primary-container uppercase tracking-wider">
                Instagram Reels
              </span>
              <p className="font-body text-body-md text-light-on-primary">
                Watch daily 60-second ground reports on{' '}
                <span className="font-label">{settings.instagramHandle}</span>.
              </p>
              <a
                href="https://www.instagram.com/shabdhastambhnews/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-secondary-container transition-colors duration-state-change w-fit"
              >
                Follow on Instagram
              </a>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
};
