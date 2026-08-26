import * as dotenv from "dotenv";
import * as path from "path";

// Seed the 6 core materials as defined in PRD Section 3.1 & 7.
// Run from repo root: npx tsx src/db/seed/materials.ts
//
// NOTE: env must be configured before src/db/index.ts constructs its
// client, and static imports are hoisted above this file's own code —
// hence the dynamic imports inside seed().
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function seed() {
  const { db } = await import("../index");
  const { materials } = await import("../schema");

  const defaultMaterials = [
    {
      name: "Ultratech Cement",
      unit: "bag" as const,
      pricePerUnit: "410.00",
      isAvailable: true,
      // S3 image wiring deferred (Phase 1 scope) — cards use the material's
      // token color as visual identity until uploads are live.
      imageUrl: null,
      description: "Premium quality Grade 43/53 OPC & PPC cement, ideal for all RCC structures, plastering and masonry work.",
    },
    {
      name: "River Sand (Washed)",
      unit: "trolley" as const,
      pricePerUnit: "6500.00",
      isAvailable: true,
      imageUrl: null,
      description: "Coarse river sand, washed and screened to remove silt and clay. Perfect for concrete mixtures and plastering.",
    },
    {
      name: "Stone Boulder",
      unit: "ton" as const,
      pricePerUnit: "1200.00",
      isAvailable: true,
      imageUrl: null,
      description: "Hard granite boulders from local quarries, excellent for foundation base packing and retaining walls.",
    },
    {
      name: "Granite Stone Chips (20mm)",
      unit: "ton" as const,
      pricePerUnit: "1800.00",
      isAvailable: true,
      imageUrl: null,
      description: "Premium 20mm down-graded crushed granite stone chips, clean and graded for robust concrete works.",
    },
    {
      name: "Stone Dust / Quarry Dust",
      unit: "ton" as const,
      pricePerUnit: "900.00",
      isAvailable: true,
      imageUrl: null,
      description: "Fine granite crusher dust, clean alternative to sand for brickwork, block making and sub-base grading.",
    },
    {
      name: "Red Clay Bricks (Class I)",
      unit: "piece_1000" as const,
      pricePerUnit: "8500.00",
      isAvailable: true,
      imageUrl: null,
      description: "Traditional kiln-burnt red clay bricks, highly durable with excellent load-bearing capacity (sold per 1000 bricks).",
    },
  ];

  console.log("Seeding materials...");
  for (const material of defaultMaterials) {
    await db
      .insert(materials)
      .values(material)
      .onConflictDoNothing();
  }

  console.log("Seeded materials catalog successfully!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Materials seed failed:", err);
    process.exit(1);
  });
