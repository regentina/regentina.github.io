import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock, Eye, Heart, MessageSquare, Search, Sparkles } from 'lucide-react';
import { listCategories, listPublishedArticles } from '../lib/articleService';
import { Article, Category } from '../types/article';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

function formatPublishedDate(dateStr: string | null): string {
  if (!dateStr) return 'Recently';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(new Date(dateStr));
}

export const ArticlesPage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Articles & Essays — Rory Regentina';
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const [data, cats] = await Promise.all([
          listPublishedArticles(),
          listCategories().catch(() => [] as Category[]),
        ]);
        if (active) {
          setArticles(data);
          setDbCategories(cats);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load articles.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    dbCategories.forEach((c) => {
      if (c.name) set.add(c.name);
    });
    articles.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return ['All', ...Array.from(set)];
  }, [articles, dbCategories]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === 'All' || article.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, activeCategory, searchQuery]);

  const featuredArticle = useMemo(() => {
    if (activeCategory !== 'All' || searchQuery.trim() !== '') return null;
    return filteredArticles.find((a) => a.featured) || filteredArticles[0] || null;
  }, [filteredArticles, activeCategory, searchQuery]);

  const remainingArticles = useMemo(() => {
    if (!featuredArticle) return filteredArticles;
    return filteredArticles.filter((a) => a.id !== featuredArticle.id);
  }, [filteredArticles, featuredArticle]);

  return (
    <div className="min-h-dvh bg-[#060606] text-[#D4D4D8] selection:bg-[#E5D5C5] selection:text-[#060606] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-24 px-6 sm:px-10">
        <div className="max-w-7xl mx-auto">
          {/* Editorial Section Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 pb-8 hairline-border-b mb-12">
            <span>Journal &amp; Field Notes</span>
            <span>{articles.length} Published Essays</span>
          </div>

          {/* Hero Title & Search Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
            <div className="lg:col-span-7 space-y-4">
              <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl text-white font-light leading-[0.98] tracking-tight">
                Editorial <span className="italic text-[#E5D5C5]">Articles.</span>
              </h1>
              <p className="text-zinc-400 font-light text-base sm:text-lg max-w-2xl leading-relaxed">
                Long-form notes on search-driven storytelling, humanizing AI drafts, and hospitality content built from real fieldwork.
              </p>
            </div>

            <div className="lg:col-span-5">
              <label className="relative block">
                <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles, topics, or tags..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-full bg-[#0D0D0D] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#E5D5C5]/60 transition-colors"
                />
              </label>
            </div>
          </div>

          {/* Category Filter Pills */}
          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2.5 mb-12">
              {categories.map((cat) => {
                const active = cat === activeCategory;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-black border border-white'
                        : 'bg-[#0D0D0D] text-zinc-400 border border-white/10 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="p-6 rounded-2xl bg-[#121212] border border-red-500/30 text-sm text-red-300 mb-10">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="space-y-6">
              <div className="h-72 rounded-3xl bg-[#0D0D0D] border border-white/10 animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="h-64 rounded-2xl bg-[#0D0D0D] border border-white/10 animate-pulse" />
                <div className="h-64 rounded-2xl bg-[#0D0D0D] border border-white/10 animate-pulse" />
              </div>
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="p-14 rounded-3xl bg-[#0D0D0D] border border-white/10 text-center space-y-4">
              <p className="font-editorial text-3xl text-white font-light">
                No matching articles found.
              </p>
              <p className="text-sm text-zinc-400 font-light">
                Try clearing your search filter or check back soon for new dispatches.
              </p>
              {(searchQuery || activeCategory !== 'All') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('All');
                  }}
                  className="mt-2 px-5 py-2.5 rounded-full border border-white/20 text-xs font-mono uppercase tracking-widest text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-10">
              {/* Featured Lead Article */}
              {featuredArticle && (
                <motion.article
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <Link
                    to={`/articles/${featuredArticle.slug}`}
                    className="group block rounded-3xl bg-[#0D0D0D] border border-white/10 hover:border-[#E5D5C5]/40 transition-all duration-300 overflow-hidden"
                  >
                    <div
                      className={`grid grid-cols-1 ${
                        featuredArticle.cover_image ? 'lg:grid-cols-12' : ''
                      }`}
                    >
                      {featuredArticle.cover_image && (
                        <div className="lg:col-span-5 h-64 lg:h-auto bg-[#121212] overflow-hidden">
                          <img
                            src={featuredArticle.cover_image}
                            alt={featuredArticle.title}
                            className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                          />
                        </div>
                      )}

                      <div
                        className={`p-8 sm:p-10 lg:p-12 flex flex-col justify-between ${
                          featuredArticle.cover_image ? 'lg:col-span-7' : ''
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-widest text-zinc-400 mb-5">
                            <span className="inline-flex items-center gap-1.5 text-[#E5D5C5]">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Featured Essay</span>
                            </span>
                            <span>•</span>
                            <span>{featuredArticle.category}</span>
                            <span>•</span>
                            <span>{formatPublishedDate(featuredArticle.published_at)}</span>
                          </div>

                          <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-white font-light leading-[1.1] mb-5 group-hover:text-[#E5D5C5] transition-colors">
                            {featuredArticle.title}
                          </h2>

                          <p className="text-zinc-400 font-light text-base leading-relaxed max-w-2xl mb-8">
                            {featuredArticle.excerpt}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10">
                          <div className="flex flex-wrap items-center gap-4 text-xs font-mono uppercase tracking-widest text-zinc-500">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              {featuredArticle.reading_time_minutes} min read
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Eye className="w-3.5 h-3.5" />
                              {featuredArticle.views_count}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Heart className="w-3.5 h-3.5 text-[#E5D5C5]" />
                              {featuredArticle.likes_count || 0}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5" />
                              {featuredArticle.comments_count || 0}
                            </span>
                          </div>

                          <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-white group-hover:text-[#E5D5C5] transition-colors">
                            <span>Read Article</span>
                            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              )}

              {/* Remaining Articles Grid */}
              {remainingArticles.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {remainingArticles.map((article, idx) => (
                    <motion.article
                      key={article.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.3) }}
                    >
                      <Link
                        to={`/articles/${article.slug}`}
                        className="group h-full flex flex-col justify-between rounded-2xl bg-[#0D0D0D] border border-white/10 hover:border-white/25 transition-all duration-300 overflow-hidden"
                      >
                        <div>
                          {article.cover_image && (
                            <div className="h-52 w-full bg-[#121212] overflow-hidden border-b border-white/10">
                              <img
                                src={article.cover_image}
                                alt={article.title}
                                className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                              />
                            </div>
                          )}

                          <div className="p-7 sm:p-8">
                            <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-4">
                              <span className="text-[#E5D5C5]">{article.category}</span>
                              <span>•</span>
                              <span>{formatPublishedDate(article.published_at)}</span>
                            </div>

                            <h3 className="font-editorial text-2xl sm:text-3xl text-white font-light leading-snug mb-3 group-hover:text-[#E5D5C5] transition-colors">
                              {article.title}
                            </h3>

                            <p className="text-sm text-zinc-400 font-light leading-relaxed line-clamp-3 mb-5">
                              {article.excerpt}
                            </p>

                            {article.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {article.tags.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2.5 py-1 rounded-full bg-[#161616] border border-white/5 text-[10px] font-mono uppercase tracking-wider text-zinc-400"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="px-7 sm:px-8 py-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-zinc-500">
                          <div className="flex items-center gap-3.5">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {article.reading_time_minutes}m
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {article.views_count}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Heart className="w-3 h-3 text-[#E5D5C5]" />
                              {article.likes_count || 0}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {article.comments_count || 0}
                            </span>
                          </div>
                          <span className="text-white group-hover:text-[#E5D5C5] inline-flex items-center gap-1 transition-colors">
                            Read <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    </motion.article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};
