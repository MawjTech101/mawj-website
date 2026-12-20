"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchCount } from "@/lib/admin-helpers";

const STATS = [
  { label: "Blog Posts", table: "blog_posts", href: "/admin/blog", color: "bg-blue-500/10 text-blue-400" },
  { label: "Projects", table: "projects", href: "/admin/projects", color: "bg-purple-500/10 text-purple-400" },
  { label: "Services", table: "services", href: "/admin/services", color: "bg-green-500/10 text-green-400" },
  { label: "Founders", table: "founders", href: "/admin/founders", color: "bg-amber-500/10 text-amber-400" },
  { label: "Messages", table: "contact_submissions", href: "/admin/contact", color: "bg-pink-500/10 text-pink-400" },
];

export default function AdminDashboardPage() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const results: Record<string, number> = {};
      await Promise.all(
        STATS.map(async (s) => {
          try {
            results[s.table] = await fetchCount(s.table);
          } catch {
            results[s.table] = 0;
          }
        })
      );
      setCounts(results);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {STATS.map((s) => (
          <Link
            key={s.table}
            href={s.href}
            className="group bg-mawj-dark-surface border border-mawj-dark-border rounded-xl p-5 hover:border-mawj-purple/30 transition-all"
          >
            <p className="text-sm text-mawj-text-secondary mb-1">{s.label}</p>
            <p className="text-3xl font-bold text-white">
              {loading ? "—" : counts[s.table] ?? 0}
            </p>
            <span
              className={`inline-block mt-3 text-xs font-medium px-2.5 py-1 rounded-full ${s.color}`}
            >
              Manage &rarr;
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-8 bg-mawj-dark-surface border border-mawj-dark-border rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-2">Quick Start</h2>
        <ul className="space-y-2 text-sm text-mawj-text-secondary">
          <li>
            &bull; Use the sidebar to manage your website content
          </li>
          <li>
            &bull; All changes are saved directly to the database
          </li>
          <li>
            &bull; Both English and Arabic fields are supported for bilingual content
          </li>
          <li>
            &bull; Blog posts have draft/published status control
          </li>
        </ul>
      </div>
    </div>
  );
}
