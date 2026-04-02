import { useState, useEffect, useContext } from 'react';
import {
  Clock, FileText, Calendar, User,
  PlayCircle, CheckCircle2, AlertCircle,
  Trophy, Target, BookOpen, ChevronRight
} from 'lucide-react';
import { AuthContext } from '@/context/auth-context';
import { QuizAssignmentContext } from '@/context/quiz-assignment-context';
import { useNavigate } from 'react-router-dom';

// ── THEME ─────────────────────────────────────────────────────────────────────
const T = {
  primary:  "#1E293B",
  accent:   "#EF4444",
  muted:    "#64748B",
  subtle:   "#94A3B8",
  bg:       "#F8FAFC",
  card:     "#FFFFFF",
  border:   "#E2E8F0",
  borderHover: "#CBD5E1",
};

const STATUS = {
  available: { color: "#3B82F6", bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.2)",  label: "Available" },
  completed: { color: "#10B981", bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.2)",  label: "Completed" },
  pending:   { color: "#F59E0B", bg: "rgba(245,158,11,0.08)",  border: "rgba(245,158,11,0.2)", label: "Pending"   },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  .sq-root * { box-sizing: border-box; }
  .sq-root { font-family: 'DM Sans','Segoe UI',sans-serif; }

  /* Filter tab */
  .sq-tab {
    display: flex; align-items: center; gap: 7px;
    padding: 8px 16px; border-radius: 9px;
    border: 1.5px solid ${T.border}; background: transparent;
    font-size: 13px; font-weight: 600; color: ${T.muted};
    cursor: pointer; font-family: 'DM Sans',sans-serif;
    transition: all .18s;
  }
  .sq-tab:hover { border-color: ${T.primary}; color: ${T.primary}; }
  .sq-tab.active { background: ${T.primary}; color: #fff; border-color: ${T.primary}; }

  /* Quiz card */
  .sq-card {
    background: ${T.card}; border: 1px solid ${T.border};
    border-radius: 14px; overflow: hidden;
    transition: all .2s ease; display: flex; flex-direction: column;
  }
  .sq-card:hover { border-color: ${T.borderHover}; box-shadow: 0 8px 28px rgba(30,41,59,0.09); transform: translateY(-2px); }

  /* Action buttons */
  .sq-btn-primary {
    display: flex; align-items: center; justify-content: center; gap: 7px;
    width: 100%; padding: 10px; border-radius: 9px;
    background: ${T.accent}; color: #fff; border: none;
    font-size: 13px; font-weight: 700; cursor: pointer;
    font-family: 'DM Sans',sans-serif; transition: all .18s;
  }
  .sq-btn-primary:hover { background: #DC2626; transform: translateY(-1px); box-shadow: 0 6px 18px rgba(239,68,68,0.25); }

  .sq-btn-outline {
    display: flex; align-items: center; justify-content: center; gap: 7px;
    width: 100%; padding: 10px; border-radius: 9px;
    background: transparent; color: ${T.primary};
    border: 1.5px solid ${T.border};
    font-size: 13px; font-weight: 600; cursor: pointer;
    font-family: 'DM Sans',sans-serif; transition: all .18s;
  }
  .sq-btn-outline:hover { border-color: ${T.primary}; background: rgba(30,41,59,0.04); }

  .sq-btn-disabled {
    display: flex; align-items: center; justify-content: center; gap: 7px;
    width: 100%; padding: 10px; border-radius: 9px;
    background: #F1F5F9; color: ${T.subtle};
    border: 1.5px solid ${T.border};
    font-size: 13px; font-weight: 600;
    font-family: 'DM Sans',sans-serif; cursor: not-allowed;
  }

  /* Stat card */
  .sq-stat {
    background: ${T.card}; border: 1px solid ${T.border};
    border-radius: 12px; padding: 16px; text-align: center;
    transition: all .2s;
  }
  .sq-stat:hover { border-color: ${T.borderHover}; box-shadow: 0 4px 16px rgba(30,41,59,0.07); }

  /* Skeleton shimmer */
  @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
  .sq-skeleton {
    background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
    background-size: 400px 100%; animation: shimmer 1.4s ease infinite;
    border-radius: 8px;
  }

  /* Spinner */
  @keyframes spin { to { transform: rotate(360deg); } }
  .sq-spinner {
    width: 36px; height: 36px; border-radius: 50%;
    border: 3px solid ${T.border}; border-top-color: ${T.primary};
    animation: spin .7s linear infinite; margin: 0 auto 14px;
  }

  /* Fade up */
  @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
  .sq-card { animation: fadeUp .22s ease both; }

  /* Progress bar */
  @keyframes barFill { from { width: 0 } }
`;

function StatusBadge({ status }) {
  const s = STATUS[status] || { color: T.muted, bg: "#F1F5F9", border: T.border, label: "Unknown" };
  const Icon = status === 'completed' ? CheckCircle2 : status === 'available' ? PlayCircle : Clock;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 99,
      background: s.bg, border: `1px solid ${s.border}`,
      fontSize: 11, fontWeight: 700, color: s.color,
    }}>
      <Icon size={11} />
      {s.label}
    </span>
  );
}

function InfoRow({ icon: Icon, text }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: T.muted }}>
      <Icon size={13} color={T.subtle} />
      <span>{text}</span>
    </div>
  );
}

export default function StudentQuizzesPage() {
  const { auth } = useContext(AuthContext);
  const { studentQuizzes, fetchStudentQuizzes, loading } = useContext(QuizAssignmentContext);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const studentName = auth?.user?.userName || auth?.user?.userEmail || "Student";
  const firstName = studentName.includes('@') ? studentName.split('@')[0] : studentName.split(' ')[0];

  useEffect(() => { fetchStudentQuizzes(); }, []);

  const total     = studentQuizzes?.length || 0;
  const completed = studentQuizzes?.filter(q => q.status === 'completed').length || 0;
  const available = studentQuizzes?.filter(q => q.status === 'available').length || 0;
  const pending   = studentQuizzes?.filter(q => q.status === 'pending').length  || 0;
  const progressPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const filtered = (studentQuizzes || []).filter(q =>
    filter === 'all' || q.status === filter
  );

  const TABS = [
    { key: 'all',       label: 'All',       count: total     },
    { key: 'available', label: 'Available', count: available },
    { key: 'completed', label: 'Completed', count: completed },
    { key: 'pending',   label: 'Pending',   count: pending   },
  ];

  const STATS = [
    { label: "Total",     value: total,     color: T.primary,  icon: Target       },
    { label: "Completed", value: completed, color: "#10B981",  icon: CheckCircle2 },
    { label: "Available", value: available, color: "#3B82F6",  icon: PlayCircle   },
    { label: "Pending",   value: pending,   color: "#F59E0B",  icon: Clock        },
  ];

  if (loading) {
    return (
      <div className="sq-root" style={{ minHeight: "100vh", background: T.bg, padding: "32px 24px" }}>
        <style>{CSS}</style>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", padding: "64px 0" }}>
            <div className="sq-spinner" />
            <p style={{ fontSize: 14, color: T.muted, fontWeight: 500 }}>Loading your quizzes…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sq-root" style={{ minHeight: "100vh", background: T.bg }}>
      <style>{CSS}</style>

      {/* ── PAGE HEADER ── */}
      <div style={{ background: T.card, borderBottom: `1px solid ${T.border}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px 24px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: T.accent, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 6 }}>Quizzes</div>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: T.primary, margin: "0 0 6px", letterSpacing: "-0.5px" }}>
                My Quizzes
              </h1>
              <p style={{ fontSize: 14, color: T.muted, margin: 0 }}>
                Test your knowledge, {firstName}! Complete quizzes to track your progress.
              </p>
            </div>
            {/* Progress pill */}
            <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 12, padding: "12px 18px", textAlign: "right", flexShrink: 0 }}>
              <div style={{ fontSize: 11, color: T.subtle, fontWeight: 600, marginBottom: 6 }}>Overall Progress</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 100, height: 6, borderRadius: 99, background: T.border, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${progressPct}%`, background: progressPct === 100 ? "#10B981" : T.accent, borderRadius: 99, animation: "barFill .6s ease" }} />
                </div>
                <span style={{ fontSize: 16, fontWeight: 800, color: T.primary }}>{completed}/{total}</span>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginTop: 20 }}>
            {STATS.map(s => (
              <div key={s.label} className="sq-stat">
                <s.icon size={18} color={s.color} style={{ marginBottom: 6 }} />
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
              className={`sq-tab${filter === tab.key ? " active" : ""}`}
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

        {/* ── QUIZ GRID ── */}
        {filtered.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
            {filtered.map((quiz, i) => (
              <div key={quiz._id} className="sq-card" style={{ animationDelay: `${i * 40}ms` }}>

                {/* Card top accent bar by status */}
                <div style={{ height: 3, background: STATUS[quiz.status]?.color || T.border }} />

                <div style={{ padding: "18px 18px 16px", flex: 1, display: "flex", flexDirection: "column" }}>
                  {/* Title + badge */}
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
                    <h2 style={{ fontSize: 14, fontWeight: 700, color: T.primary, margin: 0, lineHeight: 1.4, flex: 1, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {quiz.title}
                    </h2>
                    <StatusBadge status={quiz.status} />
                  </div>

                  {/* Description */}
                  {quiz.description && (
                    <p style={{ fontSize: 12, color: T.muted, margin: "0 0 14px", lineHeight: 1.6, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {quiz.description}
                    </p>
                  )}

                  {/* Info rows */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
                    <InfoRow icon={Clock}    text={`${quiz.timeLimit || 30} min`} />
                    <InfoRow icon={FileText} text={`${quiz.questions?.length || 0} questions`} />
                    <InfoRow icon={User}     text={quiz.instructorName || "Instructor"} />
                    {quiz.dueDate && (
                      <InfoRow icon={Calendar} text={`Due ${new Date(quiz.dueDate).toLocaleDateString()}`} />
                    )}
                  </div>

                  {/* Score bar for completed */}
                  {quiz.status === 'completed' && quiz.score !== undefined && (
                    <div style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 10, padding: "10px 12px", marginBottom: 14 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: T.muted }}>Your Score</span>
                        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                          <Trophy size={13} color="#F59E0B" />
                          <span style={{ fontSize: 16, fontWeight: 800, color: T.primary }}>{quiz.score}%</span>
                        </div>
                      </div>
                      <div style={{ height: 5, background: T.border, borderRadius: 99, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${quiz.score}%`, borderRadius: 99, background: quiz.score >= 80 ? "#10B981" : quiz.score >= 50 ? "#F59E0B" : T.accent }} />
                      </div>
                    </div>
                  )}

                  {/* Action button — pushed to bottom */}
                  <div style={{ marginTop: "auto" }}>
                    {quiz.status === 'available' && (
                      <button className="sq-btn-primary" onClick={() => navigate(`/quiz/${quiz._id}`)}>
                        <PlayCircle size={14} /> Start Quiz <ChevronRight size={13} />
                      </button>
                    )}
                    {quiz.status === 'completed' && (
                      <button className="sq-btn-outline" onClick={() => navigate(`/quiz/${quiz._id}/results`)}>
                        <CheckCircle2 size={14} /> View Results
                      </button>
                    )}
                    {quiz.status === 'pending' && (
                      <div className="sq-btn-disabled">
                        <AlertCircle size={14} /> Review Pending
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ── EMPTY STATE ── */
          <div style={{ textAlign: "center", padding: "64px 24px", background: T.card, border: `1px solid ${T.border}`, borderRadius: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(30,41,59,0.06)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <BookOpen size={24} color={T.muted} />
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: T.primary, margin: "0 0 8px" }}>
              {filter === 'all' ? 'No quizzes yet' : `No ${filter} quizzes`}
            </h3>
            <p style={{ fontSize: 14, color: T.muted, margin: "0 0 20px" }}>
              {filter === 'all'
                ? "Your instructor hasn't added any quizzes yet. Check back soon!"
                : `You don't have any ${filter} quizzes right now.`}
            </p>
            {filter !== 'all' && (
              <button className="sq-btn-outline" style={{ width: "auto", padding: "9px 20px" }} onClick={() => setFilter('all')}>
                View all quizzes
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}