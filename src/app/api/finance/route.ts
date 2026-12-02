import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { requireRoles } from "@/lib/api-guard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const auth = await requireRoles(["SUPER_ADMIN", "SCHOOL_ADMIN", "ACCOUNTANT"], body.schoolId);
    if ("error" in auth) return auth.error;

    if (body.action === "create_fee_head") {
      const feeHead = await prisma.feeHead.create({
        data: { schoolId: body.schoolId, name: body.name, amount: Number(body.amount) || 0, frequency: body.frequency || "Monthly (BS)", lateFee: body.lateFee || "Rs. 200 after 15th" },
      });
      return NextResponse.json({ ok: true, feeHead });
    }
    if (body.action === "bulk_invoice") {
      const students = await prisma.student.findMany({ where: { schoolId: body.schoolId } });
      const created = [];
      for (const st of students) {
        created.push(await prisma.feeInvoice.create({
          data: { schoolId: body.schoolId, studentId: st.id, term: body.term || "Poush 2083 Monthly Tuition", amount: Number(body.amount) || 6500, status: "DUE", dueDate: new Date("2026-12-30") },
          include: { student: true },
        }));
      }
      return NextResponse.json({ ok: true, invoices: created });
    }
    if (body.action === "create_expense") {
      const expense = await prisma.expense.create({
        data: { schoolId: body.schoolId, vendor: body.vendor, category: body.category, amount: Number(body.amount) || 0, dateLabel: body.dateLabel || "2083 BS" },
      });
      return NextResponse.json({ ok: true, expense });
    }
    if (body.action === "run_payroll") {
      const payroll = await prisma.payrollRun.create({
        data: { schoolId: body.schoolId, monthLabel: body.monthLabel || "Poush 2083 BS", staffCount: Number(body.staffCount) || 48, totalAmount: Number(body.totalAmount) || 1845000, status: "PROCESSED" },
      });
      return NextResponse.json({ ok: true, payroll });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Finance error" }, { status: 400 });
  }
}
