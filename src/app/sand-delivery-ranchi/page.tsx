import { db } from "@/db";
import { materials } from "@/db/schema";
import { like } from "drizzle-orm";
import Link from "next/link";
import MaterialCard, { type Material } from "@/components/material-card";

export const revalidate = 60;

export const metadata = {
  title: "Sand Delivery in Ranchi — Coarse River Sand Rates",
  description: "Get coarse river sand delivery directly to your site in Ranchi. Check today's trolley and truckload sand prices from Bhaiya Material Kadru.",
};

async function getSandMaterials() {
  try {
    return await db
      .select()
      .from(materials)
      .where(like(materials.name, "%Sand%"));
  } catch (error) {
    console.error("Failed to load sand catalog:", error);
    return [];
  }
}

export default async function SandDeliveryRanchiPage() {
  const list = await getSandMaterials();
  const sandList: Material[] =
    list.length > 0
      ? list
      : [
          // In case DB is not seeded yet during rendering
          {
            id: "placeholder",
            name: "River Sand (Washed)",
            unit: "trolley",
            pricePerUnit: "6500.00",
            isAvailable: true,
            imageUrl: null,
            description:
              "Coarse river sand, washed and screened to remove silt and clay. Perfect for concrete mixtures and plastering.",
          },
        ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 flex-1">
      <article className="prose prose-stone lg:prose-lg max-w-none">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl mb-4">
          Sand Delivery in Ranchi — Quality Screened River Sand
        </h1>
        
        <p className="text-lg text-stone-600 leading-relaxed">
          High quality construction requires clean, coarse sand. Clay, silt, or organic contaminants can weaken structural concrete. **Bhaiya Material** delivers premium, washed river sand sourced directly from authorized quarry channels in Jharkhand straight to your location in Ranchi.
        </p>

        <h2 className="text-xl font-bold text-foreground mt-8 mb-4">Live Sand Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-6">
          {sandList.map((sand) => (
            <MaterialCard key={sand.id} material={sand} />
          ))}
        </div>

        <div className="bg-stone-100 rounded-2xl border border-border p-6 my-8">
          <h3 className="font-bold text-foreground mb-2">🚚 Delivery Area & Quantity Metrics</h3>
          <p className="text-sm text-stone-600 mb-4">
            Bhaiya Material delivers sand via tractor trolleys and multi-axle trucks across all reachable sectors from our depot in **Kadru, Ranchi**.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-600">
            <li><strong>Trolley delivery:</strong> Perfect for residential streets and narrow lanes.</li>
            <li><strong>Truckload delivery:</strong> Best bulk value pricing for large builders and multi-story foundations.</li>
            <li><strong>Free address entry:</strong> No strict pincode blocks. We review custom paths on order placement.</li>
          </ul>
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            href="/materials"
            className="rounded-full bg-primary px-8 py-3.5 text-base font-bold text-white shadow-md hover:bg-primary-hover transition-all"
          >
            Browse Full Catalog
          </Link>
        </div>
      </article>
    </div>
  );
}
