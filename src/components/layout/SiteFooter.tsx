import Link from "next/link";
import { BRAND } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-canvas text-ink">
      <div className="mx-auto grid max-w-container grid-cols-1 gap-8 px-4 py-12 md:grid-cols-4 lg:px-0">
        <div>
          <span className="text-xl font-bold tracking-[0.14em] text-ink">{BRAND.name}</span>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Creative casual fashion for men and women. Everyday pieces made with care and a story
            behind every stitch.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">Shop</h3>
          <ul className="mt-3 space-y-2 text-xs text-muted">
            <li>
              <Link href="/shop" className="hover:text-ink">
                All Pieces
              </Link>
            </li>
            <li>
              <Link href="/shop?gender=men" className="hover:text-ink">
                Men
              </Link>
            </li>
            <li>
              <Link href="/shop?gender=women" className="hover:text-ink">
                Women
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">Brand</h3>
          <ul className="mt-3 space-y-2 text-xs text-muted">
            <li>
              <Link href="/our-story" className="hover:text-ink">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/track" className="hover:text-ink">
                Track Order
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-ink">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">Client Care</h3>
          <ul className="mt-3 space-y-2 text-xs text-muted">
            <li>
              <a href={`mailto:${BRAND.email}`} className="hover:text-ink">
                {BRAND.email}
              </a>
            </li>
            <li>
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink"
              >
                Order on WhatsApp
              </a>
            </li>
            <li>{BRAND.returnWindow} Easy Returns</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-container flex-col items-center justify-between gap-3 px-4 py-5 text-[11px] text-muted sm:flex-row lg:px-0">
          <p>&copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {BRAND.socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                {social.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
