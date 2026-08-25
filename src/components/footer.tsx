import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <span className="mb-4 flex h-10 w-10 items-center justify-center bg-primary font-display text-xl font-extrabold text-background">
              BM
            </span>
            <h2 className="mb-2 font-display text-2xl font-bold uppercase tracking-wide text-foreground">
              Bhaiya Material
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Reliably priced building material supply in Ranchi. From cement to
              sand and chips, delivered directly to your site.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-mono text-xs font-bold uppercase tracking-[0.25em] text-mat-sand">
              Contact
            </h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>Kadru, Ranchi, Jharkhand — 834002</li>
              <li>
                Phone:{" "}
                <a href="tel:9939452386" className="font-mono transition-colors hover:text-primary">
                  9939452386
                </a>
              </li>
              <li>
                WhatsApp:{" "}
                <a
                  href="https://wa.me/919939452386"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono transition-colors hover:text-primary"
                >
                  9939452386
                </a>
              </li>
              <li className="mt-2 font-mono text-xs uppercase tracking-wider">Order window: 06:00–21:00 daily</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-mono text-xs font-bold uppercase tracking-[0.25em] text-mat-sand">
              Popular rates
            </h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link href="/cement-price-ranchi" className="transition-colors hover:text-primary">
                  Cement Price Ranchi
                </Link>
              </li>
              <li>
                <Link href="/sand-delivery-ranchi" className="transition-colors hover:text-primary">
                  Sand Delivery Ranchi
                </Link>
              </li>
              <li>
                <Link href="/materials" className="transition-colors hover:text-primary">
                  All Materials Catalog
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* PRD Section 9: business identity visible in every footer */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 font-mono text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Bhaiya Material</p>
          <div className="flex gap-4 uppercase tracking-wider">
            <span>GSTIN pending</span>
            <span>Ranchi, Jharkhand</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
