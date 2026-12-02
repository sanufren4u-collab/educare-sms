import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { requireRoles } from "@/lib/api-guard";

export async function POST(req: Request) {
  try {
    const auth = await requireRoles(["SUPER_ADMIN"]);
    if ("error" in auth) return auth.error;

    const body = await req.json();
    if (body.action === "toggle_module") {
      const updated = await prisma.featureFlag.update({
        where: { schoolId: body.schoolId },
        data: { [body.module]: Boolean(body.value) },
      });
      await prisma.auditLog.create({
        data: { schoolId: body.schoolId, actorName: auth.session.name, action: `Toggled module ${body.module}`, target: String(body.value) },
      });
      return NextResponse.json({ ok: true, featureFlags: updated });
    }
    if (body.action === "update_status") {
      const updated = await prisma.school.update({
        where: { id: body.schoolId },
        data: { status: body.status, plan: body.plan },
      });
      return NextResponse.json({ ok: true, school: updated });
    }
    if (body.action === "impersonate") {
      await prisma.auditLog.create({
        data: { schoolId: body.schoolId, actorName: auth.session.name, action: "Impersonated School Admin", target: body.schoolName || body.schoolId },
      });
      return NextResponse.json({ ok: true });
    }
    const name = String(body.name || "").trim();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const school = await prisma.school.create({
      data: {
        name,
        slug,
        subdomain: `${slug}.edupulse.app`,
        customDomain: `www.${slug}.edu`,
        plan: body.plan || "Growth",
        theme: { create: { primaryColor: body.primaryColor || "#1e3a8a", accentColor: "#d97706", tagline: `Welcome to ${name}`, published: true } },
        featureFlags: { create: {} },
      },
    });
    return NextResponse.json({ ok: true, school });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Error" }, { status: 400 });
  }
}
