import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { getSession } from "@/lib/auth";

function isValidLogoUrl(url: string | undefined): boolean {
  if (!url) return true;
  return /^(https?:\/\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)/i.test(url.trim());
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (session && session.role !== "SUPER_ADMIN" && session.role !== "SCHOOL_ADMIN") {
      return NextResponse.json(
        { error: "Forbidden: Only Super Admin and School Admin can edit Website Builder (CMS)" },
        { status: 403 }
      );
    }

    const body = await req.json();
    if (session && session.role === "SCHOOL_ADMIN" && session.schoolId && session.schoolId !== body.schoolId) {
      return NextResponse.json({ error: "Forbidden: cross-tenant CMS edit denied" }, { status: 403 });
    }

    if (!isValidLogoUrl(body.logoUrl)) {
      return NextResponse.json({ error: "Invalid logo URL protocol" }, { status: 400 });
    }
    if (body.action === "save_logo") {
      const theme = await prisma.websiteTheme.upsert({
        where: { schoolId: body.schoolId },
        update: { logoUrl: body.logoUrl ?? "" },
        create: { schoolId: body.schoolId, logoUrl: body.logoUrl ?? "", published: true },
      });
      await prisma.auditLog.create({
        data: {
          schoolId: body.schoolId,
          actorName: session?.name || "School Admin",
          action: "Updated School Logo",
          target: body.schoolId,
        },
      });
      return NextResponse.json({ ok: true, theme });
    }

    if (body.action === "theme") {
      const theme = await prisma.websiteTheme.upsert({
        where: { schoolId: body.schoolId },
        update: {
          primaryColor: body.primaryColor,
          accentColor: body.accentColor,
          tagline: body.tagline,
          logoUrl: body.logoUrl ?? undefined,
          published: Boolean(body.published),
        },
        create: {
          schoolId: body.schoolId,
          primaryColor: body.primaryColor || "#1e3a8a",
          accentColor: body.accentColor || "#d97706",
          tagline: body.tagline || "",
          logoUrl: body.logoUrl ?? "",
          published: Boolean(body.published),
        },
      });
      await prisma.auditLog.create({
        data: {
          schoolId: body.schoolId,
          actorName: session?.name || "School Admin",
          action: body.published ? "Published Website & Logo" : "Saved Draft Theme",
          target: body.schoolId,
        },
      });
      return NextResponse.json({ ok: true, theme });
    }

    if (body.action === "toggle_section") {
      const sec = await prisma.websiteSection.update({
        where: { id: body.sectionId },
        data: { visible: Boolean(body.visible) },
      });
      return NextResponse.json({ ok: true, section: sec });
    }
    return NextResponse.json({ error: "Unknown CMS action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "CMS update failed" }, { status: 400 });
  }
}
