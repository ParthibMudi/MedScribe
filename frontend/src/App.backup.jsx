import React, { useState, useRef, useEffect, useCallback } from "react";

const API = "http://localhost:8001";

// ─────────────────────────────────────────
// THEME & GLOBAL STYLES
// ─────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&family=DM+Sans:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg: #0a0e1a;
      --surface: #111827;
      --surface2: #1a2235;
      --border: #1f2d45;
      --accent: #00d4aa;
      --accent2: #4f8ef7;
      --accent3: #f7754f;
      --text: #e8edf5;
      --text2: #7a8ba3;
      --text3: #4a5a73;
      --danger: #f74f6a;
      --success: #00d4aa;
      --warning: #f7b24f;
      --radius: 12px;
      --radius-lg: 20px;
    }

    html, body, #root {
      height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: 'DM Sans', sans-serif;
      font-size: 15px;
      line-height: 1.6;
    }

    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-track { background: var(--bg); }
    ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 99px; }

    .page { min-height: 100vh; display: flex; flex-direction: column; }

    /* ── SIDEBAR ── */
    .layout { display: flex; min-height: 100vh; }
    .sidebar {
      width: 240px; flex-shrink: 0;
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
      padding: 24px 0;
      position: sticky; top: 0; height: 100vh;
    }
    .sidebar-logo {
      padding: 0 24px 28px;
      font-family: 'Syne', sans-serif;
      font-weight: 800; font-size: 18px;
      color: var(--accent);
      display: flex; align-items: center; gap: 10px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 20px;
    }
    .sidebar-logo span { color: var(--text); font-weight: 600; }
    .nav-item {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 24px; cursor: pointer;
      color: var(--text2); font-size: 14px; font-weight: 500;
      transition: all 0.15s; border-left: 3px solid transparent;
    }
    .nav-item:hover { color: var(--text); background: var(--surface2); }
    .nav-item.active { color: var(--accent); border-left-color: var(--accent); background: rgba(0,212,170,0.07); }
    .nav-icon { font-size: 18px; width: 22px; text-align: center; }
    .sidebar-bottom { margin-top: auto; padding: 20px 24px 0; border-top: 1px solid var(--border); }
    .logout-btn {
      width: 100%; padding: 10px; background: transparent;
      border: 1px solid var(--border); border-radius: var(--radius);
      color: var(--text2); cursor: pointer; font-size: 14px;
      transition: all 0.15s; font-family: inherit;
    }
    .logout-btn:hover { border-color: var(--danger); color: var(--danger); }

    /* ── MAIN CONTENT ── */
    .main { flex: 1; overflow-y: auto; }
    .page-header {
      padding: 32px 36px 0;
      border-bottom: 1px solid var(--border);
      padding-bottom: 20px; margin-bottom: 32px;
    }
    .page-title {
      font-family: 'Syne', sans-serif; font-size: 26px;
      font-weight: 800; color: var(--text);
    }
    .page-sub { color: var(--text2); font-size: 14px; margin-top: 4px; }
    .content-pad { padding: 0 36px 48px; }

    /* ── CARDS ── */
    .card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 24px;
    }
    .card-title {
      font-family: 'Syne', sans-serif; font-weight: 700;
      font-size: 16px; margin-bottom: 18px; color: var(--text);
      display: flex; align-items: center; gap: 8px;
    }

    /* ── FORM ELEMENTS ── */
    .form-group { margin-bottom: 16px; }
    .form-label { font-size: 12px; font-weight: 600; color: var(--text2); letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 6px; display: block; }
    .form-input {
      width: 100%; padding: 11px 14px;
      background: var(--surface2); border: 1px solid var(--border);
      border-radius: var(--radius); color: var(--text);
      font-size: 14px; font-family: 'DM Sans', sans-serif;
      transition: border-color 0.15s; outline: none;
    }
    .form-input:focus { border-color: var(--accent2); }
    .form-input::placeholder { color: var(--text3); }

    /* ── BUTTONS ── */
    .btn {
      padding: 11px 22px; border-radius: var(--radius);
      border: none; cursor: pointer; font-size: 14px; font-weight: 600;
      font-family: 'DM Sans', sans-serif; transition: all 0.15s;
      display: inline-flex; align-items: center; gap: 8px;
    }
    .btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .btn-primary { background: var(--accent); color: #0a0e1a; }
    .btn-primary:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); }
    .btn-secondary { background: var(--surface2); color: var(--text); border: 1px solid var(--border); }
    .btn-secondary:hover:not(:disabled) { border-color: var(--accent2); color: var(--accent2); }
    .btn-danger { background: rgba(247,79,106,0.12); color: var(--danger); border: 1px solid rgba(247,79,106,0.3); }
    .btn-danger:hover:not(:disabled) { background: var(--danger); color: white; }
    .btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border); }
    .btn-ghost:hover:not(:disabled) { color: var(--text); border-color: var(--text2); }
    .btn-full { width: 100%; justify-content: center; }
    .btn-sm { padding: 7px 14px; font-size: 13px; }

    /* ── GRID ── */
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
    .flex { display: flex; }
    .flex-center { display: flex; align-items: center; }
    .gap-2 { gap: 8px; }
    .gap-3 { gap: 12px; }
    .gap-4 { gap: 16px; }
    .mb-2 { margin-bottom: 8px; }
    .mb-3 { margin-bottom: 12px; }
    .mb-4 { margin-bottom: 16px; }
    .mb-5 { margin-bottom: 20px; }
    .mb-6 { margin-bottom: 24px; }
    .mt-4 { margin-top: 16px; }

    /* ── BADGE / TAG ── */
    .badge {
      display: inline-flex; align-items: center;
      padding: 3px 10px; border-radius: 99px;
      font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;
    }
    .badge-green { background: rgba(0,212,170,0.12); color: var(--accent); border: 1px solid rgba(0,212,170,0.2); }
    .badge-blue { background: rgba(79,142,247,0.12); color: var(--accent2); border: 1px solid rgba(79,142,247,0.2); }
    .badge-orange { background: rgba(247,117,79,0.12); color: var(--accent3); border: 1px solid rgba(247,117,79,0.2); }
    .badge-red { background: rgba(247,79,106,0.12); color: var(--danger); border: 1px solid rgba(247,79,106,0.2); }

    /* ── ALERTS ── */
    .alert {
      padding: 12px 16px; border-radius: var(--radius);
      font-size: 14px; margin-bottom: 16px;
      display: flex; align-items: flex-start; gap: 10px;
    }
    .alert-error { background: rgba(247,79,106,0.1); border: 1px solid rgba(247,79,106,0.25); color: #f7a0b0; }
    .alert-success { background: rgba(0,212,170,0.1); border: 1px solid rgba(0,212,170,0.25); color: #7feedd; }
    .alert-info { background: rgba(79,142,247,0.1); border: 1px solid rgba(79,142,247,0.25); color: #a0bcf8; }

    /* ── DIVIDER ── */
    .divider { border: none; border-top: 1px solid var(--border); margin: 24px 0; }

    /* ── PATIENT INFO BAR ── */
    .patient-bar {
      background: linear-gradient(135deg, rgba(0,212,170,0.08) 0%, rgba(79,142,247,0.08) 100%);
      border: 1px solid rgba(0,212,170,0.2);
      border-radius: var(--radius-lg); padding: 18px 24px;
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 28px;
    }
    .patient-avatar {
      width: 44px; height: 44px; border-radius: 12px;
      background: linear-gradient(135deg, var(--accent), var(--accent2));
      display: flex; align-items: center; justify-content: center;
      font-family: 'Syne', sans-serif; font-weight: 800; font-size: 18px; color: #0a0e1a;
    }
    .patient-id-badge {
      font-family: 'DM Mono', monospace; font-size: 20px; font-weight: 500;
      color: var(--accent); letter-spacing: 0.1em;
      background: rgba(0,212,170,0.1); padding: 6px 14px; border-radius: 8px;
    }

    /* ── RECORD CARD ── */
    .record-card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 22px;
      margin-bottom: 16px; transition: border-color 0.15s;
    }
    .record-card:hover { border-color: var(--accent2); }
    .record-date {
      font-family: 'DM Mono', monospace; font-size: 12px;
      color: var(--text2); margin-bottom: 12px;
    }
    .soap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
    .soap-item {
      background: var(--surface2); border-radius: 10px; padding: 14px;
      border: 1px solid var(--border);
    }
    .soap-label {
      font-size: 10px; font-weight: 700; text-transform: uppercase;
      letter-spacing: 0.1em; margin-bottom: 6px;
    }
    .soap-s .soap-label { color: var(--accent2); }
    .soap-o .soap-label { color: var(--accent); }
    .soap-a .soap-label { color: var(--warning); }
    .soap-p .soap-label { color: var(--accent3); }
    .soap-text { font-size: 13px; color: var(--text2); line-height: 1.5; }

    /* ── RECORDING ── */
    .rec-pulse {
      width: 80px; height: 80px; border-radius: 50%;
      background: var(--danger);
      display: flex; align-items: center; justify-content: center;
      font-size: 30px; cursor: pointer; position: relative;
      transition: transform 0.15s; box-shadow: 0 0 0 0 rgba(247,79,106,0.4);
    }
    .rec-pulse.recording {
      animation: pulse 1.5s infinite;
    }
    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(247,79,106,0.4); }
      70% { box-shadow: 0 0 0 20px rgba(247,79,106,0); }
      100% { box-shadow: 0 0 0 0 rgba(247,79,106,0); }
    }
    .rec-timer {
      font-family: 'DM Mono', monospace; font-size: 36px;
      font-weight: 300; color: var(--text); letter-spacing: 0.05em;
    }
    .waveform {
      display: flex; align-items: center; justify-content: center; gap: 3px;
      height: 40px;
    }
    .wave-bar {
      width: 4px; background: var(--accent);
      border-radius: 2px; min-height: 4px;
      animation: wave 0.8s ease-in-out infinite;
    }
    @keyframes wave {
      0%, 100% { transform: scaleY(0.3); }
      50% { transform: scaleY(1); }
    }

    /* ── TRANSCRIPT BOX ── */
    .transcript-box {
      background: var(--surface2); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 16px;
      font-family: 'DM Mono', monospace; font-size: 13px;
      color: var(--text2); line-height: 1.7; min-height: 100px;
      max-height: 200px; overflow-y: auto;
    }

    /* ── PRESCRIPTION UPLOAD ── */
    .upload-zone {
      border: 2px dashed var(--border); border-radius: var(--radius-lg);
      padding: 40px; text-align: center; cursor: pointer;
      transition: all 0.15s; background: var(--surface2);
    }
    .upload-zone:hover, .upload-zone.dragover {
      border-color: var(--accent); background: rgba(0,212,170,0.05);
    }
    .upload-icon { font-size: 36px; margin-bottom: 10px; opacity: 0.5; }
    .prescription-preview {
      width: 100%; max-height: 300px; object-fit: contain;
      border-radius: var(--radius); border: 1px solid var(--border);
    }

    /* ── LOGIN PAGE ── */
    .login-page {
      min-height: 100vh; display: flex;
      background: var(--bg);
      position: relative; overflow: hidden;
    }
    .login-left {
      flex: 1; display: flex; align-items: center; justify-content: center;
      padding: 60px; background: linear-gradient(135deg, #0a0e1a 0%, #111827 100%);
      border-right: 1px solid var(--border);
    }
    .login-right {
      width: 440px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      padding: 60px 50px;
    }
    .login-form-wrap { width: 100%; }
    .login-brand {
      font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700;
      letter-spacing: 0.15em; text-transform: uppercase;
      color: var(--accent); margin-bottom: 40px;
    }
    .login-heading {
      font-family: 'Syne', sans-serif; font-weight: 800; font-size: 34px;
      line-height: 1.2; margin-bottom: 8px;
    }
    .login-sub { color: var(--text2); font-size: 15px; margin-bottom: 36px; }
    .hero-text {
      font-family: 'Syne', sans-serif; font-weight: 800; font-size: 52px;
      line-height: 1.1; margin-bottom: 20px;
    }
    .hero-text .accent { color: var(--accent); }
    .hero-text .accent2 { color: var(--accent2); }
    .hero-sub { font-size: 17px; color: var(--text2); max-width: 420px; line-height: 1.7; }
    .hero-pill {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(0,212,170,0.1); border: 1px solid rgba(0,212,170,0.2);
      border-radius: 99px; padding: 8px 16px;
      font-size: 13px; font-weight: 600; color: var(--accent);
      margin-bottom: 28px;
    }
    .hero-features { margin-top: 40px; display: flex; flex-direction: column; gap: 12px; }
    .hero-feature { display: flex; align-items: center; gap: 12px; color: var(--text2); font-size: 15px; }
    .hero-feature-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); flex-shrink: 0; }

    /* ── STEP INDICATOR ── */
    .steps { display: flex; gap: 0; margin-bottom: 28px; }
    .step {
      flex: 1; text-align: center; padding: 12px 8px;
      font-size: 12px; font-weight: 600; color: var(--text3);
      border-bottom: 2px solid var(--border);
      transition: all 0.2s; cursor: default;
    }
    .step.active { color: var(--accent); border-bottom-color: var(--accent); }
    .step.done { color: var(--text2); border-bottom-color: var(--success); }
    .step-num {
      width: 22px; height: 22px; border-radius: 50%;
      background: var(--surface2); border: 2px solid var(--border);
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 700; margin-bottom: 4px;
    }
    .step.active .step-num { background: var(--accent); border-color: var(--accent); color: #0a0e1a; }
    .step.done .step-num { background: var(--success); border-color: var(--success); color: #0a0e1a; }

    /* ── EMPTY STATE ── */
    .empty-state { text-align: center; padding: 60px 20px; }
    .empty-icon { font-size: 48px; opacity: 0.3; margin-bottom: 16px; }
    .empty-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 18px; margin-bottom: 8px; color: var(--text2); }
    .empty-sub { color: var(--text3); font-size: 14px; }

    /* ── STAT CARDS ── */
    .stat-card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 20px;
    }
    .stat-num { font-family: 'Syne', sans-serif; font-size: 32px; font-weight: 800; }
    .stat-label { font-size: 13px; color: var(--text2); margin-top: 4px; }

    /* ── LOADER ── */
    .loader {
      display: inline-block; width: 18px; height: 18px;
      border: 2px solid var(--border); border-top-color: var(--accent);
      border-radius: 50%; animation: spin 0.7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ── TABS ── */
    .tabs { display: flex; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
    .tab {
      padding: 10px 20px; font-size: 14px; font-weight: 600;
      color: var(--text2); cursor: pointer; border-bottom: 2px solid transparent;
      transition: all 0.15s; margin-bottom: -1px;
    }
    .tab.active { color: var(--accent); border-bottom-color: var(--accent); }
    .tab:hover:not(.active) { color: var(--text); }

    /* ── PATIENT ACCESS ── */
    .access-page {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: var(--bg); padding: 24px;
    }
    .access-card {
      width: 100%; max-width: 480px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius-lg); padding: 40px;
    }

    /* ── RESPONSIVE ── */
    @media (max-width: 900px) {
      .sidebar { width: 200px; }
      .content-pad { padding: 0 20px 48px; }
      .page-header { padding: 24px 20px 0; }
      .soap-grid { grid-template-columns: 1fr; }
      .login-left { display: none; }
      .login-right { width: 100%; }
    }
    @media (max-width: 600px) {
      .sidebar { display: none; }
      .grid-2, .grid-3 { grid-template-columns: 1fr; }
    }
  `}</style>
);

// ─────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────
const api = async (endpoint, method = "GET", body = null) => {
  const opts = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${API}${endpoint}`, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Request failed");
  return data;
};

