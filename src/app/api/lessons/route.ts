import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const lesson = await prisma.lessonPlan.create({
      data: { schoolId: body.schoolId, subject: body.subject, topic: body.topic, progress: Number(body.progress) || 0 },
    });
    return NextResponse.json({ ok: true, lesson });
  } catch (err) {
    return NextResponse.json({ error: "Failed to save lesson plan" }, { status: 400 });
  }
}
