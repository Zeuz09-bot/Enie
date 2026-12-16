"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Mail, MessageCircle } from "lucide-react";
import { BRAND } from "@/lib/constants";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
      } else {
        setSent(true);
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-container px-4 py-12 lg:px-0">
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent">
        Online Store Support
      </p>
      <h1 className="mt-2 text-4xl font-extrabold uppercase italic text-ink">Contact Us</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Need sizing help, order updates, or product details? Reach us directly on WhatsApp or send
        a message below.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-card border border-border bg-surface p-6 lg:col-span-7"
        >
          {sent && (
            <div className="flex items-center gap-2 rounded-[8px] border border-badge-new bg-badge-new/15 p-3 text-xs text-ink">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              <span>Message received. We will reply shortly.</span>
            </div>
          )}
          {error && (
            <div className="rounded-[8px] border border-badge-sale bg-badge-sale/15 p-3 text-xs text-ink">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold uppercase text-muted">
                Name *
              </label>
              <input
                id="contact-name"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold uppercase text-muted">
                Email *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-phone" className="block text-xs font-semibold uppercase text-muted">
              Phone / WhatsApp (Optional)
            </label>
            <input
              id="contact-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-[10px] border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-semibold uppercase text-muted">
              Message *
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              minLength={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-[10px] border border-border bg-canvas p-3.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 text-xs font-semibold uppercase tracking-wider text-ink-dark hover:bg-accent-hover disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Send Message</span>
          </button>
        </form>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-card border border-border bg-surface p-6">
            <h2 className="text-base font-bold uppercase tracking-wide text-ink">
              WhatsApp Support
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Fastest way to reach us for sizing advice, delivery estimates, and order updates.
            </p>
            <a
              href={BRAND.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full bg-accent text-xs font-semibold uppercase tracking-wider text-ink-dark hover:bg-accent-hover"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div className="rounded-card border border-border bg-surface p-6 text-xs text-muted">
            <div className="flex items-center gap-2 text-ink">
              <Mail className="h-4 w-4 text-accent" />
              <a href={`mailto:${BRAND.email}`} className="hover:text-accent">
                {BRAND.email}
              </a>
            </div>
            <p className="mt-3">Online-only storefront. {BRAND.returnWindow} easy returns.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
