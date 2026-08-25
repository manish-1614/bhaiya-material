import { db } from "@/db";
import { materials } from "@/db/schema";
import { eq, like } from "drizzle-orm";
import Link from "next/link";
import MaterialCard from "@/components/material-card";

export const revalidate = 60; // 1 min cache

export const metadata = {
  title: "Cement Price in Ranchi — Today's Ultratech Cement Rate Ranchi",
  description: "Check today's cement rates per bag in Ranchi, Kadru. Get original OPC & PPC cement delivered at best wholesale prices to your site.",
};

async function getCementMaterials() {
  try {
    if (!db) return [];
    return await db
      .select()
      .from(materials)
      .where(like(materials.name, "%Cement%"));
  } catch (error) {
    console.error("Failed to load cement catalog:", error);
    return [];
  }
}

export default async function CementPriceRanchiPage() {
  const cementList = await cementListFallback();

  async function cementListFallback() {
    const list = await getCementMaterials();
    if (list.length > 0) return list;
    
    // In case DB is not seeded yet during rendering
    return [
      {
        id: "placeholder",
        name: "Premium OPC Cement (Grade 53)",
        unit: "bag" as const,
        pricePerUnit: "420.00",
        isAvailable: true,
        imageUrl: null,
        description: "High-grade cement suitable for structural concrete, columns, beams, and foundations.",
      }
    ] as any[];
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 flex-1">
      <article className="prose prose-stone lg:prose-lg max-w-none">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl mb-4">
          Cement Price in Ranchi — Today's Rates
        </h1>
        
        <p className="text-lg text-stone-600 leading-relaxed">
          Looking for genuine, premium cement rates in Ranchi? The price of cement fluctuates regularly due to factory constraints, demand peaks, and fuel logistics. At **Bhaiya Material (Kadru)**, we provide transparent daily updates so builders and contractors get authentic wholesale prices without opacity.
        </p>

        <h2 className="text-xl font-bold text-foreground mt-8 mb-4">Today's Live Cement Catalog</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-6">
          {cementList.map((cement: any) => (
            <MaterialCard key={cement.id} material={cement} />
          ))}
        </div>

        <div className="bg-stone-100 rounded-2xl border border-border p-6 my-8">
          <h3 className="font-bold text-foreground mb-2">💡 Tips on Purchasing Cement in Ranchi</h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-600">
            <li><strong>OPC vs PPC:</strong> OPC (Ordinary Portland Cement) is best for high-strength columns and slabs. PPC (Pozzolana Portland Cement) is ideal for plastering and general masonry due to low heat generation.</li>
            <li><strong>Storage:</strong> Store bags in dry, moisture-free stacks off the floor to prevent hard setting.</li>
            <li><strong>Logistics:</strong> We handle unloading directly at your Ranchi site. WhatsApp us to finalize quantities.</li>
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
