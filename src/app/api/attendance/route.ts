import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { requireRoles } from "@/lib/api-guard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const auth = await requireRoles(["SUPER_ADMIN", "SCHOOL_ADMIN", "PRINCIPAL", "TEACHER"], body.schoolId);
    if ("error" in auth) return auth.error;

    const updated = await prisma.student.update({
      where: { id: body.studentId },
      data: { todayStatus: body.status },
    });
    return NextResponse.json({ ok: true, student: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update attendance" }, { status: 400 });
  }
}
