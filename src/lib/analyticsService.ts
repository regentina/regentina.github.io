import { supabase, isSupabaseConfigured } from './supabase';
import { listAllArticles } from './articleService';
import {
  AnalyticsSummary,
  Article,
  DailyTrafficPoint,
  PageVisit,
} from '../types/article';

const LOCAL_VISITS_KEY = 'regentina_cms_visits_v1';
const SESSION_ID_KEY = 'regentina_visitor_session_id';

let lastTrackedPath = '';
let lastTrackedTimestamp = 0;

export function getVisitorSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_ID_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    localStorage.setItem(SESSION_ID_KEY, generated);
    return generated;
  } catch {
    return `sess-${Date.now()}`;
  }
}

export function detectDeviceType(): 'desktop' | 'mobile' | 'tablet' {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent.toLowerCase();
  const width = window.innerWidth;
  if (/ipad|tablet/.test(ua) || (width >= 640 && width < 1024 && 'ontouchend' in document)) {
    return 'tablet';
  }
  if (/mobi|android|iphone/.test(ua) || width < 640) {
    return 'mobile';
  }
  return 'desktop';
}

function getCleanReferrer(): string | null {
  if (typeof document === 'undefined' || !document.referrer) return null;
  try {
    const url = new URL(document.referrer);
    if (url.hostname === window.location.hostname) return null;
    return url.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

function buildSeedVisits(): PageVisit[] {
  const paths = [
    { path: '/', article_id: null, article_slug: null },
    { path: '/articles', article_id: null, article_slug: null },
    {
      path: '/articles/seo-articles-that-read-like-a-person',
      article_id: 'seed-article-1',
      article_slug: 'seo-articles-that-read-like-a-person',
    },
    {
      path: '/articles/field-notes-java-bali-travel-writing',
      article_id: 'seed-article-2',
      article_slug: 'field-notes-java-bali-travel-writing',
    },
    {
      path: '/articles/editing-ai-drafts-editorial-authority',
      article_id: 'seed-article-3',
      article_slug: 'editing-ai-drafts-editorial-authority',
    },
  ];
  const referrers = ['google.com', 'linkedin.com', 'locallytrip.com', 'upwork.com', null];
  const devices: Array<'desktop' | 'mobile' | 'tablet'> = [
    'desktop',
    'desktop',
    'mobile',
    'mobile',
    'tablet',
  ];

  const visits: PageVisit[] = [];
  const now = Date.now();

  for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
    const count = 6 + ((dayOffset * 5) % 9);
    for (let i = 0; i < count; i++) {
      const target = paths[(dayOffset + i) % paths.length];
      const visitedAt = new Date(
        now - dayOffset * 24 * 60 * 60 * 1000 - i * 42 * 60 * 1000
      ).toISOString();
      visits.push({
        id: `seed-visit-${dayOffset}-${i}`,
        session_id: `demo-visitor-${(dayOffset * 3 + i) % 18}`,
        path: target.path,
        article_id: target.article_id,
        article_slug: target.article_slug,
        referrer: referrers[(dayOffset + i) % referrers.length],
        device_type: devices[(dayOffset + i) % devices.length],
        visited_at: visitedAt,
      });
    }
  }

  return visits;
}

function readLocalVisits(): PageVisit[] {
  try {
    const raw = localStorage.getItem(LOCAL_VISITS_KEY);
    if (!raw) {
      const seeded = buildSeedVisits();
      localStorage.setItem(LOCAL_VISITS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : buildSeedVisits();
  } catch {
    return buildSeedVisits();
  }
}

export async function trackPageVisit(params: {
  path: string;
  articleId?: string | null;
  articleSlug?: string | null;
}): Promise<void> {
  // Never track CMS admin routes in public website visitor analytics
  if (params.path.startsWith('/cms')) return;

  const now = Date.now();
  if (params.path === lastTrackedPath && now - lastTrackedTimestamp < 2500) {
    return;
  }
  lastTrackedPath = params.path;
  lastTrackedTimestamp = now;

  const visitPayload = {
    session_id: getVisitorSessionId(),
    path: params.path,
    article_id: params.articleId || null,
    article_slug: params.articleSlug || null,
    referrer: getCleanReferrer(),
    device_type: detectDeviceType(),
    visited_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    // Fire and forget; analytics failures must not break page rendering
    await supabase.from('page_visits').insert([visitPayload]);
    return;
  }

  const existing = readLocalVisits();
  const next: PageVisit = {
    id: `local-visit-${now}`,
    ...visitPayload,
  };
  localStorage.setItem(LOCAL_VISITS_KEY, JSON.stringify([next, ...existing].slice(0, 1500)));
}

function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  }).format(dt);
}

