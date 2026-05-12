// src/pages/AIAssistantPage.jsx
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import {
  Bot, Send, UploadCloud, Sparkles, Loader2, X, ChevronRight,
  Zap, MessageSquare, FileSearch, Brain, ArrowRight, Clock,
  CheckCircle2, AlertCircle, RotateCcw, User,
} from "lucide-react";

// ─── constants ────────────────────────────────────────────────────────────────
const WELCOME = {
  id: "welcome",
  role: "assistant",
  type: "text",
  content:
    "Hello! I'm TalentMatch AI 👋\n\nI can help you with:\n• **FAQ** — answer questions about the platform\n• **Job Matching** — describe your skills and I'll find matching jobs\n• **CV Analysis** — upload your CV and get instant job matches\n\nWhat would you like to do?",
};

const SUGGESTED = [
  "What jobs match a React developer?",
  "How does job matching work?",
  "I know Python, Docker and FastAPI",
  "What is TalentMatch?",
];

// ─── helpers ──────────────────────────────────────────────────────────────────
function parseMarkdown(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>
  );
}

function ScoreBadge({ score }) {
  const color =
    score >= 70 ? "#22c55e" : score >= 40 ? "#f59e0b" : "#ef4444";
  return (
    <div
      className="flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg border-2"
      style={{ borderColor: color, color }}
    >
      {score}%
    </div>
  );
}

