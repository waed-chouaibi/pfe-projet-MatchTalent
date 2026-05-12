import { useState, useEffect } from "react";

const API = "http://localhost:8005";

// ─── Auth helpers ─────────────────────────────────────────────────────────────
function getCandidatId() {
  try {
    const raw = localStorage.getItem("candidatId");
    if (raw) return Number(raw);
    const user = JSON.parse(localStorage.getItem("user") ?? "null");
    return user?.id ?? undefined;
  } catch {
    return undefined;
  }
}

// ─── Field helpers ────────────────────────────────────────────────────────────
function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
function truncate(str = "", n = 72) {
  return str.length > n ? str.slice(0, n) + "…" : str;
}

// 🎯🎯🎯 BUILD CANDIDATE CONTEXT (Profile Data) 🎯🎯🎯
function buildContextRe(form) {
  const parts = [];

  if (form.fullName) parts.push(`Name: ${form.fullName}`);
  if (form.title) parts.push(`Current title: ${form.title}`);
  if (form.email) parts.push(`Email: ${form.email}`);
  if (form.phone) parts.push(`Phone: ${form.phone}`);
  if (form.location) parts.push(`Location: ${form.location}`);
  if (form.linkedin) parts.push(`LinkedIn: ${form.linkedin}`);
  if (form.summary) parts.push(`\nProfessional summary: ${form.summary}`);

  const skills = form.skills.filter((s) => s.name.trim());
  if (skills.length) {
    parts.push(
      `\nSkills: ${skills
        .map((s) => (s.level ? `${s.name} (${s.level})` : s.name))
        .join(", ")}`
    );
  }

  const langs = form.languages.filter((l) => l.name.trim());
  if (langs.length) {
    parts.push(
      `Languages: ${langs
        .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
        .join(", ")}`
    );
  }

  const exps = form.experiences.filter(
    (e) => e.company.trim() || e.role.trim()
  );
  if (exps.length) {
    parts.push(`\nWork Experience:`);
    exps.forEach((e) => {
      let line = `- ${e.role} at ${e.company}`;
      if (e.period) line += ` (${e.period})`;
      if (e.description) line += `: ${e.description}`;
      parts.push(line);
    });
  }

  const edus = form.educations.filter(
    (e) => e.institution.trim() || e.degree.trim()
  );
  if (edus.length) {
    parts.push(`\nEducation:`);
    edus.forEach((e) => {
      let line = `- ${e.degree} at ${e.institution}`;
      if (e.year) line += ` (${e.year})`;
      parts.push(line);
    });
  }

  const certs = form.certifications.filter((c) => c.trim());
  if (certs.length) {
    parts.push(`\nCertifications: ${certs.join(", ")}`);
  }

  return parts.join("\n");
}

// 🎯🎯🎯 BUILD EXIGENCES (CV Preferences/Style) 🎯🎯🎯
function buildExigences(form) {
  const parts = [];
  if (form.targetJob) parts.push(`Target position: ${form.targetJob}`);
  if (form.targetSector) parts.push(`Sector: ${form.targetSector}`);
  if (form.style) parts.push(`CV style: ${form.style}`);
  if (form.highlight) parts.push(`Sections to highlight: ${form.highlight}`);
  if (form.extraNotes) parts.push(`Additional notes: ${form.extraNotes}`);
  return parts.join("\n");
}

// ─── Default form state ───────────────────────────────────────────────────────
const defaultForm = () => ({
  fullName: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  summary: "",
  skills: [{ name: "", level: "" }],
  languages: [{ name: "", level: "" }],
  experiences: [{ role: "", company: "", period: "", description: "" }],
  educations: [{ degree: "", institution: "", year: "" }],
  certifications: [""],
  targetJob: "",
  targetSector: "",
  style: "Professionnel sobre",
  highlight: "",
  extraNotes: "",
  jobOffer: "", // 🔥 NEW: Job description field
});

