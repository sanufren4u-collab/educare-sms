import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { dispatchCampaign } from "@/lib/messaging";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (session && session.role !== "SCHOOL_ADMIN" && session.role !== "PRINCIPAL") {
      return NextResponse.json(
        { error: "Forbidden: Only School Admin or Principal can send or schedule bulk messages" },
        { status: 403 }
      );
    }

    const body = await req.json();
    if (session && session.schoolId && session.schoolId !== body.schoolId) {
      return NextResponse.json({ error: "Forbidden: cross-tenant messaging denied" }, { status: 403 });
    }

    if (body.action === "run_scheduled") {
      const due = await prisma.messageCampaign.findMany({
        where: {
          schoolId: body.schoolId,
          status: "SCHEDULED",
          scheduledFor: { lte: new Date() },
        },
      });
      const processed = [];
      for (const c of due) {
        processed.push(await dispatchCampaign(c.id));
      }
      return NextResponse.json({ ok: true, processedCount: processed.length, processed });
    }

    const isScheduled = body.action === "schedule" && body.scheduledFor;
    const campaign = await prisma.messageCampaign.create({
      data: {
        schoolId: body.schoolId,
        channel: body.channel || "BOTH",
        templateType: body.templateType || "RESULT_RELEASE",
        audience: body.audience || "ALL_PARENTS",
        subject: body.subject,
        body: body.body,
        status: isScheduled ? "SCHEDULED" : "QUEUED",
        scheduledFor: isScheduled ? new Date(body.scheduledFor) : null,
      },
    });

    if (!isScheduled) {
      const sent = await dispatchCampaign(campaign.id);
      return NextResponse.json({ ok: true, campaign: sent });
    }

    await prisma.auditLog.create({
      data: {
        schoolId: body.schoolId,
        actorName: "Admin / Teacher",
        action: `Scheduled ${campaign.channel} Job`,
        target: campaign.subject,
      },
    });

    return NextResponse.json({ ok: true, campaign });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Messaging failed" }, { status: 400 });
  }
}
