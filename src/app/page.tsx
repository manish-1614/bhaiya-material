import Link from "next/link";
import { db } from "@/db";
import { materials } from "@/db/schema";
import { eq } from "drizzle-orm";
import MaterialCard, { type Material } from "@/components/material-card";
import CoreSampleHero from "@/components/core-sample-hero";

export const revalidate = 60; // Rates change daily — 1 minute is fresh enough

async function getMaterials(): Promise<Material[]> {
  try {
    return await db
      .select()
      .from(materials)
      .where(eq(materials.isAvailable, true));
  } catch (error) {
    console.error("Failed to fetch materials:", error);
    return [];
  }
}

export default async function Home() {
  const dbMaterials = await getMaterials();

  return (
    <div className="flex flex-col flex-1">
      <CoreSampleHero />

      {/* Trust bar — spec-sheet strip */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-px px-0 sm:grid-cols-3">
          <div className="px-6 py-8 sm:px-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-mat-sand">01 / Pricing</p>
            <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight text-foreground">
              Transparent daily rates
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Rates updated by the depot every morning. No bargaining, no surprises at delivery.
            </p>
          </div>
          <div className="border-t border-border px-6 py-8 sm:border-l sm:border-t-0 sm:px-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-mat-sand">02 / Quantity</p>
            <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight text-foreground">
              Verified loads
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Correct measure per trolley or truck, guaranteed. Pay after delivery — cash or UPI.
            </p>
          </div>
          <div className="border-t border-border px-6 py-8 sm:border-l sm:border-t-0 sm:px-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-mat-sand">03 / Ordering</p>
            <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight text-foreground">
              Confirmed on WhatsApp
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              A real person confirms every order. The way Ranchi already buys — just faster.
            </p>
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-baseline">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-mat-sand">
              Surface catalog
            </p>
            <h2 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight text-foreground sm:text-5xl">
              Today&apos;s materials &amp; rates
            </h2>
            <p className="mt-2 font-mono text-xs text-muted">
              RATES SUBJECT TO DAILY MARKET CHANGES · UPDATED BY DEPOT
            </p>
          </div>
          <Link
            href="/materials"
            className="shrink-0 font-mono text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
          >
            FULL CATALOG &rarr;
          </Link>
        </div>

        {dbMaterials.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {dbMaterials.slice(0, 6).map((material) => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-border p-12 text-center">
            <h3 className="font-display text-2xl font-bold uppercase text-foreground">
              Catalog loading soon
            </h3>
            <p className="mt-1 text-sm text-muted">
              Today&apos;s rates are being updated. Check back shortly.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
