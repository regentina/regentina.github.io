import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  ExternalLink,
  Eye,
  Globe,
  Heart,
  MessageSquare,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  Users,
} from 'lucide-react';
import { getAnalyticsSummary } from '../../lib/analyticsService';
import { AnalyticsSummary } from '../../types/article';

interface AnalyticsDashboardProps {
  onEditArticleById?: (articleId: string) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  onEditArticleById,
}) => {
  const [days, setDays] = useState<number>(14);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const loadAnalytics = async (periodDays: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAnalyticsSummary(periodDays);
      setSummary(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load visitor analytics.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics(days);
  }, [days]);

  const maxDailyViews = summary
    ? Math.max(1, ...summary.dailySeries.map((d) => d.websiteViews))
    : 1;

  const renderDeviceIcon = (device: string) => {
    if (device === 'mobile') return <Smartphone className="w-3.5 h-3.5 text-[#E5D5C5]" />;
    if (device === 'tablet') return <Tablet className="w-3.5 h-3.5 text-[#E5D5C5]" />;
    return <Monitor className="w-3.5 h-3.5 text-[#E5D5C5]" />;
  };

  return (
    <div className="space-y-8">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-3xl text-white font-light">
            Visitor &amp; Article <span className="italic text-[#E5D5C5]">Analytics</span>
          </h2>
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mt-1">
            Real-time website traffic &amp; essay engagement overview
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[7, 14, 30].map((period) => (
            <button
              key={period}
              onClick={() => setDays(period)}
              className={`px-3.5 py-2 rounded-full text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
                days === period
                  ? 'bg-white text-black'
                  : 'bg-[#0D0D0D] text-zinc-400 border border-white/10 hover:text-white'
              }`}
            >
              {period}D
            </button>
          ))}
          <button
            onClick={() => loadAnalytics(days)}
            disabled={loading}
            className="p-2 rounded-full bg-[#0D0D0D] border border-white/10 text-zinc-400 hover:text-white hover:border-white/25 transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh analytics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/30 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading && !summary ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-[#0D0D0D] border border-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : summary ? (
        <>
          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-6 rounded-2xl bg-[#0D0D0D] border border-white/10">
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-zinc-500 mb-3">
                <span>Website Views</span>
                <Globe className="w-4 h-4 text-[#E5D5C5]" />
              </div>
              <div className="font-editorial text-4xl text-white font-light">
                {summary.totalWebsiteViews.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono text-zinc-400 mt-2">
                {summary.viewsLast7Days} views in last 7 days
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#0D0D0D] border border-white/10">
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-zinc-500 mb-3">
                <span>Unique Visitors</span>
                <Users className="w-4 h-4 text-[#E5D5C5]" />
              </div>
              <div className="font-editorial text-4xl text-white font-light">
                {summary.uniqueVisitors.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono text-zinc-400 mt-2">
                Distinct browser sessions ({days}d)
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#0D0D0D] border border-white/10">
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-zinc-500 mb-3">
                <span>Article Views</span>
                <Eye className="w-4 h-4 text-[#E5D5C5]" />
              </div>
              <div className="font-editorial text-4xl text-white font-light">
                {summary.totalArticleViews.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono text-zinc-400 mt-2">
                Avg {summary.avgViewsPerArticle} views / published post
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#0D0D0D] border border-white/10">
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-zinc-500 mb-3">
                <span>Likes &amp; Comments</span>
                <Heart className="w-4 h-4 text-[#E5D5C5]" />
              </div>
              <div className="font-editorial text-4xl text-white font-light">
                {summary.totalLikes.toLocaleString()}
                <span className="text-xl text-zinc-500 ml-2">
                  / {summary.totalComments}
                </span>
              </div>
              <div className="text-[11px] font-mono text-zinc-400 mt-2 inline-flex items-center gap-1.5">
                <MessageSquare className="w-3 h-3" />
                <span>
                  {summary.publishedArticlesCount} published • {summary.draftArticlesCount} drafts
                </span>
              </div>
            </div>
          </div>

          {/* Traffic Trend Chart */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0D0D0D] border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-2.5">
                <BarChart3 className="w-4 h-4 text-[#E5D5C5]" />
                <h3 className="text-xs font-mono uppercase tracking-widest text-white">
                  Daily Traffic ({days} Days)
                </h3>
              </div>

              <div className="flex items-center gap-5 text-[11px] font-mono uppercase tracking-widest text-zinc-400">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-white/85" />
                  Website Views
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#E5D5C5]" />
                  Article Views
                </span>
              </div>
            </div>

            <div className="relative h-56 flex items-end gap-1.5 sm:gap-2 pt-8 pb-2">
              {summary.dailySeries.map((day, idx) => {
                const totalHeightPct = Math.max(
                  4,
                  Math.round((day.websiteViews / maxDailyViews) * 100)
                );
                const articleHeightPct =
                  day.websiteViews > 0
                    ? Math.round((day.articleViews / day.websiteViews) * 100)
                    : 0;
                const isHovered = hoveredIdx === idx;

                return (
                  <div
                    key={day.date}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="flex-1 h-full flex flex-col justify-end items-center group relative"
                  >
                    {isHovered && (
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 whitespace-nowrap px-3 py-2 rounded-xl bg-[#161616] border border-white/15 shadow-xl text-[11px] font-mono text-zinc-200 pointer-events-none">
                        <div className="text-white font-medium mb-0.5">{day.label}</div>
                        <div>Website: {day.websiteViews}</div>
                        <div className="text-[#E5D5C5]">Articles: {day.articleViews}</div>
                        <div className="text-zinc-400">Visitors: {day.uniqueVisitors}</div>
                      </div>
                    )}

                    <div
                      style={{ height: `${totalHeightPct}%` }}
                      className={`w-full max-w-[28px] rounded-t-md overflow-hidden transition-all duration-200 flex flex-col justify-end ${
                        day.websiteViews === 0
                          ? 'bg-white/5'
                          : isHovered
                          ? 'bg-white'
                          : 'bg-white/75'
                      }`}
                    >
                      {day.articleViews > 0 && (
                        <div
                          style={{ height: `${articleHeightPct}%` }}
                          className="w-full bg-[#E5D5C5]"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-zinc-500 pt-3 border-t border-white/10">
              <span>{summary.dailySeries[0]?.label}</span>
              <span>
                {summary.dailySeries[Math.floor(summary.dailySeries.length / 2)]?.label}
              </span>
              <span>{summary.dailySeries[summary.dailySeries.length - 1]?.label}</span>
            </div>
          </div>

          {/* Top Articles + Audience Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Top Articles Table */}
            <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#0D0D0D] border border-white/10">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-mono uppercase tracking-widest text-white">
                  Top Articles by Views
                </h3>
                <span className="text-[11px] font-mono text-zinc-500">
                  All-time &amp; {days}D
                </span>
              </div>

              {summary.topArticles.length === 0 ? (
                <p className="text-sm text-zinc-500 font-light py-6">
                  No articles published yet.
                </p>
              ) : (
                <div className="divide-y divide-white/10">
                  {summary.topArticles.map((art) => (
                    <div
                      key={art.id}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider ${
                              art.status === 'published'
                                ? 'bg-[#E5D5C5]/15 text-[#E5D5C5]'
                                : 'bg-zinc-800 text-zinc-400'
                            }`}
                          >
                            {art.status}
                          </span>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                            {art.category}
                          </span>
                        </div>
                        <button
                          onClick={() => onEditArticleById?.(art.id)}
                          className="text-left text-sm text-white hover:text-[#E5D5C5] transition-colors truncate block max-w-full cursor-pointer"
                        >
                          {art.title}
                        </button>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <div className="text-sm font-mono text-white">
                            {art.views_count} views
                          </div>
                          <div className="text-[10px] font-mono text-zinc-500">
                            {art.likes_count} likes • {art.comments_count} notes
                          </div>
                        </div>
                        {art.status === 'published' && (
                          <Link
                            to={`/articles/${art.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-full border border-white/10 text-zinc-400 hover:text-white hover:border-white/30 transition-colors"
                            title="Open live article"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Devices & Referrers */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-3xl bg-[#0D0D0D] border border-white/10">
                <h3 className="text-xs font-mono uppercase tracking-widest text-white mb-5">
                  Device Breakdown
                </h3>
                {summary.deviceBreakdown.length === 0 ? (
                  <p className="text-sm text-zinc-500 font-light">No traffic recorded yet.</p>
                ) : (
                  <div className="space-y-4">
                    {summary.deviceBreakdown.map((item) => (
                      <div key={item.device} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="inline-flex items-center gap-2 uppercase tracking-wider text-zinc-300">
                            {renderDeviceIcon(item.device)}
                            {item.device}
                          </span>
                          <span className="text-zinc-400">
                            {item.count} ({item.percentage}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                          <div
                            style={{ width: `${item.percentage}%` }}
                            className="h-full bg-[#E5D5C5] rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 rounded-3xl bg-[#0D0D0D] border border-white/10">
                <h3 className="text-xs font-mono uppercase tracking-widest text-white mb-4">
                  Top Referrers &amp; Pages
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                      Sources
                    </div>
                    {summary.topReferrers.length === 0 ? (
                      <p className="text-xs text-zinc-500">No referrer data yet.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {summary.topReferrers.map((r) => (
                          <div
                            key={r.referrer}
                            className="flex items-center justify-between text-xs font-mono text-zinc-300"
                          >
                            <span className="truncate pr-3">{r.referrer}</span>
                            <span className="text-zinc-500">{r.count}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/10">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                      Most Visited Paths
                    </div>
                    {summary.topPaths.length === 0 ? (
                      <p className="text-xs text-zinc-500">No page views yet.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {summary.topPaths.map((p) => (
                          <div
                            key={p.path}
                            className="flex items-center justify-between text-xs font-mono text-zinc-300"
                          >
                            <span className="truncate pr-3 text-[#E5D5C5]">{p.path}</span>
                            <span className="text-zinc-500">{p.count}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Visitor Stream */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0D0D0D] border border-white/10">
            <div className="flex items-center gap-2.5 mb-5">
              <Activity className="w-4 h-4 text-[#E5D5C5]" />
              <h3 className="text-xs font-mono uppercase tracking-widest text-white">
                Recent Visitor Activity
              </h3>
            </div>

            {summary.recentVisits.length === 0 ? (
              <p className="text-sm text-zinc-500 font-light">
                Visit your homepage or articles to see live events appear here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-500 uppercase tracking-wider">
                      <th className="pb-3 pr-4 font-normal">Time</th>
                      <th className="pb-3 pr-4 font-normal">Page Path</th>
                      <th className="pb-3 pr-4 font-normal">Source</th>
                      <th className="pb-3 font-normal">Device</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-zinc-300">
                    {summary.recentVisits.map((visit) => (
                      <tr key={visit.id}>
                        <td className="py-2.5 pr-4 text-zinc-500 whitespace-nowrap">
                          {new Intl.DateTimeFormat('en-US', {
                            month: 'short',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          }).format(new Date(visit.visited_at))}
                        </td>
                        <td className="py-2.5 pr-4 text-white max-w-xs truncate">
                          {visit.path}
                        </td>
                        <td className="py-2.5 pr-4 text-zinc-400">
                          {visit.referrer || 'Direct'}
                        </td>
                        <td className="py-2.5 uppercase text-zinc-400">
                          {visit.device_type}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
};
