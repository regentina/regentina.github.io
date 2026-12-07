import { supabase, isSupabaseConfigured } from './supabase';
import { SEED_ARTICLES, SEED_CATEGORIES } from '../data/seedArticles';
import { estimateReadingTime, generateSlug } from './markdown';
import {
  Article,
  ArticleComment,
  ArticleInput,
  Category,
  CategoryInput,
  CommentStatus,
  LikeStatus,
} from '../types/article';

const LOCAL_ARTICLES_KEY = 'regentina_cms_articles_v1';
const LOCAL_CATEGORIES_KEY = 'regentina_cms_categories_v1';
const LOCAL_LIKES_KEY = 'regentina_cms_likes_v1';
const LOCAL_COMMENTS_KEY = 'regentina_cms_comments_v1';

// ----------------------------------------------------------------------------
// Local Fallback Helpers (only used when Supabase env vars are not configured)
// ----------------------------------------------------------------------------
function readLocalArticles(): Article[] {
  try {
    const raw = localStorage.getItem(LOCAL_ARTICLES_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_ARTICLES_KEY, JSON.stringify(SEED_ARTICLES));
      return [...SEED_ARTICLES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SEED_ARTICLES];
  } catch {
    return [...SEED_ARTICLES];
  }
}

function writeLocalArticles(articles: Article[]): void {
  localStorage.setItem(LOCAL_ARTICLES_KEY, JSON.stringify(articles));
}

function readLocalCategories(): Category[] {
  try {
    const raw = localStorage.getItem(LOCAL_CATEGORIES_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_CATEGORIES_KEY, JSON.stringify(SEED_CATEGORIES));
      return [...SEED_CATEGORIES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SEED_CATEGORIES];
  } catch {
    return [...SEED_CATEGORIES];
  }
}

function writeLocalCategories(categories: Category[]): void {
  localStorage.setItem(LOCAL_CATEGORIES_KEY, JSON.stringify(categories));
}

function readLocalComments(): ArticleComment[] {
  try {
    const raw = localStorage.getItem(LOCAL_COMMENTS_KEY);
    if (!raw) {
      const seed: ArticleComment[] = [
        {
          id: 'seed-comment-1',
          article_id: 'seed-article-1',
          author_name: 'Elena M.',
          content:
            'The search intent breakdown before drafting is spot-on. Cutting throat-clearing intros immediately improved our time-on-page.',
          status: 'approved',
          created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ];
      localStorage.setItem(LOCAL_COMMENTS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalComments(comments: ArticleComment[]): void {
  localStorage.setItem(LOCAL_COMMENTS_KEY, JSON.stringify(comments));
}

function normalizeInput(
  input: ArticleInput,
  existing?: Article
): Omit<
  Article,
  'id' | 'views_count' | 'likes_count' | 'comments_count' | 'created_at' | 'updated_at'
> {
  const cleanTitle = input.title.trim();
  const cleanSlug = generateSlug(input.slug || cleanTitle) || `article-${Date.now()}`;
  const cleanTags = (input.tags || []).map((t) => t.trim()).filter(Boolean);
  const readingTime = input.reading_time_minutes || estimateReadingTime(input.content);
  const nowIso = new Date().toISOString();

  let publishedAt = input.published_at ?? existing?.published_at ?? null;
  if (input.status === 'published' && !publishedAt) {
    publishedAt = nowIso;
  }

  return {
    title: cleanTitle,
    slug: cleanSlug,
    excerpt: input.excerpt.trim(),
    content: input.content,
    category: input.category.trim() || 'SEO Content',
    tags: cleanTags,
    cover_image: input.cover_image?.trim() || null,
    seo_title: input.seo_title?.trim() || null,
    seo_description: input.seo_description?.trim() || null,
    reading_time_minutes: readingTime,
    status: input.status,
    featured: Boolean(input.featured),
    published_at: publishedAt,
  };
}

// ----------------------------------------------------------------------------
// Articles CRUD
// ----------------------------------------------------------------------------
export async function listPublishedArticles(): Promise<Article[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []) as Article[];
  }

  return readLocalArticles()
    .filter((a) => a.status === 'published')
    .sort((a, b) => {
      const dateA = new Date(a.published_at || a.created_at).getTime();
      const dateB = new Date(b.published_at || b.created_at).getTime();
      return dateB - dateA;
    });
}

export async function listAllArticles(): Promise<Article[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []) as Article[];
  }

  return readLocalArticles().sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
}

export async function getArticleBySlug(
  slug: string,
  includeDrafts = false
): Promise<Article | null> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('articles').select('*').eq('slug', slug);
    if (!includeDrafts) {
      query = query.eq('status', 'published');
    }
    const { data, error } = await query.maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Article | null) ?? null;
  }

  const articles = readLocalArticles();
  return (
    articles.find((a) => a.slug === slug && (includeDrafts || a.status === 'published')) ??
    null
  );
}