const apiForm = async (endpoint, formData) => {
  const res = await fetch(`${API}${endpoint}`, { method: "POST", body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Upload failed");
  return data;
};

const fmtDate = (iso) =>
  new Date(iso).toLocaleString("en-IN", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

const fmtAge = (dob) => {
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
};

// ─────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────
const Loader = () => <span className="loader" />;

const Alert = ({ type = "error", msg }) =>
  msg ? (
    <div className={`alert alert-${type}`}>
      <span>{type === "error" ? "⚠" : type === "success" ? "✓" : "ℹ"}</span>
      <span>{msg}</span>
    </div>
  ) : null;

const SOAPNotes = ({ notes }) => (
  <div className="soap-grid">
    {[
      { key: "subjective", label: "Subjective", cls: "soap-s", icon: "💬" },
      { key: "objective", label: "Objective", cls: "soap-o", icon: "🔬" },
      { key: "assessment", label: "Assessment", cls: "soap-a", icon: "📋" },
      { key: "plan", label: "Plan", cls: "soap-p", icon: "💊" },
    ].map(({ key, label, cls, icon }) => (
      <div key={key} className={`soap-item ${cls}`}>
        <div className="soap-label">{icon} {label}</div>
        <div className="soap-text">{notes[key] || "—"}</div>
      </div>
    ))}
  </div>
);

const RecordCard = ({ record }) => (
  <div className="record-card">
    <div className="flex-center gap-2 mb-3" style={{ justifyContent: "space-between" }}>
      <div className="record-date">📅 {fmtDate(record.created_at)}</div>
      <div className="flex gap-2">
        {record.prescription_image_url && <span className="badge badge-blue">📄 Prescription</span>}
        <span className="badge badge-green">✓ Saved</span>
      </div>
    </div>
    {record.transcript && (
      <details style={{ marginBottom: 12 }}>
        <summary style={{ cursor: "pointer", color: "var(--text2)", fontSize: 13, fontWeight: 600 }}>
          🗣 Transcript
        </summary>
        <div className="transcript-box" style={{ marginTop: 8 }}>{record.transcript}</div>
      </details>
    )}
    {record.clinical_notes && <SOAPNotes notes={record.clinical_notes} />}
    {record.prescription_image_url && (
      <div style={{ marginTop: 14 }}>
        <div className="soap-label" style={{ marginBottom: 8 }}>📜 Prescription</div>
        <img src={record.prescription_image_url} alt="Prescription" className="prescription-preview" />
      </div>
    )}
  </div>
);

const PatientBar = ({ patient, onClear }) => (
  <div className="patient-bar">
    <div className="flex-center gap-3">
      <div className="patient-avatar">{patient.name[0].toUpperCase()}</div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 16 }}>{patient.name}</div>
        <div style={{ color: "var(--text2)", fontSize: 13 }}>
          DOB: {patient.dob} · {fmtAge(patient.dob)} yrs
        </div>
      </div>
    </div>
    <div className="flex-center gap-3">
      <div className="patient-id-badge">{patient.patient_id}</div>
      {onClear && (
        <button className="btn btn-ghost btn-sm" onClick={onClear}>Change</button>
      )}
    </div>
  </div>
);

// ─────────────────────────────────────────
// LOGIN PAGE
// ─────────────────────────────────────────
const LoginPage = ({ onLogin }) => {
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!form.username || !form.password) { setError("Fill all fields"); return; }
    setLoading(true); setError("");
    try {
      const data = await api("/login", "POST", form);
      onLogin(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div>
          <div className="hero-pill">🧬 AI-Powered Healthcare</div>
          <h1 className="hero-text">
            Clinical<br />
            <span className="accent">Documentation</span><br />
            <span className="accent2">Reimagined</span>
          </h1>
          <p className="hero-sub">
            Convert doctor–patient conversations into structured SOAP notes instantly.
            One patient ID. A lifetime of records.
          </p>
          <div className="hero-features">
            {[
              "Whisper-powered audio transcription",
              "Gemini AI generates SOAP notes",
              "Lifetime patient medical records",
              "Prescription image storage",
              "No login needed for patients",
            ].map((f) => (
              <div key={f} className="hero-feature">
                <div className="hero-feature-dot" />
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="login-right">
        <div className="login-form-wrap">
          <div className="login-brand">MedDocs AI</div>
          <h2 className="login-heading">Doctor Sign In</h2>
          <p className="login-sub">Access your clinical dashboard</p>
          <Alert type="error" msg={error} />
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className="form-input" type="text" placeholder="doctor"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input" type="password" placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>
          <div className="mb-3" />
          <button className="btn btn-primary btn-full" onClick={handleSubmit} disabled={loading}>
            {loading ? <Loader /> : "Sign In →"}
          </button>
          <div style={{ marginTop: 20, padding: "14px", background: "var(--surface2)", borderRadius: "var(--radius)", fontSize: 13, color: "var(--text2)" }}>
            <strong style={{ color: "var(--text)" }}>Demo credentials:</strong><br />
            Username: <code style={{ color: "var(--accent)" }}>doctor</code> &nbsp;|&nbsp; Password: <code style={{ color: "var(--accent)" }}>doctor123</code>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────
// PATIENT SEARCH / CREATE
// ─────────────────────────────────────────
const PatientSearch = ({ doctor, onPatientLoaded }) => {
  const [form, setForm] = useState({ name: "", dob: "", patient_id: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("new"); // new | returning

  const handleSearch = async () => {
    if (!form.name || !form.dob) { setError("Name and DOB are required"); return; }
    if (mode === "returning" && !form.patient_id) { setError("Patient ID required for returning visit"); return; }
    setLoading(true); setError("");
    try {
      const data = await api("/get-or-create-patient", "POST", {
        name: form.name.trim(),
        dob: form.dob,
        patient_id: mode === "returning" ? form.patient_id.trim() : undefined,
      });
      onPatientLoaded(data.patient, data.status);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Patient Search</div>
        <div className="page-sub">Find an existing patient or register a new one</div>
      </div>
      <div className="content-pad">
        <div style={{ maxWidth: 560 }}>
          {/* Mode Toggle */}
          <div className="flex gap-3 mb-5">
            {["new", "returning"].map((m) => (
              <button
                key={m}
                className={`btn ${mode === m ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setMode(m)}
              >
                {m === "new" ? "🆕 New Patient" : "🔄 Returning Patient"}
              </button>
            ))}
          </div>

          <div className="card">
            <div className="card-title">
              {mode === "new" ? "👤 Register / Find Patient" : "🔍 Find Returning Patient"}
            </div>
            <Alert type="error" msg={error} />
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" placeholder="John Doe" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Date of Birth *</label>
                <input className="form-input" type="date" value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })} />
              </div>
            </div>
            {mode === "returning" && (
              <div className="form-group">
                <label className="form-label">Patient ID *</label>
                <input className="form-input" placeholder="e.g. ABCDEF" value={form.patient_id}
                  onChange={(e) => setForm({ ...form, patient_id: e.target.value.toUpperCase() })}
                  style={{ fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em", textTransform: "uppercase" }}
                />
              </div>
            )}
            {mode === "new" && (
              <div className="alert alert-info">
                ℹ If patient already exists with same name & DOB, their record will be found.
                Otherwise a new patient with a unique ID will be created.
              </div>
            )}
            <button className="btn btn-primary btn-full" onClick={handleSearch} disabled={loading}>
              {loading ? <Loader /> : mode === "new" ? "Find or Create Patient →" : "Load Patient →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────
// RECORDING + AI WORKFLOW
// ─────────────────────────────────────────
const RecordingPage = ({ doctor, patient, onSaved }) => {
  const [step, setStep] = useState(0); // 0=record, 1=transcript, 2=notes, 3=prescription, 4=done
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [notes, setNotes] = useState(null);
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [prescriptionPreview, setPrescriptionPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [records, setRecords] = useState([]);

  const mediaRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const steps = ["Record", "Transcribe", "SOAP Notes", "Prescription", "Save"];

  // Load existing records
  useEffect(() => {
    api(`/patient-records/${patient.patient_id}`).then((d) => setRecords(d.records)).catch(() => {});
  }, [patient]);

  // Recording timer
  useEffect(() => {
    if (recording) {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [recording]);

  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => chunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRef.current = mr;
      setRecording(true);
      setElapsed(0);
    } catch (e) {
      setError("Microphone access denied: " + e.message);
    }
  };

  const stopRec = () => {
    mediaRef.current?.stop();
    setRecording(false);
  };

  const transcribe = async () => {
    if (!audioBlob && !transcript) { setError("Record audio first or enter transcript manually"); return; }
    setLoading(true); setError(""); setStatus("Transcribing with Whisper…");
    try {
      if (audioBlob) {
        const fd = new FormData();
        fd.append("file", audioBlob, "recording.webm");
        const res = await apiForm("/transcribe", fd);
        setTranscript(res.transcript);
      }
      setStep(2);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false); setStatus("");
    }
  };

  const generateNotes = async () => {
    if (!transcript.trim()) { setError("Transcript is empty"); return; }
    setLoading(true); setError(""); setStatus("Generating SOAP notes with Gemini AI…");
    try {
      const res = await api("/generate-notes", "POST", { transcript });
      setNotes(res.clinical_notes);
      setStep(3);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false); setStatus("");
    }
  };

  const handlePrescriptionFile = (file) => {
    if (!file) return;
    setPrescriptionFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setPrescriptionPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const saveRecord = async (skipPrescription = false) => {
    setLoading(true); setError(""); setStatus("Saving record…");
    try {
      let prescriptionUrl = null;

      if (!skipPrescription && prescriptionFile) {
        setStatus("Uploading prescription…");
        const fd = new FormData();
        fd.append("file", prescriptionFile);
        const res = await apiForm("/upload-prescription", fd);
        prescriptionUrl = res.prescription_image_url;
      }

      let audioUrl = null;
      if (audioBlob) {
        setStatus("Uploading audio…");
        const fd = new FormData();
        fd.append("file", audioBlob, "recording.webm");
        const res = await apiForm("/upload-audio", fd);
        audioUrl = res.audio_url;
      }

      setStatus("Saving to database…");
      await api("/save-record", "POST", {
        patient_id: patient.patient_id,
        doctor_id: doctor.doctor_id,
        transcript,
        clinical_notes: notes,
        prescription_image_url: prescriptionUrl,
        audio_url: audioUrl,
      });

      setStep(4);
      onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false); setStatus("");
    }
  };

  const reset = () => {
    setStep(0); setAudioBlob(null); setTranscript("");
    setNotes(null); setPrescriptionFile(null); setPrescriptionPreview(null);
    setElapsed(0); setError("");
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">New Visit Recording</div>
        <div className="page-sub">Record, transcribe, and generate clinical notes</div>
      </div>
      <div className="content-pad">
        <PatientBar patient={patient} />

        {/* Step indicator */}
        <div className="steps mb-5">
          {steps.map((s, i) => (
            <div key={s} className={`step ${i === step ? "active" : i < step ? "done" : ""}`}>
              <div className="step-num">{i < step ? "✓" : i + 1}</div>
              <div>{s}</div>
            </div>
          ))}
        </div>

        <Alert type="error" msg={error} />
        {status && <Alert type="info" msg={status} />}

        {/* STEP 0 — RECORD */}
        {step === 0 && (
          <div className="card">
            <div className="card-title">🎤 Record Conversation</div>
            <div style={{ textAlign: "center", padding: "30px 0" }}>
              <div className="rec-timer mb-4">{fmtTime(elapsed)}</div>
              {recording && (
                <div className="waveform mb-4">
                  {Array.from({ length: 14 }).map((_, i) => (
                    <div key={i} className="wave-bar"
                      style={{ animationDelay: `${(i * 0.08) % 0.8}s`, height: `${12 + Math.sin(i) * 10}px` }} />
                  ))}
                </div>
              )}
              <div className={`rec-pulse ${recording ? "recording" : ""}`}
                onClick={recording ? stopRec : startRec}
                style={{ margin: "0 auto 24px" }}>
                {recording ? "⏹" : "🎙"}
              </div>
              <p style={{ color: "var(--text2)", fontSize: 14 }}>
                {recording ? "Recording… Click to stop" : "Click microphone to start recording"}
              </p>
            </div>
            {audioBlob && (
              <div style={{ marginTop: 12 }}>
                <audio controls src={URL.createObjectURL(audioBlob)} style={{ width: "100%" }} />
              </div>
            )}
            <hr className="divider" />
            <div className="form-group">
              <label className="form-label">Or type transcript manually</label>
              <textarea className="form-input" rows={4} placeholder="Type the conversation here…"
                value={transcript} onChange={(e) => setTranscript(e.target.value)}
                style={{ resize: "vertical" }} />
            </div>
            <div className="flex gap-3">
              <button className="btn btn-primary" onClick={() => { if (audioBlob || transcript) { if (audioBlob) transcribe(); else setStep(2); } else setError("Record audio or type transcript"); }} disabled={loading}>
                {loading ? <Loader /> : "Next: Transcribe →"}
              </button>
              {transcript && !audioBlob && (
                <button className="btn btn-secondary" onClick={() => setStep(2)}>Skip to Notes →</button>
              )}
            </div>
          </div>
        )}

        {/* STEP 1 — TRANSCRIBING (auto) */}
        {step === 1 && (
          <div className="card" style={{ textAlign: "center", padding: 48 }}>
            <Loader />
            <p style={{ marginTop: 16, color: "var(--text2)" }}>Transcribing audio with Whisper…</p>
          </div>
        )}

        {/* STEP 2 — REVIEW TRANSCRIPT + GENERATE NOTES */}
        {step === 2 && (
          <div className="card">
            <div className="card-title">📄 Review Transcript</div>
            <div className="form-group">
              <label className="form-label">Transcript (edit if needed)</label>
              <textarea className="form-input" rows={6} value={transcript}
                onChange={(e) => setTranscript(e.target.value)} style={{ resize: "vertical" }} />
            </div>
            <div className="flex gap-3">
              <button className="btn btn-primary" onClick={generateNotes} disabled={loading || !transcript.trim()}>
                {loading ? <Loader /> : "⚡ Generate SOAP Notes →"}
              </button>
              <button className="btn btn-ghost" onClick={() => setStep(0)}>← Back</button>
            </div>
          </div>
        )}

        {/* STEP 3 — REVIEW NOTES + PRESCRIPTION */}
        {step === 3 && notes && (
          <div>
            <div className="card mb-4">
              <div className="card-title">🧠 Generated SOAP Notes</div>
              <SOAPNotes notes={notes} />
            </div>
            <div className="card mb-4">
              <div className="card-title">📸 Prescription (Optional)</div>
              {prescriptionPreview ? (
                <div>
                  <img src={prescriptionPreview} alt="Preview" className="prescription-preview mb-4" />
                  <button className="btn btn-ghost btn-sm" onClick={() => { setPrescriptionFile(null); setPrescriptionPreview(null); }}>Remove</button>
                </div>
              ) : (
                <div className="upload-zone"
                  onClick={() => document.getElementById("rx-input").click()}
                  onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("dragover"); }}
                  onDragLeave={(e) => e.currentTarget.classList.remove("dragover")}
                  onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove("dragover"); handlePrescriptionFile(e.dataTransfer.files[0]); }}>
                  <div className="upload-icon">📋</div>
                  <p style={{ color: "var(--text2)", fontSize: 14 }}>Drag & drop or click to upload prescription image</p>
                  <p style={{ color: "var(--text3)", fontSize: 12, marginTop: 6 }}>PNG, JPG, WEBP supported</p>
                  <input id="rx-input" type="file" accept="image/*" style={{ display: "none" }}
                    onChange={(e) => handlePrescriptionFile(e.target.files[0])} />
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button className="btn btn-primary" onClick={() => saveRecord(false)} disabled={loading}>
                {loading ? <Loader /> : "💾 Save Record →"}
              </button>
              <button className="btn btn-ghost" onClick={() => saveRecord(true)} disabled={loading}>
                Skip Prescription & Save
              </button>
              <button className="btn btn-ghost" onClick={() => setStep(2)}>← Edit Transcript</button>
            </div>
          </div>
        )}

        {/* STEP 4 — DONE */}
        {step === 4 && (
          <div className="card" style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>✅</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
              Visit Record Saved!
            </div>
            <p style={{ color: "var(--text2)", marginBottom: 28 }}>
              The clinical record has been saved under patient ID <strong style={{ color: "var(--accent)", fontFamily: "'DM Mono', monospace" }}>{patient.patient_id}</strong>
            </p>
            <div className="flex gap-3" style={{ justifyContent: "center" }}>
              <button className="btn btn-primary" onClick={reset}>Record Another Visit</button>
              <button className="btn btn-secondary" onClick={onSaved}>View History</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────
// HISTORY VIEWER (Doctor Side)
// ─────────────────────────────────────────
const HistoryPage = ({ patient }) => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api(`/patient-records/${patient.patient_id}`)
      .then((d) => setRecords(d.records))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [patient]);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Patient History</div>
        <div className="page-sub">Complete medical record timeline</div>
      </div>
      <div className="content-pad">
        <PatientBar patient={patient} />
        {loading ? (
          <div style={{ textAlign: "center", padding: 48 }}><Loader /></div>
        ) : error ? (
          <Alert type="error" msg={error} />
        ) : records.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-title">No Records Yet</div>
            <div className="empty-sub">This patient has no visit records. Start by recording a visit.</div>
          </div>
        ) : (
          <div>
            <div className="flex-center gap-3 mb-5">
              <span className="badge badge-blue">{records.length} Visit{records.length !== 1 ? "s" : ""}</span>
              <span className="badge badge-orange">
                {records.filter((r) => r.prescription_image_url).length} Prescription{records.filter((r) => r.prescription_image_url).length !== 1 ? "s" : ""}
              </span>
            </div>
            {records.map((r) => <RecordCard key={r.record_id || r._id} record={r} />)}
          </div>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────
// DOCTOR DASHBOARD
// ─────────────────────────────────────────
const Dashboard = ({ doctor }) => (
  <div>
    <div className="page-header">
      <div className="page-title">Dashboard</div>
      <div className="page-sub">Welcome back, {doctor.name}</div>
    </div>
    <div className="content-pad">
      <div className="grid-3 mb-5">
        {[
          { num: "∞", label: "Lifetime Records", color: "var(--accent)" },
          { num: "AI", label: "SOAP Note Generation", color: "var(--accent2)" },
          { num: "0", label: "Patient Login Required", color: "var(--accent3)" },
        ].map(({ num, label, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-num" style={{ color }}>{num}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-title">🚀 Quick Start</div>
        <div style={{ color: "var(--text2)", lineHeight: 2, fontSize: 14 }}>
          <div>1. Go to <strong style={{ color: "var(--text)" }}>Patient Search</strong> to find or register a patient</div>
          <div>2. Use <strong style={{ color: "var(--text)" }}>New Visit</strong> to record a conversation and generate SOAP notes</div>
          <div>3. Optionally upload a handwritten prescription</div>
          <div>4. Share the <strong style={{ color: "var(--accent)", fontFamily: "'DM Mono', monospace" }}>Patient ID</strong> — patients can access their full history without logging in</div>
        </div>
      </div>
    </div>
  </div>
);

// ─────────────────────────────────────────
// DOCTOR APP (with sidebar)
// ─────────────────────────────────────────
const DoctorApp = ({ doctor, onLogout }) => {
  const [page, setPage] = useState("dashboard");
  const [patient, setPatient] = useState(null);

  const navItems = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "search", icon: "🔍", label: "Patient Search" },
    ...(patient ? [
      { id: "record", icon: "🎤", label: "New Visit" },
      { id: "history", icon: "📋", label: "Patient History" },
    ] : []),
  ];

  const handlePatientLoaded = (p, status) => {
    setPatient(p);
    if (status === "created") {
      alert(`New patient created!\nPatient ID: ${p.patient_id}\n\nPlease note this ID for the patient.`);
    }
    setPage("record");
  };

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-logo">
          <span style={{ fontSize: 22 }}>🩺</span>
          <span>MedDocs <span style={{ color: "var(--accent)" }}>AI</span></span>
        </div>
        {navItems.map(({ id, icon, label }) => (
          <div key={id} className={`nav-item ${page === id ? "active" : ""}`} onClick={() => setPage(id)}>
            <span className="nav-icon">{icon}</span>
            {label}
          </div>
        ))}
        {patient && (
          <div style={{ padding: "12px 24px", marginTop: 8 }}>
            <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6, fontWeight: 700 }}>Active Patient</div>
            <div style={{ fontFamily: "'DM Mono', monospace", color: "var(--accent)", fontSize: 14, fontWeight: 500 }}>{patient.patient_id}</div>
            <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 2 }}>{patient.name}</div>
          </div>
        )}
        <div className="sidebar-bottom">
          <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 10 }}>{doctor.name}</div>
          <button className="logout-btn" onClick={onLogout}>Sign Out</button>
        </div>
      </nav>
      <main className="main">
        {page === "dashboard" && <Dashboard doctor={doctor} />}
        {page === "search" && <PatientSearch doctor={doctor} onPatientLoaded={handlePatientLoaded} />}
        {page === "record" && patient && (
          <RecordingPage doctor={doctor} patient={patient} onSaved={() => setPage("history")} />
        )}
        {page === "history" && patient && <HistoryPage patient={patient} />}
        {page === "record" && !patient && (
          <div className="content-pad" style={{ paddingTop: 48 }}>
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <div className="empty-title">No Patient Selected</div>
              <div className="empty-sub">Search for a patient first</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// ─────────────────────────────────────────
// PATIENT ACCESS PAGE (No Login)
// ─────────────────────────────────────────
const PatientAccessPage = () => {
  const [form, setForm] = useState({ name: "", dob: "", patient_id: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleAccess = async () => {
    if (!form.name || !form.dob || !form.patient_id) { setError("All fields are required"); return; }
    setLoading(true); setError("");
    try {
      const data = await api("/get-patient-history", "POST", {
        name: form.name.trim(),
        dob: form.dob,
        patient_id: form.patient_id.trim().toUpperCase(),
      });
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="page" style={{ background: "var(--bg)", minHeight: "100vh", padding: "32px 24px" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
            <span style={{ fontSize: 28 }}>🩺</span>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, color: "var(--accent)" }}>MedDocs AI</span>
            <button className="btn btn-ghost btn-sm" style={{ marginLeft: "auto" }} onClick={() => setResult(null)}>← Back</button>
          </div>
          <PatientBar patient={result.patient} />
          <div style={{ marginBottom: 16 }}>
            <span className="badge badge-green" style={{ marginRight: 8 }}>{result.records.length} Visit Records</span>
            <span className="badge badge-orange">{result.records.filter((r) => r.prescription_image_url).length} Prescriptions</span>
          </div>
          {result.records.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <div className="empty-title">No Records Found</div>
              <div className="empty-sub">No visit records have been added yet.</div>
            </div>
          ) : (
            result.records.map((r) => <RecordCard key={r.record_id || r._id} record={r} />)
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="access-page">
      <div className="access-card">
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🩺</div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 26, marginBottom: 8 }}>
            Patient <span style={{ color: "var(--accent)" }}>Records</span>
          </div>
          <p style={{ color: "var(--text2)", fontSize: 14 }}>
            Access your complete medical history — no login required
          </p>
        </div>
        <Alert type="error" msg={error} />
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-input" placeholder="As registered by your doctor"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Date of Birth</label>
          <input className="form-input" type="date" value={form.dob}
            onChange={(e) => setForm({ ...form, dob: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Patient ID</label>
          <input className="form-input" placeholder="e.g. ABCDEF"
            value={form.patient_id}
            onChange={(e) => setForm({ ...form, patient_id: e.target.value.toUpperCase() })}
            style={{ fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em", textTransform: "uppercase" }} />
        </div>
        <div className="alert alert-info mb-4">
          🔒 Your Patient ID was provided by your doctor on your first visit.
        </div>
        <button className="btn btn-primary btn-full" onClick={handleAccess} disabled={loading}>
          {loading ? <Loader /> : "Access My Records →"}
        </button>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("home"); // home | doctor | patient
  const [doctor, setDoctor] = useState(null);

  if (view === "patient") return (
    <>
      <GlobalStyles />
      <PatientAccessPage />
    </>
  );

  if (view === "doctor" && doctor) return (
    <>
      <GlobalStyles />
      <DoctorApp doctor={doctor} onLogout={() => { setDoctor(null); setView("home"); }} />
    </>
  );

  if (view === "doctor" && !doctor) return (
    <>
      <GlobalStyles />
      <LoginPage onLogin={(d) => setDoctor(d)} />
    </>
  );

  // Home / Landing chooser
  return (
    <>
      <GlobalStyles />
      <div className="login-page">
        <div className="login-left">
          <div>
            <div className="hero-pill">🧬 AI-Powered Healthcare</div>
            <h1 className="hero-text">
              Clinical<br />
              <span className="accent">Documentation</span><br />
              <span className="accent2">Reimagined</span>
            </h1>
            <p className="hero-sub">
              Convert doctor–patient conversations into structured SOAP notes instantly.
              One patient ID. A lifetime of records.
            </p>
            <div className="hero-features">
              {[
                "Whisper-powered transcription",
                "Gemini AI SOAP note generation",
                "Lifetime medical record system",
                "Handwritten prescription storage",
              ].map((f) => (
                <div key={f} className="hero-feature">
                  <div className="hero-feature-dot" />
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="login-right">
          <div className="login-form-wrap">
            <div className="login-brand">MedDocs AI</div>
            <h2 className="login-heading">Who are you?</h2>
            <p className="login-sub">Choose your role to get started</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <button className="btn btn-primary btn-full" style={{ padding: "18px", fontSize: 16 }}
                onClick={() => setView("doctor")}>
                <span style={{ fontSize: 22 }}>👨‍⚕️</span>
                I'm a Doctor
              </button>
              <button className="btn btn-secondary btn-full" style={{ padding: "18px", fontSize: 16 }}
                onClick={() => setView("patient")}>
                <span style={{ fontSize: 22 }}>🧑‍🤝‍🧑</span>
                I'm a Patient
              </button>
            </div>
            <div style={{ marginTop: 28, padding: "14px", background: "var(--surface2)", borderRadius: "var(--radius)", fontSize: 13, color: "var(--text2)" }}>
              <strong style={{ color: "var(--text)" }}>Patients:</strong> No login needed — just use your Name, DOB, and Patient ID received from your doctor.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}