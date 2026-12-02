import { NextResponse } from "next/server";
import { getSession, SessionPayload } from "./auth";

export async function requireRoles(
  allowedRoles: string[],
  targetSchoolId?: string | null
): Promise<{ session: SessionPayload } | { error: NextResponse }> {
  const session = await getSession();
  if (!session) {
    return { error: NextResponse.json({ error: "Unauthorized: please sign in at /login" }, { status: 401 }) };
  }

  if (!allowedRoles.includes(session.role)) {
    return {
      error: NextResponse.json(
        { error: `Forbidden: role ${session.role} cannot perform this action` },
        { status: 403 }
      ),
    };
  }

  if (targetSchoolId && session.role !== "SUPER_ADMIN" && session.schoolId && session.schoolId !== targetSchoolId) {
    return { error: NextResponse.json({ error: "Forbidden: cross-tenant access denied" }, { status: 403 }) };
  }

  return { session };
}