export async function createArticle(input: ArticleInput): Promise<Article> {
  const payload = normalizeInput(input);

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('articles')
      .insert([payload])
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error(`An article with slug "${payload.slug}" already exists.`);
      }
      throw new Error(error.message);
    }
    return data as Article;
  }

  const articles = readLocalArticles();
  if (articles.some((a) => a.slug === payload.slug)) {
    throw new Error(`An article with slug "${payload.slug}" already exists.`);
  }

  const nowIso = new Date().toISOString();
  const created: Article = {
    id: crypto.randomUUID ? crypto.randomUUID() : `local-${Date.now()}`,
    ...payload,
    views_count: 0,
    likes_count: 0,
    comments_count: 0,
    created_at: nowIso,
    updated_at: nowIso,
  };

  writeLocalArticles([created, ...articles]);
  return created;
}

export async function updateArticle(id: string, input: ArticleInput): Promise<Article> {
  if (isSupabaseConfigured && supabase) {
    const { data: existingData } = await supabase
      .from('articles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    const payload = normalizeInput(input, (existingData as Article | null) || undefined);

    const { data, error } = await supabase
      .from('articles')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error(`An article with slug "${payload.slug}" already exists.`);
      }
      throw new Error(error.message);
    }
    return data as Article;
  }

  const articles = readLocalArticles();
  const idx = articles.findIndex((a) => a.id === id);
  if (idx === -1) throw new Error('Article not found.');

  const existing = articles[idx];
  const payload = normalizeInput(input, existing);
  if (articles.some((a) => a.id !== id && a.slug === payload.slug)) {
    throw new Error(`An article with slug "${payload.slug}" already exists.`);
  }

  const updated: Article = {
    ...existing,
    ...payload,
    updated_at: new Date().toISOString(),
  };

  articles[idx] = updated;
  writeLocalArticles(articles);
  return updated;
}

export async function deleteArticle(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const articles = readLocalArticles().filter((a) => a.id !== id);
  writeLocalArticles(articles);
}

export async function incrementArticleView(articleId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.rpc('increment_article_view', { p_article_id: articleId });
    return;
  }

  const articles = readLocalArticles();
  const idx = articles.findIndex((a) => a.id === articleId);
  if (idx !== -1) {
    articles[idx] = {
      ...articles[idx],
      views_count: (articles[idx].views_count || 0) + 1,
    };
    writeLocalArticles(articles);
  }
}

export async function seedStarterArticlesToSupabase(): Promise<number> {
  if (!isSupabaseConfigured || !supabase) return 0;

  const rows = SEED_ARTICLES.map(
    ({ id: _id, likes_count: _l, comments_count: _c, ...rest }) => rest
  );
  const { data, error } = await supabase
    .from('articles')
    .upsert(rows, { onConflict: 'slug', ignoreDuplicates: true })
    .select('id');

  if (error) throw new Error(error.message);
  return data?.length || 0;
}

// ----------------------------------------------------------------------------
// Categories CRUD (Stored in Supabase `categories` table)
// ----------------------------------------------------------------------------
export async function listCategories(): Promise<Category[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw new Error(error.message);
    return (data || []) as Category[];
  }

  return readLocalCategories().sort((a, b) => a.name.localeCompare(b.name));
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const cleanName = input.name.trim();
  if (!cleanName) throw new Error('Category name is required.');
  const cleanSlug = generateSlug(input.slug || cleanName) || `cat-${Date.now()}`;
  const cleanDesc = (input.description || '').trim();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .insert([{ name: cleanName, slug: cleanSlug, description: cleanDesc }])
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error(`Category "${cleanName}" already exists.`);
      }
      throw new Error(error.message);
    }
    return data as Category;
  }

  const existing = readLocalCategories();
  if (
    existing.some(
      (c) =>
        c.slug === cleanSlug || c.name.toLowerCase() === cleanName.toLowerCase()
    )
  ) {
    throw new Error(`Category "${cleanName}" already exists.`);
  }

  const created: Category = {
    id: crypto.randomUUID ? crypto.randomUUID() : `cat-${Date.now()}`,
    name: cleanName,
    slug: cleanSlug,
    description: cleanDesc,
    created_at: new Date().toISOString(),
  };
  writeLocalCategories([...existing, created]);
  return created;
}

