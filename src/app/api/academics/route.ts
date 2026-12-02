import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { requireRoles } from "@/lib/api-guard";
import { hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const auth = await requireRoles(["SUPER_ADMIN", "SCHOOL_ADMIN"], body.schoolId);
    if ("error" in auth) return auth.error;

    if (body.action === "create_section") {
      let year = await prisma.academicYear.findFirst({ where: { schoolId: body.schoolId, isActive: true } });
      if (!year) year = await prisma.academicYear.create({ data: { schoolId: body.schoolId, name: "2083 BS (2026/27 AD)", isActive: true } });
      const section = await prisma.section.create({
        data: { schoolId: body.schoolId, academicYearId: year.id, name: body.name, teacherName: body.teacherName || "Assigned Faculty", room: body.room || "Room 101", capacity: Number(body.capacity) || 35 },
      });
      return NextResponse.json({ ok: true, section });
    }

    if (body.action === "bulk_import_students") {
      const rows: Array<{ rollNumber: string; fullName: string; sectionName?: string; guardianName?: string }> = Array.isArray(body.rows)
        ? body.rows
        : String(body.csvText || "")
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
            .map((line) => {
              const [rollNumber, fullName, sectionName, guardianName] = line.split(",").map((x) => x.trim());
              return { rollNumber, fullName, sectionName, guardianName };
            });

      const imported = [];
      for (const r of rows) {
        if (!r.rollNumber || !r.fullName || r.rollNumber.toLowerCase() === "rollnumber") continue;
        const st = await prisma.student.upsert({
          where: { schoolId_rollNumber: { schoolId: body.schoolId, rollNumber: String(r.rollNumber) } },
          update: { fullName: String(r.fullName), sectionName: String(r.sectionName || "Grade 10 - A"), guardianName: String(r.guardianName || "Guardian") },
          create: { schoolId: body.schoolId, rollNumber: String(r.rollNumber), fullName: String(r.fullName), sectionName: String(r.sectionName || "Grade 10 - A"), guardianName: String(r.guardianName || "Guardian") },
        });
        imported.push(st);
      }

      await prisma.auditLog.create({
        data: { schoolId: body.schoolId, actorName: auth.session.name, action: `Migrated ${imported.length} Students`, target: "Excel/CSV Import" },
      });
      return NextResponse.json({ ok: true, students: imported });
    }

    if (body.action === "bulk_import_teachers") {
      const rows: Array<{ fullName: string; department?: string; email?: string }> = Array.isArray(body.rows) ? body.rows : [];
      const defaultHash = hashPassword("Welcome@123");
      const imported = [];

      for (const r of rows) {
        if (!r.fullName || r.fullName.toLowerCase() === "fullname") continue;
        const staff = await prisma.staffProfile.create({
          data: { schoolId: body.schoolId, fullName: String(r.fullName), department: String(r.department || "General"), showOnSite: true },
        });
        if (r.email && String(r.email).includes("@")) {
          const cleanEmail = String(r.email).toLowerCase().trim();
          const user = await prisma.user.upsert({
            where: { email: cleanEmail },
            update: { name: String(r.fullName) },
            create: { email: cleanEmail, name: String(r.fullName), passwordHash: defaultHash },
          });
          const exists = await prisma.userSchoolRole.findFirst({ where: { userId: user.id, schoolId: body.schoolId, role: "TEACHER" } });
          if (!exists) {
            await prisma.userSchoolRole.create({ data: { userId: user.id, schoolId: body.schoolId, role: "TEACHER" } });
          }
        }
        imported.push(staff);
      }

      await prisma.auditLog.create({
        data: { schoolId: body.schoolId, actorName: auth.session.name, action: `Migrated ${imported.length} Teachers`, target: "Excel/CSV Import" },
      });
      return NextResponse.json({ ok: true, teachers: imported });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Migration error" }, { status: 400 });
  }
}
