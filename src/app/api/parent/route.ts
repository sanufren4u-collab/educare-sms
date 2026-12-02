import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const record = await prisma.parentAction.create({
      data: {
        schoolId: body.schoolId,
        studentName: body.studentName,
        actionType: body.actionType,
        detail: body.detail,
        status: body.actionType === "CONSENT" ? "SIGNED" : "SUBMITTED",
      },
    });
    await prisma.auditLog.create({
      data: { schoolId: body.schoolId, actorName: "Parent", action: body.actionType, target: body.studentName },
    });
    return NextResponse.json({ ok: true, record });
  } catch (err) {
    return NextResponse.json({ error: "Parent action failed" }, { status: 400 });
  }
}