function aggregateAnalytics(
  visits: PageVisit[],
  articles: Article[],
  days: number
): AnalyticsSummary {
  const now = new Date();
  const cutoffMs = now.getTime() - days * 24 * 60 * 60 * 1000;
  const sevenDaysCutoffMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;

  const periodVisits = visits.filter(
    (v) => new Date(v.visited_at).getTime() >= cutoffMs
  );

  // Build continuous daily buckets for the selected window
  const bucketMap = new Map<
    string,
    { websiteViews: number; articleViews: number; sessions: Set<string> }
  >();

  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = dt.toISOString().slice(0, 10);
    bucketMap.set(key, {
      websiteViews: 0,
      articleViews: 0,
      sessions: new Set<string>(),
    });
  }

  const uniqueSessions = new Set<string>();
  const deviceCounts: Record<string, number> = { desktop: 0, mobile: 0, tablet: 0 };
  const referrerCounts = new Map<string, number>();
  const pathCounts = new Map<string, number>();
  const articlePeriodViews = new Map<string, number>();

  let viewsLast7Days = 0;
  let periodArticleVisitEvents = 0;

  for (const visit of periodVisits) {
    const visitTime = new Date(visit.visited_at).getTime();
    const dayKey = visit.visited_at.slice(0, 10);

    uniqueSessions.add(visit.session_id);
    if (visitTime >= sevenDaysCutoffMs) {
      viewsLast7Days += 1;
    }

    const isArticleVisit = Boolean(visit.article_id || visit.path.startsWith('/articles/'));
    if (isArticleVisit) {
      periodArticleVisitEvents += 1;
      if (visit.article_id) {
        articlePeriodViews.set(
          visit.article_id,
          (articlePeriodViews.get(visit.article_id) || 0) + 1
        );
      }
    }

    const bucket = bucketMap.get(dayKey);
    if (bucket) {
      bucket.websiteViews += 1;
      if (isArticleVisit) bucket.articleViews += 1;
      bucket.sessions.add(visit.session_id);
    }

    const device = visit.device_type || 'desktop';
    deviceCounts[device] = (deviceCounts[device] || 0) + 1;

    const refLabel = visit.referrer || 'Direct / Bookmark';
    referrerCounts.set(refLabel, (referrerCounts.get(refLabel) || 0) + 1);

    pathCounts.set(visit.path, (pathCounts.get(visit.path) || 0) + 1);
  }

  const dailySeries: DailyTrafficPoint[] = Array.from(bucketMap.entries()).map(
    ([date, stats]) => ({
      date,
      label: formatShortDate(date),
      websiteViews: stats.websiteViews,
      articleViews: stats.articleViews,
      uniqueVisitors: stats.sessions.size,
    })
  );

  const publishedArticles = articles.filter((a) => a.status === 'published');
  const draftArticles = articles.filter((a) => a.status === 'draft');

  const totalArticleViewsFromCounter = articles.reduce(
    (sum, a) => sum + (a.views_count || 0),
    0
  );
  const totalArticleViews = Math.max(totalArticleViewsFromCounter, periodArticleVisitEvents);
  const totalLikes = articles.reduce((sum, a) => sum + (a.likes_count || 0), 0);
  const totalComments = articles.reduce(
    (sum, a) => sum + (a.comments_count || 0),
    0
  );

  const topArticles = [...articles]
    .map((a) => ({
      id: a.id,
      title: a.title,
      slug: a.slug,
      category: a.category,
      status: a.status,
      views_count: a.views_count || 0,
      likes_count: a.likes_count || 0,
      comments_count: a.comments_count || 0,
      periodViews: articlePeriodViews.get(a.id) || 0,
      published_at: a.published_at,
    }))
    .sort((a, b) => b.views_count - a.views_count || b.periodViews - a.periodViews)
    .slice(0, 8);

  const totalDeviceEvents = Math.max(1, periodVisits.length);
  const deviceBreakdown = Object.entries(deviceCounts)
    .filter(([, count]) => count > 0)
    .map(([device, count]) => ({
      device,
      count,
      percentage: Math.round((count / totalDeviceEvents) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const topReferrers = Array.from(referrerCounts.entries())
    .map(([referrer, count]) => ({ referrer, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const topPaths = Array.from(pathCounts.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const recentVisits = [...periodVisits]
    .sort(
      (a, b) => new Date(b.visited_at).getTime() - new Date(a.visited_at).getTime()
    )
    .slice(0, 15);

  return {
    totalWebsiteViews: periodVisits.length,
    uniqueVisitors: uniqueSessions.size,
    totalArticleViews,
    totalLikes,
    totalComments,
    publishedArticlesCount: publishedArticles.length,
    draftArticlesCount: draftArticles.length,
    avgViewsPerArticle:
      publishedArticles.length > 0
        ? Math.round(totalArticleViews / publishedArticles.length)
        : 0,
    viewsLast7Days,
    dailySeries,
    topArticles,
    deviceBreakdown,
    topReferrers,
    topPaths,
    recentVisits,
  };
}

export async function getAnalyticsSummary(days = 14): Promise<AnalyticsSummary> {
  const articles = await listAllArticles();
  const sinceIso = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('page_visits')
      .select('*')
      .gte('visited_at', sinceIso)
      .order('visited_at', { ascending: false })
      .limit(5000);

    if (error) throw new Error(error.message);
    return aggregateAnalytics((data || []) as PageVisit[], articles, days);
  }

  const localVisits = readLocalVisits();
  return aggregateAnalytics(localVisits, articles, days);
}
