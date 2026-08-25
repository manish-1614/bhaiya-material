import { db } from "../index";
import { businessSettings } from "../schema";

// Seeds the configurable values referenced in TAD Section 6 (order window)
// and Section 9, risk #1 (pause-new-orders toggle for demand/capacity
// mismatch). Run once after migrations: `npx tsx src/db/seed/business-settings.ts`
async function seed() {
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
