"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-mawj-dark px-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <Image src="/logo.svg" alt="Mawj" width={120} height={30} priority />
        </div>

        <div className="bg-mawj-dark-surface border border-mawj-dark-border rounded-xl p-8">
          <h1 className="text-xl font-bold text-white text-center mb-1">
            Admin Panel
          </h1>
          <p className="text-sm text-mawj-text-secondary text-center mb-6">
            Sign in to manage your content
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-mawj-text-secondary mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-mawj-dark border border-mawj-dark-border rounded-lg text-white text-sm placeholder:text-mawj-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-mawj-purple/50 focus:border-mawj-purple transition-all"
                placeholder="admin@mawjtech.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-mawj-text-secondary mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-mawj-dark border border-mawj-dark-border rounded-lg text-white text-sm placeholder:text-mawj-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-mawj-purple/50 focus:border-mawj-purple transition-all"
                placeholder="Enter password"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-mawj-purple text-white text-sm font-semibold rounded-lg hover:bg-mawj-purple/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>

        <p className="text-xs text-mawj-text-secondary/50 text-center mt-6">
          Mawj CMS &mdash; Admin Access Only
        </p>
      </div>
    </div>
  );
}
