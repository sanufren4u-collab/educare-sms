"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./login/login.css";

type RoleKey = "student" | "teacher" | "parent" | "admin";

const ROLE_CONFIG: Record<RoleKey, { accent: string; glow: string; mood: string; idLabel: string; sub: string; demoEmail: string }> = {
  student: { accent: "#0d9488", glow: "rgba(13,148,136,0.28)", mood: "Curious Mode", idLabel: "Student Email / Roll ID", sub: "Sign in to your Student workspace", demoEmail: "student@himalaya.edu.np" },
  teacher: { accent: "#4f46e5", glow: "rgba(79,70,229,0.28)", mood: "Mentor Mode", idLabel: "Staff Email / ID", sub: "Sign in to your Teacher workspace", demoEmail: "teacher@himalaya.edu.np" },
  parent:  { accent: "#d97706", glow: "rgba(217,119,6,0.28)", mood: "Family Connect", idLabel: "Parent Email", sub: "Track attendance, grades & NPR fees", demoEmail: "parent@himalaya.edu.np" },
  admin:   { accent: "#be123c", glow: "rgba(190,18,60,0.28)", mood: "Campus Control", idLabel: "Admin / Principal Email", sub: "Manage school operations & CMS", demoEmail: "admin@himalaya.edu.np" },
};

const QUICK_SCHOOL_LOGINS = [
  { label: "Super Admin", email: "superadmin@edupulse.app" },
  { label: "Himalaya — Admin", email: "admin@himalaya.edu.np" },
  { label: "Himalaya — Principal", email: "principal@himalaya.edu.np" },
  { label: "Himalaya — Teacher", email: "teacher@himalaya.edu.np" },
  { label: "Himalaya — Student", email: "student@himalaya.edu.np" },
  { label: "Himalaya — Parent", email: "parent@himalaya.edu.np" },
  { label: "Himalaya — Accountant", email: "accountant@himalaya.edu.np" },
  { label: "Himalaya — IT Admin", email: "it@himalaya.edu.np" },
  { label: "Himalaya — Ops (Lib/Trans/Hostel)", email: "ops@himalaya.edu.np" },
  { label: "Pokhara — Admin", email: "admin@pokhara.edu.np" },
  { label: "Lumbini Peace — Admin", email: "admin@lumbini.edu.np" },
  { label: "H.Little Star — Admin", email: "admin@littlestar.edu.np" },
];

const I18N: Record<string, { signIn: string; pw: string; remember: string; forgot: string; reset: string }> = {
  en: { signIn: "Sign In", pw: "Password", remember: "Remember me", forgot: "Forgot password?", reset: "Reset Password" },
  hi: { signIn: "साइन इन करें", pw: "पासवर्ड", remember: "मुझे याद रखें", forgot: "पासवर्ड भूल गए?", reset: "पासवर्ड रीसेट करें" },
  ne: { signIn: "लग-इन गर्नुहोस्", pw: "पासवर्ड", remember: "मलाई सम्झनुहोस्", forgot: "पासवर्ड बिर्सनुभयो?", reset: "पासवर्ड रिसेट गर्नुहोस्" },
  es: { signIn: "Iniciar sesión", pw: "Contraseña", remember: "Recuérdame", forgot: "¿Olvidaste tu clave?", reset: "Restablecer clave" },
};

