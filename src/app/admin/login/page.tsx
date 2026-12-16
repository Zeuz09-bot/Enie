"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-container items-center justify-center px-4 py-20 lg:px-0">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm space-y-4 rounded-card border border-border bg-surface p-6"
      >
        <div className="flex items-center gap-2 text-accent">
          <Lock className="h-5 w-5" />
          <h1 className="text-xl font-bold uppercase tracking-wide text-ink">Admin Sign In</h1>
        </div>
        <p className="text-xs text-muted">
          Sign in with your Supabase admin account to manage orders and inventory.
        </p>

        {error && (
          <div className="rounded-[8px] border border-badge-sale bg-badge-sale/15 p-3 text-xs text-ink">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="admin-email" className="block text-xs font-semibold uppercase text-muted">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="admin-password" className="block text-xs font-semibold uppercase text-muted">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent text-xs font-semibold uppercase tracking-wider text-ink-dark hover:bg-accent-hover disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Sign In</span>
        </button>
      </form>
    </div>
  );
}
