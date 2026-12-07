export type ArticleStatus = 'draft' | 'published';
export type CommentStatus = 'approved' | 'hidden';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  created_at: string;
}

export interface CategoryInput {
  name: string;
  slug?: string;
  description?: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  cover_image: string | null;
  seo_title: string | null;
  seo_description: string | null;
  reading_time_minutes: number;
  status: ArticleStatus;
  featured: boolean;
  views_count: number;
  likes_count: number;
  comments_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  cover_image?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  reading_time_minutes?: number;
  status: ArticleStatus;
  featured?: boolean;
  published_at?: string | null;
}

export interface ArticleComment {
  id: string;
  article_id: string;
  author_name: string;
  content: string;
  status: CommentStatus;
  created_at: string;
  article_title?: string;
  article_slug?: string;
}

export interface LikeStatus {
  liked: boolean;
  likes_count: number;
}

export interface PageVisit {
  id: string;
  session_id: string;
  path: string;
  article_id: string | null;
  article_slug: string | null;
  referrer: string | null;
  device_type: 'desktop' | 'mobile' | 'tablet';
  visited_at: string;
}

export interface DailyTrafficPoint {
  date: string; // YYYY-MM-DD
  label: string; // e.g. Dec 07
  websiteViews: number;
  articleViews: number;
  uniqueVisitors: number;
}

export interface TopArticleStat {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: ArticleStatus;
  views_count: number;
  likes_count: number;
  comments_count: number;
  periodViews: number;
  published_at: string | null;
}

export interface AnalyticsSummary {
  totalWebsiteViews: number;
  uniqueVisitors: number;
  totalArticleViews: number;
  totalLikes: number;
  totalComments: number;
  publishedArticlesCount: number;
  draftArticlesCount: number;
  avgViewsPerArticle: number;
  viewsLast7Days: number;
  dailySeries: DailyTrafficPoint[];
  topArticles: TopArticleStat[];
  deviceBreakdown: { device: string; count: number; percentage: number }[];
  topReferrers: { referrer: string; count: number }[];
  topPaths: { path: string; count: number }[];
  recentVisits: PageVisit[];
}
