export type ViewMode = 'home' | 'reels' | 'cms';

export type CategoryBeat =
  | 'National'
  | 'Politics'
  | 'Maharashtra'
  | 'Local News'
  | 'Business'
  | 'Entertainment'
  | 'Sports'
  | 'Technology';

export type ArticlePlacement =
  | 'Hero Lead'
  | 'Hero Side'
  | 'Top Stories'
  | 'Trending'
  | 'Latest'
  | 'Beat';

export type ArticleStatus = 'Published' | 'Scheduled' | 'Draft';

export type ReelFormat =
  | '9:16 Vertical Reel'
  | '16:9 Studio Bulletin'
  | 'YouTube Embed';

export type ReelCategory =
  | CategoryBeat
  | 'Prime Bulletin'
  | 'Field Dispatch'
  | 'Explainer'
  | 'Culture';

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  category: CategoryBeat;
  author: string;
  placement: ArticlePlacement;
  status: ArticleStatus;
  language: 'en' | 'hi';
  imageUrl: string;
  readTime: string;
  publishedLabel: string;
  authorId: string;
  isCloudSynced?: boolean;
}

export interface Reel {
  id: string;
  title: string;
  description: string;
  category: ReelCategory;
  format: ReelFormat;
  duration: string;
  posterUrl: string;
  reporter: string;
  language: 'en' | 'hi';
  status: 'Published' | 'Draft';
  likesCount: number;
  linkedArticleId: string;
  authorId: string;
  isCloudSynced?: boolean;
}

export interface BreakingAlert {
  id: string;
  headline: string;
  language: 'en' | 'hi';
  active: boolean;
  linkedArticleId: string;
  authorId: string;
  isCloudSynced?: boolean;
}

export interface SiteSettings {
  publicationName: string;
  tagline: string;
  deskEmail: string;
  instagramHandle: string;
  autoplayReels: boolean;
}

export const ALL_CATEGORIES: CategoryBeat[] = [
  'National',
  'Maharashtra',
  'Politics',
  'Local News',
  'Business',
  'Entertainment',
  'Sports',
  'Technology',
];

export const ALL_PLACEMENTS: ArticlePlacement[] = [
  'Hero Lead',
  'Hero Side',
  'Top Stories',
  'Trending',
  'Latest',
  'Beat',
];
