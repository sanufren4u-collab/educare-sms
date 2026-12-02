import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { requireRoles } from "@/lib/api-guard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.action === "create") {
      const auth = await requireRoles(["SUPER_ADMIN", "SCHOOL_ADMIN", "PRINCIPAL", "TEACHER", "ACCOUNTANT"], body.schoolId);
      if ("error" in auth) return auth.error;
      const created = await prisma.approvalRequest.create({
        data: { schoolId: body.schoolId, type: body.type, requester: auth.session.name, detail: body.detail, status: "PENDING" },
      });
      return NextResponse.json({ ok: true, approval: created });
    }
    const auth = await requireRoles(["SUPER_ADMIN", "PRINCIPAL"], body.schoolId);
    if ("error" in auth) return auth.error;
    const updated = await prisma.approvalRequest.update({ where: { id: body.approvalId }, data: { status: body.decision } });
    return NextResponse.json({ ok: true, approval: updated });
  } catch {
    return NextResponse.json({ error: "Approval failed" }, { status: 400 });
  }
}
