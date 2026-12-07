import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock,
  Eye,
  Heart,
  MessageSquare,
  Send,
  Share2,
} from 'lucide-react';
import {
  getArticleBySlug,
  getArticleLikeStatus,
  incrementArticleView,
  listArticleComments,
  postArticleComment,
  toggleArticleLike,
} from '../lib/articleService';
import { getVisitorSessionId, trackPageVisit } from '../lib/analyticsService';
import { renderMarkdownToHtml } from '../lib/markdown';
import { Article, ArticleComment } from '../types/article';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

function formatLongDate(dateStr: string | null): string {
  if (!dateStr) return 'Recently published';
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateStr));
}

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  // Like state
  const [liked, setLiked] = useState<boolean>(false);
  const [likesCount, setLikesCount] = useState<number>(0);
  const [liking, setLiking] = useState<boolean>(false);

  // Comments state
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [commentAuthor, setCommentAuthor] = useState<string>('');
  const [commentText, setCommentText] = useState<string>('');
  const [submittingComment, setSubmittingComment] = useState<boolean>(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  const countedSlugRef = useRef<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const found = await getArticleBySlug(slug);
        if (!active) return;

        setArticle(found);
        if (found) {
          document.title = found.seo_title || `${found.title} — Rory Regentina`;
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc && (found.seo_description || found.excerpt)) {
            metaDesc.setAttribute(
              'content',
              found.seo_description || found.excerpt
            );
          }

          const sessionId = getVisitorSessionId();
          const [likeState, loadedComments] = await Promise.all([
            getArticleLikeStatus(found.id, sessionId, found.likes_count || 0).catch(
              () => ({ liked: false, likes_count: found.likes_count || 0 })
            ),
            listArticleComments(found.id).catch(() => [] as ArticleComment[]),
          ]);

          if (active) {
            setLiked(likeState.liked);
            setLikesCount(likeState.likes_count);
            setComments(loadedComments);
          }

          if (countedSlugRef.current !== found.slug) {
            countedSlugRef.current = found.slug;
            void incrementArticleView(found.id);
            void trackPageVisit({
              path: `/articles/${found.slug}`,
              articleId: found.id,
              articleSlug: found.slug,
            });
            setArticle((prev) =>
              prev ? { ...prev, views_count: (prev.views_count || 0) + 1 } : prev
            );
          }
        } else {
          document.title = 'Article Not Found — Rory Regentina';
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const renderedHtml = useMemo(() => {
    return article ? renderMarkdownToHtml(article.content) : '';
  }, [article]);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleToggleLike = async () => {
    if (!article || liking) return;
    try {
      setLiking(true);
      const res = await toggleArticleLike(article.id, getVisitorSessionId());
      setLiked(res.liked);
      setLikesCount(res.likes_count);
    } finally {
      setLiking(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!article) return;
    setCommentError(null);

    try {
      setSubmittingComment(true);
      const created = await postArticleComment(
        article.id,
        commentAuthor,
        commentText
      );
      setComments((prev) => [created, ...prev]);
      setCommentText('');
    } catch (err) {
      setCommentError(
        err instanceof Error ? err.message : 'Unable to post comment.'
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#060606] text-[#D4D4D8] selection:bg-[#E5D5C5] selection:text-[#060606] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-24 px-6 sm:px-10">
        {loading ? (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="h-5 w-36 bg-[#121212] rounded animate-pulse" />
            <div className="h-14 w-full bg-[#121212] rounded-xl animate-pulse" />
            <div className="h-72 w-full bg-[#0D0D0D] rounded-2xl animate-pulse" />
          </div>
        ) : !article ? (
          <div className="max-w-2xl mx-auto text-center py-20 px-8 rounded-3xl bg-[#0D0D0D] border border-white/10 space-y-5">
            <div className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              404 / Essay Not Found
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl text-white font-light">
              This article is unavailable.
            </h1>
            <p className="text-sm text-zinc-400 font-light">
              It may have been moved to drafts or the link may be incorrect.
            </p>
            <div className="pt-2">
              <Link
                to="/articles"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-[#E5D5C5] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Articles</span>
              </Link>
            </div>
          </div>
        ) : (
          <article className="max-w-3xl mx-auto">
            {/* Back Link + Share */}
            <div className="flex items-center justify-between gap-4 pb-8 hairline-border-b mb-10">
              <Link
                to="/articles"
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Articles</span>
              </Link>

              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-white/15 text-xs font-mono uppercase tracking-widest text-zinc-300 hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>

            {/* Metadata */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-widest text-zinc-500 mb-5">
              <span className="text-[#E5D5C5]">{article.category}</span>
              <span>•</span>
              <span>{formatLongDate(article.published_at)}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {article.reading_time_minutes} min read
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                {article.views_count} views
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[#E5D5C5]" />
                {likesCount} likes
              </span>
            </div>

            {/* Title */}
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-white font-light leading-[1.06] tracking-tight mb-6">
              {article.title}
            </h1>

            {/* Excerpt Lead */}
            {article.excerpt && (
              <p className="font-editorial italic text-xl sm:text-2xl text-zinc-300 font-light leading-relaxed pl-5 border-l border-[#E5D5C5]/60 mb-10">
                {article.excerpt}
              </p>
            )}

            {/* Cover Image */}
            {article.cover_image && (
              <div className="mb-10 rounded-3xl overflow-hidden border border-white/10 bg-[#0D0D0D]">
                <img
                  src={article.cover_image}
                  alt={article.title}
                  className="w-full max-h-[460px] object-cover"
                />
              </div>
            )}

            {/* Markdown Body */}
            <div
              className="editorial-prose"
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />

            {/* Tags & Reader Appreciation Bar */}
            <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {article.tags.length > 0 && (
                  <>
                    <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 mr-1">
                      Topics:
                    </span>
                    {article.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full bg-[#0D0D0D] border border-white/10 text-[11px] font-mono uppercase tracking-wider text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </>
                )}
              </div>

              <button
                onClick={handleToggleLike}
                disabled={liking}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                  liked
                    ? 'bg-[#E5D5C5] text-black border-[#E5D5C5]'
                    : 'bg-[#0D0D0D] text-white border-white/15 hover:border-[#E5D5C5]/60'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${liked ? 'fill-black text-black' : 'text-[#E5D5C5]'}`}
                />
                <span>{liked ? 'Appreciated' : 'Like Essay'}</span>
                <span className="opacity-75">({likesCount})</span>
              </button>
            </div>

            {/* Author Editorial Sign-off */}
            <div className="mt-10 p-7 sm:p-8 rounded-3xl bg-[#0D0D0D] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#E5D5C5]">
                  Written by {PORTFOLIO_DATA.profile.name}
                </div>
                <p className="text-sm text-zinc-400 font-light max-w-lg leading-relaxed">
                  {PORTFOLIO_DATA.profile.headline} — {PORTFOLIO_DATA.profile.subheadline}. Available for editorial projects and long-form SEO partnerships.
                </p>
              </div>
              <Link
                to="/#contact"
                className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-[#E5D5C5] transition-colors"
              >
                <span>Work Together</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Reader Comments Section */}
            <section className="mt-14 pt-10 border-t border-white/10 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-4 h-4 text-[#E5D5C5]" />
                  <h2 className="font-editorial text-3xl text-white font-light">
                    Reader <span className="italic text-[#E5D5C5]">Notes</span>
                  </h2>
                </div>
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
                  {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
                </span>
              </div>

              {/* Comment Form */}
              <form
                onSubmit={handleCommentSubmit}
                className="p-6 sm:p-7 rounded-3xl bg-[#0D0D0D] border border-white/10 space-y-4"
              >
                {commentError && (
                  <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300">
                    {commentError}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    placeholder="e.g. Nadia Kusuma"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#060606] border border-white/10 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                    Comment *
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={2000}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share a thought, question, or field observation..."
                    className="w-full px-4 py-3 rounded-xl bg-[#060606] border border-white/10 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60 resize-y"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingComment}
                    className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-[#E5D5C5] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submittingComment ? 'Posting...' : 'Post Comment'}</span>
                  </button>
                </div>
              </form>

              {/* Comment List */}
              {comments.length === 0 ? (
                <p className="text-sm text-zinc-500 font-light italic">
                  No comments yet. Be the first to leave a note on this essay.
                </p>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="p-6 rounded-2xl bg-[#0D0D0D] border border-white/10 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-[#161616] border border-white/10 flex items-center justify-center text-xs font-mono uppercase text-[#E5D5C5]">
                            {comment.author_name.slice(0, 1)}
                          </span>
                          <span className="text-sm font-medium text-white">
                            {comment.author_name}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-500">
                          {formatLongDate(comment.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-300 font-light leading-relaxed whitespace-pre-line">
                        {comment.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </article>
        )}
      </main>

      <Footer />
    </div>
  );
};
