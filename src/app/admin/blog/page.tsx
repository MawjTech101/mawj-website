"use client";

import { useEffect, useState, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminFormField } from "@/components/admin/AdminFormField";
import { AdminImageUpload } from "@/components/admin/AdminImageUpload";
import { RichEditor } from "@/components/admin/RichEditor";
import {
  fetchTable,
  insertRow,
  updateRow,
  deleteRow,
} from "@/lib/admin-helpers";
import type { BlogPost } from "@/lib/types";

const EMPTY: Partial<BlogPost> = {
  title: "",
  title_ar: "",
  slug: "",
  excerpt: "",
  excerpt_ar: "",
  content: "",
  content_ar: "",
  author: "",
  category: "",
  tags: [],
  featured_image: "",
  status: "draft",
  reading_time: 5,
};

type View = "list" | "editor";
type Lang = "en" | "ar";
type EditorTab = "write" | "preview";

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [tagsInput, setTagsInput] = useState("");
  const [postId, setPostId] = useState("");
  const [view, setView] = useState<View>("list");

  // Language & preview
  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState<EditorTab>("write");

  // URL import
  const [importUrl, setImportUrl] = useState("");
  const [importing, setImporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTable<BlogPost>(
        "blog_posts",
        "published_at",
        false
      );
      setPosts(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setTagsInput("");
    setPostId(crypto.randomUUID());
    setImportUrl("");
    setLang("en");
    setTab("write");
    setView("editor");
  }

  function openEdit(post: BlogPost) {
    setEditing(post);
    setForm(post);
    setTagsInput(post.tags?.join(", ") ?? "");
    setPostId(post.id);
    setImportUrl("");
    setLang("en");
    setTab("write");
    setView("editor");
  }

  async function handleDelete(post: BlogPost) {
    if (!confirm(`Delete "${post.title}"?`)) return;
    await deleteRow("blog_posts", post.id);
    load();
  }

  async function handleImport() {
    if (!importUrl.trim()) return;
    setImporting(true);
    try {
      const res = await fetch("/api/fetch-article", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: importUrl.trim() }),
      });
      if (!res.ok) throw new Error("Failed to fetch article");
      const data = await res.json();

      setForm((prev) => ({
        ...prev,
        title: data.title || prev.title,
        excerpt: data.excerpt || prev.excerpt,
        author: data.author || prev.author,
        content: data.content || prev.content,
        featured_image: data.image || prev.featured_image,
      }));

      if (data.content) {
        const words = data.content.split(/\s+/).length;
        setForm((prev) => ({
          ...prev,
          reading_time: Math.max(1, Math.ceil(words / 200)),
        }));
      }
    } catch (err) {
      alert(`Import failed: ${err}`);
    }
    setImporting(false);
  }

  async function handleSubmit() {
    setSaving(true);
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const payload = { ...form, tags };

    if (!payload.slug && payload.title) {
      payload.slug = payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    }

    try {
      if (editing) {
        await updateRow("blog_posts", editing.id, payload);
      } else {
        await insertRow("blog_posts", { ...payload, id: postId });
      }
      setView("list");
      load();
    } catch (err) {
      alert(String(err));
    }
    setSaving(false);
  }

  function setField(key: string, value: string | number) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // Current language field helpers
  const titleKey = lang === "en" ? "title" : "title_ar";
  const excerptKey = lang === "en" ? "excerpt" : "excerpt_ar";
  const contentKey = lang === "en" ? "content" : "content_ar";

  /* ── List view ─────────────────────────────────────── */

  if (view === "list") {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Blog Posts</h1>
          <button
            onClick={openCreate}
            className="px-4 py-2 text-sm font-semibold text-white bg-mawj-purple rounded-lg hover:bg-mawj-purple/90 transition-colors cursor-pointer"
          >
            + New Post
          </button>
        </div>

        <AdminTable
          loading={loading}
          data={posts}
          columns={[
            { key: "title", label: "Title" },
            {
              key: "status",
              label: "Status",
              render: (p) => (
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    p.status === "published"
                      ? "bg-green-500/10 text-green-400"
                      : "bg-amber-500/10 text-amber-400"
                  }`}
                >
                  {p.status}
                </span>
              ),
            },
            { key: "category", label: "Category" },
            { key: "author", label: "Author" },
            {
              key: "published_at",
              label: "Date",
              render: (p) =>
                p.published_at
                  ? new Date(p.published_at).toLocaleDateString()
                  : "—",
            },
          ]}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      </div>
    );
  }

  /* ── Editor view ───────────────────────────────────── */

  return (
    <div className="max-w-4xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setView("list")}
          className="flex items-center gap-2 text-sm text-mawj-text-secondary hover:text-white transition-colors cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to posts
        </button>
        <div className="flex items-center gap-3">
          {/* Language toggle */}
          <div className="flex items-center bg-mawj-dark-surface border border-mawj-dark-border rounded-lg overflow-hidden">
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                lang === "en"
                  ? "bg-mawj-purple text-white"
                  : "text-mawj-text-secondary hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("ar")}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                lang === "ar"
                  ? "bg-mawj-purple text-white"
                  : "text-mawj-text-secondary hover:text-white"
              }`}
            >
              AR
            </button>
          </div>

          <AdminFormField
            label=""
            name="status-toggle"
            type="select"
            value={form.status ?? "draft"}
            onChange={(v) => setField("status", v)}
            options={[
              { label: "Draft", value: "draft" },
              { label: "Published", value: "published" },
            ]}
          />
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="px-5 py-2 text-sm font-semibold text-white bg-mawj-purple rounded-lg hover:bg-mawj-purple/90 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving..." : editing ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      {/* URL Import */}
      <div className="mb-6 p-4 border border-dashed border-mawj-dark-border rounded-lg bg-mawj-dark-surface/50">
        <p className="text-xs text-mawj-text-secondary mb-2 font-medium uppercase tracking-wider">
          Import from URL
        </p>
        <div className="flex gap-2">
          <input
            type="url"
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            placeholder="Paste a Medium or blog article URL..."
            className="flex-1 px-3.5 py-2.5 bg-mawj-dark border border-mawj-dark-border rounded-lg text-white text-sm placeholder:text-mawj-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-mawj-purple/50 focus:border-mawj-purple transition-all"
          />
          <button
            onClick={handleImport}
            disabled={importing || !importUrl.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-mawj-dark-surface border border-mawj-dark-border rounded-lg hover:bg-mawj-dark-border transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            {importing ? (
              <span className="animate-pulse">Importing...</span>
            ) : (
              "Import"
            )}
          </button>
        </div>
      </div>

      {/* Featured Image */}
      <div className="mb-6">
        <AdminImageUpload
          value={form.featured_image ?? ""}
          folder={`blogs/${postId}`}
          onChange={(url) => setField("featured_image", url)}
        />
      </div>

      {/* Title */}
      <input
        type="text"
        value={(form[titleKey] as string) ?? ""}
        onChange={(e) => setField(titleKey, e.target.value)}
        placeholder={lang === "en" ? "Post title..." : "...عنوان المقال"}
        dir={lang === "ar" ? "rtl" : "ltr"}
        className={`w-full text-3xl font-bold text-white bg-transparent border-none outline-none placeholder:text-mawj-gray mb-4 ${
          lang === "ar" ? "font-arabic text-right" : ""
        }`}
      />

      {/* Excerpt */}
      <textarea
        value={(form[excerptKey] as string) ?? ""}
        onChange={(e) => setField(excerptKey, e.target.value)}
        placeholder={
          lang === "en"
            ? "Write a short excerpt..."
            : "...اكتب مقتطفًا قصيرًا"
        }
        dir={lang === "ar" ? "rtl" : "ltr"}
        rows={2}
        className={`w-full text-base text-mawj-text-secondary bg-transparent border-none outline-none placeholder:text-mawj-gray resize-none mb-6 leading-relaxed ${
          lang === "ar" ? "font-arabic text-right" : ""
        }`}
      />

      {/* Divider */}
      <hr className="border-mawj-dark-border mb-4" />

      {/* Write / Preview tabs */}
      <div className="flex items-center gap-1 mb-3">
        <button
          onClick={() => setTab("write")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            tab === "write"
              ? "bg-mawj-purple/15 text-mawj-purple"
              : "text-mawj-text-secondary hover:text-white"
          }`}
        >
          Write
        </button>
        <button
          onClick={() => setTab("preview")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            tab === "preview"
              ? "bg-mawj-purple/15 text-mawj-purple"
              : "text-mawj-text-secondary hover:text-white"
          }`}
        >
          Preview
        </button>
      </div>

      {/* Content area */}
      {tab === "write" ? (
        <RichEditor
          key={lang}
          content={(form[contentKey] as string) ?? ""}
          onChange={(html) => setField(contentKey, html)}
          placeholder={
            lang === "en"
              ? "Start writing your story..."
              : "...ابدأ كتابة قصتك"
          }
          imageFolder={`blogs/${postId}`}
        />
      ) : (
        <div className="border border-mawj-dark-border rounded-lg bg-mawj-dark min-h-[400px]">
          {/* Preview header */}
          <div className="px-5 py-3 border-b border-mawj-dark-border bg-mawj-dark-surface">
            <p className="text-xs text-mawj-text-secondary font-medium">
              Preview ({lang === "en" ? "English" : "Arabic"})
            </p>
          </div>

          {/* Preview content */}
          <div
            className={`px-5 py-6 ${
              lang === "ar" ? "font-arabic text-right" : ""
            }`}
            dir={lang === "ar" ? "rtl" : "ltr"}
          >
            {/* Title preview */}
            {(form[titleKey] as string) ? (
              <h1 className="text-2xl font-bold text-white mb-2">
                {form[titleKey] as string}
              </h1>
            ) : null}

            {/* Excerpt preview */}
            {(form[excerptKey] as string) ? (
              <p className="text-mawj-text-secondary text-sm mb-4 italic">
                {form[excerptKey] as string}
              </p>
            ) : null}

            {/* Featured image preview */}
            {form.featured_image ? (
              <img
                src={form.featured_image}
                alt="Featured"
                className="w-full max-h-64 object-cover rounded-lg mb-6"
              />
            ) : null}

            {/* HTML content preview */}
            <div
              className="prose-mawj"
              dangerouslySetInnerHTML={{
                __html: (form[contentKey] as string) ?? "",
              }}
            />

            {/* Empty state */}
            {!(form[contentKey] as string) && (
              <p className="text-mawj-gray text-sm italic">
                No content yet. Switch to Write to start.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="mt-8 p-5 border border-mawj-dark-border rounded-lg bg-mawj-dark-surface/50 space-y-4">
        <p className="text-xs font-medium text-mawj-text-secondary uppercase tracking-wider">
          Post Details
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AdminFormField
            label="Slug"
            name="slug"
            value={form.slug ?? ""}
            onChange={(v) => setField("slug", v)}
            placeholder="auto-generated"
          />
          <AdminFormField
            label="Author"
            name="author"
            value={form.author ?? ""}
            onChange={(v) => setField("author", v)}
            required
          />
          <AdminFormField
            label="Category"
            name="category"
            value={form.category ?? ""}
            onChange={(v) => setField("category", v)}
            required
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField
            label="Tags (comma separated)"
            name="tags"
            value={tagsInput}
            onChange={setTagsInput}
            placeholder="AI, Data Science, ML"
          />
          <AdminFormField
            label="Reading Time (min)"
            name="reading_time"
            type="number"
            value={form.reading_time ?? 5}
            onChange={(v) => setField("reading_time", parseInt(v) || 5)}
          />
        </div>
      </div>

      {/* Bottom save */}
      <div className="flex justify-end mt-6 mb-12">
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-6 py-2.5 text-sm font-semibold text-white bg-mawj-purple rounded-lg hover:bg-mawj-purple/90 transition-colors disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Saving..." : editing ? "Update Post" : "Publish Post"}
        </button>
      </div>
    </div>
  );
}
