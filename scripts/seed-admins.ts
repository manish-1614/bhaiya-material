import * as dotenv from "dotenv";
import * as path from "path";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, inArray } from "drizzle-orm";
import { users } from "../src/db/schema";

// TAD Section 4A: one-time bootstrap of the first 2 admins (Manish, Ashish).
// There is deliberately NO in-app promotion UI — this script is the
// documented manual step. Run ONCE after both admins have logged in at
// least once via phone OTP (which creates their `users` rows):
//
//   npx tsx scripts/seed-admins.ts 919939452386 91XXXXXXXXXX
//
// Phone numbers are passed as CLI args (with country code, matching what
// Firebase returns), so no secrets or personal data live in this file.

dotenv.config({ path: path.resolve(__dirname, "..", ".env.local") });

async function main() {
  const phoneNumbers = process.argv.slice(2);

  if (phoneNumbers.length === 0) {
    console.error(
      "Usage: npx tsx scripts/seed-admins.ts <phone1> [phone2]\n" +
        "Pass each admin's phone number with country code, e.g. 919939452386."
    );
    process.exit(1);
  }

  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set. Check .env.local.");
    process.exit(1);
  }

  const db = drizzle(neon(process.env.DATABASE_URL));

  const promoted = await db
    .update(users)
    .set({ role: "admin" })
    .where(inArray(users.phoneNumber, phoneNumbers))
    .returning({ id: users.id, phoneNumber: users.phoneNumber });

  const found = new Set(promoted.map((u) => u.phoneNumber));
  const missing = phoneNumbers.filter((p) => !found.has(p));

  for (const p of promoted) {
    console.log(`Promoted to admin: ${p.phoneNumber} (${p.id})`);
  }
  for (const p of missing) {
    console.warn(
      `No users row found for ${p}. That number must log in via OTP once before it can be promoted.`
    );
  }

  // Sanity output: current admin roster.
  const admins = await db
    .select({ phoneNumber: users.phoneNumber })
    .from(users)
    .where(eq(users.role, "admin"));
  console.log(`Admins now: ${admins.map((a) => a.phoneNumber).join(", ")}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
