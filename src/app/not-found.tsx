import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-container flex-col items-center justify-center px-4 py-24 text-center lg:px-0">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">404</p>
      <h1 className="mt-2 text-4xl font-extrabold uppercase italic text-ink">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        The page you are looking for has moved or does not exist.
      </p>
      <Link
        href="/shop"
        className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-6 text-xs font-semibold uppercase tracking-wider text-ink-dark hover:bg-accent-hover"
      >
        Shop Now
      </Link>
    </div>
  );
}
