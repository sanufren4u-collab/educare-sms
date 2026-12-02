import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";

export async function GET() {
  try {
    const count = await prisma.school.count();
    return NextResponse.json({ ok: true, schools: count });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "DB error" },
      { status: 500 }
    );
  }
}
