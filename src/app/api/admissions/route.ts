import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { requireRoles } from "@/lib/api-guard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.action === "enroll") {
      const app = await prisma.admissionApplication.findUnique({ where: { id: body.applicationId } });
      if (!app) return NextResponse.json({ error: "Application not found" }, { status: 404 });
      const auth = await requireRoles(["SUPER_ADMIN", "SCHOOL_ADMIN"], app.schoolId);
      if ("error" in auth) return auth.error;

      const updatedApp = await prisma.admissionApplication.update({
        where: { id: body.applicationId },
        data: { stage: "ENROLLED" },
      });
      const student = await prisma.student.create({
        data: {
          schoolId: app.schoolId,
          rollNumber: `STU-${Math.floor(2000 + Math.random() * 7999)}`,
          fullName: app.studentName,
          sectionName: app.targetGrade,
          guardianName: app.parentName,
          todayStatus: "Present",
          attendancePct: 100,
        },
      });
      return NextResponse.json({ ok: true, application: updatedApp, student });
    }

    // Public admission inquiry submission
    const created = await prisma.admissionApplication.create({
      data: {
        schoolId: body.schoolId,
        studentName: String(body.studentName || "").slice(0, 120),
        targetGrade: String(body.targetGrade || "").slice(0, 60),
        parentName: String(body.parentName || "").slice(0, 120),
        parentEmail: String(body.parentEmail || "parent@example.com").slice(0, 120),
        stage: "APPLIED",
      },
    });
    return NextResponse.json({ ok: true, application: created });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 400 });
  }
}
