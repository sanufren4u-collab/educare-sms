import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";

export async function POST(req: Request) {
  try {
    const { schoolId, rollNumber, status } = await req.json();
    const secret = req.headers.get("x-rfid-secret");
    const cfg = await prisma.securityConfig.findUnique({ where: { schoolId } });
    if (cfg && cfg.apiKey && secret !== cfg.apiKey) {
      return NextResponse.json({ error: "Unauthorized RFID device key" }, { status: 401 });
    }
    const student = await prisma.student.update({
      where: { schoolId_rollNumber: { schoolId, rollNumber } },
      data: { todayStatus: status || "Present" },
    });
    return NextResponse.json({ ok: true, student });
  } catch {
    return NextResponse.json({ error: "RFID webhook failed" }, { status: 400 });
  }
}
