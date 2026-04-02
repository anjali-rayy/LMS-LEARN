import { useState, useEffect, useContext } from 'react';
import {
  Clock, ClipboardList, Calendar, User, FileText,
  CheckCircle2, AlertCircle, Upload, Download,
  BookOpen, Target, ChevronRight
} from 'lucide-react';
import { AuthContext } from '@/context/auth-context';
import { QuizAssignmentContext } from '@/context/quiz-assignment-context';
import { useNavigate } from 'react-router-dom';

// ── THEME ─────────────────────────────────────────────────────────────────────
const T = {
  primary:     "#1E293B",
  accent:      "#EF4444",
  accentHover: "#DC2626",
  muted:       "#64748B",
  subtle:      "#94A3B8",
  bg:          "#F8FAFC",
  card:        "#FFFFFF",
  border:      "#E2E8F0",
  borderHover: "#CBD5E1",
};

const STATUS = {
  available: { color: "#3B82F6", bg: "rgba(59,130,246,0.08)",  border: "rgba(59,130,246,0.2)",  label: "Available"  },
  submitted: { color: "#8B5CF6", bg: "rgba(139,92,246,0.08)",  border: "rgba(139,92,246,0.2)",  label: "Submitted"  },
  graded:    { color: "#10B981", bg: "rgba(16,185,129,0.08)",   border: "rgba(16,185,129,0.2)",  label: "Graded"     },
  overdue:   { color: "#EF4444", bg: "rgba(239,68,68,0.08)",    border: "rgba(239,68,68,0.2)",   label: "Overdue"    },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  .sa-root * { box-sizing: border-box; }
  .sa-root { font-family: 'DM Sans','Segoe UI',sans-serif; }

  /* Filter tab */
  .sa-tab {
    display: flex; align-items: center; gap: 7px;
    padding: 8px 16px; border-radius: 9px;
    border: 1.5px solid ${T.border}; background: transparent;
    font-size: 13px; font-weight: 600; color: ${T.muted};
    cursor: pointer; font-family: 'DM Sans',sans-serif;
    transition: all .18s;
  }
  .sa-tab:hover { border-color: ${T.primary}; color: ${T.primary}; }
  .sa-tab.active { background: ${T.primary}; color: #fff; border-color: ${T.primary}; }
  .sa-tab.overdue-tab.active { background: ${T.accent}; border-color: ${T.accent}; }

  /* Assignment card */
  .sa-card {
    background: ${T.card}; border: 1px solid ${T.border};
    border-radius: 14px; overflow: hidden;
    transition: all .2s ease; display: flex; flex-direction: column;
  }
  .sa-card:hover { border-color: ${T.borderHover}; box-shadow: 0 8px 28px rgba(30,41,59,0.09); transform: translateY(-2px); }

  /* Buttons */
  .sa-btn-primary {
    display: flex; align-items: center; justify-content: center; gap: 7px;
    width: 100%; padding: 10px; border-radius: 9px;
    background: ${T.accent}; color: #fff; border: none;
    font-size: 13px; font-weight: 700; cursor: pointer;
    font-family: 'DM Sans',sans-serif; transition: all .18s;
  }
  .sa-btn-primary:hover { background: ${T.accentHover}; transform: translateY(-1px); box-shadow: 0 6px 18px rgba(239,68,68,0.25); }
  .sa-btn-primary.overdue { background: ${T.accent}; }

  .sa-btn-outline {
    display: flex; align-items: center; justify-content: center; gap: 7px;
    width: 100%; padding: 10px; border-radius: 9px;
    background: transparent; color: ${T.primary};
    border: 1.5px solid ${T.border};
    font-size: 13px; font-weight: 600; cursor: pointer;
    font-family: 'DM Sans',sans-serif; transition: all .18s;
  }
  .sa-btn-outline:hover { border-color: ${T.primary}; background: rgba(30,41,59,0.04); }

  .sa-btn-ghost {
    display: flex; align-items: center; justify-content: center; gap: 6px;
    width: 100%; padding: 8px; border-radius: 8px;
    background: transparent; color: ${T.muted};
    border: 1px solid ${T.border};
    font-size: 12px; font-weight: 500; cursor: pointer;
    font-family: 'DM Sans',sans-serif; transition: all .15s;
  }
  .sa-btn-ghost:hover { background: rgba(30,41,59,0.04); color: ${T.primary}; }

  /* Stat card */
  .sa-stat {
    background: ${T.card}; border: 1px solid ${T.border};
    border-radius: 12px; padding: 14px; text-align: center;
    transition: all .2s;
  }
  .sa-stat:hover { border-color: ${T.borderHover}; box-shadow: 0 4px 16px rgba(30,41,59,0.07); }

  /* Shimmer skeleton */
  @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
  .sa-skeleton {
    background: linear-gradient(90deg,#F1F5F9 25%,#E2E8F0 50%,#F1F5F9 75%);
    background-size: 400px 100%; animation: shimmer 1.4s ease infinite;
    border-radius: 8px;
  }

  /* Spinner */
  @keyframes spin { to { transform: rotate(360deg); } }
  .sa-spinner {
    width: 36px; height: 36px; border-radius: 50%;
    border: 3px solid ${T.border}; border-top-color: ${T.primary};
    animation: spin .7s linear infinite; margin: 0 auto 14px;
  }

  /* Fade up */
  @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
  .sa-card { animation: fadeUp .22s ease both; }

  /* Progress bar */
  @keyframes barFill { from { width: 0 } }
`;

function StatusBadge({ status }) {
  const s = STATUS[status] || { color: T.muted, bg: "#F1F5F9", border: T.border, label: "Unknown" };
  const Icon = status === 'graded' ? CheckCircle2 : status === 'submitted' ? Upload : status === 'overdue' ? AlertCircle : FileText;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 99,
      background: s.bg, border: `1px solid ${s.border}`,
      fontSize: 11, fontWeight: 700, color: s.color, flexShrink: 0,
    }}>
      <Icon size={11} />
      {s.label}
    </span>
  );
}

function InfoRow({ icon: Icon, text, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: color || T.muted }}>
      <Icon size={13} color={color || T.subtle} />
      <span>{text}</span>
    </div>
  );
}

const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date();

export default function StudentAssignmentsPage() {
  const { auth } = useContext(AuthContext);
  const { studentAssignments, fetchStudentAssignments, loading } = useContext(QuizAssignmentContext);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const studentName = auth?.user?.userName || auth?.user?.userEmail || "Student";
  const firstName = studentName.includes('@') ? studentName.split('@')[0] : studentName.split(' ')[0];

  useEffect(() => { fetchStudentAssignments(); }, []);

  const total     = studentAssignments?.length || 0;
  const submitted = studentAssignments?.filter(a => a.status === 'submitted').length || 0;
  const graded    = studentAssignments?.filter(a => a.status === 'graded').length    || 0;
  const available = studentAssignments?.filter(a => a.status === 'available').length || 0;
  const overdue   = studentAssignments?.filter(a => a.status === 'overdue').length   || 0;
  const done      = submitted + graded;
  const progressPct = total > 0 ? Math.round((done / total) * 100) : 0;

  const filtered = (studentAssignments || []).filter(a =>
    filter === 'all' || a.status === filter
  );

  const TABS = [
    { key: 'all',       label: 'All',       count: total     },
    { key: 'available', label: 'Available', count: available },
    { key: 'submitted', label: 'Submitted', count: submitted },
    { key: 'graded',    label: 'Graded',    count: graded    },
    { key: 'overdue',   label: 'Overdue',   count: overdue   },
  ];

  const STATS = [
    { label: "Total",     value: total,     color: T.primary,  icon: Target       },
    { label: "Available", value: available, color: "#3B82F6",  icon: FileText     },
    { label: "Submitted", value: submitted, color: "#8B5CF6",  icon: Upload       },
    { label: "Graded",    value: graded,    color: "#10B981",  icon: CheckCircle2 },
    { label: "Overdue",   value: overdue,   color: T.accent,   icon: AlertCircle  },
  ];

  if (loading) {
    return (
      <div className="sa-root" style={{ minHeight: "100vh", background: T.bg, padding: "32px 24px" }}>
        <style>{CSS}</style>
        <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center", padding: "64px 0" }}>
          <div className="sa-spinner" />
          <p style={{ fontSize: 14, color: T.muted, fontWeight: 500 }}>Loading your assignments…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sa-root" style={{ minHeight: "100vh", background: T.bg }}>
      <style>{CSS}</style>

      {/* ── PAGE HEADER ── */}
      <div style={{ background: T.card, borderBottom: `1px solid ${T.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px 24px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: T.accent, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 6 }}>Assignments</div>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: T.primary, margin: "0 0 6px", letterSpacing: "-0.5px" }}>
                My Assignments
              </h1>
              <p style={{ fontSize: 14, color: T.muted, margin: 0 }}>
                Complete your assignments, {firstName}! Submit your work and track your progress.
              </p>
            </div>

            {/* Progress pill */}
            <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 12, padding: "12px 18px", textAlign: "right", flexShrink: 0 }}>
              <div style={{ fontSize: 11, color: T.subtle, fontWeight: 600, marginBottom: 6 }}>Completion Rate</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 100, height: 6, borderRadius: 99, background: T.border, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${progressPct}%`, background: progressPct === 100 ? "#10B981" : T.accent, borderRadius: 99, animation: "barFill .6s ease" }} />
                </div>
                <span style={{ fontSize: 16, fontWeight: 800, color: T.primary }}>{done}/{total}</span>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10, marginTop: 20 }}>
            {STATS.map(s => (
              <div key={s.label} className="sa-stat">
                <s.icon size={17} color={s.color} style={{ marginBottom: 6 }} />
                <div style={{ fontSize: 22, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: T.muted, marginTop: 4, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }}>

        {/* ── FILTER TABS ── */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
          {TABS.map(tab => (
            <button
              key={tab.key}
              className={`sa-tab${filter === tab.key ? " active" : ""}${tab.key === "overdue" ? " overdue-tab" : ""}`}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
              {tab.count > 0 && (
                <span style={{
                  fontSize: 11, fontWeight: 800, padding: "1px 7px", borderRadius: 99,
                  background: filter === tab.key ? "rgba(255,255,255,0.2)" : "rgba(30,41,59,0.07)",
                  color: filter === tab.key ? "#fff" : T.muted,
                }}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── ASSIGNMENT GRID ── */}
        {filtered.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
            {filtered.map((assignment, i) => {
              const overdueFlag = isOverdue(assignment.dueDate) && assignment.status === 'available';
              return (
                <div key={assignment._id} className="sa-card" style={{ animationDelay: `${i * 40}ms` }}>

                  {/* Status accent bar */}
                  <div style={{ height: 3, background: STATUS[assignment.status]?.color || T.border }} />

                  <div style={{ padding: "18px 18px 16px", flex: 1, display: "flex", flexDirection: "column" }}>

                    {/* Title + badge */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
                      <h2 style={{ fontSize: 14, fontWeight: 700, color: T.primary, margin: 0, lineHeight: 1.4, flex: 1, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                        {assignment.title}
                      </h2>
                      <StatusBadge status={assignment.status} />
                    </div>

                    {/* Description */}
                    {assignment.description && (
                      <p style={{ fontSize: 12, color: T.muted, margin: "0 0 14px", lineHeight: 1.6, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                        {assignment.description}
                      </p>
                    )}

                    {/* Info rows */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
                      <InfoRow icon={User} text={assignment.instructorName || "Instructor"} />
                      {assignment.maxPoints && (
                        <InfoRow icon={Target} text={`${assignment.maxPoints} points`} />
                      )}
                      {assignment.dueDate && (
                        <InfoRow
                          icon={Calendar}
                          text={`Due ${new Date(assignment.dueDate).toLocaleDateString()}${overdueFlag ? " · Overdue" : ""}`}
                          color={overdueFlag ? T.accent : undefined}
                        />
                      )}
                    </div>

                    {/* Score block for graded */}
                    {assignment.status === 'graded' && assignment.score !== undefined && (
                      <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 10, padding: "10px 12px", marginBottom: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: T.muted }}>Score</span>
                          <span style={{
                            fontSize: 16, fontWeight: 800,
                            color: assignment.score >= 80 ? "#10B981" : assignment.score >= 60 ? "#F59E0B" : T.accent
                          }}>
                            {assignment.score}/{assignment.maxPoints || 100}
                          </span>
                        </div>
                        <div style={{ height: 5, background: T.border, borderRadius: 99, overflow: "hidden" }}>
                          <div style={{
                            height: "100%", borderRadius: 99,
                            width: `${Math.round((assignment.score / (assignment.maxPoints || 100)) * 100)}%`,
                            background: assignment.score >= 80 ? "#10B981" : assignment.score >= 60 ? "#F59E0B" : T.accent,
                          }} />
                        </div>
                        {assignment.feedback && (
                          <p style={{ fontSize: 11, color: T.muted, margin: "8px 0 0", lineHeight: 1.5, borderTop: `1px solid ${T.border}`, paddingTop: 8 }}>
                            <span style={{ fontWeight: 700, color: T.primary }}>Feedback: </span>{assignment.feedback}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Submitted info */}
                    {assignment.status === 'submitted' && (
                      <div style={{ background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.18)", borderRadius: 10, padding: "9px 12px", marginBottom: 12, display: "flex", alignItems: "center", gap: 7 }}>
                        <Upload size={13} color="#8B5CF6" />
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#8B5CF6" }}>
                          Submitted {new Date(assignment.submittedAt || Date.now()).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {/* Action buttons — pushed to bottom */}
                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 7 }}>
                      {assignment.status === 'available' && (
                        <button
                          className={`sa-btn-primary${overdueFlag ? " overdue" : ""}`}
                          onClick={() => navigate(`/assignment/${assignment._id}`)}
                        >
                          <FileText size={14} />
                          {overdueFlag ? "Submit (Overdue)" : "Start Assignment"}
                          <ChevronRight size={13} />
                        </button>
                      )}
                      {(assignment.status === 'submitted' || assignment.status === 'graded') && (
                        <button className="sa-btn-outline" onClick={() => navigate(`/assignment/${assignment._id}/submission`)}>
                          <CheckCircle2 size={14} /> View Submission
                        </button>
                      )}
                      {assignment.attachments?.length > 0 && (
                        <button className="sa-btn-ghost" onClick={() => {}}>
                          <Download size={13} />
                          Download Materials ({assignment.attachments.length})
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── EMPTY STATE ── */
          <div style={{ textAlign: "center", padding: "64px 24px", background: T.card, border: `1px solid ${T.border}`, borderRadius: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(30,41,59,0.06)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <BookOpen size={24} color={T.muted} />
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: T.primary, margin: "0 0 8px" }}>
              {filter === 'all' ? 'No assignments yet' : `No ${filter} assignments`}
            </h3>
            <p style={{ fontSize: 14, color: T.muted, margin: "0 0 20px" }}>
              {filter === 'all'
                ? "Your instructor hasn't added any assignments yet. Check back soon!"
                : `You don't have any ${filter} assignments right now.`}
            </p>
            {filter !== 'all' && (
              <button className="sa-btn-outline" style={{ width: "auto", padding: "9px 20px" }} onClick={() => setFilter('all')}>
                View all assignments
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}