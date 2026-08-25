import { resolveMaterialToken } from "@/lib/materials";

export interface Material {
  id: string;
  name: string;
  unit: "bag" | "ton" | "trolley" | "truckload" | "piece_1000";
  pricePerUnit: string;
  isAvailable: boolean;
  imageUrl: string | null;
  description: string | null;
}

interface MaterialCardProps {
  material: Material;
}

// Unit enum → spec-sheet display labels (PRD Section 7: per-material units).
const unitLabels: Record<Material["unit"], string> = {
  bag: "Bag (50 kg)",
  ton: "Ton",
  trolley: "Trolley",
  truckload: "Truckload",
  piece_1000: "1,000 pcs",
};

export default function MaterialCard({ material }: MaterialCardProps) {
  const meta = resolveMaterialToken(material.name);
  // Light tokens (dust/sand/cement) get charcoal text on the stratum band;
  // dark tokens get bone text.
  const lightToken =
    meta.token === "dust" || meta.token === "sand" || meta.token === "cement";

  return (
    <article className="group flex flex-col overflow-hidden border border-border bg-surface transition-colors duration-300 hover:border-muted">
      {/* Stratum band — this material's identity color, everywhere it appears */}
      <div className="relative h-20 overflow-hidden">
        <div className="absolute inset-0 opacity-90" style={{ backgroundColor: meta.color }} />
        <div
          className="absolute inset-0 mix-blend-overlay"
          style={{
            backgroundImage:
              "repeating-linear-gradient(115deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 1px, transparent 1px, transparent 7px)",
          }}
        />
        <span
          className={`absolute bottom-2 left-4 font-mono text-[10px] font-semibold uppercase tracking-widest ${
            lightToken ? "text-background/70" : "text-foreground/80"
          }`}
        >
          {meta.name} · {meta.depthStart}–{meta.depthEnd} m
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-3xl font-bold uppercase leading-none tracking-tight text-foreground">
            {material.name}
          </h3>
          {material.isAvailable ? (
            <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-widest text-mat-cement ring-1 ring-mat-cement/40 px-2 py-1">
              In stock
            </span>
          ) : (
            <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-widest text-mat-brick ring-1 ring-mat-brick/40 px-2 py-1">
              Out of stock
            </span>
          )}
        </div>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted line-clamp-3">
          {material.description ||
            "Sourced locally for maximum durability and strength."}
        </p>

        {/* Price — always mono, spec-sheet style */}
        <div className="mt-6 flex items-baseline justify-between border-t border-border pt-4">
          <span className="font-mono text-sm uppercase tracking-wider text-muted">
            Per {unitLabels[material.unit]}
          </span>
          <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
            ₹{parseFloat(material.pricePerUnit).toLocaleString("en-IN")}
          </span>
        </div>

        <button
          disabled
          title="Ordering opens soon"
          className="mt-5 w-full cursor-not-allowed border border-border bg-surface-raised py-3 text-center font-display text-lg font-bold uppercase tracking-wide text-muted"
        >
          Ordering opens soon
        </button>
      </div>
    </article>
  );
}
