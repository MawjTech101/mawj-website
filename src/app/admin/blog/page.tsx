"use client";

import { useEffect, useState, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminModal } from "@/components/admin/AdminModal";
import { AdminFormField } from "@/components/admin/AdminFormField";
import { fetchTable, insertRow, updateRow, deleteRow } from "@/lib/admin-helpers";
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

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [tagsInput, setTagsInput] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTable<BlogPost>("blog_posts", "published_at", false);
      setPosts(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setTagsInput("");
    setModalOpen(true);
  }

  function openEdit(post: BlogPost) {
    setEditing(post);
    setForm(post);
    setTagsInput(post.tags?.join(", ") ?? "");
    setModalOpen(true);
  }

  async function handleDelete(post: BlogPost) {
    if (!confirm(`Delete "${post.title}"?`)) return;
    await deleteRow("blog_posts", post.id);
    load();
  }

  async function handleSubmit() {
    setSaving(true);
    const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
    const payload = { ...form, tags };

    // Auto-generate slug from title if empty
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
        await insertRow("blog_posts", payload);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      alert(String(err));
    }
    setSaving(false);
  }

  function setField(key: string, value: string | number) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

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

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Post" : "New Post"}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Title (EN)" name="title" value={form.title ?? ""} onChange={(v) => setField("title", v)} required />
          <AdminFormField label="Title (AR)" name="title_ar" value={form.title_ar ?? ""} onChange={(v) => setField("title_ar", v)} />
        </div>
        <AdminFormField label="Slug" name="slug" value={form.slug ?? ""} onChange={(v) => setField("slug", v)} placeholder="auto-generated from title" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Excerpt (EN)" name="excerpt" type="textarea" rows={3} value={form.excerpt ?? ""} onChange={(v) => setField("excerpt", v)} required />
          <AdminFormField label="Excerpt (AR)" name="excerpt_ar" type="textarea" rows={3} value={form.excerpt_ar ?? ""} onChange={(v) => setField("excerpt_ar", v)} />
        </div>
        <AdminFormField label="Content (EN)" name="content" type="textarea" rows={10} value={form.content ?? ""} onChange={(v) => setField("content", v)} required />
        <AdminFormField label="Content (AR)" name="content_ar" type="textarea" rows={10} value={form.content_ar ?? ""} onChange={(v) => setField("content_ar", v)} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AdminFormField label="Author" name="author" value={form.author ?? ""} onChange={(v) => setField("author", v)} required />
          <AdminFormField label="Category" name="category" value={form.category ?? ""} onChange={(v) => setField("category", v)} required />
          <AdminFormField
            label="Status"
            name="status"
            type="select"
            value={form.status ?? "draft"}
            onChange={(v) => setField("status", v)}
            options={[
              { label: "Draft", value: "draft" },
              { label: "Published", value: "published" },
            ]}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Tags (comma separated)" name="tags" value={tagsInput} onChange={setTagsInput} placeholder="AI, Legal, NLP" />
          <AdminFormField label="Reading Time (min)" name="reading_time" type="number" value={form.reading_time ?? 5} onChange={(v) => setField("reading_time", parseInt(v) || 5)} />
        </div>
        <AdminFormField label="Featured Image URL" name="featured_image" value={form.featured_image ?? ""} onChange={(v) => setField("featured_image", v)} placeholder="/images/blog/my-post.png" />
      </AdminModal>
    </div>
  );
}
