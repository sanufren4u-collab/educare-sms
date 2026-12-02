import { PrismaClient, RoleType } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function seedNepalSchool(schoolId: string, prefix: string, schoolName: string, tagline: string) {
  const existingYear = await prisma.academicYear.findFirst({ where: { schoolId } });
  if (existingYear) return;

  const year = await prisma.academicYear.create({
    data: { schoolId, name: "2083 BS (2026/27 AD)", isActive: true }
  });

  await prisma.section.createMany({
    data: [
      { schoolId, academicYearId: year.id, name: "Grade 10 (SEE) - Section A", teacherName: "Sita Adhikari", room: "Block A - 201", capacity: 40 },
      { schoolId, academicYearId: year.id, name: "Grade 8 (BLE) - Section A", teacherName: "Ramesh Gurung", room: "Block B - 104", capacity: 38 },
      { schoolId, academicYearId: year.id, name: "Grade 12 (NEB Science) - A", teacherName: "Dr. Prakash Karki", room: "Plus2 Wing - 302", capacity: 40 }
    ]
  });

  const s1 = await prisma.student.create({
    data: { schoolId, rollNumber: `${prefix}-2083-01`, fullName: "Aarav Shrestha", sectionName: "Grade 10 (SEE) - Section A", guardianName: "Hari Shrestha", todayStatus: "Present", attendancePct: 96, gpa: 3.85 }
  });
  const s2 = await prisma.student.create({
    data: { schoolId, rollNumber: `${prefix}-2083-02`, fullName: "Prisha Shrestha", sectionName: "Grade 8 (BLE) - Section A", guardianName: "Hari Shrestha", todayStatus: "Present", attendancePct: 94, gpa: 3.70 }
  });
  await prisma.student.create({
    data: { schoolId, rollNumber: `${prefix}-2083-03`, fullName: "Bikash Tamang", sectionName: "Grade 10 (SEE) - Section A", guardianName: "Dawa Tamang", todayStatus: "Absent", attendancePct: 87, gpa: 3.25 }
  });

  await prisma.admissionApplication.createMany({
    data: [
      { schoolId, studentName: "Anushka Thapa", targetGrade: "Grade 9", parentName: "Deepak Thapa", parentEmail: "deepak.thapa@example.com", stage: "INTERVIEW" },
      { schoolId, studentName: "Suyog Poudel", targetGrade: "Grade 11 (NEB Management)", parentName: "Kamala Poudel", parentEmail: "kamala.p@example.com", stage: "APPLIED" }
    ]
  });

  await prisma.approvalRequest.createMany({
    data: [
      { schoolId, type: "Leave Request", requester: "Sita Adhikari (Teacher)", detail: "Baisakh 18–19 Casual Leave (2 Days)", status: "PENDING" },
      { schoolId, type: "NEB Result Publishing", requester: "Exam Controller", detail: "First Terminal Grade Sheet (Grade 10 SEE)", status: "PENDING" },
      { schoolId, type: "Scholarship Waiver", requester: "Accountant Desk", detail: "10% Local/Merit Scholarship — Bikash Tamang", status: "PENDING" }
    ]
  });

  await prisma.assignment.createMany({
    data: [
      { schoolId, title: "Compulsory Math — Trigonometry Exercise 4.2", subject: "C. Mathematics", sectionName: "Grade 10 (SEE) - Section A", dueDate: "2083-08-25 BS", submittedCount: 28, totalCount: 36, studentStatus: "SUBMITTED" },
      { schoolId, title: "Nepali Byakaran — Samas & Sandhi", subject: "Nepali", sectionName: "Grade 10 (SEE) - Section A", dueDate: "2083-08-28 BS", submittedCount: 15, totalCount: 36, studentStatus: "PENDING" }
    ]
  });

  await prisma.feeInvoice.createMany({
    data: [
      { schoolId, studentId: s1.id, term: "Mangsir 2083 Monthly Tuition + Lab", amount: 8500, status: "PAID", dueDate: new Date("2026-11-25") },
      { schoolId, studentId: s2.id, term: "Mangsir 2083 Tuition + Bus Fee", amount: 7200, status: "DUE", dueDate: new Date("2026-12-15") }
    ]
  });

  await prisma.libraryBook.createMany({
    data: [
      { schoolId, isbn: "978-9937-0-1122-1", title: "CDC Grade 10 Science Reference", author: "Curriculum Dev. Centre", status: "ISSUED", borrower: "Aarav Shrestha" },
      { schoolId, isbn: "978-9937-0-5541-8", title: "Muna Madan (Special Ed.)", author: "Laxmi Prasad Devkota", status: "AVAILABLE", borrower: "—" }
    ]
  });

  await prisma.transportRoute.createMany({
    data: [
      { schoolId, route: "Route 1 — Kalanki • Kalimati • Tripureshwor", vehicle: "Ba 2 Kha 4412", driver: "Ram Bahadur Magar", status: "ON TIME" },
      { schoolId, route: "Route 2 — Chabahil • Baneshwor • Patan", vehicle: "Ba 3 Kha 8821", driver: "Kancha Lama", status: "EN ROUTE" }
    ]
  });

  await prisma.visitorLog.create({
    data: { schoolId, name: "Deepak Thapa", purpose: "Grade 9 Entrance & TC Verification", host: "Admissions Desk", badge: "NP-104" }
  });

  await prisma.itTicket.create({
    data: { schoolId, title: "IEMIS Excel Export & Biometric Sync", requester: "Admin Office", priority: "HIGH", status: "OPEN" }
  });

  await prisma.examResult.createMany({
    data: [
      { schoolId, studentId: s1.id, studentName: s1.fullName, subject: "C. Mathematics", theoryMarks: 70, practicalMarks: 24, totalMarks: 94, nebGrade: "A+", gpa: 4.0, remarks: "Excellent" },
      { schoolId, studentId: s1.id, studentName: s1.fullName, subject: "Science & Tech", theoryMarks: 64, practicalMarks: 23, totalMarks: 87, nebGrade: "A", gpa: 3.6, remarks: "Very Good" }
    ]
  });

  await prisma.announcement.createMany({
    data: [
      { schoolId, title: "First Terminal Exam Schedule Published (2083 BS)", audience: "All Students & Parents" },
      { schoolId, title: "SEE Pre-Board Orientation on Friday", audience: "Grade 10 Students" }
    ]
  });

  await prisma.lessonPlan.createMany({
    data: [
      { schoolId, subject: "C. Mathematics", topic: "Trigonometry & Heights", progress: 85 },
      { schoolId, subject: "Science & Tech", topic: "Force, Motion & Pressure", progress: 72 }
    ]
  });

  await prisma.feeHead.createMany({
    data: [
      { schoolId, name: "Monthly Tuition Fee", amount: 6500, frequency: "Monthly (BS)", lateFee: "Rs. 200 after 15th" },
      { schoolId, name: "Computer & Science Lab", amount: 1800, frequency: "Terminal", lateFee: "None" },
      { schoolId, name: "School Bus / Transport", amount: 2200, frequency: "Monthly (BS)", lateFee: "Rs. 100 after 15th" }
    ]
  });

  await prisma.expense.createMany({
    data: [
      { schoolId, vendor: "Sajha Prakashan Books (PAN 301245678)", category: "Books & Stationery", amount: 45000, dateLabel: "2083-08-10 BS" },
      { schoolId, vendor: "Nepal Oil Corp / Bus Diesel", category: "Transport Fuel", amount: 32500, dateLabel: "2083-08-14 BS" }
    ]
  });

  await prisma.payrollRun.create({
    data: { schoolId, monthLabel: "Mangsir 2083 BS", staffCount: 48, totalAmount: 1845000, status: "PROCESSED" }
  });

  await prisma.hostelRoom.createMany({
    data: [
      { schoolId, roomName: "Annapurna Boys Hostel - 101", capacity: 4, occupied: 3, wardenName: "R. Basnet", messPlan: "Dal-Bhat / Tiffin" },
      { schoolId, roomName: "Machhapuchhre Girls Hostel - 202", capacity: 4, occupied: 2, wardenName: "S. Gurung", messPlan: "Dal-Bhat / Tiffin" }
    ]
  });

  await prisma.auditLog.create({
    data: { schoolId, actorName: "System Seed", action: "Initialized Nepal BS 2083 Tenant", target: schoolName }
  });

  const page = await prisma.websitePage.create({
    data: { schoolId, slug: "/", title: "Home" }
  });

  await prisma.websiteSection.createMany({
    data: [
      { pageId: page.id, type: "hero", title: "Hero Banner", order: 1, visible: true, data: { headline: `Welcome to ${schoolName}`, subheadline: tagline } },
      { pageId: page.id, type: "stats", title: "Key Stats Bar", order: 2, visible: true, data: { students: "1,650+", faculty: "110", seePass: "100% SEE" } },
      { pageId: page.id, type: "admissions", title: "Online Admission Form (2083 BS)", order: 3, visible: true, data: { heading: "Apply for Academic Session 2083 BS" } }
    ]
  });
}

