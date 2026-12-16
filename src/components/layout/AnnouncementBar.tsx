import { MessageCircle, RotateCcw, Users } from "lucide-react";
import { ANNOUNCEMENT_ITEMS, BRAND } from "@/lib/constants";

export function AnnouncementBar() {
  return (
    <div className="h-[34px] w-full border-b border-border-announcement bg-canvas text-[11px] font-medium text-ink">
      <div className="mx-auto flex h-full max-w-container items-center justify-between px-4 lg:px-0">
        {/* Mobile: single concise message */}
        <div className="flex w-full items-center justify-center gap-2 md:hidden">
          <MessageCircle className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
          <span>{ANNOUNCEMENT_ITEMS[0]} | {ANNOUNCEMENT_ITEMS[1]}</span>
        </div>

        {/* Desktop: 3 items with vertical dividers */}
        <div className="hidden items-center gap-3 md:flex">
          <span className="flex items-center gap-1.5">
            <MessageCircle className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
            <span>{ANNOUNCEMENT_ITEMS[0]}</span>
          </span>
          <span className="h-3 w-px bg-white/20" aria-hidden="true" />
          <span className="flex items-center gap-1.5">
            <RotateCcw className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
            <span>{ANNOUNCEMENT_ITEMS[1]}</span>
          </span>
          <span className="h-3 w-px bg-white/20" aria-hidden="true" />
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} aria-hidden="true" />
            <span>{ANNOUNCEMENT_ITEMS[2]}</span>
          </span>
        </div>

        {/* Desktop right: Follow Us + active social links */}
        <div className="hidden items-center gap-3.5 md:flex">
          <span className="text-muted">Follow Us:</span>
          {BRAND.socials.map((social) => (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.name}
              className="text-ink transition-colors hover:text-accent"
            >
              {social.name}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