// ─── Reusable UI Components ──────────────────────────────────────────────────
function SectionTitle({ children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
      <div style={{ width: 3, height: 20, background: "#0f1923", borderRadius: 2 }} />
      <h3
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: "#0f1923",
          margin: 0,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
        }}
      >
        {children}
      </h3>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: "#555",
          letterSpacing: "0.02em",
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  padding: "9px 12px",
  border: "1px solid #ddd",
  borderRadius: 7,
  fontSize: 13,
  color: "#1a1a1a",
  background: "#fafafa",
  fontFamily: "inherit",
  outline: "none",
  transition: "border-color .15s",
  width: "100%",
  boxSizing: "border-box",
};

function Input({ value, onChange, placeholder, type = "text" }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      style={inputStyle}
      onFocus={(e) => (e.target.style.borderColor = "#0f1923")}
      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
    />
  );
}

function Select({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={onChange}
      style={{ ...inputStyle, cursor: "pointer" }}
      onFocus={(e) => (e.target.style.borderColor = "#0f1923")}
      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function Textarea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }}
      onFocus={(e) => (e.target.style.borderColor = "#0f1923")}
      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
    />
  );
}

function AddBtn({ onClick, label }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "none",
        border: "1px dashed #ccc",
        borderRadius: 7,
        padding: "7px 14px",
        fontSize: 12,
        color: "#888",
        cursor: "pointer",
        fontFamily: "inherit",
        transition: "all .15s",
        marginTop: 6,
      }}
      onMouseEnter={(e) => {
        e.target.style.borderColor = "#0f1923";
        e.target.style.color = "#0f1923";
      }}
      onMouseLeave={(e) => {
        e.target.style.borderColor = "#ccc";
        e.target.style.color = "#888";
      }}
    >
      + {label}
    </button>
  );
}

