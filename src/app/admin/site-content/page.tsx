"use client";

import { useEffect, useState, useCallback } from "react";
import { AdminFormField } from "@/components/admin/AdminFormField";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

interface ContentEntry {
  id: string;
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

export default function AdminSiteContentPage() {
  const [entries, setEntries] = useState<ContentEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const supabase = createSupabaseBrowserClient();

  const load = useCallback(async () => {
    const { data } = await supabase.from("site_content").select("*").order("key");
    const entries = (data ?? []) as ContentEntry[];
    setEntries(entries);
    const vals: Record<string, string> = {};
    entries.forEach((e) => {
      vals[e.key] = JSON.stringify(e.value, null, 2);
    });
    setEditValues(vals);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    const open = async () => {
      await load();
    };
    void open();
  }, [load]);

  async function handleSave(key: string) {
    setSaving(key);
    try {
      const parsed = JSON.parse(editValues[key]);
      const entry = entries.find((e) => e.key === key);
      if (entry) {
        await supabase
          .from("site_content")
          .update({ value: parsed, updated_at: new Date().toISOString() })
          .eq("id", entry.id);
      } else {
        await supabase
          .from("site_content")
          .insert({ key, value: parsed });
      }
      load();
    } catch (err) {
      alert("Invalid JSON: " + String(err));
    }
    setSaving(null);
  }

  async function handleAddNew() {
    const key = prompt("Enter content key (e.g. hero, footer_tagline):");
    if (!key) return;
    setEditValues((prev) => ({ ...prev, [key]: "{}" }));
    setEntries((prev) => [
      ...prev,
      { id: "new-" + key, key, value: {}, updated_at: new Date().toISOString() },
    ]);
  }

  if (loading) {
    return (
      <div className="text-mawj-text-secondary text-sm py-12 text-center">
        Loading...
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Site Content</h1>
        <button
          onClick={handleAddNew}
          className="px-4 py-2 text-sm font-semibold text-white bg-mawj-purple rounded-lg hover:bg-mawj-purple/90 transition-colors cursor-pointer"
        >
          + Add Entry
        </button>
      </div>

      <div className="space-y-6">
        {entries.length === 0 && (
          <p className="text-mawj-text-secondary text-sm text-center py-8">
            No content entries yet. Add one to get started.
          </p>
        )}

        {entries.map((entry) => (
          <div
            key={entry.key}
            className="bg-mawj-dark-surface border border-mawj-dark-border rounded-xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-white">{entry.key}</h3>
                <p className="text-xs text-mawj-text-secondary">
                  Updated: {new Date(entry.updated_at).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => handleSave(entry.key)}
                disabled={saving === entry.key}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-mawj-purple rounded-lg hover:bg-mawj-purple/90 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {saving === entry.key ? "Saving..." : "Save"}
              </button>
            </div>
            <AdminFormField
              label=""
              name={entry.key}
              type="textarea"
              rows={8}
              value={editValues[entry.key] ?? "{}"}
              onChange={(v) =>
                setEditValues((prev) => ({ ...prev, [entry.key]: v }))
              }
              placeholder="JSON content"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
