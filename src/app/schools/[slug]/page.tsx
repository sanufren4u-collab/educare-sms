import { notFound } from "next/navigation";
import { prisma } from "@/lib/tenant";
import { getSession } from "@/lib/auth";
import SchoolPortalClient from "@/components/SchoolPortalClient";

export const dynamic = "force-dynamic";

export default async function SchoolTenantPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getSession();

  const [school, allSchools, sectionsList] = await Promise.all([
    prisma.school.findUnique({
      where: { slug },
      include: {
        theme: true,
        featureFlags: true,
        students: { orderBy: { rollNumber: "asc" } },
        admissions: { orderBy: { createdAt: "desc" } },
        approvals: { orderBy: { createdAt: "desc" } },
        assignments: true,
        invoices: { include: { student: true } },
        libraryBooks: true,
        transportRoutes: true,
        visitors: { orderBy: { createdAt: "desc" } },
        itTickets: true,
        examResults: { orderBy: { createdAt: "desc" } },
        announcements: { orderBy: { createdAt: "desc" } },
        lessonPlans: true,
        feeHeads: true,
        expenses: { orderBy: { createdAt: "desc" } },
        payrollRuns: { orderBy: { createdAt: "desc" } },
        hostelRooms: true,
        securityConfig: true,
        parentActions: { orderBy: { createdAt: "desc" } },
        messageCampaigns: { orderBy: { createdAt: "desc" }, take: 20 },
        auditLogs: { orderBy: { createdAt: "desc" }, take: 20 },
        pages: { include: { sections: { orderBy: { order: "asc" } } } },
      },
    }),
    prisma.school.findMany({ select: { id: true, name: true, slug: true, plan: true, status: true } }),
    prisma.section.findMany({ where: { academicYear: { school: { slug } } } }),
  ]);

  if (!school) {
    notFound();
  }

  return (
    <SchoolPortalClient
      initialSession={session ? { name: session.name, email: session.email, role: session.role } : null}
      allSchools={allSchools}
      school={{
        id: school.id,
        name: school.name,
        slug: school.slug,
        subdomain: school.subdomain,
        customDomain: school.customDomain,
        plan: school.plan,
        status: school.status,
        primaryColor: school.theme?.primaryColor || "#1e3a8a",
        accentColor: school.theme?.accentColor || "#d97706",
        tagline: school.theme?.tagline || "",
        logoUrl: school.theme?.logoUrl || "",
        published: school.theme?.published ?? true,
        modules: {
          library: school.featureFlags?.library ?? true,
          transport: school.featureFlags?.transport ?? true,
          hostel: school.featureFlags?.hostel ?? false,
          onlineExams: school.featureFlags?.onlineExams ?? true,
          websiteBuilder: school.featureFlags?.websiteBuilder ?? true,
        },
        classes: sectionsList.map((c) => ({
          id: c.id,
          name: c.name,
          teacher: c.teacherName,
          room: c.room || "Room 101",
          capacity: c.capacity,
        })),
        students: school.students.map((s) => ({
          id: s.id,
          roll: s.rollNumber,
          name: s.fullName,
          grade: s.sectionName,
          attendance: s.todayStatus,
          attendancePct: s.attendancePct,
          gpa: s.gpa ? String(s.gpa) : "3.7",
        })),
        admissions: school.admissions.map((a) => ({
          id: a.id,
          student: a.studentName,
          grade: a.targetGrade,
          parent: a.parentName,
          stage: a.stage,
        })),
        approvals: school.approvals.map((p) => ({
          id: p.id,
          type: p.type,
          requester: p.requester,
          detail: p.detail,
          status: p.status,
        })),
        securityConfig: school.securityConfig || {
          ssoEnabled: true,
          twoFactorEnforced: true,
          smsProvider: "Sparrow SMS / Aakash SMS",
          iemisCode: "27-045-0012",
          apiKey: "ep_live_nepal_98a7f2c1",
        },
        messageCampaigns: school.messageCampaigns.map((m) => ({
          id: m.id,
          channel: m.channel,
          templateType: m.templateType,
          audience: m.audience,
          subject: m.subject,
          recipientCount: m.recipientCount,
          status: m.status,
          scheduledFor: m.scheduledFor ? m.scheduledFor.toISOString().slice(0, 16) : null,
        })),
        parentActions: school.parentActions.map((pa) => ({
          id: pa.id,
          studentName: pa.studentName,
          actionType: pa.actionType,
          detail: pa.detail,
          status: pa.status,
        })),
        assignments: school.assignments.map((asg) => ({
          id: asg.id,
          title: asg.title,
          subject: asg.subject,
          sectionName: asg.sectionName,
          dueDate: asg.dueDate,
          submittedCount: asg.submittedCount,
          totalCount: asg.totalCount,
          studentStatus: asg.studentStatus,
          gradeScore: asg.gradeScore,
          feedback: asg.feedback,
        })),
        invoices: school.invoices.map((i) => ({
          id: i.id,
          studentId: i.studentId,
          student: i.student.fullName,
          term: i.term,
          amount: i.amount,
          status: i.status,
        })),
        books: school.libraryBooks.map((b) => ({
          id: b.id,
          title: b.title,
          author: b.author,
          status: b.status,
          borrower: b.borrower,
        })),
        routes: school.transportRoutes,
        visitors: school.visitors.map((v) => ({
          id: v.id,
          name: v.name,
          purpose: v.purpose,
          host: v.host,
          badge: v.badge,
        })),
        tickets: school.itTickets,
        examResults: school.examResults.map((r) => ({
          id: r.id,
          studentId: r.studentId,
          studentName: r.studentName,
          subject: r.subject,
          theoryMarks: r.theoryMarks,
          practicalMarks: r.practicalMarks,
          totalMarks: r.totalMarks,
          nebGrade: r.nebGrade,
          gpa: r.gpa,
        })),
        announcements: school.announcements.map((a) => ({
          id: a.id,
          title: a.title,
          audience: a.audience,
          date: a.createdAt.toISOString().slice(0, 10),
        })),
        lessonPlans: school.lessonPlans,
        feeHeads: school.feeHeads,
        expenses: school.expenses.map((e) => ({ id: e.id, vendor: e.vendor, category: e.category, amount: e.amount, dateLabel: e.dateLabel })),
        payrollRuns: school.payrollRuns.map((p) => ({ id: p.id, monthLabel: p.monthLabel, staffCount: p.staffCount, totalAmount: p.totalAmount, status: p.status })),
        hostelRooms: school.hostelRooms,
        auditLogs: school.auditLogs.map((l) => ({
          id: l.id,
          actor: l.actorName,
          action: l.action,
          target: l.target,
        })),
        sections: school.pages[0]?.sections.map((sec) => ({
          id: sec.id,
          type: sec.type,
          title: sec.title,
          visible: sec.visible,
        })) || [],
      }}
    />
  );
}
