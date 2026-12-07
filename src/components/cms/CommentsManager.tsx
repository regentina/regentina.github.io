import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, ExternalLink, MessageSquare, RefreshCw, Trash2 } from 'lucide-react';
import {
  deleteComment,
  listAllComments,
  updateCommentStatus,
} from '../../lib/articleService';
import { ArticleComment } from '../../types/article';

interface CommentsManagerProps {
  onNotify: (msg: string) => void;
  onChanged?: () => void;
}

export const CommentsManager: React.FC<CommentsManagerProps> = ({
  onNotify,
  onChanged,
}) => {
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadComments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await listAllComments();
      setComments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleToggleVisibility = async (comment: ArticleComment) => {
    const nextStatus = comment.status === 'approved' ? 'hidden' : 'approved';
    try {
      setBusyId(comment.id);
      await updateCommentStatus(comment.id, nextStatus);
      await loadComments();
      onChanged?.();
      onNotify(
        nextStatus === 'approved'
          ? 'Comment is now visible.'
          : 'Comment hidden from public view.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (comment: ArticleComment) => {
    try {
      setBusyId(comment.id);
      await deleteComment(comment.id);
      await loadComments();
      onChanged?.();
      onNotify('Comment deleted.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-3xl text-white font-light">
            Reader <span className="italic text-[#E5D5C5]">Comments</span>
          </h2>
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mt-1">
            {comments.length} total • {comments.filter((c) => c.status === 'approved').length} visible •{' '}
            {comments.filter((c) => c.status === 'hidden').length} hidden
          </p>
        </div>

        <button
          onClick={loadComments}
          disabled={loading}
          className="p-2.5 rounded-full bg-[#0D0D0D] border border-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          title="Refresh comments"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/40 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-[#0D0D0D] border border-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="p-12 rounded-3xl bg-[#0D0D0D] border border-white/10 text-center space-y-3">
          <MessageSquare className="w-8 h-8 text-zinc-500 mx-auto" />
          <p className="font-editorial text-2xl text-white font-light">
            No reader comments yet.
          </p>
          <p className="text-sm text-zinc-400 font-light">
            Comments posted on published articles will appear here for moderation.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#0D0D0D] border border-white/10 overflow-hidden divide-y divide-white/10">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#121212] transition-colors"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-widest ${
                      comment.status === 'approved'
                        ? 'bg-[#E5D5C5]/15 text-[#E5D5C5]'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {comment.status}
                  </span>
                  <span className="text-white">{comment.author_name}</span>
                  <span className="text-zinc-600">•</span>
                  <span className="text-zinc-500">
                    {new Intl.DateTimeFormat('en-US', {
                      month: 'short',
                      day: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    }).format(new Date(comment.created_at))}
                  </span>
                </div>

                <p className="text-sm text-zinc-300 font-light leading-relaxed">
                  {comment.content}
                </p>

                {comment.article_title && (
                  <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500">
                    <span>On:</span>
                    {comment.article_slug ? (
                      <Link
                        to={`/articles/${comment.article_slug}`}
                        target="_blank"
                        className="text-[#E5D5C5] hover:underline inline-flex items-center gap-1"
                      >
                        <span>{comment.article_title}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    ) : (
                      <span>{comment.article_title}</span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleToggleVisibility(comment)}
                  disabled={busyId === comment.id}
                  className="px-3.5 py-2 rounded-full border border-white/15 text-xs font-mono uppercase tracking-wider text-zinc-300 hover:text-white hover:border-white/30 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {comment.status === 'approved' ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleDelete(comment)}
                  disabled={busyId === comment.id}
                  className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer"
                  title="Delete comment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