async function main() {
  const himalaya = await prisma.school.upsert({
    where: { slug: "himalaya" },
    update: {},
    create: {
      name: "Himalaya Model Secondary School",
      slug: "himalaya",
      subdomain: "himalaya.edupulse.app",
      customDomain: "www.himalayaschool.edu.np",
      plan: "Enterprise",
      theme: { create: { primaryColor: "#991b1b", accentColor: "#d97706", tagline: "Excellence in SEE & NEB +2 Education — Kathmandu", published: true } },
      featureFlags: { create: { library: true, transport: true, hostel: true, onlineExams: true, websiteBuilder: true } }
    }
  });

  const pokhara = await prisma.school.upsert({
    where: { slug: "pokhara" },
    update: {},
    create: {
      name: "Pokhara Valley International Academy",
      slug: "pokhara",
      subdomain: "pokhara.edupulse.app",
      customDomain: "www.pokharavalley.edu.np",
      plan: "Growth",
      theme: { create: { primaryColor: "#065f46", accentColor: "#0284c7", fontPairing: "serif", tagline: "Holistic K-12 & +2 Learning — Lakeside, Pokhara", published: true } },
      featureFlags: { create: { library: true, transport: true, hostel: true, onlineExams: true, websiteBuilder: true } }
    }
  });

  const lumbini = await prisma.school.upsert({
    where: { slug: "lumbini" },
    update: {},
    create: {
      name: "Lumbini Peace Academy",
      slug: "lumbini",
      subdomain: "lumbini.edupulse.app",
      customDomain: "www.lumbinipeace.edu.np",
      plan: "Enterprise",
      theme: { create: { primaryColor: "#b45309", accentColor: "#0f766e", tagline: "Wisdom, Peace & Academic Excellence — Rupandehi", published: true } },
      featureFlags: { create: { library: true, transport: true, hostel: true, onlineExams: true, websiteBuilder: true } }
    }
  });

  const littlestar = await prisma.school.upsert({
    where: { slug: "littlestar" },
    update: {},
    create: {
      name: "H.Little Star Secondary English Boarding School",
      slug: "littlestar",
      subdomain: "littlestar.edupulse.app",
      customDomain: "www.hlittlestar.edu.np",
      plan: "Enterprise",
      theme: { create: { primaryColor: "#1d4ed8", accentColor: "#f59e0b", tagline: "Shining Bright in SEE, Academics & Character", published: true } },
      featureFlags: { create: { library: true, transport: true, hostel: true, onlineExams: true, websiteBuilder: true } }
    }
  });

  await seedNepalSchool(himalaya.id, "HMS", "Himalaya Model Secondary School", "Excellence in SEE & NEB +2 Education — Kathmandu");
  await seedNepalSchool(pokhara.id, "PVA", "Pokhara Valley International Academy", "Holistic K-12 & +2 Learning — Lakeside, Pokhara");
  await seedNepalSchool(lumbini.id, "LPA", "Lumbini Peace Academy", "Wisdom, Peace & Academic Excellence — Rupandehi");
  await seedNepalSchool(littlestar.id, "HLS", "H.Little Star Secondary English Boarding School", "Shining Bright in SEE, Academics & Character");

  const demoPasswordHash = hashPassword("Demo@1234");
  const users: Array<{ email: string; name: string; role: RoleType; schoolId: string | null }> = [
    { email: "superadmin@edupulse.app", name: "Aria Vance (Platform Owner)", role: "SUPER_ADMIN", schoolId: null },
    { email: "admin@himalaya.edu.np", name: "Nabin Koirala (School Admin)", role: "SCHOOL_ADMIN", schoolId: himalaya.id },
    { email: "principal@himalaya.edu.np", name: "Dr. Prakash Karki (Principal)", role: "PRINCIPAL", schoolId: himalaya.id },
    { email: "teacher@himalaya.edu.np", name: "Sita Adhikari (Teacher)", role: "TEACHER", schoolId: himalaya.id },
    { email: "student@himalaya.edu.np", name: "Aarav Shrestha (Student)", role: "STUDENT", schoolId: himalaya.id },
    { email: "parent@himalaya.edu.np", name: "Hari Shrestha (Parent)", role: "PARENT", schoolId: himalaya.id },
    { email: "accountant@himalaya.edu.np", name: "Binod Joshi (Accountant)", role: "ACCOUNTANT", schoolId: himalaya.id },
    { email: "it@himalaya.edu.np", name: "Suman Maharjan (IT Admin)", role: "IT_ADMIN", schoolId: himalaya.id },
    { email: "ops@himalaya.edu.np", name: "Kalpana Rai (Operations)", role: "LIBRARIAN", schoolId: himalaya.id },
    { email: "admin@pokhara.edu.np", name: "Bishnu Gurung (School Admin)", role: "SCHOOL_ADMIN", schoolId: pokhara.id },
    { email: "principal@pokhara.edu.np", name: "Prof. Meena Thapa (Principal)", role: "PRINCIPAL", schoolId: pokhara.id },
    { email: "admin@lumbini.edu.np", name: "Dipendra Chaudhary (School Admin)", role: "SCHOOL_ADMIN", schoolId: lumbini.id },
    { email: "principal@lumbini.edu.np", name: "Dr. Rita Gautam (Principal)", role: "PRINCIPAL", schoolId: lumbini.id },
    { email: "admin@littlestar.edu.np", name: "Rajesh Hamal (School Admin)", role: "SCHOOL_ADMIN", schoolId: littlestar.id },
    { email: "principal@littlestar.edu.np", name: "Sunita Rana (Principal)", role: "PRINCIPAL", schoolId: littlestar.id },
    { email: "teacher@littlestar.edu.np", name: "Kamal Bhattarai (Teacher)", role: "TEACHER", schoolId: littlestar.id },
    { email: "parent@littlestar.edu.np", name: "Sita Khadka (Parent)", role: "PARENT", schoolId: littlestar.id }
  ];

  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, passwordHash: demoPasswordHash },
      create: { email: u.email, name: u.name, passwordHash: demoPasswordHash }
    });
    const exists = await prisma.userSchoolRole.findFirst({ where: { userId: user.id, schoolId: u.schoolId, role: u.role } });
    if (!exists) {
      await prisma.userSchoolRole.create({ data: { userId: user.id, schoolId: u.schoolId, role: u.role } });
    }
  }

  console.log("Seeded Nepal Edition schools (Himalaya & Pokhara) + BS 2083 data!");
}

main().finally(() => prisma.$disconnect());
