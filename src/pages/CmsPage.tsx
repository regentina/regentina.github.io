import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Database,
  FileText,
  Layers,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  createArticle,
  createCategory,
  deleteArticle,
  listAllArticles,
  listCategories,
  updateArticle,
} from '../lib/articleService';
import { Article, ArticleInput, Category } from '../types/article';
import { AnalyticsDashboard } from '../components/cms/AnalyticsDashboard';
import { ArticleListTable } from '../components/cms/ArticleListTable';
import { ArticleEditor } from '../components/cms/ArticleEditor';
import { CategoriesManager } from '../components/cms/CategoriesManager';
import { CommentsManager } from '../components/cms/CommentsManager';
import { SupabaseSetupPanel } from '../components/cms/SupabaseSetupPanel';

type CmsTab = 'dashboard' | 'articles' | 'editor' | 'categories' | 'comments' | 'setup';

export const CmsPage: React.FC = () => {
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string>('');

  // Login form state
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // CMS data state
  const [activeTab, setActiveTab] = useState<CmsTab>('dashboard');
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [articlesLoading, setArticlesLoading] = useState<boolean>(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Editorial CMS — Rory Regentina';
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  // Check Supabase session (or local preview session)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const localUnlocked = sessionStorage.getItem('regentina_local_cms_auth') === '1';
      setIsAuthenticated(localUnlocked);
      setAdminEmail('Local Preview Admin');
      setAuthChecked(true);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setIsAuthenticated(Boolean(data.session));
      setAdminEmail(data.session?.user?.email || '');
      setAuthChecked(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session));
      setAdminEmail(session?.user?.email || '');
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadCmsData = useCallback(async () => {
    try {
      setArticlesLoading(true);
      const [articlesData, categoriesData] = await Promise.all([
        listAllArticles(),
        listCategories().catch(() => [] as Category[]),
      ]);
      setArticles(articlesData);
      setCategories(categoriesData);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load CMS data.');
    } finally {
      setArticlesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadCmsData();
    }
  }, [isAuthenticated, loadCmsData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!isSupabaseConfigured || !supabase) {
      sessionStorage.setItem('regentina_local_cms_auth', '1');
      setIsAuthenticated(true);
      return;
    }

    try {
      setAuthLoading(true);
      const { error } = await supabase.auth.signInWithPassword({
        email: emailInput.trim(),
        password: passwordInput,
      });
      if (error) throw error;
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      sessionStorage.removeItem('regentina_local_cms_auth');
    }
    setIsAuthenticated(false);
    setPasswordInput('');
  };

  const handleSaveArticle = async (input: ArticleInput, existingId?: string) => {
    if (existingId) {
      await updateArticle(existingId, input);
      showToast('Article updated successfully.');
    } else {
      await createArticle(input);
      showToast(
        input.status === 'published' ? 'Article published live.' : 'Draft saved.'
      );
    }
    await loadCmsData();
    setEditingArticle(null);
    setActiveTab('articles');
  };

  const handleDeleteArticle = async (article: Article) => {
    await deleteArticle(article.id);
    showToast(`Deleted "${article.title}".`);
    await loadCmsData();
  };

  const handleToggleStatus = async (article: Article) => {
    const nextStatus = article.status === 'published' ? 'draft' : 'published';
    await updateArticle(article.id, {
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      category: article.category,
      tags: article.tags,
      cover_image: article.cover_image,
      seo_title: article.seo_title,
      seo_description: article.seo_description,
      reading_time_minutes: article.reading_time_minutes,
      status: nextStatus,
      featured: article.featured,
      published_at: article.published_at,
    });
    showToast(
      nextStatus === 'published'
        ? `"${article.title}" is now published.`
        : `"${article.title}" moved to drafts.`
    );
    await loadCmsData();
  };

  const handleAddCategoryInline = async (name: string) => {
    const created = await createCategory({ name });
    await loadCmsData();
    showToast(`Category "${created.name}" created.`);
    return created;
  };

  const handleEditById = (articleId: string) => {
    const found = articles.find((a) => a.id === articleId);
    if (found) {
      setEditingArticle(found);
      setActiveTab('editor');
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-dvh bg-[#060606] flex items-center justify-center text-xs font-mono uppercase tracking-widest text-zinc-500">
        Loading Editorial Studio...
      </div>
    );
  }

  // Login Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-dvh bg-[#060606] text-[#D4D4D8] flex flex-col justify-between p-6 sm:p-10">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio</span>
          </Link>
        </div>

        <div className="max-w-md w-full mx-auto p-8 sm:p-10 rounded-3xl bg-[#0D0D0D] border border-white/10 shadow-2xl space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#E5D5C5]">
              <Lock className="w-3.5 h-3.5" />
              <span>Private Editorial Studio</span>
            </div>
            <h1 className="font-editorial text-4xl text-white font-light">
              CMS <span className="italic text-[#E5D5C5]">Sign In</span>
            </h1>
            <p className="text-sm text-zinc-400 font-light">
              {isSupabaseConfigured
                ? 'Sign in with your Supabase admin credentials to manage articles, categories, comments, and analytics.'
                : 'Running in Local Preview Mode (Supabase env vars not yet set). Enter the studio to test all CMS & Analytics features.'}
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {isSupabaseConfigured && (
              <>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="rygentina@gmail.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#060606] border border-white/10 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl bg-[#060606] border border-white/10 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-[#E5D5C5] transition-colors cursor-pointer disabled:opacity-60"
            >
              {authLoading
                ? 'Signing In...'
                : isSupabaseConfigured
                ? 'Sign In to CMS'
                : 'Enter CMS Studio (Local Preview)'}
            </button>
          </form>
        </div>

        <div className="text-center text-[11px] font-mono uppercase tracking-widest text-zinc-600">
          Rory Regentina Editorial System
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#060606] text-[#D4D4D8] flex flex-col">
      {/* CMS Top Bar */}
      <header className="sticky top-0 z-40 bg-[#060606]/90 backdrop-blur-md hairline-border-b">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <Link
              to="/"
              className="text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Portfolio</span>
            </Link>
            <span className="text-zinc-700">/</span>
            <Link
              to="/articles"
              className="text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors"
            >
              Public Articles
            </Link>
            <span className="hidden md:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0D0D0D] border border-white/10 text-[10px] font-mono uppercase tracking-widest text-[#E5D5C5]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-400' : 'bg-[#E5D5C5]'
                }`}
              />
              {isSupabaseConfigured ? 'Supabase Live' : 'Local Preview'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden lg:inline text-xs font-mono text-zinc-500">
              {adminEmail}
            </span>
            <button
              onClick={() => {
                setEditingArticle(null);
                setActiveTab('editor');
              }}
              className="px-4 py-2 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-[#E5D5C5] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Article</span>
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-full border border-white/15 text-zinc-400 hover:text-white hover:border-white/30 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-6 sm:px-10 flex items-center gap-2 pb-3 overflow-x-auto">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-white text-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Visitor Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('articles')}
            className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'articles'
                ? 'bg-white text-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Articles ({articles.length})</span>
          </button>

          <button
            onClick={() => {
              if (activeTab !== 'editor') {
                setEditingArticle(null);
                setActiveTab('editor');
              }
            }}
            className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'editor'
                ? 'bg-white text-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{editingArticle ? 'Editing Post' : 'Post Article'}</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'categories'
                ? 'bg-white text-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Categories ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('comments')}
            className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'comments'
                ? 'bg-white text-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Comments</span>
          </button>

          <button
            onClick={() => setActiveTab('setup')}
            className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-widest inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'setup'
                ? 'bg-white text-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Database Setup</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-10 py-10">
        {activeTab === 'dashboard' && (
          <AnalyticsDashboard onEditArticleById={handleEditById} />
        )}

        {activeTab === 'articles' && (
          <ArticleListTable
            articles={articles}
            loading={articlesLoading}
            onCreateNew={() => {
              setEditingArticle(null);
              setActiveTab('editor');
            }}
            onEdit={(article) => {
              setEditingArticle(article);
              setActiveTab('editor');
            }}
            onDelete={handleDeleteArticle}
            onToggleStatus={handleToggleStatus}
          />
        )}

        {activeTab === 'editor' && (
          <ArticleEditor
            key={editingArticle?.id || 'new-article'}
            initialArticle={editingArticle}
            categories={categories}
            onAddCategory={handleAddCategoryInline}
            onSave={handleSaveArticle}
            onCancel={() => {
              setEditingArticle(null);
              setActiveTab('articles');
            }}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesManager
            categories={categories}
            articles={articles}
            onRefresh={loadCmsData}
            onNotify={showToast}
          />
        )}

        {activeTab === 'comments' && (
          <CommentsManager onNotify={showToast} onChanged={loadCmsData} />
        )}

        {activeTab === 'setup' && (
          <SupabaseSetupPanel onSeeded={loadCmsData} />
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
};
