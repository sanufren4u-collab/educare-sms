import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.action === "create") {
      const assignment = await prisma.assignment.create({
        data: {
          schoolId: body.schoolId,
          title: body.title,
          subject: body.subject,
          sectionName: body.sectionName || "Grade 10 - Section A",
          dueDate: body.dueDate || "2026-12-20",
          submittedCount: 0,
          totalCount: 32,
          studentStatus: "PENDING",
        },
      });
      await prisma.auditLog.create({
        data: { schoolId: body.schoolId, actorName: "Teacher", action: "Created Assignment", target: assignment.title },
      });
      return NextResponse.json({ ok: true, assignment });
    }
    if (body.action === "submit") {
      const assignment = await prisma.assignment.update({
        where: { id: body.assignmentId },
        data: { studentStatus: "SUBMITTED", submittedCount: { increment: 1 } },
      });
      return NextResponse.json({ ok: true, assignment });
    }
    if (body.action === "grade") {
      const assignment = await prisma.assignment.update({
        where: { id: body.assignmentId },
        data: { gradeScore: body.gradeScore || "A (92/100)", feedback: body.feedback || "Well done!" },
      });
      return NextResponse.json({ ok: true, assignment });
    }
    return NextResponse.json({ error: "Unknown assignment action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: "Assignment update failed" }, { status: 400 });
  }
}
