import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { SESSION_COOKIE, signSession, verifyPassword } from "@/lib/auth";

const failedAttempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = String(email || "").toLowerCase().trim();
    const now = Date.now();
    const entry = failedAttempts.get(cleanEmail);

    if (entry && entry.resetAt > now && entry.count >= 10) {
      return NextResponse.json({ error: "Too many failed login attempts. Try again in 15 minutes." }, { status: 429 });
    }

    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
      include: { schoolRoles: { include: { school: true } } },
    });

    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      const nextCount = entry && entry.resetAt > now ? entry.count + 1 : 1;
      failedAttempts.set(cleanEmail, { count: nextCount, resetAt: now + 15 * 60 * 1000 });
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    failedAttempts.delete(cleanEmail);
    const primaryRole = user.schoolRoles[0];
    if (!primaryRole) {
      return NextResponse.json({ error: "No role assigned to this account" }, { status: 403 });
    }

    const token = signSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: primaryRole.role,
      schoolId: primaryRole.schoolId,
      schoolSlug: primaryRole.school?.slug || null,
    });

    const redirectTo = primaryRole.school?.slug ? `/schools/${primaryRole.school.slug}` : "/";
    const res = NextResponse.json({ ok: true, redirectTo });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
