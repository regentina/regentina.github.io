import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Heart,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Article, ArticleStatus } from '../../types/article';

interface ArticleListTableProps {
  articles: Article[];
  loading: boolean;
  onCreateNew: () => void;
  onEdit: (article: Article) => void;
  onDelete: (article: Article) => Promise<void>;
  onToggleStatus: (article: Article) => Promise<void>;
}

export const ArticleListTable: React.FC<ArticleListTableProps> = ({
  articles,
  loading,
  onCreateNew,
  onEdit,
  onDelete,
  onToggleStatus,
}) => {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | ArticleStatus>('all');
  const [confirmDelete, setConfirmDelete] = useState<Article | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [articles, search, statusFilter]);

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      setDeletingId(confirmDelete.id);
      await onDelete(confirmDelete);
      setConfirmDelete(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggle = async (article: Article) => {
    try {
      setTogglingId(article.id);
      await onToggleStatus(article);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-3xl text-white font-light">
            Manage <span className="italic text-[#E5D5C5]">Articles</span>
          </h2>
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mt-1">
            {articles.length} total • {articles.filter((a) => a.status === 'published').length} published •{' '}
            {articles.filter((a) => a.status === 'draft').length} drafts
          </p>
        </div>

        <button
          onClick={onCreateNew}
          className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-[#E5D5C5] transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Post New Article</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <label className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, slug, or category..."
            className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#0D0D0D] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#E5D5C5]/60"
          />
        </label>

        <div className="flex items-center gap-2">
          {(['all', 'published', 'draft'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 rounded-full text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-black'
                  : 'bg-[#0D0D0D] text-zinc-400 border border-white/10 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Articles List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 rounded-2xl bg-[#0D0D0D] border border-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 rounded-3xl bg-[#0D0D0D] border border-white/10 text-center space-y-4">
          <FileText className="w-8 h-8 text-zinc-500 mx-auto" />
          <p className="font-editorial text-2xl text-white font-light">
            No articles match your filter.
          </p>
          <button
            onClick={onCreateNew}
            className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-[#E5D5C5] transition-colors cursor-pointer"
          >
            Write First Article
          </button>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#0D0D0D] border border-white/10 overflow-hidden divide-y divide-white/10">
          {filtered.map((article) => (
            <div
              key={article.id}
              className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#121212] transition-colors"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => handleToggle(article)}
                    disabled={togglingId === article.id}
                    title="Click to toggle Published / Draft"
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest cursor-pointer transition-colors ${
                      article.status === 'published'
                        ? 'bg-[#E5D5C5]/15 text-[#E5D5C5] border border-[#E5D5C5]/30 hover:bg-[#E5D5C5]/25'
                        : 'bg-zinc-800 text-zinc-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    {togglingId === article.id ? 'Updating...' : article.status}
                  </button>

                  {article.featured && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-white text-[10px] font-mono uppercase tracking-wider">
                      <Sparkles className="w-2.5 h-2.5 text-[#E5D5C5]" />
                      Featured
                    </span>
                  )}

                  <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                    {article.category}
                  </span>
                </div>

                <h3 className="font-editorial text-2xl text-white font-light leading-snug">
                  {article.title}
                </h3>

                <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-zinc-500">
                  <span>/articles/{article.slug}</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {article.views_count} views
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3 h-3 text-[#E5D5C5]" />
                    {article.likes_count || 0} likes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" />
                    {article.comments_count || 0} comments
                  </span>
                  <span>
                    Updated{' '}
                    {new Intl.DateTimeFormat('en-US', {
                      month: 'short',
                      day: '2-digit',
                      year: 'numeric',
                    }).format(new Date(article.updated_at))}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {article.status === 'published' && (
                  <Link
                    to={`/articles/${article.slug}`}
                    target="_blank"
                    className="px-3.5 py-2 rounded-full border border-white/10 text-xs font-mono uppercase tracking-wider text-zinc-300 hover:text-white hover:border-white/30 transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>View</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}

                <button
                  onClick={() => handleToggle(article)}
                  disabled={togglingId === article.id}
                  className="px-3.5 py-2 rounded-full border border-white/10 text-xs font-mono uppercase tracking-wider text-zinc-300 hover:text-white hover:border-white/30 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{article.status === 'published' ? 'Unpublish' : 'Publish'}</span>
                </button>

                <button
                  onClick={() => onEdit(article)}
                  className="px-3.5 py-2 rounded-full border border-white/15 text-xs font-mono uppercase tracking-wider text-white hover:bg-white hover:text-black transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  onClick={() => setConfirmDelete(article)}
                  className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer"
                  title="Delete article"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060606]/80 backdrop-blur-md">
          <div className="max-w-md w-full rounded-3xl bg-[#121212] border border-white/15 p-7 space-y-5 shadow-2xl">
            <div className="text-xs font-mono uppercase tracking-widest text-red-400">
              Confirm Deletion
            </div>
            <h3 className="font-editorial text-2xl text-white font-light">
              Delete “{confirmDelete.title}”?
            </h3>
            <p className="text-sm text-zinc-400 font-light leading-relaxed">
              This permanently removes the article from the CMS. Historical visitor log paths remain untouched.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={Boolean(deletingId)}
                className="px-4 py-2 rounded-full border border-white/15 text-xs font-mono uppercase tracking-widest text-zinc-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={Boolean(deletingId)}
                className="px-5 py-2 rounded-full bg-red-500 text-white text-xs font-mono uppercase tracking-widest hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-60"
              >
                {deletingId ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
