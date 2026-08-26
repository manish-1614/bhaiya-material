import * as dotenv from "dotenv";
import * as path from "path";

// Seeds the configurable values referenced in TAD Section 6 (order window)
// and Section 9, risk #1 (pause-new-orders toggle for demand/capacity
// mismatch). Run once after migrations, from repo root:
//   npx tsx src/db/seed/business-settings.ts
//
// NOTE: env must be configured before src/db/index.ts constructs its
// client, and static imports are hoisted above this file's own code —
// hence the dynamic imports inside seed().
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function seed() {
  const { db } = await import("../index");
  const { businessSettings } = await import("../schema");

  const defaults = [
    { key: "order_window_open", value: "06:00" },
    { key: "order_window_close", value: "21:00" },
    { key: "orders_paused", value: "false" },
    { key: "delivery_area_note", value: "Kadru to all reachable areas in Ranchi" },
  ];

  for (const setting of defaults) {
    await db
      .insert(businessSettings)
      .values(setting)
      .onConflictDoNothing({ target: businessSettings.key });
  }

  console.log("Seeded business_settings:", defaults.map((d) => d.key).join(", "));
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
