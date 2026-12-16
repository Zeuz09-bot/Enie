"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { BRAND, NAV_LINKS } from "@/lib/constants";
import { useCart } from "@/context/CartContext";

export function SiteHeader() {
  const pathname = usePathname();
  const { totalCount, openDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = pathname === "/";

  return (
    <>
      <header
        className={`sticky top-0 z-40 h-[66px] w-full transition-colors duration-200 ${
          scrolled || !isHome
            ? "border-b border-border bg-canvas/95 backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-full max-w-container items-center justify-between px-4 lg:px-0">
          {/* Mobile menu button */}
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(true)}
            className="-ml-2 flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-accent md:hidden"
          >
            <Menu className="h-6 w-6" strokeWidth={1.5} />
          </button>

          {/* Brand Logo */}
          <Link href="/" className="group flex items-center gap-2.5" aria-label="ENIÉ Home">
            <svg
              className="h-9 w-9 text-accent"
              viewBox="0 0 40 40"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M14 14h12M14 20h9M14 26h12M14 14v12"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
            <div className="flex flex-col">
              <span className="text-[24px] font-semibold leading-none tracking-[0.12em] text-ink transition-colors group-hover:text-accent md:text-[28px]">
                {BRAND.name}
              </span>
              <span className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.2em] text-accent">
                Bright and real
              </span>
            </div>
          </Link>

          {/* Desktop Navigation (6 items max) */}
          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("?")[0]);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`relative text-[13px] font-medium transition-colors ${
                    isActive ? "text-accent" : "text-ink hover:text-accent"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-2 left-0 h-[2px] w-full bg-accent"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Utility Icons (44x44px hit areas) */}
          <div className="flex items-center gap-1 md:gap-3">
            <Link
              href="/shop"
              aria-label="Search products"
              className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-accent"
            >
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </Link>
            <Link
              href="/track"
              aria-label="Track order"
              className="hidden h-11 w-11 items-center justify-center text-ink transition-colors hover:text-accent md:flex"
            >
              <User className="h-5 w-5" strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Shopping bag"
              className="relative flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-accent"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
              <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-ink-dark">
                {totalCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-canvas/95 p-6 backdrop-blur-lg md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="text-xl font-bold tracking-[0.18em] text-accent">{BRAND.name}</span>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-11 w-11 items-center justify-center text-ink hover:text-accent"
            >
              <X className="h-6 w-6" strokeWidth={1.5} />
            </button>
          </div>

          <ul className="my-auto space-y-6 text-center">
            {NAV_LINKS.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-2xl font-bold uppercase tracking-wider text-ink transition-colors hover:text-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="border-t border-border pt-4 text-center text-xs text-muted">
            <p>{BRAND.email}</p>
          </div>
        </div>
      )}
    </>
  );
}
