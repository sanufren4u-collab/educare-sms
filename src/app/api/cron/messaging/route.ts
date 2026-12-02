import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";
import { dispatchCampaign } from "@/lib/messaging";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized cron trigger" }, { status: 401 });
  }
  try {
    const dueCampaigns = await prisma.messageCampaign.findMany({
      where: { status: "SCHEDULED", scheduledFor: { lte: new Date() } },
    });
    const results = [];
    for (const c of dueCampaigns) results.push(await dispatchCampaign(c.id));
    return NextResponse.json({ ok: true, processed: results.length });
  } catch {
    return NextResponse.json({ error: "Cron dispatch failed" }, { status: 500 });
  }
}
