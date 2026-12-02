"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AccountantPortal, ItAdminPortal, OperationsPortal, MessagingPortal, DataMigrationPanel } from "./RolePortalsExtra";

type RoleKey =
  | "SUPER_ADMIN"
  | "SCHOOL_ADMIN"
  | "PRINCIPAL"
  | "TEACHER"
  | "STUDENT"
  | "PARENT"
  | "ACCOUNTANT"
  | "IT_ADMIN"
  | "OPERATIONS";

const ROLES: { key: RoleKey; label: string; user: string; tabs: string[] }[] = [
  { key: "SUPER_ADMIN", label: "Super Admin", user: "Aria Vance (Platform Owner)", tabs: ["Schools & Quotas", "Feature Flags", "Platform Metrics"] },
  { key: "SCHOOL_ADMIN", label: "School Admin", user: "Marcus Thorne (Admin)", tabs: ["Overview & Broadcasts", "Academics & CSV Import", "Admissions Pipeline", "Timetable & Subs", "Website Builder (CMS)", "Bulk Email & WhatsApp"] },
  { key: "PRINCIPAL", label: "Principal", user: "Dr. Elena Rostova (Principal)", tabs: ["Executive KPIs", "Approvals Queue", "Staff & Academic Oversight", "Bulk Email & WhatsApp"] },
  { key: "TEACHER", label: "Teacher", user: "Priya Nair (Faculty)", tabs: ["Daily Attendance", "Lesson Plans & LMS", "Assignments & Grading", "Exams & Report Cards", "Timetable & Leave"] },
  { key: "STUDENT", label: "Student", user: "Liam Chen (Student)", tabs: ["My Dashboard", "Homework & Online Quiz", "Report Card & Services"] },
  { key: "PARENT", label: "Parent / Guardian", user: "Sarah Chen (Parent)", tabs: ["Child Progress", "Fees & Receipts", "PTM, Leave & Consent"] },
  { key: "ACCOUNTANT", label: "Accountant", user: "David Morales (Finance)", tabs: ["Fee Structures", "Billing & Collections", "Defaulters & Reminders", "Expenses & Payroll"] },
  { key: "IT_ADMIN", label: "IT Admin", user: "Kenji Sato (SysAdmin)", tabs: ["SSO, 2FA & API Keys", "Hardware & Gateways", "Backups & Helpdesk", "System Audit Logs"] },
  { key: "OPERATIONS", label: "Ops (Lib/Trans/Desk/Hostel)", user: "Maya Brooks (Ops)", tabs: ["Librarian", "Transport Fleet", "Front Desk / Visitors", "Hostel Warden"] },
];

export interface SchoolInitialData {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  customDomain: string | null;
  plan: string;
  status: string;
  primaryColor: string;
  accentColor: string;
  tagline: string;
  logoUrl: string;
  published: boolean;
  modules: { library: boolean; transport: boolean; hostel: boolean; onlineExams: boolean; websiteBuilder: boolean };
  classes: { id: string; name: string; teacher: string; room: string; capacity: number }[];
  students: { id: string; roll: string; name: string; grade: string; attendance: string; attendancePct: number; gpa: string }[];
  admissions: { id: string; student: string; grade: string; parent: string; stage: string }[];
  approvals: { id: string; type: string; requester: string; detail: string; status: string }[];
  securityConfig: { ssoEnabled: boolean; twoFactorEnforced: boolean; smsProvider: string; iemisCode: string; apiKey: string };
  parentActions: { id: string; studentName: string; actionType: string; detail: string; status: string }[];
  assignments: { id: string; title: string; subject: string; sectionName: string; dueDate: string; submittedCount: number; totalCount: number; studentStatus: string; gradeScore: string; feedback: string }[];
  invoices: { id: string; studentId: string; student: string; term: string; amount: number; status: string }[];
  books: { id: string; title: string; author: string; status: string; borrower: string }[];
  routes: { id: string; route: string; vehicle: string; driver: string; status: string }[];
  visitors: { id: string; name: string; purpose: string; host: string; badge: string }[];
  tickets: { id: string; title: string; requester: string; priority: string; status: string }[];
  examResults: { id: string; studentId: string; studentName: string; subject: string; theoryMarks: number; practicalMarks: number; totalMarks: number; nebGrade: string; gpa: number }[];
  announcements: { id: string; title: string; audience: string; date: string }[];
  lessonPlans: { id: string; subject: string; topic: string; progress: number }[];
  feeHeads: { id: string; name: string; amount: number; frequency: string; lateFee: string }[];
  expenses: { id: string; vendor: string; category: string; amount: number; dateLabel: string }[];
  payrollRuns: { id: string; monthLabel: string; staffCount: number; totalAmount: number; status: string }[];
  hostelRooms: { id: string; roomName: string; capacity: number; occupied: number; wardenName: string; messPlan: string }[];
  messageCampaigns: { id: string; channel: string; templateType: string; audience: string; subject: string; recipientCount: number; status: string; scheduledFor: string | null }[];
  auditLogs: { id: string; actor: string; action: string; target: string }[];
  sections: { id: string; type: string; title: string; visible: boolean }[];
}

