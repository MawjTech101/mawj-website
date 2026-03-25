"use client";

import { useEffect, useState, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminModal } from "@/components/admin/AdminModal";
import { AdminFormField } from "@/components/admin/AdminFormField";
import { fetchTable, insertRow, updateRow, deleteRow } from "@/lib/admin-helpers";
import type { Project } from "@/lib/types";

const EMPTY: Partial<Project> = {
  title: "",
  title_ar: "",
  slug: "",
  short_description: "",
  short_description_ar: "",
  long_description: "",
  long_description_ar: "",
  challenge: "",
  challenge_ar: "",
  features: "",
  features_ar: "",
  results: "",
  results_ar: "",
  impact: "",
  impact_ar: "",
  thumbnail: "",
  home_image: "",
  images: [],
  logo: "",
  color: "#9D10FF",
  tech_stack: [],
  categories: [],
  project_type: "case-study",
  project_link: "",
  journey: [],
  order: 0,
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [techInput, setTechInput] = useState("");
  const [catInput, setCatInput] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTable<Project>("projects", "order", true);
      setProjects(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setTechInput("");
    setCatInput("");
    setModalOpen(true);
  }

  function openEdit(project: Project) {
    setEditing(project);
    setForm(project);
    setTechInput(project.tech_stack?.join(", ") ?? "");
    setCatInput(project.categories?.join(", ") ?? "");
    setModalOpen(true);
  }

  async function handleDelete(project: Project) {
    if (!confirm(`Delete "${project.title}"?`)) return;
    await deleteRow("projects", project.id);
    load();
  }

  async function handleSubmit() {
    setSaving(true);
    const tech_stack = techInput.split(",").map((t) => t.trim()).filter(Boolean);
    const categories = catInput.split(",").map((t) => t.trim()).filter(Boolean);
    const payload = { ...form, tech_stack, categories };

    if (!payload.slug && payload.title) {
      payload.slug = payload.title!.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    try {
      if (editing) {
        await updateRow("projects", editing.id, payload);
      } else {
        await insertRow("projects", payload);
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
        <h1 className="text-2xl font-bold text-white">Projects</h1>
        <button onClick={openCreate} className="px-4 py-2 text-sm font-semibold text-white bg-mawj-purple rounded-lg hover:bg-mawj-purple/90 transition-colors cursor-pointer">
          + New Project
        </button>
      </div>

      <AdminTable
        loading={loading}
        data={projects}
        columns={[
          { key: "title", label: "Title" },
          {
            key: "project_type",
            label: "Type",
            render: (p) => (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${p.project_type === "product" ? "bg-mawj-purple/10 text-mawj-purple" : "bg-blue-500/10 text-blue-400"}`}>
                {p.project_type}
              </span>
            ),
          },
          { key: "order", label: "Order" },
          {
            key: "tech_stack",
            label: "Tech",
            render: (p) => (
              <span className="text-mawj-text-secondary text-xs">
                {p.tech_stack?.slice(0, 3).join(", ")}
                {(p.tech_stack?.length ?? 0) > 3 ? "..." : ""}
              </span>
            ),
          },
        ]}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Project" : "New Project"}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Title (EN)" name="title" value={form.title ?? ""} onChange={(v) => setField("title", v)} required />
          <AdminFormField label="Title (AR)" name="title_ar" value={form.title_ar ?? ""} onChange={(v) => setField("title_ar", v)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Slug" name="slug" value={form.slug ?? ""} onChange={(v) => setField("slug", v)} placeholder="auto-generated" />
          <AdminFormField label="Type" name="project_type" type="select" value={form.project_type ?? "case-study"} onChange={(v) => setField("project_type", v)} options={[{ label: "Case Study", value: "case-study" }, { label: "Product", value: "product" }]} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Short Description (EN)" name="short_description" type="textarea" rows={3} value={form.short_description ?? ""} onChange={(v) => setField("short_description", v)} required />
          <AdminFormField label="Short Description (AR)" name="short_description_ar" type="textarea" rows={3} value={form.short_description_ar ?? ""} onChange={(v) => setField("short_description_ar", v)} />
        </div>
        <AdminFormField label="Long Description (EN)" name="long_description" type="textarea" rows={6} value={form.long_description ?? ""} onChange={(v) => setField("long_description", v)} required />
        <AdminFormField label="Long Description (AR)" name="long_description_ar" type="textarea" rows={6} value={form.long_description_ar ?? ""} onChange={(v) => setField("long_description_ar", v)} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Challenge (EN)" name="challenge" type="textarea" rows={3} value={form.challenge ?? ""} onChange={(v) => setField("challenge", v)} />
          <AdminFormField label="Challenge (AR)" name="challenge_ar" type="textarea" rows={3} value={form.challenge_ar ?? ""} onChange={(v) => setField("challenge_ar", v)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Features (EN)" name="features" type="textarea" rows={3} value={form.features ?? ""} onChange={(v) => setField("features", v)} />
          <AdminFormField label="Features (AR)" name="features_ar" type="textarea" rows={3} value={form.features_ar ?? ""} onChange={(v) => setField("features_ar", v)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Results (EN)" name="results" type="textarea" rows={3} value={form.results ?? ""} onChange={(v) => setField("results", v)} />
          <AdminFormField label="Impact (EN)" name="impact" type="textarea" rows={3} value={form.impact ?? ""} onChange={(v) => setField("impact", v)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AdminFormField label="Thumbnail URL" name="thumbnail" value={form.thumbnail ?? ""} onChange={(v) => setField("thumbnail", v)} />
          <AdminFormField label="Color" name="color" value={form.color ?? "#9D10FF"} onChange={(v) => setField("color", v)} />
          <AdminFormField label="Order" name="order" type="number" value={form.order ?? 0} onChange={(v) => setField("order", parseInt(v) || 0)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Tech Stack (comma separated)" name="tech_stack" value={techInput} onChange={setTechInput} placeholder="Next.js, Python, Supabase" />
          <AdminFormField label="Categories (comma separated)" name="categories" value={catInput} onChange={setCatInput} placeholder="AI, Legal, SaaS" />
        </div>
        <AdminFormField label="Project Link" name="project_link" value={form.project_link ?? ""} onChange={(v) => setField("project_link", v)} placeholder="https://..." />
      </AdminModal>
    </div>
  );
}
