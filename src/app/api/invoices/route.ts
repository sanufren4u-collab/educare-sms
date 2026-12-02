import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { requireRoles } from "@/lib/api-guard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const auth = await requireRoles(["SUPER_ADMIN", "SCHOOL_ADMIN", "ACCOUNTANT", "PARENT"], body.schoolId);
    if ("error" in auth) return auth.error;

    if (body.action === "create") {
      const invoice = await prisma.feeInvoice.create({
        data: { schoolId: body.schoolId, studentId: body.studentId, term: body.term, amount: Number(body.amount) || 1500, status: "DUE", dueDate: new Date("2026-12-30") },
        include: { student: true },
      });
      return NextResponse.json({ ok: true, invoice });
    }
    const updated = await prisma.feeInvoice.update({ where: { id: body.invoiceId }, data: { status: "PAID" } });
    return NextResponse.json({ ok: true, invoice: updated });
  } catch {
    return NextResponse.json({ error: "Invoice action failed" }, { status: 400 });
  }
}
