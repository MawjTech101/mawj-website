"use client";

import { useEffect, useState, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminModal } from "@/components/admin/AdminModal";
import { AdminFormField } from "@/components/admin/AdminFormField";
import { fetchTable, insertRow, updateRow, deleteRow } from "@/lib/admin-helpers";
import type { Service } from "@/lib/types";

const EMPTY: Partial<Service> = {
  title: "",
  title_ar: "",
  description: "",
  description_ar: "",
  capabilities: [],
  icon: "",
  order: 0,
};

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [capInput, setCapInput] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await fetchTable<Service>("services", "order", true);
      setServices(data);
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
    setCapInput("");
    setModalOpen(true);
  }

  function openEdit(service: Service) {
    setEditing(service);
    setForm(service);
    setCapInput(service.capabilities?.join(", ") ?? "");
    setModalOpen(true);
  }

  async function handleDelete(service: Service) {
    if (!confirm(`Delete "${service.title}"?`)) return;
    await deleteRow("services", service.id);
    load();
  }

  async function handleSubmit() {
    setSaving(true);
    const capabilities = capInput.split(",").map((t) => t.trim()).filter(Boolean);
    const payload = { ...form, capabilities };

    try {
      if (editing) {
        await updateRow("services", editing.id, payload);
      } else {
        await insertRow("services", payload);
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
        <h1 className="text-2xl font-bold text-white">Services</h1>
        <button onClick={openCreate} className="px-4 py-2 text-sm font-semibold text-white bg-mawj-purple rounded-lg hover:bg-mawj-purple/90 transition-colors cursor-pointer">
          + New Service
        </button>
      </div>

      <AdminTable
        loading={loading}
        data={services}
        columns={[
          { key: "title", label: "Title" },
          { key: "order", label: "Order" },
          {
            key: "capabilities",
            label: "Capabilities",
            render: (s) => (
              <span className="text-mawj-text-secondary text-xs">
                {s.capabilities?.slice(0, 3).join(", ")}
                {(s.capabilities?.length ?? 0) > 3 ? "..." : ""}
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
        title={editing ? "Edit Service" : "New Service"}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Title (EN)" name="title" value={form.title ?? ""} onChange={(v) => setField("title", v)} required />
          <AdminFormField label="Title (AR)" name="title_ar" value={form.title_ar ?? ""} onChange={(v) => setField("title_ar", v)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Description (EN)" name="description" type="textarea" rows={5} value={form.description ?? ""} onChange={(v) => setField("description", v)} required />
          <AdminFormField label="Description (AR)" name="description_ar" type="textarea" rows={5} value={form.description_ar ?? ""} onChange={(v) => setField("description_ar", v)} />
        </div>
        <AdminFormField label="Capabilities (comma separated)" name="capabilities" value={capInput} onChange={setCapInput} placeholder="Web Apps, Mobile, AI/ML" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminFormField label="Icon Name" name="icon" value={form.icon ?? ""} onChange={(v) => setField("icon", v)} placeholder="e.g. consulting, code, product" />
          <AdminFormField label="Order" name="order" type="number" value={form.order ?? 0} onChange={(v) => setField("order", parseInt(v) || 0)} />
        </div>
      </AdminModal>
    </div>
  );
}
