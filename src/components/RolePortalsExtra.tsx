"use client";

import * as XLSX from "xlsx";
import React, { useState } from "react";

export function AccountantPortal({
  tabIdx, schoolId, students, invoices, setInvoices, initialFeeHeads, initialExpenses, initialPayrolls, apiPost, notify, primary,
}: {
  tabIdx: number;
  schoolId: string;
  students: { id: string; name: string }[];
  invoices: { id: string; studentId: string; student: string; term: string; amount: number; status: string }[];
  setInvoices: React.Dispatch<React.SetStateAction<{ id: string; studentId: string; student: string; term: string; amount: number; status: string }[]>>;
  initialFeeHeads: { id: string; name: string; amount: number; frequency: string; lateFee: string }[];
  initialExpenses: { id: string; vendor: string; category: string; amount: number; dateLabel: string }[];
  initialPayrolls: { id: string; monthLabel: string; staffCount: number; totalAmount: number; status: string }[];
  apiPost: (url: string, body: unknown) => Promise<any>;
  notify: (msg: string) => void;
  primary: string;
}) {
  const [feeHeads, setFeeHeads] = useState(initialFeeHeads);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [payrolls, setPayrolls] = useState(initialPayrolls);

  const card: React.CSSProperties = { padding: 14, background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" };
  const input: React.CSSProperties = { padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 };
  const btn: React.CSSProperties = { padding: "8px 14px", borderRadius: 8, border: "none", background: primary, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" };

  function exportInvoicesCsv() {
    const rows = [["InvoiceID", "Student", "Term", "Amount(NPR)", "Status"], ...invoices.map((i) => [i.id, i.student, i.term, String(i.amount), i.status])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "edupulse-fee-ledger.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Exported fee ledger CSV!");
  }

  if (tabIdx === 0) {
    return (
      <div style={{ display: "grid", gap: 14 }}>
        <h2 style={{ margin: 0 }}>Fee Heads &amp; Structures (PostgreSQL)</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            const res = await apiPost("/api/finance", { action: "create_fee_head", schoolId, name: String(fd.get("name")), amount: Number(fd.get("amount")), frequency: String(fd.get("freq")), lateFee: String(fd.get("late")) });
            if (res.ok) {
              setFeeHeads([...feeHeads, res.feeHead]);
              form.reset();
              notify("Fee head saved to PostgreSQL!");
            }
          }}
          style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
        >
          <input name="name" required placeholder="Fee Head (e.g. Library Fee)" style={input} />
          <input name="amount" type="number" required placeholder="Amount (NPR)" style={{ ...input, width: 120 }} />
          <select name="freq" style={input}><option>Monthly (BS)</option><option>Terminal</option><option>Annual</option></select>
          <input name="late" placeholder="Late fine rule" style={input} />
          <button type="submit" style={btn}>+ Add Fee Head</button>
        </form>
        {feeHeads.map((f) => (
          <div key={f.id} style={{ ...card, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span><strong>{f.name}</strong> ({f.frequency}) • Fine: {f.lateFee}</span>
            <strong>NPR {f.amount.toLocaleString()}</strong>
          </div>
        ))}
      </div>
    );
  }

  if (tabIdx === 1) {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <h2 style={{ margin: 0 }}>Billing, Bulk Invoices &amp; CSV Export</h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={exportInvoicesCsv} style={{ ...btn, background: "#0f172a" }}>Export CSV</button>
            <button
              onClick={async () => {
                const res = await apiPost("/api/finance", { action: "bulk_invoice", schoolId, term: "Poush 2083 Monthly Tuition", amount: 6500 });
                if (res.ok) {
                  const mapped = res.invoices.map((i: any) => ({ id: i.id, studentId: i.studentId, student: i.student.fullName, term: i.term, amount: i.amount, status: i.status }));
                  setInvoices([...mapped, ...invoices]);
                  notify(`Bulk generated ${mapped.length} NPR invoices!`);
                }
              }}
              style={btn}
            >
              Bulk Generate Monthly Bills ({students.length} Students)
            </button>
          </div>
        </div>
        {invoices.map((inv) => (
          <div key={inv.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
            <span><strong>{inv.term}</strong> — {inv.student} (NPR {inv.amount.toLocaleString()})</span>
            {inv.status !== "PAID" ? (
              <button onClick={async () => { await apiPost("/api/invoices", { invoiceId: inv.id, schoolId }); setInvoices(invoices.map((x) => (x.id === inv.id ? { ...x, status: "PAID" } : x))); notify("Payment recorded!"); }} style={{ ...btn, background: "#059669" }}>Record Payment</button>
            ) : <span style={{ color: "#059669", fontWeight: 700 }}>PAID (Receipt Ready)</span>}
          </div>
        ))}
      </div>
    );
  }

  if (tabIdx === 2) {
    const overdue = invoices.filter((i) => i.status !== "PAID");
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>Fee Defaulters &amp; SMS Reminders ({overdue.length})</h2>
          <button onClick={() => notify(`Sent SMS reminders to ${overdue.length} parents!`)} style={btn}>Send SMS Reminders</button>
        </div>
        {overdue.map((inv) => (
          <div key={inv.id} style={{ ...card, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span><strong>{inv.student}</strong> — {inv.term}</span>
            <strong style={{ color: "#dc2626" }}>NPR {inv.amount.toLocaleString()} ({inv.status})</strong>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Expenses (PAN/VAT) &amp; Payroll Runs (PostgreSQL)</h2>
        <button
          onClick={async () => {
            const res = await apiPost("/api/finance", { action: "run_payroll", schoolId, monthLabel: "Poush 2083 BS", staffCount: 48, totalAmount: 1845000 });
            if (res.ok) { setPayrolls([res.payroll, ...payrolls]); notify("Payroll run saved to PostgreSQL!"); }
          }}
          style={btn}
        >
          + Run Monthly Payroll
        </button>
      </div>
      {payrolls.map((p) => (
        <div key={p.id} style={{ ...card, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
          <span><strong>{p.monthLabel}</strong> ({p.staffCount} Staff)</span>
          <span>NPR {p.totalAmount.toLocaleString()} • <strong style={{ color: "#059669" }}>{p.status}</strong></span>
        </div>
      ))}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fd = new FormData(form);
          const res = await apiPost("/api/finance", { action: "create_expense", schoolId, vendor: String(fd.get("vendor")), category: String(fd.get("cat")), amount: Number(fd.get("amt")) });
          if (res.ok) { setExpenses([res.expense, ...expenses]); form.reset(); notify("Expense logged to PostgreSQL!"); }
        }}
        style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
      >
        <input name="vendor" required placeholder="Vendor Name + PAN" style={input} />
        <input name="cat" required placeholder="Category" style={input} />
        <input name="amt" type="number" required placeholder="NPR" style={{ ...input, width: 110 }} />
        <button type="submit" style={btn}>+ Log Expense</button>
      </form>
      {expenses.map((ex) => (
        <div key={ex.id} style={{ ...card, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
          <span><strong>{ex.vendor}</strong> ({ex.category})</span>
          <strong>NPR {ex.amount.toLocaleString()}</strong>
        </div>
      ))}
    </div>
  );
}

export function ItAdminPortal({
  tabIdx, schoolId, initialSecurity, tickets, setTickets, auditLogs, apiPost, notify, primary,
}: {
  tabIdx: number;
  schoolId: string;
  initialSecurity: { ssoEnabled: boolean; twoFactorEnforced: boolean; smsProvider: string; iemisCode: string; apiKey: string };
  tickets: { id: string; title: string; requester: string; priority: string; status: string }[];
  setTickets: React.Dispatch<React.SetStateAction<{ id: string; title: string; requester: string; priority: string; status: string }[]>>;
  auditLogs: { id: string; actor: string; action: string; target: string }[];
  apiPost: (url: string, body: unknown) => Promise<any>;
  notify: (msg: string) => void;
  primary: string;
}) {
  const [sso, setSso] = useState(initialSecurity.ssoEnabled);
  const [twoFa, setTwoFa] = useState(initialSecurity.twoFactorEnforced);
  const [smsProvider, setSmsProvider] = useState(initialSecurity.smsProvider);
  const [iemisCode, setIemisCode] = useState(initialSecurity.iemisCode);
  const [apiKey, setApiKey] = useState(initialSecurity.apiKey);

  const card: React.CSSProperties = { padding: 14, background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" };
  const btn: React.CSSProperties = { padding: "6px 12px", borderRadius: 8, border: "none", background: primary, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" };

  if (tabIdx === 0) {
    return (
      <div style={{ display: "grid", gap: 10 }}>
        <h2 style={{ marginTop: 0 }}>Security, SSO, 2FA &amp; School IEMIS Code</h2>
        <div style={{ ...card, display: "flex", justifyContent: "space-between" }}>
          <span>Google Workspace / SAML SSO</span>
          <button onClick={async () => { const next = !sso; setSso(next); await apiPost("/api/security", { schoolId, ssoEnabled: next, twoFactorEnforced: twoFa, smsProvider, iemisCode, apiKey }); notify("SSO saved to PostgreSQL!"); }} style={{ ...btn, background: sso ? "#059669" : "#64748b" }}>{sso ? "Enabled" : "Disabled"}</button>
        </div>
        <div style={{ ...card, display: "flex", justifyContent: "space-between" }}>
          <span>Enforce 2FA for Admin &amp; Accounts</span>
          <button onClick={async () => { const next = !twoFa; setTwoFa(next); await apiPost("/api/security", { schoolId, ssoEnabled: sso, twoFactorEnforced: next, smsProvider, iemisCode, apiKey }); notify("2FA saved to PostgreSQL!"); }} style={{ ...btn, background: twoFa ? "#059669" : "#64748b" }}>{twoFa ? "Enforced" : "Optional"}</button>
        </div>
      </div>
    );
  }
  if (tabIdx === 1) {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <h2 style={{ marginTop: 0 }}>Nepal Gateways (eSewa, Khalti, Sparrow SMS &amp; RFID)</h2>
        <input value={smsProvider} onChange={(e) => setSmsProvider(e.target.value)} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }} />
        <div style={card}><strong>Biometric / RFID Webhook:</strong> <code>/api/webhooks/rfid/{schoolId}</code></div>
        <button onClick={async () => { await apiPost("/api/security", { schoolId, ssoEnabled: sso, twoFactorEnforced: twoFa, smsProvider, iemisCode, apiKey }); notify("Nepal gateway config saved to PostgreSQL!"); }} style={{ ...btn, width: "fit-content" }}>Save Config</button>
      </div>
    );
  }
  if (tabIdx === 2) {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>Backups &amp; IT Helpdesk Tickets</h2>
          <button onClick={() => notify("Neon PostgreSQL backup snapshot triggered!")} style={btn}>Trigger Backup</button>
        </div>
        {tickets.map((t) => (
          <div key={t.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
            <span><strong>{t.title}</strong> ({t.requester}) — {t.priority}</span>
            {t.status === "OPEN" ? (
              <button onClick={async () => { await apiPost("/api/operations", { action: "resolve_ticket", ticketId: t.id }); setTickets(tickets.map((x) => (x.id === t.id ? { ...x, status: "RESOLVED" } : x))); notify("Resolved!"); }} style={{ ...btn, background: "#059669" }}>Resolve</button>
            ) : <span style={{ color: "#059669", fontWeight: 700 }}>RESOLVED</span>}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <h2 style={{ marginTop: 0 }}>System Audit Logs (PostgreSQL)</h2>
      {auditLogs.map((l) => (
        <div key={l.id} style={{ ...card, fontSize: 13 }}><strong>{l.actor}</strong> — {l.action} <span style={{ color: "#64748b" }}>({l.target})</span></div>
      ))}
    </div>
  );
}

export function OperationsPortal({
  tabIdx, schoolId, students, books, setBooks, routes, setRoutes, visitors, setVisitors, hostelRooms, setHostelRooms, apiPost, notify, primary,
}: {
  tabIdx: number;
  schoolId: string;
  students: { name: string }[];
  books: { id: string; title: string; author: string; status: string; borrower: string }[];
  setBooks: React.Dispatch<React.SetStateAction<{ id: string; title: string; author: string; status: string; borrower: string }[]>>;
  routes: { id: string; route: string; vehicle: string; driver: string; status: string }[];
  setRoutes: React.Dispatch<React.SetStateAction<{ id: string; route: string; vehicle: string; driver: string; status: string }[]>>;
  visitors: { id: string; name: string; purpose: string; host: string; badge: string }[];
  setVisitors: React.Dispatch<React.SetStateAction<{ id: string; name: string; purpose: string; host: string; badge: string }[]>>;
  hostelRooms: { id: string; roomName: string; capacity: number; occupied: number; wardenName: string; messPlan: string }[];
  setHostelRooms: React.Dispatch<React.SetStateAction<{ id: string; roomName: string; capacity: number; occupied: number; wardenName: string; messPlan: string }[]>>;
  apiPost: (url: string, body: unknown) => Promise<any>;
  notify: (msg: string) => void;
  primary: string;
}) {
  const card: React.CSSProperties = { padding: 14, background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" };
  const input: React.CSSProperties = { padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 };
  const btn: React.CSSProperties = { padding: "8px 14px", borderRadius: 8, border: "none", background: primary, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" };

  if (tabIdx === 0) {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <h2 style={{ margin: 0 }}>Librarian — Book Catalog &amp; Circulation (PostgreSQL)</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            const res = await apiPost("/api/operations", { action: "add_book", schoolId, title: String(fd.get("title")), author: String(fd.get("author")), isbn: String(fd.get("isbn")) });
            if (res.ok) { setBooks([res.book, ...books]); form.reset(); notify("Book added to catalog!"); }
          }}
          style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
        >
          <input name="title" required placeholder="Book Title" style={{ ...input, flex: 1 }} />
          <input name="author" required placeholder="Author" style={input} />
          <input name="isbn" placeholder="ISBN" style={input} />
          <button type="submit" style={btn}>+ Add Book</button>
        </form>
        {books.map((b) => (
          <div key={b.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
            <span><strong>{b.title}</strong> by {b.author} ({b.borrower})</span>
            <button
              onClick={async () => {
                const nextStatus = b.status === "AVAILABLE" ? "ISSUED" : "AVAILABLE";
                const nextBorrower = nextStatus === "ISSUED" ? (students[0]?.name || "Student") : "—";
                await apiPost("/api/operations", { action: "toggle_book", bookId: b.id, status: nextStatus, borrower: nextBorrower });
                setBooks(books.map((x) => (x.id === b.id ? { ...x, status: nextStatus, borrower: nextBorrower } : x)));
                notify("Library catalog updated!");
              }}
              style={btn}
            >
              {b.status === "AVAILABLE" ? "Issue Book" : "Mark Returned"}
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (tabIdx === 1) {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <h2 style={{ margin: 0 }}>Transport &amp; School Bus Fleet (PostgreSQL)</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            const res = await apiPost("/api/operations", { action: "add_route", schoolId, route: String(fd.get("route")), vehicle: String(fd.get("vehicle")), driver: String(fd.get("driver")) });
            if (res.ok) { setRoutes([...routes, res.route]); form.reset(); notify("Bus route added!"); }
          }}
          style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
        >
          <input name="route" required placeholder="Route Name" style={{ ...input, flex: 1 }} />
          <input name="vehicle" required placeholder="Bus No." style={input} />
          <input name="driver" required placeholder="Driver" style={input} />
          <button type="submit" style={btn}>+ Add Route</button>
        </form>
        {routes.map((r) => (
          <div key={r.id} style={{ ...card, fontSize: 13 }}>
            <strong>{r.route}</strong> — {r.vehicle} (Driver: {r.driver}) • <span style={{ color: "#059669", fontWeight: 700 }}>{r.status}</span>
          </div>
        ))}
      </div>
    );
  }

  if (tabIdx === 2) {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <h2 style={{ margin: 0 }}>Front Desk &amp; Visitor Gate Log</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            const res = await apiPost("/api/operations", { action: "add_visitor", schoolId, name: String(fd.get("name")), purpose: String(fd.get("purpose")), host: String(fd.get("host")) });
            if (res.ok) { setVisitors([res.visitor, ...visitors]); form.reset(); notify(`Gate Pass ${res.visitor.badge} issued!`); }
          }}
          style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
        >
          <input name="name" required placeholder="Visitor Name" style={input} />
          <input name="purpose" required placeholder="Purpose" style={input} />
          <input name="host" required placeholder="Staff Host" style={input} />
          <button type="submit" style={btn}>+ Issue Gate Pass</button>
        </form>
        {visitors.map((v) => (
          <div key={v.id} style={{ ...card, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span><strong>{v.name}</strong> — {v.purpose} (Host: {v.host})</span>
            <code>{v.badge}</code>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <h2 style={{ marginTop: 0 }}>Hostel / Boarding Warden (PostgreSQL)</h2>
      {hostelRooms.map((h) => (
        <div key={h.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
          <div><strong>{h.roomName}</strong> • {h.occupied}/{h.capacity} Beds • Warden: {h.wardenName} ({h.messPlan})</div>
          <button
            onClick={async () => {
              const nextOcc = h.occupied < h.capacity ? h.occupied + 1 : 0;
              await apiPost("/api/operations", { action: "toggle_hostel_bed", roomId: h.id, occupied: nextOcc });
              setHostelRooms(hostelRooms.map((x) => (x.id === h.id ? { ...x, occupied: nextOcc } : x)));
              notify(`Updated bed allocation in ${h.roomName}`);
            }}
            style={btn}
          >
            {h.occupied < h.capacity ? "+ Allocate Bed" : "Reset Room"}
          </button>
        </div>
      ))}
    </div>
  );
}

export function MessagingPortal({
  schoolId, schoolName, initialCampaigns, apiPost, notify, primary,
}: {
  schoolId: string;
  schoolName: string;
  initialCampaigns: { id: string; channel: string; templateType: string; audience: string; subject: string; recipientCount: number; status: string; scheduledFor: string | null }[];
  apiPost: (url: string, body: unknown) => Promise<any>;
  notify: (msg: string) => void;
  primary: string;
}) {
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [channel, setChannel] = useState("BOTH");
  const [templateType, setTemplateType] = useState("RESULT_RELEASE");
  const [audience, setAudience] = useState("ALL_PARENTS");
  const [subject, setSubject] = useState(`${schoolName} — First Terminal NEB Result Published (2083 BS)`);
  const [body, setBody] = useState("Namaste! {{studentName}}'s First Terminal 2083 BS NEB Grade Sheet is now published (GPA: {{gpa}}). Log in to EduSphere Parent Portal to download the PDF.");
  const [scheduledFor, setScheduledFor] = useState("");

  const card: React.CSSProperties = { padding: 14, background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" };
  const input: React.CSSProperties = { padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 };
  const btn: React.CSSProperties = { padding: "8px 14px", borderRadius: 8, border: "none", background: primary, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" };

  function applyPreset(preset: string) {
    setTemplateType(preset);
    if (preset === "RESULT_RELEASE") {
      setSubject(`${schoolName} — NEB Result Published (2083 BS)`);
      setBody("Namaste! {{studentName}}'s First Terminal 2083 BS NEB Grade Sheet is published (GPA: {{gpa}}). Check EduSphere Parent Portal.");
    } else if (preset === "FEE_REMINDER") {
      setSubject(`${schoolName} — Monthly Fee Reminder (NPR)`);
      setBody("Namaste! Friendly reminder to clear {{studentName}}'s pending monthly school fee via eSewa / Khalti or Accounts Desk.");
    } else if (preset === "ATTENDANCE_ALERT") {
      setSubject(`${schoolName} — Daily Attendance Notice`);
      setBody("Namaste! Please note {{studentName}} was marked absent/late today. Contact the school office if needed.");
    }
  }

  async function handleSubmit(mode: "send_now" | "schedule") {
    const res = await apiPost("/api/messaging", {
      action: mode,
      schoolId,
      channel,
      templateType,
      audience,
      subject,
      body,
      scheduledFor: mode === "schedule" ? (scheduledFor || new Date(Date.now() - 60000).toISOString()) : null,
    });
    if (res.ok) {
      const c = res.campaign;
      setCampaigns([{ id: c.id, channel: c.channel, templateType: c.templateType, audience: c.audience, subject: c.subject, recipientCount: c.recipientCount, status: c.status, scheduledFor: c.scheduledFor ? String(c.scheduledFor).slice(0, 16) : null }, ...campaigns]);
      notify(mode === "send_now" ? `Bulk ${channel} sent to ${c.recipientCount} parents!` : "Scheduled job saved to PostgreSQL!");
    } else {
      notify(res.error || "Messaging failed");
    }
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0 }}>Bulk Email &amp; WhatsApp + Scheduled Jobs</h2>
        <button
          type="button"
          onClick={async () => {
            const res = await apiPost("/api/messaging", { action: "run_scheduled", schoolId });
            if (res.ok) {
              if (res.processedCount > 0) {
                const updatedIds = new Set(res.processed.map((p: any) => p.id));
                setCampaigns(campaigns.map((c) => updatedIds.has(c.id) ? { ...c, status: "SENT", recipientCount: res.processed.find((p: any) => p.id === c.id)?.recipientCount || c.recipientCount } : c));
              }
              notify(`Cron Worker ran: ${res.processedCount} scheduled job(s) dispatched!`);
            }
          }}
          style={{ ...btn, background: "#0f172a" }}
        >
          Run Due Scheduled Jobs Now
        </button>
      </div>

      <div style={{ ...card, display: "grid", gap: 10 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select value={channel} onChange={(e) => setChannel(e.target.value)} style={input}>
            <option value="BOTH">Both (Email + WhatsApp)</option>
            <option value="WHATSAPP">WhatsApp Only</option>
            <option value="EMAIL">Email Only</option>
          </select>
          <select value={templateType} onChange={(e) => applyPreset(e.target.value)} style={input}>
            <option value="RESULT_RELEASE">Template: NEB Result Release</option>
            <option value="FEE_REMINDER">Template: NPR Fee Reminder</option>
            <option value="ATTENDANCE_ALERT">Template: Attendance Alert</option>
            <option value="GENERAL">Template: General Notice</option>
          </select>
          <select value={audience} onChange={(e) => setAudience(e.target.value)} style={input}>
            <option value="ALL_PARENTS">All Parents</option>
            <option value="GRADE_10">Grade 10 (SEE) Parents</option>
            <option value="GRADE_8">Grade 8 (BLE) Parents</option>
            <option value="OVERDUE_FEES">Fee Defaulters Only</option>
          </select>
        </div>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" style={input} />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} style={input} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button type="button" onClick={() => handleSubmit("send_now")} style={{ ...btn, background: "#059669" }}>Send Bulk Now</button>
          <input type="datetime-local" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} style={input} />
          <button type="button" onClick={() => handleSubmit("schedule")} style={btn}>Schedule Job</button>
        </div>
      </div>

      {campaigns.map((c) => (
        <div key={c.id} style={{ ...card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, fontSize: 13 }}>
          <div>
            <strong>{c.subject}</strong>
            <div style={{ fontSize: 12, color: "#64748b" }}>{c.channel} • {c.audience} • {c.recipientCount} parents</div>
          </div>
          <span style={{ padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700, background: c.status === "SENT" ? "#dcfce7" : "#fef3c7", color: c.status === "SENT" ? "#166534" : "#92400e" }}>
            {c.status}{c.scheduledFor && c.status === "SCHEDULED" ? ` (${c.scheduledFor})` : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

export function DataMigrationPanel({
  schoolId, onStudentsImported, apiPost, notify, primary,
}: {
  schoolId: string;
  onStudentsImported: (added: any[]) => void;
  apiPost: (url: string, body: unknown) => Promise<any>;
  notify: (msg: string) => void;
  primary: string;
}) {
  const [target, setTarget] = useState<"students" | "teachers">("students");
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [csvText, setCsvText] = useState("");

  const card: React.CSSProperties = { padding: 14, background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" };
  const btn: React.CSSProperties = { padding: "8px 14px", borderRadius: 8, border: "none", background: primary, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" };

  function downloadTemplate() {
    const content =
      target === "students"
        ? "rollNumber,fullName,sectionName,guardianName\nHMS-2083-10,Rohan Adhikari,Grade 10 - A,Gita Adhikari\nHMS-2083-11,Sajina Rai,Grade 8 - A,Prem Rai"
        : "fullName,department,email\nBikram Thapa,Mathematics,bikram.thapa@school.edu.np\nSunita Karki,Science,sunita.karki@school.edu.np";
    const blob = new Blob([content], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${target}-migration-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json(sheet);
    setParsedRows(json);
    notify(`Parsed ${json.length} rows from ${file.name}`);
  }

  async function runMigration() {
    let rows = parsedRows;
    if (rows.length === 0 && csvText.trim()) {
      rows = csvText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line) => {
          const cols = line.split(",").map((x) => x.trim());
          return target === "students"
            ? { rollNumber: cols[0], fullName: cols[1], sectionName: cols[2], guardianName: cols[3] }
            : { fullName: cols[0], department: cols[1], email: cols[2] };
        });
    }
    if (rows.length === 0) {
      notify("Upload an Excel/CSV file or paste rows first.");
      return;
    }
    const action = target === "students" ? "bulk_import_students" : "bulk_import_teachers";
    const res = await apiPost("/api/academics", { action, schoolId, rows });
    if (res.ok) {
      if (target === "students" && res.students) {
        onStudentsImported(res.students.map((s: any) => ({ id: s.id, roll: s.rollNumber, name: s.fullName, grade: s.sectionName, attendance: s.todayStatus, attendancePct: s.attendancePct, gpa: "3.5" })));
        notify(`Migrated ${res.students.length} students into PostgreSQL!`);
      } else if (res.teachers) {
        notify(`Migrated ${res.teachers.length} teachers (login password: Welcome@123)!`);
      }
      setParsedRows([]);
      setCsvText("");
    } else {
      notify(res.error || "Migration failed");
    }
  }

  return (
    <div style={{ ...card, display: "grid", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <strong style={{ fontSize: 13 }}>Excel (.xlsx / .xls) &amp; CSV Bulk Migration</strong>
        <div style={{ display: "flex", gap: 6 }}>
          <button type="button" onClick={() => { setTarget("students"); setParsedRows([]); }} style={{ ...btn, background: target === "students" ? primary : "#e2e8f0", color: target === "students" ? "#fff" : "#334155" }}>Students</button>
          <button type="button" onClick={() => { setTarget("teachers"); setParsedRows([]); }} style={{ ...btn, background: target === "teachers" ? primary : "#e2e8f0", color: target === "teachers" ? "#fff" : "#334155" }}>Teachers / Staff</button>
          <button type="button" onClick={downloadTemplate} style={{ ...btn, background: "#0f172a" }}>Download Template</button>
        </div>
      </div>

      <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} style={{ fontSize: 12 }} />
      <textarea
        value={csvText}
        onChange={(e) => setCsvText(e.target.value)}
        rows={2}
        placeholder={target === "students" ? "Or paste CSV: rollNumber,fullName,sectionName,guardianName" : "Or paste CSV: fullName,department,email"}
        style={{ padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 12, fontFamily: "monospace" }}
      />

      {parsedRows.length > 0 && (
        <div style={{ fontSize: 12, color: "#059669", fontWeight: 600 }}>
          Ready to migrate {parsedRows.length} {target} row(s) from Excel/CSV.
        </div>
      )}

      <button type="button" onClick={runMigration} style={{ ...btn, width: "fit-content", background: "#059669" }}>
        Run {target === "students" ? "Student" : "Teacher"} Migration
      </button>
    </div>
  );
}