export async function updateCategory(
  id: string,
  input: CategoryInput
): Promise<Category> {
  const cleanName = input.name.trim();
  if (!cleanName) throw new Error('Category name is required.');
  const cleanSlug = generateSlug(input.slug || cleanName) || `cat-${Date.now()}`;
  const cleanDesc = (input.description || '').trim();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('categories')
      .update({ name: cleanName, slug: cleanSlug, description: cleanDesc })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error(`Category "${cleanName}" already exists.`);
      }
      throw new Error(error.message);
    }
    return data as Category;
  }

  const categories = readLocalCategories();
  const idx = categories.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error('Category not found.');

  const updated: Category = {
    ...categories[idx],
    name: cleanName,
    slug: cleanSlug,
    description: cleanDesc,
  };
  categories[idx] = updated;
  writeLocalCategories(categories);
  return updated;
}

export async function deleteCategory(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  writeLocalCategories(readLocalCategories().filter((c) => c.id !== id));
}

// ----------------------------------------------------------------------------
// Article Likes (Stored in Supabase `article_likes` via RPC)
// ----------------------------------------------------------------------------
export async function getArticleLikeStatus(
  articleId: string,
  sessionId: string,
  fallbackCount = 0
): Promise<LikeStatus> {
  if (isSupabaseConfigured && supabase) {
    const [{ data: existingLike }, { data: articleRow }] = await Promise.all([
      supabase
        .from('article_likes')
        .select('id')
        .eq('article_id', articleId)
        .eq('session_id', sessionId)
        .maybeSingle(),
      supabase
        .from('articles')
        .select('likes_count')
        .eq('id', articleId)
        .maybeSingle(),
    ]);

    return {
      liked: Boolean(existingLike),
      likes_count: (articleRow as { likes_count?: number } | null)?.likes_count ?? fallbackCount,
    };
  }

  try {
    const raw = localStorage.getItem(LOCAL_LIKES_KEY);
    const likedMap: Record<string, boolean> = raw ? JSON.parse(raw) : {};
    return {
      liked: Boolean(likedMap[`${articleId}:${sessionId}`]),
      likes_count: fallbackCount,
    };
  } catch {
    return { liked: false, likes_count: fallbackCount };
  }
}

export async function toggleArticleLike(
  articleId: string,
  sessionId: string
): Promise<LikeStatus> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('toggle_article_like', {
      p_article_id: articleId,
      p_session_id: sessionId,
    });
    if (error) throw new Error(error.message);
    return data as LikeStatus;
  }

  const raw = localStorage.getItem(LOCAL_LIKES_KEY);
  const likedMap: Record<string, boolean> = raw ? JSON.parse(raw) : {};
  const key = `${articleId}:${sessionId}`;
  const nextLiked = !likedMap[key];
  if (nextLiked) {
    likedMap[key] = true;
  } else {
    delete likedMap[key];
  }
  localStorage.setItem(LOCAL_LIKES_KEY, JSON.stringify(likedMap));

  const articles = readLocalArticles();
  const idx = articles.findIndex((a) => a.id === articleId);
  let nextCount = 0;
  if (idx !== -1) {
    nextCount = Math.max(0, (articles[idx].likes_count || 0) + (nextLiked ? 1 : -1));
    articles[idx] = { ...articles[idx], likes_count: nextCount };
    writeLocalArticles(articles);
  }
  return { liked: nextLiked, likes_count: nextCount };
}