function RemoveBtn({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        color: "#ccc",
        fontSize: 16,
        padding: "0 4px",
        lineHeight: 1,
        transition: "color .15s",
        flexShrink: 0,
        alignSelf: "center",
      }}
      onMouseEnter={(e) => (e.target.style.color = "#ef4444")}
      onMouseLeave={(e) => (e.target.style.color = "#ccc")}
      title="Remove"
    >
      ✕
    </button>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function CVGenerator() {
  const [form, setForm] = useState(defaultForm());
  const [generatedHTML, setGeneratedHTML] = useState("");
  const [statusText, setStatusText] = useState("");
  const [statusType, setStatusType] = useState("");
  const [busy, setBusy] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function setListItem(listKey, index, field, value) {
    setForm((f) => {
      const arr = [...f[listKey]];
      arr[index] = { ...arr[index], [field]: value };
      return { ...f, [listKey]: arr };
    });
  }

  function addListItem(listKey, template) {
    setForm((f) => ({ ...f, [listKey]: [...f[listKey], template] }));
  }

  function removeListItem(listKey, index) {
    setForm((f) => ({
      ...f,
      [listKey]: f[listKey].filter((_, i) => i !== index),
    }));
  }

  function setStatus(text, type = "") {
    setStatusText(text);
    setStatusType(type);
  }

  // 🎯🎯🎯 MAIN GENERATION WITH JOB MATCHING 🎯🎯🎯
  async function generate() {
    // Step 1: Build candidate profile
    const context_re = buildContextRe(form).trim();
    
    // Step 2: Build CV preferences
    const exigences = buildExigences(form).trim();
    
    // Step 3: Get job offer (the key for ATS optimization)
    const job_offer = form.jobOffer.trim();

    // Validation
    if (!form.fullName.trim()) {
      setStatus("Please enter your full name.", "error");
      setActiveSection("personal");
      return;
    }
    if (!form.targetJob.trim()) {
      setStatus("Please enter your target job position.", "error");
      setActiveSection("target");
      return;
    }
    if (!job_offer) {
      setStatus("Please paste the job offer description for ATS optimization.", "error");
      setActiveSection("joboffer");
      return;
    }

    setBusy(true);
    setGeneratedHTML("");
    setStatus("🤖 Analyzing job offer & optimizing CV for ATS...", "loading");

    try {
      // 🔥 STEP 4: SEND ALL THREE COMPONENTS TO FASTAPI
      const body = {
        context_re: context_re,      // Candidate profile
        exigences: exigences,        // Style preferences
        job_offer: job_offer         // 🔥 Job description for matching
      };

      const res = await fetch(`${API}/generate-cv`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Server error ${res.status}`);
      }

      const data = await res.json();
      const html = data.html || "";
      
      if (!html) throw new Error("Empty response from AI");

      setGeneratedHTML(html);
      setStatus("✅ CV generated with job-specific ATS optimization!", "success");
      
    } catch (err) {
      setStatus("Error: " + err.message, "error");
      console.error("Generation error:", err);
    } finally {
      setBusy(false);
    }
  }

  function downloadCV() {
    if (!generatedHTML) return;
    const blob = new Blob([generatedHTML], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CV_${form.targetJob.replace(/\s+/g, "_")}_${form.fullName.replace(/\s+/g, "_")}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearAll() {
    setForm(defaultForm());
    setGeneratedHTML("");
    setStatus("", "");
  }

  // 🔥 UPDATED SECTIONS WITH JOB OFFER TAB
  const sections = [
    { id: "personal", label: "👤 Personal" },
    { id: "skills", label: "⚡ Skills" },
    { id: "languages", label: "🌍 Languages" },
    { id: "experience", label: "💼 Experience" },
    { id: "education", label: "🎓 Education" },
    { id: "certifications", label: "🏅 Certifications" },
    { id: "target", label: "🎯 Target Job" },
    { id: "joboffer", label: "📄 Job Offer" }, // 🔥 NEW SECTION
  ];

  return (
    <>
      <style>{`
        .cvgen * { box-sizing: border-box; }
        .cvgen {
          font-family: 'Segoe UI', sans-serif;
          background: #f4f4f4;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 40px 16px;
          color: #1a1a1a;
        }
        .cvgen h1 { font-size: 24px; font-weight: 600; margin-bottom: 6px; }
        .cvgen-subtitle { font-size: 14px; color: #666; margin-bottom: 28px; }

        .cvgen-card {
          background: #fff;
          border-radius: 12px;
          border: 1px solid #e2e2e2;
          width: 100%;
          max-width: 760px;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .cvgen-tabs {
          display: flex;
          overflow-x: auto;
          border-bottom: 1px solid #eee;
          background: #fafafa;
          scrollbar-width: none;
        }
        .cvgen-tabs::-webkit-scrollbar { display: none; }
        .cvgen-tab {
          padding: 11px 16px;
          font-size: 12.5px;
          font-weight: 500;
          color: #888;
          border: none;
          background: none;
          cursor: pointer;
          white-space: nowrap;
          font-family: inherit;
          border-bottom: 2px solid transparent;
          transition: all .15s;
        }
        .cvgen-tab:hover { color: #333; }
        .cvgen-tab.active { color: #0f1923; border-bottom-color: #0f1923; background: #fff; }

        .cvgen-section { padding: 24px; }

        .cvgen-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        @media (max-width: 560px) {
          .cvgen-grid2 { grid-template-columns: 1fr; }
        }

        .cvgen-row {
          display: flex;
          gap: 8px;
          align-items: flex-start;
          padding: 10px 12px;
          background: #fafafa;
          border: 1px solid #eee;
          border-radius: 8px;
          margin-bottom: 8px;
        }
        .cvgen-row-fields { display: flex; gap: 8px; flex: 1; flex-wrap: wrap; }

        .cvgen-actions {
          padding: 16px 24px;
          display: flex;
          gap: 10px;
          align-items: center;
          flex-wrap: wrap;
          border-top: 1px solid #eee;
        }
        .cvgen-btn-gen {
          background: #0f1923; color: #fff; border: none; border-radius: 8px;
          padding: 11px 24px; font-size: 14px; font-weight: 500; cursor: pointer;
          font-family: inherit; transition: opacity .15s;
        }
        .cvgen-btn-gen:hover:not(:disabled) { opacity: .82; }
        .cvgen-btn-gen:disabled { opacity: .4; cursor: not-allowed; }
        .cvgen-btn-sec {
          background: transparent; border: 1px solid #ddd; border-radius: 8px;
          padding: 11px 18px; font-size: 14px; color: #666; cursor: pointer;
          font-family: inherit; transition: background .15s;
        }
        .cvgen-btn-sec:hover { background: #f5f5f5; }

        .cvgen-status { font-size: 13px; color: #888; }
        .cvgen-status.loading { color: #2563eb; }
        .cvgen-status.error   { color: #dc2626; }
        .cvgen-status.success { color: #16a34a; }
        .cvgen-spinner {
          display: inline-block; width: 13px; height: 13px;
          border: 2px solid #ccc; border-top-color: #2563eb;
          border-radius: 50%; animation: cvgen-spin .7s linear infinite;
          margin-right: 6px; vertical-align: middle;
        }
        @keyframes cvgen-spin { to { transform: rotate(360deg); } }

        .cvgen-output { width: 100%; max-width: 760px; }
        .cvgen-output-card { background:#fff; border:1px solid #e2e2e2; border-radius:12px; overflow:hidden; }
        .cvgen-output-header {
          display:flex; justify-content:space-between; align-items:center;
          padding:12px 20px; border-bottom:1px solid #eee; background:#fafafa;
        }
        .cvgen-output-header span { font-size:13px; font-weight:600; color:#555; }
        .cvgen-btn-dl {
          background:transparent; border:1px solid #ddd; border-radius:6px;
          padding:6px 14px; font-size:12px; color:#555; cursor:pointer;
          font-family:inherit; transition:background .15s;
        }
        .cvgen-btn-dl:hover { background:#f0f0f0; }
        .cvgen-iframe { width:100%; height:700px; border:none; display:block; background:#fff; }
      `}</style>

      <div className="cvgen">
        <h1>🎯 AI Job-Matching CV Generator</h1>
        <p className="cvgen-subtitle">
          Paste your target job offer and let AI optimize your CV for ATS compatibility
        </p>

        <div className="cvgen-card">
          <div className="cvgen-tabs">
            {sections.map((s) => (
              <button
                key={s.id}
                className={`cvgen-tab${activeSection === s.id ? " active" : ""}`}
                onClick={() => setActiveSection(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* PERSONAL INFO */}
          {activeSection === "personal" && (
            <div className="cvgen-section">
              <SectionTitle>Personal Information</SectionTitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="cvgen-grid2">
                  <Field label="Full Name *">
                    <Input value={form.fullName} onChange={e => setField("fullName", e.target.value)} placeholder="Ex: Ahmed Ben Ali" />
                  </Field>
                  <Field label="Current Job Title">
                    <Input value={form.title} onChange={e => setField("title", e.target.value)} placeholder="Ex: Data Engineer" />
                  </Field>
                </div>
                <div className="cvgen-grid2">
                  <Field label="Email">
                    <Input type="email" value={form.email} onChange={e => setField("email", e.target.value)} placeholder="ahmed@example.com" />
                  </Field>
                  <Field label="Phone">
                    <Input type="tel" value={form.phone} onChange={e => setField("phone", e.target.value)} placeholder="+216 xx xxx xxx" />
                  </Field>
                </div>
                <div className="cvgen-grid2">
                  <Field label="Location">
                    <Input value={form.location} onChange={e => setField("location", e.target.value)} placeholder="Ex: Tunis, Tunisia" />
                  </Field>
                  <Field label="LinkedIn">
                    <Input value={form.linkedin} onChange={e => setField("linkedin", e.target.value)} placeholder="linkedin.com/in/..." />
                  </Field>
                </div>
                <Field label="Professional Summary">
                  <Textarea rows={4} value={form.summary} onChange={e => setField("summary", e.target.value)} placeholder="Brief description of your profile..." />
                </Field>
              </div>
            </div>
          )}

          {/* SKILLS */}
          {activeSection === "skills" && (
            <div className="cvgen-section">
              <SectionTitle>Technical Skills</SectionTitle>
              {form.skills.map((skill, i) => (
                <div key={i} className="cvgen-row">
                  <div className="cvgen-row-fields">
                    <div style={{ flex: 2, minWidth: 140 }}>
                      <Input value={skill.name} onChange={e => setListItem("skills", i, "name", e.target.value)} placeholder="Ex: Python, React, AWS..." />
                    </div>
                    <div style={{ flex: 1, minWidth: 110 }}>
                      <Select value={skill.level} onChange={e => setListItem("skills", i, "level", e.target.value)} options={["", "Beginner", "Intermediate", "Advanced", "Expert"]} />
                    </div>
                  </div>
                  {form.skills.length > 1 && <RemoveBtn onClick={() => removeListItem("skills", i)} />}
                </div>
              ))}
              <AddBtn onClick={() => addListItem("skills", { name: "", level: "" })} label="Add skill" />
            </div>
          )}

          {/* LANGUAGES */}
          {activeSection === "languages" && (
            <div className="cvgen-section">
              <SectionTitle>Languages</SectionTitle>
              {form.languages.map((lang, i) => (
                <div key={i} className="cvgen-row">
                  <div className="cvgen-row-fields">
                    <div style={{ flex: 2, minWidth: 140 }}>
                      <Input value={lang.name} onChange={e => setListItem("languages", i, "name", e.target.value)} placeholder="Ex: English, French..." />
                    </div>
                    <div style={{ flex: 1, minWidth: 110 }}>
                      <Select value={lang.level} onChange={e => setListItem("languages", i, "level", e.target.value)} options={["", "A1", "A2", "B1", "B2", "C1", "C2", "Native"]} />
                    </div>
                  </div>
                  {form.languages.length > 1 && <RemoveBtn onClick={() => removeListItem("languages", i)} />}
                </div>
              ))}
              <AddBtn onClick={() => addListItem("languages", { name: "", level: "" })} label="Add language" />
            </div>
          )}

          {/* EXPERIENCE */}
          {activeSection === "experience" && (
            <div className="cvgen-section">
              <SectionTitle>Work Experience</SectionTitle>
              {form.experiences.map((exp, i) => (
                <div key={i} style={{ border: "1px solid #eee", borderRadius: 8, padding: 14, marginBottom: 12, background: "#fafafa" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                      <div className="cvgen-grid2">
                        <Field label="Job Title"><Input value={exp.role} onChange={e => setListItem("experiences", i, "role", e.target.value)} placeholder="Ex: Senior Data Engineer" /></Field>
                        <Field label="Company"><Input value={exp.company} onChange={e => setListItem("experiences", i, "company", e.target.value)} placeholder="Ex: TechCorp" /></Field>
                      </div>
                      <Field label="Period"><Input value={exp.period} onChange={e => setListItem("experiences", i, "period", e.target.value)} placeholder="Ex: Jan 2021 – Dec 2023" /></Field>
                      <Field label="Description / Achievements">
                        <Textarea rows={3} value={exp.description} onChange={e => setListItem("experiences", i, "description", e.target.value)} placeholder="Responsibilities and achievements..." />
                      </Field>
                    </div>
                    {form.experiences.length > 1 && (
                      <button onClick={() => removeListItem("experiences", i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ccc", fontSize: 16, marginLeft: 10 }}
                        onMouseEnter={e => e.target.style.color = "#ef4444"} onMouseLeave={e => e.target.style.color = "#ccc"}>✕</button>
                    )}
                  </div>
                </div>
              ))}
              <AddBtn onClick={() => addListItem("experiences", { role: "", company: "", period: "", description: "" })} label="Add experience" />
            </div>
          )}

          {/* EDUCATION */}
          {activeSection === "education" && (
            <div className="cvgen-section">
              <SectionTitle>Education</SectionTitle>
              {form.educations.map((edu, i) => (
                <div key={i} className="cvgen-row">
                  <div className="cvgen-row-fields">
                    <div style={{ flex: 2, minWidth: 160 }}><Input value={edu.degree} onChange={e => setListItem("educations", i, "degree", e.target.value)} placeholder="Ex: Master's in CS" /></div>
                    <div style={{ flex: 2, minWidth: 160 }}><Input value={edu.institution} onChange={e => setListItem("educations", i, "institution", e.target.value)} placeholder="Ex: INSAT Tunis" /></div>
                    <div style={{ flex: 1, minWidth: 80 }}><Input value={edu.year} onChange={e => setListItem("educations", i, "year", e.target.value)} placeholder="2022" /></div>
                  </div>
                  {form.educations.length > 1 && <RemoveBtn onClick={() => removeListItem("educations", i)} />}
                </div>
              ))}
              <AddBtn onClick={() => addListItem("educations", { degree: "", institution: "", year: "" })} label="Add education" />
            </div>
          )}

          {/* CERTIFICATIONS */}
          {activeSection === "certifications" && (
            <div className="cvgen-section">
              <SectionTitle>Certifications</SectionTitle>
              {form.certifications.map((cert, i) => (
                <div key={i} className="cvgen-row">
                  <div style={{ flex: 1 }}><Input value={cert} onChange={e => { const arr = [...form.certifications]; arr[i] = e.target.value; setField("certifications", arr); }} placeholder="Ex: AWS Certified Solutions Architect" /></div>
                  {form.certifications.length > 1 && <RemoveBtn onClick={() => setField("certifications", form.certifications.filter((_, j) => j !== i))} />}
                </div>
              ))}
              <AddBtn onClick={() => setField("certifications", [...form.certifications, ""])} label="Add certification" />
            </div>
          )}

          {/* TARGET JOB PREFERENCES */}
          {activeSection === "target" && (
            <div className="cvgen-section">
              <SectionTitle>Target Job Preferences</SectionTitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="cvgen-grid2">
                  <Field label="Target Position *"><Input value={form.targetJob} onChange={e => setField("targetJob", e.target.value)} placeholder="Ex: Senior Data Engineer" /></Field>
                  <Field label="Sector / Industry"><Input value={form.targetSector} onChange={e => setField("targetSector", e.target.value)} placeholder="Ex: Fintech, SaaS..." /></Field>
                </div>
                <Field label="CV Style"><Select value={form.style} onChange={e => setField("style", e.target.value)} options={["Professionnel sobre", "Moderne créatif", "Minimaliste", "Académique", "Exécutif senior"]} /></Field>
                <Field label="Sections to highlight"><Input value={form.highlight} onChange={e => setField("highlight", e.target.value)} placeholder="Ex: leadership, cloud architecture..." /></Field>
                <Field label="Additional notes"><Textarea rows={3} value={form.extraNotes} onChange={e => setField("extraNotes", e.target.value)} placeholder="Any specific requirements..." /></Field>
              </div>
            </div>
          )}

          {/* 🔥 JOB OFFER SECTION - THE KEY FEATURE */}
          {activeSection === "joboffer" && (
            <div className="cvgen-section">
              <SectionTitle>📄 Job Offer Analysis</SectionTitle>
              <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 8, padding: 16, marginBottom: 16 }}>
                <p style={{ margin: 0, fontSize: 13, color: "#0369a1" }}>
                  <strong>💡 Tip:</strong> Paste the complete job description here. Our AI will analyze the requirements, extract ATS keywords, and optimize your CV to match this specific position.
                </p>
              </div>
              <Field label="Paste Job Description *">
                <Textarea
                  rows={12}
                  value={form.jobOffer}
                  onChange={(e) => setField("jobOffer", e.target.value)}
                  placeholder="Paste the complete job offer here...

Example:
We are looking for a Senior Full Stack Developer with:
- 5+ years experience with React and Node.js
- Strong knowledge of REST APIs and GraphQL
- Experience with AWS or Azure cloud services
- Team leadership and Agile methodology experience
- Bachelor's degree in Computer Science..."
                />
              </Field>
            </div>
          )}

          <div className="cvgen-actions">
            <button className="cvgen-btn-gen" onClick={generate} disabled={busy}>
              {busy ? "🤖 Optimizing for ATS..." : "🎯 Generate Optimized CV"}
            </button>
            <button className="cvgen-btn-sec" onClick={clearAll}>Clear</button>
            <span className={`cvgen-status ${statusType}`}>
              {statusType === "loading" && <span className="cvgen-spinner" />}
              {statusText}
            </span>
          </div>
        </div>

        {generatedHTML && (
          <div className="cvgen-output">
            <div className="cvgen-output-card">
              <div className="cvgen-output-header">
                <span>🎯 ATS-Optimized CV Preview</span>
                <button className="cvgen-btn-dl" onClick={downloadCV}>⬇ Download HTML</button>
              </div>
              <iframe className="cvgen-iframe" srcDoc={generatedHTML} title="CV Preview" />
            </div>
          </div>
        )}
      </div>
    </>
  );
}