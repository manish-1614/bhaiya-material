import { db } from "@/db";
import { materials } from "@/db/schema";
import { eq } from "drizzle-orm";
import MaterialCard, { type Material } from "@/components/material-card";

export const revalidate = 60;

export const metadata = {
  title: "Building Materials Catalog — Bhaiya Material Ranchi",
  description: "Browse rates for Cement, River Sand, Stone Chips, Bricks, and Boulder delivered in Ranchi. Real-time rates from Bhaiya Material depot.",
};

async function getMaterials(): Promise<Material[]> {
  try {
    return await db
      .select()
      .from(materials)
      .where(eq(materials.isAvailable, true));
  } catch (error) {
    console.error("Failed to load materials catalog:", error);
    return [];
  }
}

export default async function MaterialsPage() {
  const dbMaterials = await getMaterials();

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 border-b border-border pb-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-mat-sand">
          Full catalog · Kadru depot
        </p>
        <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight text-foreground sm:text-5xl">
          Construction materials
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Graded materials sourced locally for sites across Kadru and Ranchi.
          Every rate below is set by the depot and refreshed daily.
        </p>
      </div>

      {dbMaterials.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {dbMaterials.map((material) => (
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
    </div>
  );
}
