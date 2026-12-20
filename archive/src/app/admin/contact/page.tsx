"use client";

import { useEffect, useState, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { fetchTable, deleteRow } from "@/lib/admin-helpers";

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export default function AdminContactPage() {
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await fetchTable<ContactSubmission>("contact_submissions", "created_at", false);
      setSubmissions(data);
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

  async function handleDelete(sub: ContactSubmission) {
    if (!confirm(`Delete message from "${sub.name}"?`)) return;
    await deleteRow("contact_submissions", sub.id);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Contact Submissions</h1>
        <span className="text-sm text-mawj-text-secondary">
          {submissions.length} message{submissions.length !== 1 ? "s" : ""}
        </span>
      </div>

      <AdminTable
        loading={loading}
        data={submissions}
        columns={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          {
            key: "message",
            label: "Message",
            render: (s) => (
              <span className="text-mawj-text-secondary text-xs line-clamp-2 max-w-xs block">
                {s.message}
              </span>
            ),
          },
          {
            key: "created_at",
            label: "Date",
            render: (s) =>
              s.created_at
                ? new Date(s.created_at).toLocaleDateString()
                : "—",
          },
        ]}
        onDelete={handleDelete}
      />
    </div>
  );
}
