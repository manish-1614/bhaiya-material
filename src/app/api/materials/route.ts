import { NextResponse } from "next/server";
import { db } from "@/db";
import { materials } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const data = await db
      .select()
      .from(materials)
      .where(eq(materials.isAvailable, true));

    return NextResponse.json({ data, error: null });
  } catch (error: any) {
    console.error("GET /api/materials failed:", error);
    return NextResponse.json(
      { data: null, error: { message: "Failed to retrieve materials", code: "INTERNAL_ERROR" } },
      { status: 500 }
    );
  }
}
