import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { requireRoles } from "@/lib/api-guard";

function calcNebGrade(total: number): { grade: string; gpa: number } {
  if (total >= 90) return { grade: "A+", gpa: 4.0 };
  if (total >= 80) return { grade: "A", gpa: 3.6 };
  if (total >= 70) return { grade: "B+", gpa: 3.2 };
  if (total >= 60) return { grade: "B", gpa: 2.8 };
  if (total >= 50) return { grade: "C+", gpa: 2.4 };
  if (total >= 40) return { grade: "C", gpa: 2.0 };
  if (total >= 35) return { grade: "D", gpa: 1.6 };
  return { grade: "NG", gpa: 0.0 };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const auth = await requireRoles(["SUPER_ADMIN", "SCHOOL_ADMIN", "PRINCIPAL", "TEACHER"], body.schoolId);
    if ("error" in auth) return auth.error;

    const th = Math.max(0, Math.min(75, Number(body.theoryMarks) || 0));
    const pr = Math.max(0, Math.min(25, Number(body.practicalMarks) || 0));
    const total = th + pr;
    const { grade, gpa } = calcNebGrade(total);

    const result = await prisma.examResult.create({
      data: {
        schoolId: body.schoolId,
        studentId: body.studentId,
        studentName: body.studentName,
        subject: body.subject,
        theoryMarks: th,
        practicalMarks: pr,
        totalMarks: total,
        nebGrade: grade,
        gpa,
      },
    });
    return NextResponse.json({ ok: true, result });
  } catch {
    return NextResponse.json({ error: "Failed to save marks" }, { status: 400 });
  }
}
