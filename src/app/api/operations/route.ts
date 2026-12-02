import { NextResponse } from "next/server";
import { prisma } from "@/lib/tenant";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.action === "toggle_book") {
      const book = await prisma.libraryBook.update({
        where: { id: body.bookId },
        data: { status: body.status, borrower: body.borrower },
      });
      return NextResponse.json({ ok: true, book });
    }
    if (body.action === "add_book") {
      const book = await prisma.libraryBook.create({
        data: { schoolId: body.schoolId, isbn: body.isbn || "978-9937-0-0000", title: body.title, author: body.author || "Unknown", status: "AVAILABLE", borrower: "—" },
      });
      return NextResponse.json({ ok: true, book });
    }
    if (body.action === "add_route") {
      const route = await prisma.transportRoute.create({
        data: { schoolId: body.schoolId, route: body.route, vehicle: body.vehicle, driver: body.driver, status: "ON TIME" },
      });
      return NextResponse.json({ ok: true, route });
    }
    if (body.action === "toggle_hostel_bed") {
      const room = await prisma.hostelRoom.update({
        where: { id: body.roomId },
        data: { occupied: Number(body.occupied) },
      });
      return NextResponse.json({ ok: true, room });
    }
    if (body.action === "add_visitor") {
      const visitor = await prisma.visitorLog.create({
        data: { schoolId: body.schoolId, name: body.name, purpose: body.purpose, host: body.host, badge: `NP-${Math.floor(100 + Math.random() * 899)}` },
      });
      return NextResponse.json({ ok: true, visitor });
    }
    if (body.action === "resolve_ticket") {
      const ticket = await prisma.itTicket.update({
        where: { id: body.ticketId },
        data: { status: "RESOLVED" },
      });
      return NextResponse.json({ ok: true, ticket });
    }
    return NextResponse.json({ error: "Unknown ops action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: "Operations update failed" }, { status: 400 });
  }
}
