import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bold,
  Code,
  Eye,
  FolderPlus,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  Loader2,
  Quote,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  estimateReadingTime,
  generateSlug,
  renderMarkdownToHtml,
} from '../../lib/markdown';
import { uploadArticleCoverImage } from '../../lib/articleService';
import { Article, ArticleInput, ArticleStatus, Category } from '../../types/article';

interface ArticleEditorProps {
  initialArticle: Article | null;
  categories: Category[];
  onAddCategory: (name: string) => Promise<Category>;
  onSave: (input: ArticleInput, existingId?: string) => Promise<void>;
  onCancel: () => void;
}

export const ArticleEditor: React.FC<ArticleEditorProps> = ({
  initialArticle,
  categories,
  onAddCategory,
  onSave,
  onCancel,
}) => {
  const isEditing = Boolean(initialArticle);

  const [title, setTitle] = useState<string>(initialArticle?.title || '');
  const [slug, setSlug] = useState<string>(initialArticle?.slug || '');
  const [slugTouched, setSlugTouched] = useState<boolean>(isEditing);
  const [category, setCategory] = useState<string>(
    initialArticle?.category || categories[0]?.name || 'SEO Content'
  );
  const [showNewCatInput, setShowNewCatInput] = useState<boolean>(false);
  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [creatingCat, setCreatingCat] = useState<boolean>(false);
  const [tagsRaw, setTagsRaw] = useState<string>(
    initialArticle?.tags?.join(', ') || ''
  );
  const [coverImage, setCoverImage] = useState<string>(
    initialArticle?.cover_image || ''
  );
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const [imageDragActive, setImageDragActive] = useState<boolean>(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [excerpt, setExcerpt] = useState<string>(initialArticle?.excerpt || '');
  const [content, setContent] = useState<string>(initialArticle?.content || '');
  const [seoTitle, setSeoTitle] = useState<string>(
    initialArticle?.seo_title || ''
  );
  const [seoDescription, setSeoDescription] = useState<string>(
    initialArticle?.seo_description || ''
  );
  const [featured, setFeatured] = useState<boolean>(
    initialArticle?.featured || false
  );
  const [viewMode, setViewMode] = useState<'write' | 'split' | 'preview'>('split');
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCoverFile = async (file: File | undefined | null) => {
    if (!file || uploadingImage) return;
    setImageError(null);
    try {
      setUploadingImage(true);
      const publicUrl = await uploadArticleCoverImage(file);
      setCoverImage(publicUrl);
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : 'Failed to upload cover image.'
      );
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(generateSlug(val));
    }
  };

  const readingTime = useMemo(() => estimateReadingTime(content), [content]);
  const wordCount = useMemo(() => {
    const clean = content.trim();
    return clean ? clean.split(/\s+/).filter(Boolean).length : 0;
  }, [content]);

  const previewHtml = useMemo(() => renderMarkdownToHtml(content), [content]);

  const insertMarkdown = (prefix: string, suffix = '', placeholder = 'text') => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const before = content.slice(0, start);
    const after = content.slice(end);
    const next = `${before}${prefix}${selected}${suffix}${after}`;

    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + prefix.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const submitWithStatus = async (status: ArticleStatus) => {
    setError(null);
    if (!title.trim()) {
      setError('Article title is required.');
      return;
    }
    if (!content.trim()) {
      setError('Article body content cannot be empty.');
      return;
    }

    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      setSaving(true);
      await onSave(
        {
          title: title.trim(),
          slug: slug.trim() || generateSlug(title),
          excerpt:
            excerpt.trim() ||
            content
              .replace(/[#*_`>\[\]()!-]/g, '')
              .trim()
              .slice(0, 180),
          content,
          category: category.trim() || 'Editorial',
          tags,
          cover_image: coverImage.trim() || null,
          seo_title: seoTitle.trim() || null,
          seo_description: seoDescription.trim() || null,
          reading_time_minutes: readingTime,
          status,
          featured,
        },
        initialArticle?.id
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save article.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 hairline-border-b">
        <div className="flex items-center gap-4">
          <button
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to List</span>
          </button>
          <span className="text-zinc-700">/</span>
          <span className="text-xs font-mono uppercase tracking-widest text-[#E5D5C5]">
            {isEditing ? 'Edit Article' : 'New Article'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving || uploadingImage}
            onClick={() => submitWithStatus('draft')}
            className="px-4 py-2.5 rounded-full border border-white/20 text-xs font-mono uppercase tracking-widest text-white hover:bg-white/10 transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save as Draft'}</span>
          </button>

          <button
            type="button"
            disabled={saving || uploadingImage}
            onClick={() => submitWithStatus('published')}
            className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-[#E5D5C5] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {saving
                ? 'Publishing...'
                : isEditing && initialArticle?.status === 'published'
                ? 'Update Published'
                : 'Publish Article'}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/40 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Metadata Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-5 p-6 sm:p-7 rounded-3xl bg-[#0D0D0D] border border-white/10">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
              Headline *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. How to Structure Long-Form Travel Guides That Rank"
              className="w-full px-4 py-3 rounded-xl bg-[#060606] border border-white/10 font-editorial text-2xl sm:text-3xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
                URL Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(generateSlug(e.target.value));
                }}
                placeholder="url-friendly-slug"
                className="w-full px-4 py-2.5 rounded-xl bg-[#060606] border border-white/10 font-mono text-xs text-[#E5D5C5] placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500">
                  Category
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewCatInput((v) => !v)}
                  className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-[#E5D5C5] hover:text-white cursor-pointer"
                >
                  <FolderPlus className="w-3 h-3" />
                  <span>{showNewCatInput ? 'Close' : '+ New Category'}</span>
                </button>
              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#060606] border border-white/10 text-sm text-white focus:outline-none focus:border-[#E5D5C5]/60"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
                {!categories.some((c) => c.name === category) && category && (
                  <option value={category}>{category}</option>
                )}
              </select>

              {showNewCatInput && (
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#060606] border border-white/15 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]"
                  />
                  <button
                    type="button"
                    disabled={creatingCat || !newCategoryName.trim()}
                    onClick={async () => {
                      if (!newCategoryName.trim()) return;
                      try {
                        setCreatingCat(true);
                        const created = await onAddCategory(newCategoryName.trim());
                        setCategory(created.name);
                        setNewCategoryName('');
                        setShowNewCatInput(false);
                      } catch (err) {
                        setError(
                          err instanceof Error ? err.message : 'Failed to create category.'
                        );
                      } finally {
                        setCreatingCat(false);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#E5D5C5] text-black text-[10px] font-mono uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    {creatingCat ? '...' : 'Add'}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
              Excerpt / Editorial Summary
            </label>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="A concise 1-2 sentence hook shown on the Articles listing and at the top of the essay..."
              className="w-full px-4 py-3 rounded-xl bg-[#060606] border border-white/10 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60 resize-y"
            />
          </div>
        </div>

        {/* Right Column: Publishing & SEO Settings */}
        <div className="lg:col-span-4 space-y-5 p-6 sm:p-7 rounded-3xl bg-[#0D0D0D] border border-white/10">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="SEO Writing, WordPress, Travel"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060606] border border-white/10 text-xs font-mono text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
              Cover Image (Optional)
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={(e) => handleCoverFile(e.target.files?.[0])}
              className="hidden"
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!uploadingImage) setImageDragActive(true);
              }}
              onDragEnter={(e) => {
                e.preventDefault();
                if (!uploadingImage) setImageDragActive(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setImageDragActive(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setImageDragActive(false);
                void handleCoverFile(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-2xl transition-all overflow-hidden ${
                imageDragActive
                  ? 'border border-[#E5D5C5] bg-[#E5D5C5]/5'
                  : coverImage
                  ? 'border border-white/10 bg-[#060606]'
                  : 'border border-dashed border-white/15 bg-[#060606] hover:border-[#E5D5C5]/50'
              }`}
            >
              {uploadingImage ? (
                <div className="py-8 px-4 flex flex-col items-center justify-center text-center gap-2.5">
                  <Loader2 className="w-5 h-5 text-[#E5D5C5] animate-spin" />
                  <div className="text-xs font-mono uppercase tracking-widest text-white">
                    Uploading Image...
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500">
                    Saving to Supabase Storage
                  </div>
                </div>
              ) : coverImage ? (
                <div>
                  <div className="relative h-36 w-full bg-[#121212] overflow-hidden">
                    <img
                      src={coverImage}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-3.5 py-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 truncate">
                      Cover attached
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-2.5 py-1 rounded-full border border-white/15 text-[10px] font-mono uppercase tracking-wider text-zinc-200 hover:bg-white hover:text-black transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Replace</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCoverImage('');
                          setImageError(null);
                        }}
                        className="px-2.5 py-1 rounded-full border border-white/10 text-[10px] font-mono uppercase tracking-wider text-zinc-400 hover:text-red-400 hover:border-red-500/40 transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-6 px-4 flex flex-col items-center justify-center text-center gap-2 cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-[#121212] border border-white/10 flex items-center justify-center text-[#E5D5C5]">
                    <ImagePlus className="w-4 h-4" />
                  </div>
                  <div className="text-xs text-zinc-200 font-light">
                    Drop cover image or{' '}
                    <span className="text-[#E5D5C5] underline underline-offset-4">
                      browse file
                    </span>
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
                    JPG, PNG, WebP • Max 5MB
                  </div>
                </button>
              )}
            </div>

            {imageError && (
              <p className="mt-2 text-xs text-red-400 font-light">{imageError}</p>
            )}
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#060606] border border-white/10 cursor-pointer">
            <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-200">
              <Sparkles className="w-3.5 h-3.5 text-[#E5D5C5]" />
              Featured Essay
            </span>
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="w-4 h-4 accent-[#E5D5C5]"
            />
          </label>

          <div className="pt-2 border-t border-white/10 space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#E5D5C5]">
              SEO Metadata (Optional)
            </div>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Custom SEO Title"
              className="w-full px-3.5 py-2 rounded-xl bg-[#060606] border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60"
            />
            <textarea
              rows={2}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Meta description (150-160 chars)"
              className="w-full px-3.5 py-2 rounded-xl bg-[#060606] border border-white/10 text-xs text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Markdown Body Workspace */}
      <div className="rounded-3xl bg-[#0D0D0D] border border-white/10 overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#121212]">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => insertMarkdown('## ', '', 'Section Heading')}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
              title="Heading 2"
            >
              <Heading2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('### ', '', 'Subheading')}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
              title="Heading 3"
            >
              <Heading3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('**', '**', 'bold text')}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
              title="Bold"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('*', '*', 'italic text')}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
              title="Italic"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('> ', '', 'Pull quote')}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
              title="Blockquote"
            >
              <Quote className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('- ', '', 'List item')}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
              title="Bullet List"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('[', '](https://example.com)', 'link label')}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
              title="Link"
            >
              <Link2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('`', '`', 'code')}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
              title="Inline Code"
            >
              <Code className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[11px] font-mono text-zinc-500">
              {wordCount} words • {readingTime} min read
            </span>

            <div className="flex items-center rounded-full bg-[#060606] border border-white/10 p-0.5">
              {(['write', 'split', 'preview'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest cursor-pointer transition-colors ${
                    viewMode === mode
                      ? 'bg-white text-black'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Editor & Preview Panes */}
        <div
          className={`grid grid-cols-1 ${
            viewMode === 'split' ? 'lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/10' : ''
          }`}
        >
          {viewMode !== 'preview' && (
            <div className="p-5">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={18}
                placeholder="Write your article in Markdown...&#10;&#10;## Section Heading&#10;Start writing your story..."
                className="w-full h-full min-h-[420px] bg-transparent text-sm sm:text-base font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none leading-relaxed resize-y"
              />
            </div>
          )}

          {viewMode !== 'write' && (
            <div className="p-6 sm:p-8 bg-[#060606]/60 min-h-[420px] max-h-[650px] overflow-y-auto">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-6 pb-3 border-b border-white/10">
                <Eye className="w-3.5 h-3.5 text-[#E5D5C5]" />
                <span>Live Editorial Preview</span>
              </div>
              {content.trim() ? (
                <div
                  className="editorial-prose"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              ) : (
                <p className="text-sm text-zinc-600 italic">
                  Start typing Markdown on the left to preview your formatted essay...
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