export default function SchoolPortalClient({
  school,
  allSchools,
  initialSession,
}: {
  school: SchoolInitialData;
  allSchools: { id: string; name: string; slug: string; plan: string; status: string }[];
  initialSession?: { name: string; email: string; role: string } | null;
}) {
  const mappedRole = (initialSession?.role === "LIBRARIAN" ? "OPERATIONS" : initialSession?.role) as RoleKey | undefined;
  const isLockedToRole = Boolean(initialSession && initialSession.role !== "SUPER_ADMIN");
  const [role, setRole] = useState<RoleKey>(mappedRole && ROLES.some((r) => r.key === mappedRole) ? mappedRole : "SCHOOL_ADMIN");
  const [tabIdx, setTabIdx] = useState(0);
  const [publicMode, setPublicMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [tenants, setTenants] = useState(allSchools);
  const [primary, setPrimary] = useState(school.primaryColor);
  const [accent, setAccent] = useState(school.accentColor);
  const [tagline, setTagline] = useState(school.tagline || "Inspiring Curious Minds");
  const [logoUrl, setLogoUrl] = useState(school.logoUrl || "");
  const [published, setPublished] = useState(school.published);
  const [modules, setModules] = useState(school.modules);
  const [sections, setSections] = useState(school.sections);
  const [classes, setClasses] = useState(school.classes);
  const [students, setStudents] = useState(school.students);
  const [admissions, setAdmissions] = useState(school.admissions);
  const [approvals, setApprovals] = useState(school.approvals);
  const [assignments, setAssignments] = useState(school.assignments);
  const [invoices, setInvoices] = useState(school.invoices);
  const [books, setBooks] = useState(school.books);
  const [routes, setRoutes] = useState(school.routes);
  const [hostelRooms, setHostelRooms] = useState(school.hostelRooms);
  const [visitors, setVisitors] = useState(school.visitors);
  const [tickets, setTickets] = useState(school.tickets);
  const [announcements, setAnnouncements] = useState(school.announcements);
  const [lessonPlans, setLessonPlans] = useState(school.lessonPlans);
  const [examResults, setExamResults] = useState(school.examResults);
  const [selectedChild, setSelectedChild] = useState(school.students[0]?.id || "");
  const [parentActions, setParentActions] = useState(school.parentActions);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  async function apiPost(url: string, body: unknown) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.json();
  }

  const activeRoleMeta = ROLES.find((r) => r.key === role) || ROLES[0];
  const cardStyle: React.CSSProperties = { padding: 16, background: "#f8fafc", borderRadius: 12, border: "1px solid #e2e8f0" };
  const btnPrimary: React.CSSProperties = { padding: "8px 14px", borderRadius: 8, border: "none", background: primary, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" };
  const inputStyle: React.CSSProperties = { padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 };

  if (publicMode) {
    return (
      <div style={{ minHeight: "100vh", background: "#ffffff", color: "#0f172a" }}>
        <header style={{ padding: "16px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {logoUrl ? (
              <img src={logoUrl} alt={`${school.name} logo`} style={{ width: 42, height: 42, objectFit: "contain", borderRadius: 8, border: "1px solid #e2e8f0" }} />
            ) : (
              <div style={{ width: 42, height: 42, borderRadius: 8, background: primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14 }}>
                {school.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <strong style={{ fontSize: 18, color: primary }}>{school.name}</strong>
              <div style={{ fontSize: 12, color: "#64748b" }}>{tagline}</div>
            </div>
          </div>
          <button onClick={() => setPublicMode(false)} style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#0f172a", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
            Back to Admin Portal
          </button>
        </header>
        <section style={{ padding: "64px 24px", textAlign: "center", color: "#fff", background: `linear-gradient(135deg, ${primary}, #0f172a)` }}>
          <h1 style={{ fontSize: 36, margin: "0 0 12px" }}>Welcome to {school.name}</h1>
          <p style={{ maxWidth: 600, margin: "0 auto 24px", opacity: 0.9 }}>{tagline}</p>
          <span style={{ display: "inline-block", padding: "10px 20px", borderRadius: 10, background: accent, fontWeight: 600, fontSize: 14 }}>Admissions Open 2026–27</span>
        </section>
        <section style={{ maxWidth: 520, margin: "40px auto", padding: 24, border: "1px solid #e2e8f0", borderRadius: 14 }}>
          <h2 style={{ marginTop: 0, fontSize: 20 }}>Public Admissions Application</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const fd = new FormData(form);
              const res = await apiPost("/api/admissions", {
                schoolId: school.id,
                studentName: String(fd.get("student")),
                targetGrade: String(fd.get("grade")),
                parentName: String(fd.get("parent")),
                parentEmail: String(fd.get("email")),
              });
              if (res.ok) {
                setAdmissions((prev) => [{ id: res.application.id, student: res.application.studentName, grade: res.application.targetGrade, parent: res.application.parentName, stage: "APPLIED" }, ...prev]);
                form.reset();
                notify("Application saved to Neon PostgreSQL!");
              }
            }}
            style={{ display: "grid", gap: 10 }}
          >
            <input name="student" required placeholder="Student Full Name" style={inputStyle} />
            <input name="grade" required placeholder="Target Grade (e.g. Grade 7)" style={inputStyle} />
            <input name="parent" required placeholder="Parent Name" style={inputStyle} />
            <input name="email" type="email" required placeholder="Parent Email" style={inputStyle} />
            <button type="submit" style={btnPrimary}>Submit Application</button>
          </form>
        </section>
        {toast && <div style={{ position: "fixed", bottom: 20, right: 20, background: "#059669", color: "#fff", padding: "10px 16px", borderRadius: 10, fontSize: 13 }}>{toast}</div>}
      </div>
    );
  }

  const roleAccentMap: Record<RoleKey, string> = {
    STUDENT: "#0d9488", TEACHER: "#4f46e5", PARENT: "#ea580c", SCHOOL_ADMIN: "#7c3aed",
    SUPER_ADMIN: "#7c3aed", PRINCIPAL: "#4f46e5", ACCOUNTANT: "#0d9488", IT_ADMIN: "#4f46e5", OPERATIONS: "#0d9488",
  };
  const roleAccent = roleAccentMap[role] || "#4f46e5";

  return (
    <div data-theme={darkMode ? "dark" : "light"} className="es-shell" style={{ ["--accent" as string]: roleAccent }}>
      {/* Collapsible Sidebar */}
      <aside className={`es-sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 17 }}>
              <span style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#4f46e5,#0d9488)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>🦉</span>
              <span className="es-hide-collapsed">EduSphere</span>
            </div>
            <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} style={{ border: "1px solid var(--border-subtle)", background: "var(--glass-strong)", color: "var(--text)", borderRadius: 9, width: 32, height: 32, cursor: "pointer" }} aria-label="Collapse sidebar">⇄</button>
          </div>
          <nav style={{ display: "grid", gap: 6 }}>
            {activeRoleMeta.tabs.map((t, i) => (
              <button key={t} onClick={() => setTabIdx(i)} className={`es-nav-btn ${tabIdx === i ? "active" : ""}`}>
                <span>•</span>
                <span className="es-hide-collapsed">{t}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="es-hide-collapsed" style={{ padding: 12, borderRadius: 14, background: "var(--glass-strong)", border: "1px solid var(--border-subtle)", fontSize: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)" }}>ACTIVE CAMPUS</div>
          <div style={{ fontWeight: 700, marginTop: 2 }}>{school.name}</div>
          <Link href="/" style={{ fontSize: 11, color: roleAccent, textDecoration: "none", fontWeight: 600 }}>Switch School →</Link>
        </div>
      </aside>

      {/* Main Column */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <header className="es-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 200 }}>
            <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search students, classes, fees..." style={{ ...inputStyle, maxWidth: 300, width: "100%", background: "var(--glass-strong)", color: "var(--text)" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {!isLockedToRole ? (
              <select value={role} onChange={(e) => { setRole(e.target.value as RoleKey); setTabIdx(0); }} style={{ padding: "6px 10px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--glass-strong)", color: "var(--text)", fontSize: 12, fontWeight: 600 }}>
                {ROLES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
              </select>
            ) : (
              <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 999, background: "var(--accent-soft)", color: roleAccent }}>
                RBAC: {activeRoleMeta.label}
              </span>
            )}
            <div style={{ position: "relative" }}>
              <button onClick={() => setNotifOpen(!notifOpen)} style={{ padding: "6px 10px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--glass-strong)", cursor: "pointer" }} aria-label="Notifications">🔔</button>
              {notifOpen && (
                <div style={{ position: "absolute", right: 0, top: "110%", width: 240, background: "var(--glass-strong)", border: "1px solid var(--border-subtle)", borderRadius: 14, padding: 12, boxShadow: "var(--shadow-lg)", zIndex: 40, fontSize: 12 }}>
                  <strong>Notifications</strong>
                  <div style={{ marginTop: 6 }}>• {admissions.length} admissions in pipeline</div>
                  <div>• {approvals.filter((a) => a.status === "PENDING").length} pending approvals</div>
                </div>
              )}
            </div>
            <button onClick={() => setDarkMode(!darkMode)} style={{ padding: "6px 10px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--glass-strong)", color: "var(--text)", cursor: "pointer" }} aria-label="Toggle dark mode">
              {darkMode ? "☀️" : "🌙"}
            </button>
            <Link href="/login" style={{ padding: "6px 12px", borderRadius: 10, border: "1px solid var(--border-subtle)", background: "var(--glass-strong)", textDecoration: "none", color: "var(--text)", fontSize: 12, fontWeight: 600 }}>
              {initialSession ? "Switch Account" : "Sign In"}
            </Link>
            <button onClick={() => setPublicMode(true)} style={{ padding: "6px 12px", borderRadius: 10, border: "none", background: roleAccent, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>
              Public Site
            </button>
          </div>
        </header>

        <div style={{ maxWidth: 1180, width: "100%", margin: "0 auto", padding: 24, flex: 1 }}>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 12 }}>
            EduSphere / {school.name} / {activeRoleMeta.label} / <strong style={{ color: roleAccent }}>{activeRoleMeta.tabs[tabIdx]}</strong>
          </div>

          <div className="es-owl-banner">
            <span style={{ fontSize: 28 }} aria-hidden="true">🦉</span>
            <div style={{ fontSize: 13 }}>
              <strong style={{ color: roleAccent }}>{activeRoleMeta.label} Workspace</strong> — {initialSession ? `Signed in as ${initialSession.name}` : activeRoleMeta.user}. All changes save directly to PostgreSQL.
            </div>
          </div>

          <div className="es-glass-card">
          {/* ================= SUPER ADMIN ================= */}
          {role === "SUPER_ADMIN" && tabIdx === 0 && (
            <div style={{ display: "grid", gap: 16 }}>
              <h2 style={{ margin: 0 }}>Platform Schools, Plans &amp; Impersonation</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  const res = await apiPost("/api/schools", { name: String(fd.get("name")), plan: String(fd.get("plan")), primaryColor: String(fd.get("color")) });
                  if (res.ok) {
                    setTenants([...tenants, res.school]);
                    form.reset();
                    notify(`Created "${res.school.name}" in PostgreSQL!`);
                  }
                }}
                style={{ display: "flex", gap: 10, flexWrap: "wrap", padding: 14, background: "#f8fafc", borderRadius: 12 }}
              >
                <input name="name" required placeholder="New School Name" style={{ ...inputStyle, flex: 1, minWidth: 200 }} />
                <select name="plan" style={inputStyle}><option value="Growth">Growth (1,000 Students)</option><option value="Enterprise">Enterprise (Unlimited)</option></select>
                <input name="color" type="color" defaultValue="#7c3aed" style={{ height: 36, width: 48 }} />
                <button type="submit" style={btnPrimary}>+ Create School Tenant</button>
              </form>
              <div style={{ display: "grid", gap: 10 }}>
                {tenants.map((t) => (
                  <div key={t.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                    <div><strong>{t.name}</strong> <span style={{ fontSize: 12, color: "#64748b" }}>({t.plan} • {t.status})</span></div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={async () => { await apiPost("/api/schools", { action: "impersonate", schoolId: t.id, schoolName: t.name }); setRole("SCHOOL_ADMIN"); setTabIdx(0); notify(`Impersonating ${t.name} Admin (Logged)`); }} style={btnPrimary}>Impersonate Admin</button>
                      <button onClick={async () => { const next = t.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"; await apiPost("/api/schools", { action: "update_status", schoolId: t.id, status: next, plan: t.plan }); setTenants(tenants.map((x) => (x.id === t.id ? { ...x, status: next } : x))); notify(`${t.name} is ${next}`); }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", fontSize: 12, cursor: "pointer" }}>{t.status === "ACTIVE" ? "Suspend" : "Activate"}</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {role === "SUPER_ADMIN" && tabIdx === 1 && (
            <div style={{ display: "grid", gap: 10 }}>
              <h2 style={{ marginTop: 0 }}>Feature Flags — {school.name}</h2>
              {Object.entries(modules).map(([k, v]) => (
                <div key={k} style={{ ...cardStyle, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ textTransform: "capitalize", fontWeight: 600 }}>{k}</span>
                  <button onClick={async () => { await apiPost("/api/schools", { action: "toggle_module", schoolId: school.id, module: k, value: !v }); setModules({ ...modules, [k]: !v }); notify(`Updated ${k}`); }} style={{ ...btnPrimary, background: v ? "#059669" : "#64748b" }}>{v ? "Enabled" : "Disabled"}</button>
                </div>
              ))}
            </div>
          )}

          {role === "SUPER_ADMIN" && tabIdx === 2 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Active Schools</div><div style={{ fontSize: 24, fontWeight: 700 }}>{tenants.filter((t) => t.status === "ACTIVE").length} / {tenants.length}</div></div>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>SMS Credits Remaining</div><div style={{ fontSize: 24, fontWeight: 700 }}>24,500</div></div>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Tenant Isolation</div><div style={{ fontSize: 24, fontWeight: 700, color: "#059669" }}>100%</div></div>
            </div>
          )}

          {/* ================= SCHOOL ADMIN ================= */}
          {role === "SCHOOL_ADMIN" && tabIdx === 0 && (
            <div style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Students</div><div style={{ fontSize: 24, fontWeight: 700 }}>{students.length}</div></div>
                <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Classes</div><div style={{ fontSize: 24, fontWeight: 700 }}>{classes.length}</div></div>
                <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Admissions</div><div style={{ fontSize: 24, fontWeight: 700 }}>{admissions.length}</div></div>
                <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Website</div><div style={{ fontSize: 18, fontWeight: 700, color: "#059669" }}>{published ? "Published" : "Draft"}</div></div>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  const res = await apiPost("/api/announcements", { schoolId: school.id, title: String(fd.get("title")), audience: String(fd.get("audience")) });
                  if (res.ok) {
                    setAnnouncements([{ id: res.announcement.id, title: res.announcement.title, audience: res.announcement.audience, date: "Today" }, ...announcements]);
                    form.reset();
                    notify("Announcement saved to PostgreSQL!");
                  }
                }}
                style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
              >
                <input name="title" required placeholder="Broadcast announcement..." style={{ ...inputStyle, flex: 1 }} />
                <input name="audience" required placeholder="Target (e.g. Grade 10 Parents)" style={inputStyle} />
                <button type="submit" style={btnPrimary}>Send Broadcast</button>
              </form>
              {announcements.map((a) => (
                <div key={a.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span><strong>{a.title}</strong> ({a.audience})</span>
                  <span style={{ color: "#64748b" }}>{a.date}</span>
                </div>
              ))}
            </div>
          )}

          {role === "SCHOOL_ADMIN" && tabIdx === 1 && (
            <div style={{ display: "grid", gap: 14 }}>
              <h2 style={{ margin: 0 }}>Academic Setup &amp; Class Sections</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  const res = await apiPost("/api/academics", { action: "create_section", schoolId: school.id, name: String(fd.get("name")), teacherName: String(fd.get("teacher")), room: String(fd.get("room")) });
                  if (res.ok) {
                    setClasses([...classes, { id: res.section.id, name: res.section.name, teacher: res.section.teacherName, room: res.section.room, capacity: res.section.capacity }]);
                    form.reset();
                    notify("Class section saved!");
                  }
                }}
                style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
              >
                <input name="name" required placeholder="Class (e.g. Grade 9 - A)" style={inputStyle} />
                <input name="teacher" required placeholder="Class Teacher" style={inputStyle} />
                <input name="room" required placeholder="Room" style={inputStyle} />
                <button type="submit" style={btnPrimary}>+ Add Class</button>
              </form>
              <DataMigrationPanel
                schoolId={school.id}
                onStudentsImported={(added) => setStudents([...students, ...added])}
                apiPost={apiPost}
                notify={notify}
                primary={primary}
              />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                {classes.map((c) => <div key={c.id} style={cardStyle}><strong>{c.name}</strong><div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Teacher: {c.teacher} • {c.room}</div></div>)}
              </div>
            </div>
          )}

          {role === "SCHOOL_ADMIN" && tabIdx === 2 && (
            <div style={{ display: "grid", gap: 10 }}>
              <h2 style={{ marginTop: 0 }}>Admissions Pipeline</h2>
              {admissions.map((a) => (
                <div key={a.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div><strong>{a.student}</strong> ({a.grade}) — Parent: {a.parent}</div>
                  {a.stage !== "ENROLLED" ? (
                    <button onClick={async () => { const res = await apiPost("/api/admissions", { action: "enroll", applicationId: a.id }); if (res.ok) { setAdmissions(admissions.map((x) => (x.id === a.id ? { ...x, stage: "ENROLLED" } : x))); setStudents([...students, { id: res.student.id, roll: res.student.rollNumber, name: res.student.fullName, grade: res.student.sectionName, attendance: "Present", attendancePct: 100, gpa: "—" }]); notify(`${a.student} enrolled!`); } }} style={{ ...btnPrimary, background: "#059669" }}>Approve &amp; Enroll</button>
                  ) : <span style={{ color: "#059669", fontWeight: 700, fontSize: 12 }}>ENROLLED</span>}
                </div>
              ))}
            </div>
          )}

          {role === "SCHOOL_ADMIN" && tabIdx === 3 && (
            <div>
              <h2 style={{ marginTop: 0 }}>Timetable &amp; Substitution Manager</h2>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead><tr style={{ background: "#f8fafc", textAlign: "left" }}><th style={{ padding: 10 }}>Day</th><th style={{ padding: 10 }}>08:30</th><th style={{ padding: 10 }}>09:45</th><th style={{ padding: 10 }}>11:00</th></tr></thead>
                <tbody>{["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => (<tr key={day} style={{ borderTop: "1px solid #e2e8f0" }}><td style={{ padding: 10, fontWeight: 600 }}>{day}</td><td style={{ padding: 10 }}>Math (10-A)</td><td style={{ padding: 10 }}>Physics (10-A)</td><td style={{ padding: 10 }}>English / Lab</td></tr>))}</tbody>
              </table>
            </div>
          )}

          {role === "SCHOOL_ADMIN" && tabIdx === 4 && (
            <div style={{ display: "grid", gap: 14, maxWidth: 560 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 style={{ margin: 0 }}>Website Builder (CMS)</h2>
                <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 999, background: "#fef3c7", color: "#92400e" }}>Super Admin &amp; School Admin Only</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" }}>
                {logoUrl ? (
                  <img src={logoUrl} alt="School logo preview" style={{ width: 48, height: 48, objectFit: "contain", borderRadius: 8, background: "#fff", border: "1px solid #cbd5e1" }} />
                ) : (
                  <div style={{ width: 48, height: 48, borderRadius: 8, background: primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{school.name.slice(0, 2).toUpperCase()}</div>
                )}
                <div style={{ flex: 1, display: "grid", gap: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>School Logo URL
                    <input value={logoUrl} onChange={(e) => { setLogoUrl(e.target.value); setPublished(false); }} placeholder="https://... or upload image below" style={{ ...inputStyle, width: "100%", marginTop: 4 }} />
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const img = new Image();
                        img.onload = async () => {
                          const maxDim = 256;
                          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                          const canvas = document.createElement("canvas");
                          canvas.width = Math.round(img.width * scale);
                          canvas.height = Math.round(img.height * scale);
                          const ctx = canvas.getContext("2d");
                          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                          const compressed = canvas.toDataURL("image/png", 0.85);
                          setLogoUrl(compressed);
                          const res = await apiPost("/api/cms", { action: "save_logo", schoolId: school.id, logoUrl: compressed });
                          if (res.ok) notify("School logo saved to PostgreSQL!");
                          else notify(res.error || "Failed to save logo");
                        };
                        img.src = String(reader.result || "");
                      };
                      reader.readAsDataURL(file);
                    }}
                    style={{ fontSize: 12 }}
                  />
                </div>
              </div>
              <label style={{ fontSize: 13 }}>School Tagline<input value={tagline} onChange={(e) => { setTagline(e.target.value); setPublished(false); }} style={{ ...inputStyle, width: "100%", marginTop: 4 }} /></label>
              <div style={{ display: "flex", gap: 16 }}>
                <label style={{ fontSize: 13 }}>Primary <input type="color" value={primary} onChange={(e) => { setPrimary(e.target.value); setPublished(false); }} /></label>
                <label style={{ fontSize: 13 }}>Accent <input type="color" value={accent} onChange={(e) => { setAccent(e.target.value); setPublished(false); }} /></label>
              </div>
              {sections.map((sec) => (
                <div key={sec.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span>{sec.title}</span>
                  <button onClick={async () => { await apiPost("/api/cms", { action: "toggle_section", sectionId: sec.id, visible: !sec.visible }); setSections(sections.map((s) => (s.id === sec.id ? { ...s, visible: !s.visible } : s))); notify("Section updated!"); }} style={{ ...btnPrimary, background: sec.visible ? "#059669" : "#64748b" }}>{sec.visible ? "Visible" : "Hidden"}</button>
                </div>
              ))}
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={async () => { const res = await apiPost("/api/cms", { action: "theme", schoolId: school.id, primaryColor: primary, accentColor: accent, tagline, logoUrl, published: true }); if (res.ok) { setPublished(true); notify("Website & logo published to PostgreSQL!"); } else { notify(res.error || "Publish failed"); } }} style={btnPrimary}>Publish Changes</button>
                <button onClick={() => setPublicMode(true)} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Preview Public Site</button>
              </div>
            </div>
          )}

          {role === "SCHOOL_ADMIN" && tabIdx === 5 && (
            <MessagingPortal schoolId={school.id} schoolName={school.name} initialCampaigns={school.messageCampaigns} apiPost={apiPost} notify={notify} primary={primary} />
          )}

          {/* ================= PRINCIPAL ================= */}
          {role === "PRINCIPAL" && tabIdx === 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Live Attendance</div><div style={{ fontSize: 24, fontWeight: 700, color: "#059669" }}>{Math.round((students.filter((s) => s.attendance === "Present").length / Math.max(1, students.length)) * 100)}%</div></div>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Fees Collected (NPR)</div><div style={{ fontSize: 24, fontWeight: 700 }}>Rs. {invoices.filter((i) => i.status === "PAID").reduce((a, b) => a + b.amount, 0).toLocaleString()}</div></div>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Pending Dues (NPR)</div><div style={{ fontSize: 24, fontWeight: 700, color: "#d97706" }}>Rs. {invoices.filter((i) => i.status !== "PAID").reduce((a, b) => a + b.amount, 0).toLocaleString()}</div></div>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Admission Conversion</div><div style={{ fontSize: 24, fontWeight: 700, color: "#2563eb" }}>{admissions.filter((a) => a.stage === "ENROLLED").length} / {admissions.length}</div></div>
            </div>
          )}

          {role === "PRINCIPAL" && tabIdx === 1 && (
            <div style={{ display: "grid", gap: 10 }}>
              <h2 style={{ marginTop: 0 }}>Governance &amp; Approvals Queue</h2>
              {approvals.map((apr) => (
                <div key={apr.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div><strong>{apr.type}</strong> ({apr.requester}): {apr.detail}</div>
                  {apr.status === "PENDING" ? (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={async () => { await apiPost("/api/approvals", { approvalId: apr.id, decision: "APPROVED", schoolId: school.id }); setApprovals(approvals.map((x) => (x.id === apr.id ? { ...x, status: "APPROVED" } : x))); notify("Approved!"); }} style={{ ...btnPrimary, background: "#059669" }}>Approve</button>
                      <button onClick={async () => { await apiPost("/api/approvals", { approvalId: apr.id, decision: "REJECTED", schoolId: school.id }); setApprovals(approvals.map((x) => (x.id === apr.id ? { ...x, status: "REJECTED" } : x))); notify("Rejected"); }} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #ef4444", background: "#fff", color: "#ef4444", fontSize: 12, cursor: "pointer" }}>Reject</button>
                    </div>
                  ) : <span style={{ fontSize: 12, fontWeight: 700 }}>{apr.status}</span>}
                </div>
              ))}
            </div>
          )}

          {role === "PRINCIPAL" && tabIdx === 2 && (
            <div style={{ display: "grid", gap: 12 }}>
              <h2 style={{ marginTop: 0 }}>Syllabus Completion &amp; Staff Oversight</h2>
              {lessonPlans.map((lp) => (
                <div key={lp.id} style={cardStyle}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 14 }}><span>{lp.subject} — {lp.topic}</span><span>{lp.progress}%</span></div>
                  <div style={{ height: 8, background: "#e2e8f0", borderRadius: 999, marginTop: 8, overflow: "hidden" }}><div style={{ width: `${lp.progress}%`, height: "100%", background: primary }} /></div>
                </div>
              ))}
            </div>
          )}

          {role === "PRINCIPAL" && tabIdx === 3 && (
            <MessagingPortal schoolId={school.id} schoolName={school.name} initialCampaigns={school.messageCampaigns} apiPost={apiPost} notify={notify} primary={primary} />
          )}

          {/* ================= TEACHER ================= */}
          {role === "TEACHER" && tabIdx === 0 && (
            <div style={{ display: "grid", gap: 10 }}>
              <h2 style={{ marginTop: 0 }}>Daily Attendance (Persisted to PostgreSQL)</h2>
              {students.map((st) => (
                <div key={st.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div><strong>{st.name}</strong> ({st.grade})</div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {["Present", "Absent", "Late", "Excused"].map((s) => (
                      <button key={s} onClick={async () => { await apiPost("/api/attendance", { studentId: st.id, status: s, schoolId: school.id }); setStudents(students.map((x) => (x.id === st.id ? { ...x, attendance: s } : x))); notify(`${st.name} marked ${s}`); }} style={{ padding: "5px 10px", borderRadius: 6, border: "1px solid #cbd5e1", background: st.attendance === s ? (s === "Present" ? "#059669" : s === "Absent" ? "#dc2626" : "#d97706") : "#fff", color: st.attendance === s ? "#fff" : "#334155", fontSize: 12, cursor: "pointer" }}>{s}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {role === "TEACHER" && tabIdx === 1 && (
            <div style={{ display: "grid", gap: 12 }}>
              <h2 style={{ margin: 0 }}>Lesson Plans &amp; Study Materials</h2>
              <form onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; const fd = new FormData(form); const res = await apiPost("/api/lessons", { schoolId: school.id, subject: String(fd.get("subject")), topic: String(fd.get("topic")), progress: Number(fd.get("progress")) || 50 }); if (res.ok) { setLessonPlans([...lessonPlans, res.lesson]); form.reset(); notify("Lesson plan saved to PostgreSQL!"); } }} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input name="subject" required placeholder="Subject" style={inputStyle} />
                <input name="topic" required placeholder="Lesson Topic / Resource Link" style={{ ...inputStyle, flex: 1 }} />
                <input name="progress" type="number" min="0" max="100" defaultValue="40" style={{ ...inputStyle, width: 80 }} />
                <button type="submit" style={btnPrimary}>+ Add Plan</button>
              </form>
              {lessonPlans.map((lp) => <div key={lp.id} style={cardStyle}><strong>{lp.subject}</strong>: {lp.topic} — <strong>{lp.progress}%</strong></div>)}
            </div>
          )}

          {role === "TEACHER" && tabIdx === 2 && (
            <div style={{ display: "grid", gap: 12 }}>
              <h2 style={{ margin: 0 }}>Assignments &amp; Grading</h2>
              <form onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; const fd = new FormData(form); const res = await apiPost("/api/assignments", { action: "create", schoolId: school.id, title: String(fd.get("title")), subject: String(fd.get("subject")), dueDate: String(fd.get("dueDate")) }); if (res.ok) { setAssignments([res.assignment, ...assignments]); form.reset(); notify("Assignment created!"); } }} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input name="title" required placeholder="Assignment Title" style={{ ...inputStyle, flex: 1 }} />
                <input name="subject" required placeholder="Subject" style={inputStyle} />
                <input name="dueDate" type="date" required defaultValue="2026-12-20" style={inputStyle} />
                <button type="submit" style={btnPrimary}>+ Create</button>
              </form>
              {assignments.map((a) => (
                <div key={a.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, fontSize: 13 }}>
                  <span><strong>{a.title}</strong> ({a.subject}) • Due {a.dueDate} • Grade: <strong>{a.gradeScore}</strong></span>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span>{a.submittedCount}/{a.totalCount} Submitted</span>
                    <button onClick={async () => { const res = await apiPost("/api/assignments", { action: "grade", assignmentId: a.id, gradeScore: "A+ (95/100)", feedback: "Clear derivations!" }); if (res.ok) { setAssignments(assignments.map((x) => (x.id === a.id ? res.assignment : x))); notify(`Graded ${a.title}!`); } }} style={btnPrimary}>Grade (A+)</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {role === "TEACHER" && tabIdx === 3 && (
            <div style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <h2 style={{ margin: 0 }}>NEB / CDC Result Management (TH + PR → GPA &amp; Grade)</h2>
                  <div style={{ fontSize: 12, color: "#64748b" }}>Nepal Letter Grading: A+ (90–100 / 4.0) • A (80–89 / 3.6) • B+ (70–79 / 3.2) • B (60–69 / 2.8) • C+ (50–59 / 2.4) • C (40–49 / 2.0) • D (35–39 / 1.6) • NG (&lt;35)</div>
                </div>
                <button onClick={async () => { const res = await apiPost("/api/approvals", { action: "create", schoolId: school.id, type: "NEB Result Publishing", requester: activeRoleMeta.user, detail: "First Terminal Grade Sheet (TH+PR) Ready for Principal Approval" }); if (res.ok) { setApprovals([res.approval, ...approvals]); notify("Grade Sheet submitted to Principal!"); } }} style={btnPrimary}>Submit Grade Sheet to Principal</button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  const st = students.find((x) => x.id === String(fd.get("studentId")));
                  const res = await apiPost("/api/results", {
                    schoolId: school.id,
                    studentId: String(fd.get("studentId")),
                    studentName: st?.name || "Student",
                    subject: String(fd.get("subject")),
                    theoryMarks: Number(fd.get("th")),
                    practicalMarks: Number(fd.get("pr")),
                  });
                  if (res.ok) {
                    setExamResults([res.result, ...examResults]);
                    form.reset();
                    notify(`Saved ${res.result.subject}: ${res.result.nebGrade} (GPA ${res.result.gpa})`);
                  }
                }}
                style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: 12, background: "#f8fafc", borderRadius: 10 }}
              >
                <select name="studentId" style={inputStyle}>{students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
                <input name="subject" required placeholder="Subject (e.g. Science)" style={inputStyle} />
                <input name="th" type="number" min="0" max="75" required placeholder="TH (/75)" style={{ ...inputStyle, width: 90 }} />
                <input name="pr" type="number" min="0" max="25" required placeholder="PR (/25)" style={{ ...inputStyle, width: 90 }} />
                <button type="submit" style={btnPrimary}>+ Save NEB Marks</button>
              </form>
              {examResults.map((r) => (
                <div key={r.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                  <span><strong>{r.studentName}</strong> — {r.subject}</span>
                  <span>TH: {r.theoryMarks}/75 • PR: {r.practicalMarks}/25 • Total: {r.totalMarks} • Grade: <strong>{r.nebGrade}</strong> (GPA <strong>{r.gpa.toFixed(1)}</strong>)</span>
                </div>
              ))}
            </div>
          )}

          {role === "TEACHER" && tabIdx === 4 && (
            <div style={{ display: "grid", gap: 12 }}>
              <h2 style={{ margin: 0 }}>Apply for Leave (Sent to Principal Queue)</h2>
              <form onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; const fd = new FormData(form); const res = await apiPost("/api/approvals", { action: "create", schoolId: school.id, type: "Leave Request", requester: activeRoleMeta.user, detail: String(fd.get("reason")) }); if (res.ok) { setApprovals([res.approval, ...approvals]); form.reset(); notify("Leave request sent!"); } }} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input name="reason" required placeholder="Dates & reason" style={{ ...inputStyle, flex: 1 }} />
                <button type="submit" style={btnPrimary}>Submit Leave</button>
              </form>
            </div>
          )}

          {/* ================= STUDENT ================= */}
          {role === "STUDENT" && tabIdx === 0 && students[0] && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Attendance</div><div style={{ fontSize: 24, fontWeight: 700, color: "#059669" }}>{students[0].attendancePct}%</div></div>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>GPA</div><div style={{ fontSize: 24, fontWeight: 700 }}>{students[0].gpa}</div></div>
              <div style={cardStyle}><div style={{ fontSize: 12, color: "#64748b" }}>Pending Homework</div><div style={{ fontSize: 24, fontWeight: 700, color: "#d97706" }}>{assignments.filter((a) => a.studentStatus === "PENDING").length}</div></div>
            </div>
          )}

          {role === "STUDENT" && tabIdx === 1 && (
            <div style={{ display: "grid", gap: 12 }}>
              <h2 style={{ marginTop: 0 }}>Homework &amp; Online Quiz</h2>
              {assignments.map((a) => (
                <div key={a.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span><strong>{a.title}</strong> ({a.subject})</span>
                  {a.studentStatus === "PENDING" ? <button onClick={async () => { await apiPost("/api/assignments", { action: "submit", assignmentId: a.id }); setAssignments(assignments.map((x) => (x.id === a.id ? { ...x, studentStatus: "SUBMITTED", submittedCount: x.submittedCount + 1 } : x))); notify("Submitted!"); }} style={btnPrimary}>Submit Work</button> : <span style={{ color: "#059669", fontWeight: 700, fontSize: 12 }}>SUBMITTED</span>}
                </div>
              ))}
              <div style={cardStyle}>
                <strong>Quick Math Quiz: What is the discriminant of x² - 5x + 6 = 0?</strong>
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  {["1", "25", "-1"].map((opt) => (
                    <button key={opt} onClick={() => { setQuizAnswer(opt); notify(opt === "1" ? "Correct! (+10 pts)" : "Try again!"); }} style={{ ...btnPrimary, background: quizAnswer === opt ? "#059669" : "#fff", color: quizAnswer === opt ? "#fff" : "#334155", border: "1px solid #cbd5e1" }}>{opt}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {role === "STUDENT" && tabIdx === 2 && (
            <div style={{ display: "grid", gap: 10 }}>
              <div style={cardStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>NEB Terminal Grade Sheet (2083 BS — Live from PostgreSQL)</strong>
                  <button onClick={() => window.print()} style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>Print Grade Sheet</button>
                </div>
                <div style={{ display: "grid", gap: 6, marginTop: 8, fontSize: 13 }}>
                  {examResults.map((r) => (
                    <div key={r.id} style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>{r.subject} (TH {r.theoryMarks} + PR {r.practicalMarks})</span>
                      <strong>{r.nebGrade} (GPA {r.gpa.toFixed(1)})</strong>
                    </div>
                  ))}
                </div>
              </div>
              <div style={cardStyle}><strong>Transport:</strong> {school.routes[0]?.route || "Route 1"} • <strong>Library Books:</strong> {books.filter((b) => b.status === "ISSUED").length} borrowed • <strong>IEMIS &amp; Character Cert:</strong> Verified</div>
            </div>
          )}

          {/* ================= PARENT ================= */}
          {role === "PARENT" && (
            <div style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2 style={{ margin: 0 }}>Parent / Guardian Portal</h2>
                <select value={selectedChild} onChange={(e) => setSelectedChild(e.target.value)} style={inputStyle}>{students.slice(0, 2).map((c) => <option key={c.id} value={c.id}>{c.name} ({c.grade})</option>)}</select>
              </div>
              {tabIdx === 0 && <div style={cardStyle}><strong>{students.find((s) => s.id === selectedChild)?.name}</strong> — Today: <strong>{students.find((s) => s.id === selectedChild)?.attendance}</strong> • GPA: <strong>{students.find((s) => s.id === selectedChild)?.gpa}</strong></div>}
              {tabIdx === 1 && invoices.map((inv) => (
                <div key={inv.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span><strong>{inv.term}</strong> ({inv.student}) — NPR {inv.amount.toLocaleString()}</span>
                  {inv.status !== "PAID" ? <button onClick={async () => { await apiPost("/api/invoices", { invoiceId: inv.id, schoolId: school.id }); setInvoices(invoices.map((x) => (x.id === inv.id ? { ...x, status: "PAID" } : x))); notify("Paid via eSewa / Khalti!"); }} style={{ ...btnPrimary, background: "#059669" }}>Pay via eSewa / Khalti</button> : <span style={{ color: "#059669", fontWeight: 700, fontSize: 12 }}>PAID RECEIPT</span>}
                </div>
              ))}
              {tabIdx === 2 && (
                <div style={{ display: "grid", gap: 12 }}>
                  <div style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>Digital Consent Form — Educational Excursion 2083</strong>
                    <button onClick={async () => { const childName = students.find((s) => s.id === selectedChild)?.name || "Student"; const res = await apiPost("/api/parent", { schoolId: school.id, studentName: childName, actionType: "CONSENT", detail: "Educational Excursion 2083 Consent" }); if (res.ok) { setParentActions([res.record, ...parentActions]); notify("Digital consent saved to PostgreSQL!"); } }} style={btnPrimary}>Digitally Sign Consent</button>
                  </div>
                  <form onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; const fd = new FormData(form); const childName = students.find((s) => s.id === selectedChild)?.name || "Student"; const res = await apiPost("/api/parent", { schoolId: school.id, studentName: childName, actionType: "LEAVE_APPLICATION", detail: String(fd.get("reason")) }); if (res.ok) { setParentActions([res.record, ...parentActions]); form.reset(); notify("Child leave application submitted!"); } }} style={{ display: "flex", gap: 8 }}>
                    <input name="reason" required placeholder="Child leave dates & reason..." style={{ ...inputStyle, flex: 1 }} />
                    <button type="submit" style={btnPrimary}>Submit Leave</button>
                  </form>
                  {parentActions.map((pa) => (
                    <div key={pa.id} style={{ ...cardStyle, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                      <span><strong>{pa.actionType}</strong> ({pa.studentName}): {pa.detail}</span>
                      <strong style={{ color: "#059669" }}>{pa.status}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= ACCOUNTANT / IT / OPERATIONS ================= */}
          {role === "ACCOUNTANT" && <AccountantPortal tabIdx={tabIdx} schoolId={school.id} students={students} invoices={invoices} setInvoices={setInvoices} initialFeeHeads={school.feeHeads} initialExpenses={school.expenses} initialPayrolls={school.payrollRuns} apiPost={apiPost} notify={notify} primary={primary} />}
          {role === "IT_ADMIN" && <ItAdminPortal tabIdx={tabIdx} schoolId={school.id} initialSecurity={school.securityConfig} tickets={tickets} setTickets={setTickets} auditLogs={school.auditLogs} apiPost={apiPost} notify={notify} primary={primary} />}
          {role === "OPERATIONS" && <OperationsPortal tabIdx={tabIdx} schoolId={school.id} students={students} books={books} setBooks={setBooks} routes={routes} setRoutes={setRoutes} visitors={visitors} setVisitors={setVisitors} hostelRooms={hostelRooms} setHostelRooms={setHostelRooms} apiPost={apiPost} notify={notify} primary={primary} />}
        </div>
      </div>

      </div>
      {toast && <div style={{ position: "fixed", bottom: 20, right: 20, background: "#059669", color: "#fff", padding: "10px 16px", borderRadius: 10, fontSize: 13, zIndex: 70 }}>{toast}</div>}
    </div>
  );
}
