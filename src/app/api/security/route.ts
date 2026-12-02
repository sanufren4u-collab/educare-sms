import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { requireRoles } from "@/lib/api-guard";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const auth = await requireRoles(["SUPER_ADMIN", "IT_ADMIN"], body.schoolId);
    if ("error" in auth) return auth.error;

    const config = await prisma.securityConfig.upsert({
      where: { schoolId: body.schoolId },
      update: { ssoEnabled: body.ssoEnabled, twoFactorEnforced: body.twoFactorEnforced, smsProvider: body.smsProvider, iemisCode: body.iemisCode, apiKey: body.apiKey },
      create: { schoolId: body.schoolId, ssoEnabled: Boolean(body.ssoEnabled), twoFactorEnforced: Boolean(body.twoFactorEnforced), smsProvider: body.smsProvider || "Sparrow SMS", iemisCode: body.iemisCode || "27-045-0012", apiKey: body.apiKey || "ep_live_nepal_key" },
    });
    return NextResponse.json({ ok: true, config });
  } catch {
    return NextResponse.json({ error: "Security update failed" }, { status: 400 });
  }
}