function JobCard({ job }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl border border-border bg-background hover:border-primary/40 hover:shadow-sm transition-all">
      <ScoreBadge score={job.score} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{job.title}</p>
        <p className="text-xs text-muted-foreground">{job.company} · {job.location} · {job.contract}</p>
        {job.matched_skills?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {job.matched_skills.slice(0, 5).map((s) => (
              <span key={s} className="text-[10px] bg-primary/10 text-primary rounded-full px-2 py-0.5">{s}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MessageBubble({ msg }) {
  const isUser = msg.role === "user";

  if (msg.type === "jobs") {
    return (
      <div className="flex gap-3 justify-start">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 mt-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 max-w-xl space-y-2">
          {msg.skillsFound?.length > 0 && (
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs rounded-full px-3 py-1.5">
              <Zap className="w-3 h-3" />
              Skills detected: <strong>{msg.skillsFound.join(", ")}</strong>
            </div>
          )}
          <p className="text-xs text-muted-foreground font-medium mb-1">🎯 Top matching jobs:</p>
          <div className="space-y-2">
            {msg.jobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 mt-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div
        className={`max-w-lg rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-none"
            : "bg-muted rounded-tl-none"
        }`}
      >
        {parseMarkdown(msg.content)}
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-1">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function AIAssistantPage() {
  const { user } = useAuth();
  const [tab, setTab]               = useState("chat");
  const [messages, setMessages]     = useState([WELCOME]);
  const [input, setInput]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [cvFile, setCvFile]         = useState(null);
  const [cvLoading, setCvLoading]   = useState(false);
  const [skillsText, setSkillsText] = useState("");
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [history, setHistory]       = useState([]);
  const bottomRef = useRef(null);
  const fileRef   = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // fetch chat history if logged in
  useEffect(() => {
    if (user) {
      api.GetChatbotLogs?.()
        .then((r) => setHistory(r.data?.slice(0, 8) ?? []))
        .catch(() => {});
    }
  }, [user]);

  const addMsg = (msg) =>
    setMessages((prev) => [...prev, { id: Date.now() + Math.random(), ...msg }]);

  const handleResult = (data) => {
    if ((data.type === "matching" || data.jobs?.length > 0) && data.jobs?.length > 0) {
      addMsg({ role: "assistant", type: "jobs", jobs: data.jobs, skillsFound: data.skills_found });
    } else {
      addMsg({
        role: "assistant",
        type: "text",
        content: data.answer || (data.type === "matching"
          ? "No matching jobs found. Try listing more technical skills like Python, React, or Docker."
          : "I don't have an answer for that."),
      });
    }
  };

  // ── Chat ────────────────────────────────────────────────────────────────────
  const sendMessage = async (text = input) => {
    const q = text.trim();
    if (!q || loading) return;
    setInput("");
    addMsg({ role: "user", type: "text", content: q });
    setLoading(true);
    try {
      const res = await api.ChatbotAsk(q);
      handleResult(res.data);
    } catch {
      addMsg({ role: "assistant", type: "text", content: "⚠️ Could not reach the server. Make sure the backend is running." });
    } finally {
      setLoading(false);
    }
  };

  // ── CV ──────────────────────────────────────────────────────────────────────
  const sendCV = async () => {
    if (!cvFile || cvLoading) return;
    setCvLoading(true);
    setTab("chat");
    addMsg({ role: "user", type: "text", content: `📄 Analysing CV: **${cvFile.name}**` });
    try {
      const form = new FormData();
      form.append("cv_file", cvFile);
      const res = await api.ChatbotMatchCv(form);
      handleResult(res.data);
    } catch {
      addMsg({ role: "assistant", type: "text", content: "⚠️ Failed to analyse the CV." });
    } finally {
      setCvLoading(false);
      setCvFile(null);
    }
  };

  // ── Skills ──────────────────────────────────────────────────────────────────
  const sendSkills = async () => {
    if (!skillsText.trim() || skillsLoading) return;
    setSkillsLoading(true);
    setTab("chat");
    addMsg({ role: "user", type: "text", content: `🛠 Skills: **${skillsText}**` });
    try {
      const res = await api.ChatbotMatchSkills(skillsText);
      handleResult(res.data);
    } catch {
      addMsg({ role: "assistant", type: "text", content: "⚠️ Could not match skills." });
    } finally {
      setSkillsLoading(false);
      setSkillsText("");
    }
  };

  const clearChat = () => setMessages([WELCOME]);

  const tabs = [
    { id: "chat",   label: "Chat",        icon: MessageSquare },
    { id: "cv",     label: "Upload CV",   icon: FileSearch },
    { id: "skills", label: "Match Skills",icon: Brain },
    { id: "history",label: "History",     icon: Clock, authOnly: true },
  ];

  return (
    <div className="min-h-screen bg-background pt-16">
      {/* ── Hero header ─────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg flex-shrink-0">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <div className="text-center md:text-left">
            <div className="flex items-center gap-2 justify-center md:justify-start mb-1">
              <h1 className="text-2xl font-bold">TalentMatch AI Assistant</h1>
              <span className="text-xs bg-primary/15 text-primary font-semibold px-2 py-0.5 rounded-full">Beta</span>
            </div>
            <p className="text-muted-foreground text-sm max-w-xl">
              Ask questions about the platform, describe your skills, or upload your CV
              — the AI will find the best matching jobs for you instantly.
            </p>
          </div>
          <div className="md:ml-auto flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-muted-foreground">AI Online</span>
          </div>
        </div>
      </div>

      {/* ── Main layout ─────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">

        {/* ── Left sidebar ──────────────────────────────────────────────────── */}
        <aside className="lg:w-56 flex-shrink-0 space-y-4">
          {/* Tab nav */}
          <nav className="bg-card border border-border rounded-2xl overflow-hidden">
            {tabs.filter((t) => !t.authOnly || user).map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors text-left border-b border-border last:border-0 ${
                  tab === t.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <t.icon className="w-4 h-4 flex-shrink-0" />
                {t.label}
                {tab === t.id && <ChevronRight className="w-3 h-3 ml-auto" />}
              </button>
            ))}
          </nav>

          {/* Suggested questions */}
          <div className="bg-card border border-border rounded-2xl p-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Try asking
            </p>
            {SUGGESTED.map((s) => (
              <button
                key={s}
                onClick={() => { setTab("chat"); sendMessage(s); }}
                className="w-full text-left text-xs text-foreground hover:text-primary hover:bg-primary/5 rounded-lg px-2 py-1.5 transition-colors flex items-start gap-2"
              >
                <Sparkles className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />
                {s}
              </button>
            ))}
          </div>

          {/* Clear chat */}
          {messages.length > 1 && (
            <button
              onClick={clearChat}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Clear conversation
            </button>
          )}
        </aside>

        {/* ── Main panel ────────────────────────────────────────────────────── */}
        <main className="flex-1 min-w-0">

          {/* ── CHAT TAB ──────────────────────────────────────────────────── */}
          {tab === "chat" && (
            <div className="bg-card border border-border rounded-2xl flex flex-col overflow-hidden" style={{ height: "68vh" }}>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)}
                {loading && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-muted rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-border bg-background/50">
                <div className="flex gap-2 items-end">
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Ask about jobs, skills, or the platform… (Enter to send)"
                    disabled={loading}
                    className="flex-1 resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50 transition-all"
                    style={{ minHeight: "42px", maxHeight: "120px" }}
                  />
                  <button
                    onClick={() => sendMessage()}
                    disabled={loading || !input.trim()}
                    className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 disabled:opacity-40 transition-all flex-shrink-0"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-muted-foreground mt-2 text-center">
                  Shift + Enter for new line · Enter to send
                </p>
              </div>
            </div>
          )}

          {/* ── CV TAB ────────────────────────────────────────────────────── */}
          {tab === "cv" && (
            <div className="bg-card border border-border rounded-2xl p-8 space-y-6">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <FileSearch className="w-5 h-5 text-primary" />
                  CV Job Matching
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Upload your CV as a <strong>.txt</strong> or <strong>.pdf</strong> file and the AI will extract your skills and find matching jobs instantly.
                </p>
              </div>

              {/* Drop zone */}
              <div
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                  cvFile
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-primary/3"
                }`}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept=".txt,.pdf"
                  className="hidden"
                  onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                />
                {cvFile ? (
                  <div className="space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-primary mx-auto" />
                    <p className="font-semibold text-primary">{cvFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(cvFile.size / 1024).toFixed(1)} KB · Click to change
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <UploadCloud className="w-12 h-12 text-muted-foreground mx-auto" />
                    <div>
                      <p className="font-semibold">Drop your CV here</p>
                      <p className="text-sm text-muted-foreground">or click to browse</p>
                    </div>
                    <p className="text-xs text-muted-foreground">.txt or .pdf · Max 5 MB</p>
                  </div>
                )}
              </div>

              {/* Tips */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { icon: CheckCircle2, text: "Plain text CVs give the best results" },
                  { icon: Zap,          text: "Skills are auto-extracted from your CV" },
                  { icon: ArrowRight,   text: "Top 5 matching jobs are returned" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl p-3">
                    <Icon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    {text}
                  </div>
                ))}
              </div>

              <button
                onClick={sendCV}
                disabled={!cvFile || cvLoading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40 transition-all"
              >
                {cvLoading
                  ? <><Loader2 className="w-5 h-5 animate-spin" />Analysing CV…</>
                  : <><Sparkles className="w-5 h-5" />Match Jobs from CV</>
                }
              </button>
            </div>
          )}

          {/* ── SKILLS TAB ────────────────────────────────────────────────── */}
          {tab === "skills" && (
            <div className="bg-card border border-border rounded-2xl p-8 space-y-6">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  Skills-Based Matching
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Type your skills separated by commas or spaces. The AI will score and rank jobs by compatibility.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Your skills</label>
                <textarea
                  rows={4}
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="e.g. Python, React, Docker, PostgreSQL, REST API, Git…"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  {skillsText.split(/[\s,]+/).filter(Boolean).length} skills entered
                </p>
              </div>

              {/* Example chips */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Popular skills</p>
                <div className="flex flex-wrap gap-2">
                  {["Python","React","Node.js","Docker","PostgreSQL","TypeScript","FastAPI","AWS","Machine Learning","NestJS","Git","Linux"].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSkillsText((p) => p ? `${p}, ${s}` : s)}
                      className="text-xs bg-muted hover:bg-primary/10 hover:text-primary rounded-full px-3 py-1 transition-colors"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={sendSkills}
                disabled={!skillsText.trim() || skillsLoading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40 transition-all"
              >
                {skillsLoading
                  ? <><Loader2 className="w-5 h-5 animate-spin" />Matching…</>
                  : <><Zap className="w-5 h-5" />Find Matching Jobs</>
                }
              </button>
            </div>
          )}

          {/* ── HISTORY TAB ───────────────────────────────────────────────── */}
          {tab === "history" && user && (
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Recent Conversations
              </h2>
              {history.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No conversations yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((log) => (
                    <div key={log.id} className="p-4 rounded-xl border border-border hover:border-primary/30 transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{log.question}</p>
                          {log.answer && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{log.answer}</p>
                          )}
                          {log.jobs?.length > 0 && (
                            <p className="text-xs text-primary mt-1">{log.jobs.length} jobs matched</p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            log.type === "matching"
                              ? "bg-green-100 text-green-700"
                              : "bg-blue-100 text-blue-700"
                          }`}>
                            {log.type}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(log.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => { setTab("chat"); sendMessage(log.question); }}
                        className="mt-2 text-[11px] text-primary hover:underline flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" /> Ask again
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}