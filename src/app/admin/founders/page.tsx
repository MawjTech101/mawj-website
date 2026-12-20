"use client";

import { useEffect, useState, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminModal } from "@/components/admin/AdminModal";
import { AdminFormField } from "@/components/admin/AdminFormField";
import { fetchTable, insertRow, updateRow, deleteRow } from "@/lib/admin-helpers";
import type { Founder, JourneyMilestone } from "@/lib/types";

/* ── Founders ── */

const EMPTY_FOUNDER: Partial<Founder> = {
  name: "", name_ar: "", title: "", title_ar: "", bio: "", bio_ar: "",
  expertise: [], photo: "", order: 0,
};

/* ── Milestones ── */

const EMPTY_MILESTONE: Partial<JourneyMilestone> = {
  title: "", title_ar: "", description: "", description_ar: "",
  year: "", sector: "", order: 0,
};

export default function AdminFoundersPage() {
  /* Founders state */
  const [founders, setFounders] = useState<Founder[]>([]);
  const [loadingF, setLoadingF] = useState(true);
  const [modalF, setModalF] = useState(false);
  const [savingF, setSavingF] = useState(false);
  const [editingF, setEditingF] = useState<Founder | null>(null);
  const [formF, setFormF] = useState(EMPTY_FOUNDER);
  const [expertiseInput, setExpertiseInput] = useState("");

  /* Milestones state */
  const [milestones, setMilestones] = useState<JourneyMilestone[]>([]);
  const [loadingM, setLoadingM] = useState(true);
  const [modalM, setModalM] = useState(false);
  const [savingM, setSavingM] = useState(false);
  const [editingM, setEditingM] = useState<JourneyMilestone | null>(null);
  const [formM, setFormM] = useState(EMPTY_MILESTONE);

  const loadFounders = useCallback(async () => {
    setLoadingF(true);
    try { setFounders(await fetchTable<Founder>("founders", "order", true)); } catch {}
    setLoadingF(false);
  }, []);

  const loadMilestones = useCallback(async () => {
    setLoadingM(true);
    try { setMilestones(await fetchTable<JourneyMilestone>("journey_milestones", "order", true)); } catch {}
    setLoadingM(false);
  }, []);

  useEffect(() => {
    const open = async () => {
      await Promise.all([loadFounders(), loadMilestones()]);
    };
    void open();
  }, [loadFounders, loadMilestones]);

  /* Founder handlers */
  function openCreateF() { setEditingF(null); setFormF(EMPTY_FOUNDER); setExpertiseInput(""); setModalF(true); }
  function openEditF(f: Founder) { setEditingF(f); setFormF(f); setExpertiseInput(f.expertise?.join(", ") ?? ""); setModalF(true); }
  async function handleDeleteF(f: Founder) { if (!confirm(`Delete "${f.name}"?`)) return; await deleteRow("founders", f.id); loadFounders(); }
  async function handleSubmitF() {
    setSavingF(true);
    const expertise = expertiseInput.split(",").map((t) => t.trim()).filter(Boolean);
    const payload = { ...formF, expertise };
    try {
      if (editingF) await updateRow("founders", editingF.id, payload);
      else await insertRow("founders", payload);
      setModalF(false); loadFounders();
    } catch (err) { alert(String(err)); }
    setSavingF(false);
  }

  /* Milestone handlers */
  function openCreateM() { setEditingM(null); setFormM(EMPTY_MILESTONE); setModalM(true); }
  function openEditM(m: JourneyMilestone) { setEditingM(m); setFormM(m); setModalM(true); }
  async function handleDeleteM(m: JourneyMilestone) { if (!confirm(`Delete "${m.title}"?`)) return; await deleteRow("journey_milestones", m.id); loadMilestones(); }
  async function handleSubmitM() {
    setSavingM(true);
    try {
      if (editingM) await updateRow("journey_milestones", editingM.id, formM);
      else await insertRow("journey_milestones", formM);
      setModalM(false); loadMilestones();
    } catch (err) { alert(String(err)); }
    setSavingM(false);
  }

  return (
    <div className="space-y-10">
      {/* ── Founders ── */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Founders</h1>
          <button onClick={openCreateF} className="px-4 py-2 text-sm font-semibold text-white bg-mawj-purple rounded-lg hover:bg-mawj-purple/90 transition-colors cursor-pointer">
            + Add Founder
          </button>
        </div>
        <AdminTable
          loading={loadingF}
          data={founders}
          columns={[
            { key: "name", label: "Name" },
            { key: "title", label: "Title" },
            { key: "order", label: "Order" },
          ]}
          onEdit={openEditF}
          onDelete={handleDeleteF}
        />
      </section>

      {/* ── Milestones ── */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Journey Milestones</h2>
          <button onClick={openCreateM} className="px-4 py-2 text-sm font-semibold text-white bg-mawj-purple rounded-lg hover:bg-mawj-purple/90 transition-colors cursor-pointer">
            + Add Milestone
          </button>
        </div>
        <AdminTable
          loading={loadingM}
          data={milestones}
          columns={[
            { key: "title", label: "Title" },
            { key: "year", label: "Year" },
            { key: "sector", label: "Sector" },
            { key: "order", label: "Order" },
          ]}
          onEdit={openEditM}
          onDelete={handleDeleteM}
        />
      </section>

      {/* Founder Modal */}
      <AdminModal open={modalF} onClose={() => setModalF(false)} title={editingF ? "Edit Founder" : "New Founder"} onSubmit={handleSubmitF} loading={savingF}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Name (EN)" name="name" value={formF.name ?? ""} onChange={(v) => setFormF((p) => ({ ...p, name: v }))} required />
          <AdminFormField label="Name (AR)" name="name_ar" value={formF.name_ar ?? ""} onChange={(v) => setFormF((p) => ({ ...p, name_ar: v }))} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Title (EN)" name="title" value={formF.title ?? ""} onChange={(v) => setFormF((p) => ({ ...p, title: v }))} required />
          <AdminFormField label="Title (AR)" name="title_ar" value={formF.title_ar ?? ""} onChange={(v) => setFormF((p) => ({ ...p, title_ar: v }))} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Bio (EN)" name="bio" type="textarea" rows={4} value={formF.bio ?? ""} onChange={(v) => setFormF((p) => ({ ...p, bio: v }))} required />
          <AdminFormField label="Bio (AR)" name="bio_ar" type="textarea" rows={4} value={formF.bio_ar ?? ""} onChange={(v) => setFormF((p) => ({ ...p, bio_ar: v }))} />
        </div>
        <AdminFormField label="Expertise (comma separated)" name="expertise" value={expertiseInput} onChange={setExpertiseInput} placeholder="Full-Stack, AI/ML, Mobile" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Photo URL" name="photo" value={formF.photo ?? ""} onChange={(v) => setFormF((p) => ({ ...p, photo: v }))} />
          <AdminFormField label="Order" name="order" type="number" value={formF.order ?? 0} onChange={(v) => setFormF((p) => ({ ...p, order: parseInt(v) || 0 }))} />
        </div>
      </AdminModal>

      {/* Milestone Modal */}
      <AdminModal open={modalM} onClose={() => setModalM(false)} title={editingM ? "Edit Milestone" : "New Milestone"} onSubmit={handleSubmitM} loading={savingM}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Title (EN)" name="title" value={formM.title ?? ""} onChange={(v) => setFormM((p) => ({ ...p, title: v }))} required />
          <AdminFormField label="Title (AR)" name="title_ar" value={formM.title_ar ?? ""} onChange={(v) => setFormM((p) => ({ ...p, title_ar: v }))} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Description (EN)" name="description" type="textarea" rows={3} value={formM.description ?? ""} onChange={(v) => setFormM((p) => ({ ...p, description: v }))} required />
          <AdminFormField label="Description (AR)" name="description_ar" type="textarea" rows={3} value={formM.description_ar ?? ""} onChange={(v) => setFormM((p) => ({ ...p, description_ar: v }))} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AdminFormField label="Year" name="year" value={formM.year ?? ""} onChange={(v) => setFormM((p) => ({ ...p, year: v }))} required placeholder="2024" />
          <AdminFormField label="Sector" name="sector" value={formM.sector ?? ""} onChange={(v) => setFormM((p) => ({ ...p, sector: v }))} required placeholder="Legal Tech" />
          <AdminFormField label="Order" name="order" type="number" value={formM.order ?? 0} onChange={(v) => setFormM((p) => ({ ...p, order: parseInt(v) || 0 }))} />
        </div>
      </AdminModal>
    </div>
  );
}