const QUOTES = [
  '"Education is the kindling of a flame, not the filling of a vessel." — Socrates',
  '"The roots of education are bitter, but the fruit is sweet." — Aristotle',
  '"Tell me and I forget. Teach me and I remember. Involve me and I learn."',
];

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<RoleKey>("admin");
  const [lang, setLang] = useState("en");
  const [dark, setDark] = useState(false);
  const [email, setEmail] = useState("admin@himalaya.edu.np");
  const [password, setPassword] = useState("Demo@1234");
  const [pwVisible, setPwVisible] = useState(false);
  const [pwFocused, setPwFocused] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  const [owlAnim, setOwlAnim] = useState<"" | "shake" | "jump">("");
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [pupils, setPupils] = useState({ dx: 0, dy: 0 });
  const [parallax, setParallax] = useState({ cx: 0, cy: 0 });

  const sceneRef = useRef<HTMLDivElement>(null);
  const confettiRef = useRef<HTMLCanvasElement>(null);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning!" : hour < 17 ? "Good afternoon!" : "Good evening!";
  const isNight = hour < 6 || hour >= 19;
  const cfg = ROLE_CONFIG[role];
  const dict = I18N[lang] || I18N.en;

  useEffect(() => {
    const id = setInterval(() => setQuoteIdx((q) => (q + 1) % QUOTES.length), 5000);
    return () => clearInterval(id);
  }, []);

  function handleMouseMove(e: React.MouseEvent) {
    const cx = (e.clientX / window.innerWidth - 0.5) * 2;
    const cy = (e.clientY / window.innerHeight - 0.5) * 2;
    setParallax({ cx, cy });
    setPupils({
      dx: Math.max(-3.2, Math.min(3.2, cx * 4)),
      dy: Math.max(-3.2, Math.min(3.2, cy * 4)),
    });
  }

  function triggerLogoBurst() {
    sceneRef.current?.querySelectorAll(".ep-classroom-item").forEach((el) => {
      if (!el.animate) return;
      const rx = (Math.random() - 0.5) * 90;
      const ry = (Math.random() - 0.5) * 70;
      const rot = (Math.random() - 0.5) * 40;
      el.animate(
        [
          { transform: "translate(0,0) scale(1)" },
          { transform: `translate(${rx}px, ${ry}px) rotate(${rot}deg) scale(1.18)`, offset: 0.45 },
          { transform: "translate(0,0) scale(1)" },
        ],
        { duration: 750, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
      );
    });
  }

  function launchConfetti() {
    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const pieces = Array.from({ length: 60 }, () => ({
      x: canvas.width * 0.68 + (Math.random() - 0.5) * 180,
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 10,
      vy: -Math.random() * 10 - 3,
      color: ["#f59e0b", "#10b981", "#6366f1", "#ec4899"][Math.floor(Math.random() * 4)],
      size: 5 + Math.random() * 5,
    }));
    let frame = 0;
    function tick() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      if (++frame < 75) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    tick();
  }

  async function submitLogin(targetEmail: string, targetPw: string) {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPw }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ text: data.error || "Invalid credentials", ok: false });
        setOwlAnim("shake");
        setTimeout(() => setOwlAnim(""), 500);
        setLoading(false);
        return;
      }
      setStatus({ text: "Welcome! Redirecting to your school portal...", ok: true });
      setOwlAnim("jump");
      launchConfetti();
      setTimeout(() => {
        router.push(data.redirectTo || "/");
        router.refresh();
      }, 650);
    } catch {
      setStatus({ text: "Network error while signing in", ok: false });
      setLoading(false);
    }
  }

  const pwScore = [newPw.length >= 8, /[A-Z]/.test(newPw), /[0-9]/.test(newPw), /[^A-Za-z0-9]/.test(newPw)].filter(Boolean).length;
  const owlClass = `ep-owl-svg ${pwFocused && !pwVisible ? "covering" : ""} ${pwVisible ? "peeking" : ""} ${owlAnim}`;

  return (
    <div
      className="ep-login-root"
      data-theme={dark ? "dark" : "light"}
      onMouseMove={handleMouseMove}
      style={{ ["--accent" as string]: cfg.accent, ["--accent-glow" as string]: cfg.glow }}
    >
      <canvas ref={confettiRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 60 }} />

      <div className="ep-page-shell">
        {/* LEFT: LIVING CLASSROOM SCENE */}
        <section className="ep-scene-panel" ref={sceneRef}>
          <div className="ep-brand-bar">
            <button type="button" className="ep-logo-btn" onClick={triggerLogoBurst} title="Click for a surprise!">
              <span>🎓 EduPulse</span>
            </button>
            <span style={{ fontSize: "0.76rem", background: "rgba(255,255,255,0.16)", padding: "0.3rem 0.7rem", borderRadius: 999, fontWeight: 600 }}>
              {cfg.mood}
            </span>
          </div>

          <div className="ep-scene-stage">
            <div className="ep-classroom-item" style={{ top: "10%", right: "12%", transform: `translate3d(${parallax.cx * 10}px, ${parallax.cy * 10}px, 0)` }}>
              <div className="ep-drift">
                {isNight ? (
                  <svg width="58" height="58" viewBox="0 0 58 58"><path d="M40 12A18 18 0 1 0 46 42A14 14 0 1 1 40 12Z" fill="#fde047" /></svg>
                ) : (
                  <svg width="62" height="62" viewBox="0 0 62 62"><circle cx="31" cy="31" r="18" fill="#fde047" /><circle cx="31" cy="31" r="26" fill="rgba(253,224,71,0.22)" /></svg>
                )}
              </div>
            </div>

            <div className="ep-classroom-item" style={{ top: "24%", left: "14%", transform: `translate3d(${parallax.cx * 7}px, ${parallax.cy * 7}px, 0)` }}>
              <div className="ep-drift">
                <svg width="160" height="104" viewBox="0 0 160 104" fill="none">
                  <rect x="4" y="4" width="152" height="96" rx="10" fill="#14532d" stroke="#d97706" strokeWidth="6" />
                  <path d="M22 30H88M22 48H120M22 66H70" stroke="rgba(255,255,255,0.65)" strokeWidth="4" strokeLinecap="round" />
                  <text x="104" y="72" fill="#fde047" fontSize="16" fontWeight="700">A+</text>
                </svg>
              </div>
            </div>

            <div className="ep-classroom-item" style={{ bottom: "18%", left: "12%", transform: `translate3d(${parallax.cx * 16}px, ${parallax.cy * 16}px, 0)` }}>
              <div className="ep-drift">
                <svg width="86" height="72" viewBox="0 0 86 72" fill="none">
                  <rect x="8" y="38" width="68" height="18" rx="4" fill="#0ea5e9" />
                  <rect x="14" y="20" width="62" height="18" rx="4" fill="#f59e0b" />
                </svg>
              </div>
            </div>

            <div className="ep-classroom-item" style={{ bottom: "20%", right: "14%", transform: `translate3d(${parallax.cx * 20}px, ${parallax.cy * 20}px, 0)` }}>
              <div className="ep-drift">
                <svg width="76" height="84" viewBox="0 0 76 84" fill="none">
                  <circle cx="38" cy="36" r="24" fill="#38bdf8" />
                  <path d="M24 28C30 22 42 24 46 32C40 36 32 44 26 38Z" fill="#34d399" />
                  <path d="M38 60V72M24 72H52" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>

          <div style={{ zIndex: 3, maxWidth: 460 }}>
            <h1 style={{ fontSize: "1.9rem", margin: "0 0 0.5rem" }}>One Connected Campus for Every Learner</h1>
            <p style={{ margin: 0, fontSize: "0.92rem", opacity: 0.86 }}>
              Multi-school management, NEB/SEE results, NPR billing, and custom school websites.
            </p>
          </div>
        </section>

        {/* RIGHT: GLASSMORPHISM LOGIN CARD */}
        <main className="ep-auth-panel">
          <div className="ep-top-controls">
            <Link href="/" style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--accent)", textDecoration: "none" }}>
              ← All Schools
            </Link>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <select className="ep-ctrl" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="ne">नेपाली</option>
                <option value="es">Español</option>
              </select>
              <button type="button" className="ep-ctrl" onClick={() => setDark(!dark)}>
                {dark ? "☀️ Light" : "🌙 Dark"}
              </button>
            </div>
          </div>

          <div className="ep-card-wrap">
            <div className={`ep-card-flipper ${flipped ? "is-flipped" : ""}`}>
              {/* FRONT */}
              <section className="ep-glass-card">
                <svg className={owlClass} viewBox="0 0 100 100" aria-hidden="true">
                  <polygon points="24,26 32,12 40,24" fill="#6366f1" />
                  <polygon points="76,26 68,12 60,24" fill="#6366f1" />
                  <ellipse cx="50" cy="58" rx="32" ry="30" fill="#4f46e5" />
                  <ellipse cx="50" cy="66" rx="20" ry="18" fill="#e0e7ff" />
                  <circle cx="38" cy="44" r="11" fill="#ffffff" />
                  <circle cx="62" cy="44" r="11" fill="#ffffff" />
                  <circle cx={38 + pupils.dx} cy={44 + pupils.dy} r="4.5" fill="#0f172a" />
                  <circle cx={62 + pupils.dx} cy={44 + pupils.dy} r="4.5" fill="#0f172a" />
                  <polygon points="46,50 54,50 50,58" fill="#f59e0b" />
                  <ellipse className="ep-wing-l" cx="20" cy="62" rx="10" ry="18" fill="#4338ca" />
                  <ellipse className="ep-wing-r" cx="80" cy="62" rx="10" ry="18" fill="#4338ca" />
                </svg>

                <h2 style={{ textAlign: "center", margin: 0, fontSize: "1.35rem" }}>{greeting}</h2>
                <p style={{ textAlign: "center", margin: "0.2rem 0 0", fontSize: "0.85rem", color: "var(--text-secondary)" }}>{cfg.sub}</p>

                <div className="ep-role-tabs" role="tablist">
                  {(["student", "teacher", "parent", "admin"] as RoleKey[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      className="ep-role-tab"
                      aria-selected={role === r}
                      onClick={() => {
                        setRole(r);
                        setEmail(ROLE_CONFIG[r].demoEmail);
                      }}
                    >
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitLogin(email, password);
                  }}
                >
                  <div className="ep-field">
                    <input className="ep-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder=" " required />
                    <label className="ep-label">{cfg.idLabel}</label>
                  </div>

                  <div className="ep-field">
                    <input
                      className="ep-input"
                      type={pwVisible ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setPwFocused(true)}
                      onBlur={() => setPwFocused(false)}
                      placeholder=" "
                      required
                    />
                    <label className="ep-label">{dict.pw}</label>
                    <button
                      type="button"
                      onClick={() => setPwVisible(!pwVisible)}
                      style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)" }}
                      aria-label="Toggle password"
                    >
                      {pwVisible ? "🙈" : "👁️"}
                    </button>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "1rem" }}>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                      <input type="checkbox" defaultChecked /> {dict.remember}
                    </label>
                    <button type="button" onClick={() => setFlipped(true)} style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}>
                      {dict.forgot}
                    </button>
                  </div>

                  <button className="ep-submit" type="submit" disabled={loading}>
                    {loading ? "Signing in..." : dict.signIn}
                  </button>
                </form>

                {status && (
                  <div style={{ marginTop: 10, textAlign: "center", fontSize: "0.82rem", fontWeight: 600, color: status.ok ? "#059669" : "#e11d48" }}>
                    {status.text}
                  </div>
                )}

                {/* Quick Demo School Accounts */}
                <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--input-border)" }}>
                  <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>
                    Quick Demo Logins (Password: <code>Demo@1234</code>):
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {QUICK_SCHOOL_LOGINS.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => {
                          setEmail(acc.email);
                          setPassword("Demo@1234");
                          submitLogin(acc.email, "Demo@1234");
                        }}
                        style={{ fontSize: "0.7rem", padding: "4px 8px", borderRadius: 8, border: "1px solid var(--input-border)", background: "var(--input-bg)", color: "var(--text-primary)", cursor: "pointer" }}
                      >
                        {acc.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ textAlign: "center", fontSize: "0.78rem", color: "var(--text-secondary)", marginTop: 12 }}>
                  {QUOTES[quoteIdx]}
                </div>
              </section>

              {/* BACK: RESET PASSWORD */}
              <section className="ep-glass-card ep-card-back">
                <h2 style={{ textAlign: "center", margin: 0 }}>{dict.reset}</h2>
                <p style={{ textAlign: "center", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                  Enter your school email and choose a strong password.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setStatus({ text: "Reset link sent to your school inbox!", ok: true });
                  }}
                  style={{ marginTop: "1.2rem" }}
                >
                  <div className="ep-field">
                    <input className="ep-input" type="email" placeholder=" " required />
                    <label className="ep-label">School Email</label>
                  </div>
                  <div className="ep-field">
                    <input className="ep-input" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder=" " required />
                    <label className="ep-label">New Password</label>
                    <div style={{ height: 6, background: "var(--pill-bg)", borderRadius: 999, marginTop: 8, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pwScore * 25}%`, background: pwScore >= 3 ? "#10b981" : "#f59e0b", transition: "width 0.25s ease" }} />
                    </div>
                  </div>
                  <button className="ep-submit" type="submit">Send Reset Link</button>
                </form>
                <div style={{ textAlign: "center", marginTop: 14 }}>
                  <button type="button" onClick={() => setFlipped(false)} style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}>
                    ← Back to Sign In
                  </button>
                </div>
              </section>
            </div>
          </div>

          <footer style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
            <div style={{ display: "inline-block", padding: "0.3rem 0.85rem", borderRadius: 999, background: "var(--card-bg)", border: "1px solid var(--input-border)" }}>
              📢 Today at school: First Terminal Exams start Monday • Sports Day Friday
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
