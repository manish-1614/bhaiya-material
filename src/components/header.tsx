import Link from "next/link";

export default function Header() {
  return (
    <header className="glass-header sticky top-0 z-50 w-full">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center bg-primary font-display text-xl font-extrabold text-background">
            BM
          </span>
          <span className="flex flex-col">
            <span className="font-display text-xl font-bold uppercase tracking-wide text-foreground sm:text-2xl">
              Bhaiya Material
            </span>
            <span className="-mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-mat-sand">
              Kadru · Ranchi
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 font-mono text-xs font-semibold uppercase tracking-widest text-muted md:flex">
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <Link href="/materials" className="transition-colors hover:text-primary">
            Materials
          </Link>
          <Link href="/cement-price-ranchi" className="transition-colors hover:text-primary">
            Cement Rate
          </Link>
          <Link href="/sand-delivery-ranchi" className="transition-colors hover:text-primary">
            Sand Delivery
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <a
            href="tel:9939452386"
            className="hidden border border-border px-4 py-2 font-mono text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary sm:inline-flex"
          >
            9939452386
          </a>
          <Link
            href="/login"
            className="bg-primary px-5 py-2.5 font-display text-base font-bold uppercase tracking-wide text-background transition-colors hover:bg-primary-hover"
          >
            Sign In
          </Link>
        </div>
      </div>
    </header>
  );
}
