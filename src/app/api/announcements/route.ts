import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const announcement = await prisma.announcement.create({
      data: { schoolId: body.schoolId, title: body.title, audience: body.audience || "All Students & Parents" },
    });
    return NextResponse.json({ ok: true, announcement });
  } catch (err) {
    return NextResponse.json({ error: "Failed to post announcement" }, { status: 400 });
  }
}
