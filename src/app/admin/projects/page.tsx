"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Image from "next/image";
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
  color: "#A855F7",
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
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const imagesInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const data = await fetchTable<Project>("projects", "order", true);
      setProjects(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const open = async () => {
      await load();
    };
    void open();
  }, [load]);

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

  async function uploadViaApi(file: File, storagePath: string): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("path", storagePath);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Upload failed");
    return json.url;
  }

  async function handleThumbnailUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const slug = form.slug || "project";
      const ext = file.name.split(".").pop();
      const path = `images/portfolio/${slug}/thumb-${Date.now()}.${ext}`;
      const url = await uploadViaApi(file, path);
      setForm((prev) => ({ ...prev, thumbnail: url }));
    } catch (err) {
      alert("Upload failed: " + String(err));
    }
    setUploadingThumb(false);
    if (thumbInputRef.current) thumbInputRef.current.value = "";
  }

  async function handleImagesUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    try {
      const slug = form.slug || "project";
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = file.name.split(".").pop();
        const path = `images/portfolio/${slug}/gallery/img-${Date.now()}-${i}.${ext}`;
        const url = await uploadViaApi(file, path);
        newUrls.push(url);
      }
      setForm((prev) => ({
        ...prev,
        images: [...(prev.images || []), ...newUrls],
      }));
    } catch (err) {
      alert("Upload failed: " + String(err));
    }
    setUploadingImages(false);
    if (imagesInputRef.current) imagesInputRef.current.value = "";
  }

  function removeImage(index: number) {
    setForm((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== index),
    }));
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

        {/* Thumbnail Upload */}
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1.5">Thumbnail</label>
          <div className="flex items-center gap-3">
            {form.thumbnail && (
              <div className="relative w-16 h-16 rounded border border-white/10 overflow-hidden flex-shrink-0">
                <Image src={form.thumbnail} alt="Thumbnail" fill className="object-cover" sizes="64px" />
              </div>
            )}
            <div className="flex-1">
              <input
                ref={thumbInputRef}
                type="file"
                accept="image/*"
                onChange={handleThumbnailUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => thumbInputRef.current?.click()}
                disabled={uploadingThumb}
                className="px-3 py-1.5 text-xs font-medium text-white bg-white/10 rounded hover:bg-white/20 transition-colors disabled:opacity-50"
              >
                {uploadingThumb ? "Uploading..." : form.thumbnail ? "Change Thumbnail" : "Upload Thumbnail"}
              </button>
              {form.thumbnail && (
                <>
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, thumbnail: "" }))}
                    className="px-3 py-1.5 text-xs font-medium text-red-400 bg-red-500/10 rounded hover:bg-red-500/20 transition-colors ml-2"
                  >
                    Remove
                  </button>
                  <p className="text-xs text-white/30 mt-1 truncate max-w-[300px]">{form.thumbnail}</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Gallery Images Upload */}
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1.5">Gallery Images</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {(form.images || []).map((url, i) => (
              <div key={i} className="relative w-20 h-20 rounded border border-white/10 overflow-hidden group">
                <Image src={url} alt={`Image ${i + 1}`} fill className="object-cover" sizes="80px" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500/80 rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  x
                </button>
              </div>
            ))}
          </div>
          <input
            ref={imagesInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImagesUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => imagesInputRef.current?.click()}
            disabled={uploadingImages}
            className="px-3 py-1.5 text-xs font-medium text-white bg-white/10 rounded hover:bg-white/20 transition-colors disabled:opacity-50"
          >
            {uploadingImages ? "Uploading..." : "+ Add Images"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Color" name="color" value={form.color ?? "#A855F7"} onChange={(v) => setField("color", v)} />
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
