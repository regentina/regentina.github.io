import React, { useState } from 'react';
import { Edit3, FolderPlus, Layers, Trash2, Check, X } from 'lucide-react';
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from '../../lib/articleService';
import { Article, Category } from '../../types/article';

interface CategoriesManagerProps {
  categories: Category[];
  articles: Article[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const CategoriesManager: React.FC<CategoriesManagerProps> = ({
  categories,
  articles,
  onRefresh,
  onNotify,
}) => {
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const countArticlesInCategory = (catName: string) =>
    articles.filter((a) => a.category.toLowerCase() === catName.toLowerCase()).length;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!newName.trim()) {
      setError('Category name is required.');
      return;
    }

    try {
      setAdding(true);
      const created = await createCategory({
        name: newName.trim(),
        description: newDesc.trim(),
      });
      setNewName('');
      setNewDesc('');
      await onRefresh();
      onNotify(`Category "${created.name}" added.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add category.');
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditDesc(cat.description || '');
    setError(null);
  };

  const handleSaveEdit = async (id: string) => {
    setError(null);
    try {
      setSavingEdit(true);
      await updateCategory(id, {
        name: editName.trim(),
        description: editDesc.trim(),
      });
      setEditingId(null);
      await onRefresh();
      onNotify('Category updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update category.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    setError(null);
    try {
      setDeletingId(cat.id);
      await deleteCategory(cat.id);
      await onRefresh();
      onNotify(`Category "${cat.name}" deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete category.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-editorial text-3xl text-white font-light">
          Article <span className="italic text-[#E5D5C5]">Categories</span>
        </h2>
        <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mt-1">
          Create and organize editorial topics stored in Supabase
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/40 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Add Category Form */}
      <form
        onSubmit={handleAdd}
        className="p-6 sm:p-7 rounded-3xl bg-[#0D0D0D] border border-white/10 space-y-4"
      >
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E5D5C5]">
          <FolderPlus className="w-4 h-4" />
          <span>Add New Category</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
              Category Name *
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Hospitality Brand"
              className="w-full px-4 py-2.5 rounded-xl bg-[#060606] border border-white/10 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60"
            />
          </div>

          <div className="md:col-span-6">
            <label className="block text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-2">
              Description (Optional)
            </label>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description for this topic..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#060606] border border-white/10 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#E5D5C5]/60"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={adding}
              className="w-full py-2.5 px-4 rounded-full bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-[#E5D5C5] transition-colors cursor-pointer disabled:opacity-50"
            >
              {adding ? 'Adding...' : 'Add Category'}
            </button>
          </div>
        </div>
      </form>

      {/* Categories List */}
      <div className="rounded-3xl bg-[#0D0D0D] border border-white/10 overflow-hidden divide-y divide-white/10">
        {categories.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Layers className="w-7 h-7 text-zinc-500 mx-auto" />
            <p className="text-sm text-zinc-400">No categories found yet.</p>
          </div>
        ) : (
          categories.map((cat) => {
            const count = countArticlesInCategory(cat.name);
            const isEditing = editingId === cat.id;

            return (
              <div
                key={cat.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#121212] transition-colors"
              >
                {isEditing ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="px-3.5 py-2 rounded-xl bg-[#060606] border border-white/15 text-sm text-white focus:outline-none focus:border-[#E5D5C5]"
                    />
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder="Description..."
                      className="px-3.5 py-2 rounded-xl bg-[#060606] border border-white/15 text-sm text-zinc-300 focus:outline-none focus:border-[#E5D5C5]"
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-editorial text-2xl text-white font-light">
                        {cat.name}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono uppercase tracking-wider text-[#E5D5C5]">
                        {count} {count === 1 ? 'article' : 'articles'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 font-light">
                      {cat.description || `Slug: /${cat.slug}`}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-2 shrink-0">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => handleSaveEdit(cat.id)}
                        disabled={savingEdit}
                        className="px-3.5 py-2 rounded-full bg-white text-black text-xs font-mono uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-2 rounded-full border border-white/15 text-zinc-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEdit(cat)}
                        className="px-3.5 py-2 rounded-full border border-white/15 text-xs font-mono uppercase tracking-wider text-white hover:bg-white hover:text-black transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(cat)}
                        disabled={deletingId === cat.id}
                        className="p-2 rounded-full border border-white/10 text-zinc-400 hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer disabled:opacity-50"
                        title="Delete category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