// ----------------------------------------------------------------------------
// Article Comments (Stored in Supabase `article_comments`)
// ----------------------------------------------------------------------------
export async function listArticleComments(
  articleId: string
): Promise<ArticleComment[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('article_comments')
      .select('id, article_id, author_name, content, status, created_at')
      .eq('article_id', articleId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []) as ArticleComment[];
  }

  return readLocalComments()
    .filter((c) => c.article_id === articleId && c.status === 'approved')
    .sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
}

export async function postArticleComment(
  articleId: string,
  authorName: string,
  content: string
): Promise<ArticleComment> {
  const cleanName = authorName.trim();
  const cleanContent = content.trim();
  if (!cleanName) throw new Error('Please enter your name.');
  if (!cleanContent) throw new Error('Please write a comment.');

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('article_comments')
      .insert([
        {
          article_id: articleId,
          author_name: cleanName,
          content: cleanContent,
          status: 'approved',
        },
      ])
      .select('id, article_id, author_name, content, status, created_at')
      .single();

    if (error) throw new Error(error.message);
    return data as ArticleComment;
  }

  const created: ArticleComment = {
    id: crypto.randomUUID ? crypto.randomUUID() : `cmt-${Date.now()}`,
    article_id: articleId,
    author_name: cleanName,
    content: cleanContent,
    status: 'approved',
    created_at: new Date().toISOString(),
  };
  const comments = readLocalComments();
  writeLocalComments([created, ...comments]);

  const articles = readLocalArticles();
  const idx = articles.findIndex((a) => a.id === articleId);
  if (idx !== -1) {
    articles[idx] = {
      ...articles[idx],
      comments_count: (articles[idx].comments_count || 0) + 1,
    };
    writeLocalArticles(articles);
  }
  return created;
}

export async function listAllComments(): Promise<ArticleComment[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('article_comments')
      .select('id, article_id, author_name, content, status, created_at, articles(title, slug)')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) throw new Error(error.message);
    return (data || []).map((row: Record<string, unknown>) => {
      const rel = row.articles as { title?: string; slug?: string } | null;
      return {
        id: String(row.id),
        article_id: String(row.article_id),
        author_name: String(row.author_name),
        content: String(row.content),
        status: row.status as CommentStatus,
        created_at: String(row.created_at),
        article_title: rel?.title,
        article_slug: rel?.slug,
      };
    });
  }

  const articles = readLocalArticles();
  return readLocalComments()
    .map((c) => {
      const art = articles.find((a) => a.id === c.article_id);
      return {
        ...c,
        article_title: art?.title,
        article_slug: art?.slug,
      };
    })
    .sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
}

export async function updateCommentStatus(
  commentId: string,
  status: CommentStatus
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('article_comments')
      .update({ status })
      .eq('id', commentId);
    if (error) throw new Error(error.message);
    return;
  }

  const comments = readLocalComments().map((c) =>
    c.id === commentId ? { ...c, status } : c
  );
  writeLocalComments(comments);
}

export async function deleteComment(commentId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('article_comments')
      .delete()
      .eq('id', commentId);
    if (error) throw new Error(error.message);
    return;
  }

  writeLocalComments(readLocalComments().filter((c) => c.id !== commentId));
}

// ----------------------------------------------------------------------------
// Cover Image Upload (Supabase Storage bucket: "article-images")
// ----------------------------------------------------------------------------
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadArticleCoverImage(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    throw new Error('Unsupported file format. Please upload a JPG, PNG, or WebP image.');
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Image file is too large. Maximum allowed size is 5 MB.');
  }

  if (isSupabaseConfigured && supabase) {
    const ext =
      file.type === 'image/png'
        ? 'png'
        : file.type === 'image/webp'
        ? 'webp'
        : 'jpg';
    const baseName = file.name
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'cover';
    const uniqueSuffix =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID().slice(0, 8)
        : Math.random().toString(36).slice(2, 10);
    const filePath = `covers/${Date.now()}-${baseName}-${uniqueSuffix}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('article-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      throw new Error(
        `Upload failed: ${uploadError.message}. Ensure the public "article-images" bucket and Storage policies exist in Supabase.`
      );
    }

    const { data } = supabase.storage
      .from('article-images')
      .getPublicUrl(filePath);

    if (!data?.publicUrl) {
      throw new Error('Image uploaded, but failed to retrieve public URL.');
    }

    return data.publicUrl;
  }

  // Local Preview Mode fallback
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}
