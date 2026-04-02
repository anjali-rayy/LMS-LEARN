import { QuizAssignmentContext } from "@/context/quiz-assignment-context";
import { AuthContext } from "@/context/auth-context";
import {
  Edit, Trash2, Plus, Clock, Users, Award,
  FileText, AlertTriangle, Eye,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function InstructorQuizzes() {
  const navigate = useNavigate();
  const {
    instructorQuizList,
    fetchInstructorQuizzes,
    deleteQuiz,
    loading,
  } = useContext(QuizAssignmentContext);
  const { auth } = useContext(AuthContext);

  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => { fetchInstructorQuizzes(); }, []);

  const handleCreateQuiz = () => navigate("/instructor/quizzes/add");

  const handleDeleteQuiz = async (quizId, quizTitle) => {
    if (!confirm(`Are you sure you want to delete "${quizTitle}"? This cannot be undone.`)) return;
    try {
      setDeleteLoading(quizId);
      const response = await deleteQuiz(quizId);
      if (response.success) alert("Quiz deleted successfully!");
      else alert("Failed to delete quiz. Please try again.");
    } catch (error) {
      console.error("Delete quiz error:", error);
      alert("Error deleting quiz. Please try again.");
    } finally {
      setDeleteLoading(null);
    }
  };

  const getQuizStats = () => {
    const totalQuizzes = instructorQuizList.length;
    const totalSubmissions = instructorQuizList.reduce(
      (acc, q) => acc + (q.submissions?.length || 0), 0
    );
    const averageScore = totalQuizzes > 0
      ? instructorQuizList.reduce((acc, q) => {
          const avg = q.submissions?.length > 0
            ? q.submissions.reduce((s, sub) => s + (sub.score || 0), 0) / q.submissions.length
            : 0;
          return acc + avg;
        }, 0) / totalQuizzes
      : 0;
    return { totalQuizzes, totalSubmissions, averageScore: Math.round(averageScore) };
  };

  const stats = getQuizStats();

  const STAT_CARDS = [
    { Icon: FileText, label: "Total Quizzes",      value: stats.totalQuizzes,      sub: "Active quiz assessments", color: "#1E293B" },
    { Icon: Users,    label: "Total Submissions",   value: stats.totalSubmissions,  sub: "Student attempts",        color: "#16A34A" },
    { Icon: Award,    label: "Average Score",       value: `${stats.averageScore}%`,sub: "Across all quizzes",      color: "#7C3AED" },
  ];

  const TIPS = [
    { title: "Question Types",   body: "Use multiple choice for quick assessment, essays for detailed evaluation" },
    { title: "Time Management",  body: "Set appropriate time limits based on question complexity" },
    { title: "Randomization",    body: "Enable question randomization to prevent cheating" },
    { title: "Feedback",         body: "Provide explanations for correct answers to enhance learning" },
  ];

  const TH_COLS = ["Quiz Title", "Course", "Questions", "Time Limit", "Total Marks", "Submissions", "Status", "Actions"];

  if (loading) {
    return (
      <div style={$.loadWrap}>
        <style>{CSS}</style>
        <div style={$.spinner} className="iq-spin" />
        <span style={{ color: "#64748B", fontSize: 14, fontFamily: "'DM Sans',sans-serif" }}>
          Loading quizzes…
        </span>
      </div>
    );
  }

  return (
    <>
      <style>{CSS}</style>
      <div style={$.page}>

        {/* ── PAGE HEADER ── */}
        <div style={$.pageHeader}>
          <div>
            <h2 style={$.pageTitle}>Quiz Management</h2>
            <p style={$.pageSub}>Create and manage quizzes for your courses</p>
          </div>
          <button style={$.createBtn} className="iq-create-btn" onClick={handleCreateQuiz}>
            <Plus size={15} strokeWidth={2.5} />
            Create Quiz
          </button>
        </div>

        {/* ── STAT CARDS ── */}
        <div style={$.statsGrid}>
          {STAT_CARDS.map(({ Icon, label, value, sub, color }) => (
            <div key={label} style={$.statCard} className="iq-card">
              <div style={$.statRow}>
                <span style={$.statLabel}>{label}</span>
                <div style={{ ...$.statIconWrap, background: color + "12" }}>
                  <Icon size={15} color={color} />
                </div>
              </div>
              <div style={{ ...$.statValue, color }}>{value}</div>
              <div style={$.statSub}>{sub}</div>
            </div>
          ))}
        </div>

        {/* ── QUIZZES TABLE ── */}
        <div style={$.card} className="iq-card">
          <div style={$.cardHeader}>
            <div style={$.cardTitleWrap}>
              <FileText size={16} color="#1E293B" />
              <span style={$.cardTitle}>Your Quizzes</span>
            </div>
          </div>
          <div style={$.cardBody}>
            {instructorQuizList?.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table style={$.table}>
                  <thead>
                    <tr>
                      {TH_COLS.map((col, i) => (
                        <th key={col} style={{
                          ...$.th,
                          textAlign: i >= 2 && i <= 6 ? "center" : i === 7 ? "right" : "left"
                        }}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {instructorQuizList.map((quiz) => (
                      <tr key={quiz._id} style={$.tr} className="iq-tr">
                        <td style={$.td}>
                          <div style={$.tdTitle}>{quiz.title}</div>
                          <div style={$.tdSub}>{quiz.description}</div>
                        </td>
                        <td style={$.td}>
                          <div style={{ ...$.tdTitle, fontSize: 13 }}>{quiz.courseTitle}</div>
                          <div style={$.tdSub}>{quiz.courseCategory}</div>
                        </td>
                        <td style={{ ...$.td, textAlign: "center" }}>
                          <span style={$.qBadge}>{quiz.questions?.length || 0}</span>
                        </td>
                        <td style={{ ...$.td, textAlign: "center" }}>
                          <div style={$.timeWrap}>
                            <Clock size={13} color="#94A3B8" />
                            <span style={{ fontSize: 13, fontWeight: 600, color: "#1E293B" }}>
                              {quiz.timeLimit}m
                            </span>
                          </div>
                        </td>
                        <td style={{ ...$.td, textAlign: "center", fontWeight: 700, color: "#1E293B" }}>
                          {quiz.totalMarks}
                        </td>
                        <td style={{ ...$.td, textAlign: "center" }}>
                          <span style={$.submBadge}>{quiz.submissions?.length || 0}</span>
                        </td>
                        <td style={{ ...$.td, textAlign: "center" }}>
                          <span style={{
                            ...$.statusBadge,
                            background: quiz.isActive ? "rgba(34,197,94,0.09)" : "rgba(100,116,139,0.09)",
                            color:      quiz.isActive ? "#16A34A" : "#64748B",
                          }}>
                            {quiz.isActive ? "Active" : "Draft"}
                          </span>
                        </td>
                        <td style={{ ...$.td, textAlign: "right" }}>
                          <div style={$.actionWrap}>
                            <button style={$.actionBtn} className="iq-view-btn"
                              onClick={() => {}} title="View Details">
                              <Eye size={14} />
                            </button>
                            <button style={$.actionBtn} className="iq-edit-btn"
                              onClick={() => {}} title="Edit Quiz">
                              <Edit size={14} />
                            </button>
                            <button
                              style={{ ...$.actionBtn, ...$.deleteBtnColor,
                                opacity: deleteLoading === quiz._id ? 0.6 : 1 }}
                              className="iq-delete-btn"
                              onClick={() => handleDeleteQuiz(quiz._id, quiz.title)}
                              disabled={deleteLoading === quiz._id}
                              title="Delete Quiz"
                            >
                              {deleteLoading === quiz._id
                                ? <div style={$.miniSpinner} className="iq-spin" />
                                : <Trash2 size={14} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={$.emptyState}>
                <div style={$.emptyIconWrap}><FileText size={32} color="#94A3B8" /></div>
                <h3 style={$.emptyTitle}>No Quizzes Created</h3>
                <p style={$.emptySub}>Get started by creating your first quiz for students</p>
                <button style={$.createBtn} className="iq-create-btn" onClick={handleCreateQuiz}>
                  <Plus size={15} strokeWidth={2.5} />
                  Create Your First Quiz
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── TIPS CARD ── */}
        <div style={{ ...$.card, background: "rgba(30,41,59,0.02)" }} className="iq-card">
          <div style={$.cardHeader}>
            <div style={$.cardTitleWrap}>
              <AlertTriangle size={16} color="#B45309" />
              <span style={$.cardTitle}>Quiz Management Tips</span>
            </div>
          </div>
          <div style={{ ...$.cardBody, paddingTop: 4 }}>
            <div style={$.tipsGrid}>
              {TIPS.map(({ title, body }) => (
                <div key={title} style={$.tipItem}>
                  <div style={$.tipDot} />
                  <div style={{ fontSize: 13, color: "#334155", lineHeight: 1.55 }}>
                    <strong style={{ color: "#1E293B" }}>{title}:</strong> {body}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </>
  );
}

export default InstructorQuizzes;

// ── WARM SLATE THEME ─────────────────────────────────────────────────────────
const RED           = "#EF4444";
const SLATE_PRIMARY = "#1E293B";
const SLATE_BORDER  = "#E2E8F0";
const SLATE_BG      = "#F8FAFC";
const TEXT_MUTED    = "#64748B";

const $ = {
  page: { display: "flex", flexDirection: "column", gap: 24, fontFamily: "'DM Sans','Segoe UI',sans-serif" },

  loadWrap:    { display: "flex", alignItems: "center", justifyContent: "center", gap: 12, padding: 48, fontFamily: "'DM Sans',sans-serif" },
  spinner:     { width: 36, height: 36, borderRadius: "50%", border: "3px solid #E2E8F0", borderTopColor: SLATE_PRIMARY },
  miniSpinner: { width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(239,68,68,0.3)", borderTopColor: RED },

  pageHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 },
  pageTitle:  { fontSize: 22, fontWeight: 800, color: SLATE_PRIMARY, margin: 0, letterSpacing: "-0.4px" },
  pageSub:    { fontSize: 13, color: TEXT_MUTED, margin: "4px 0 0" },

  createBtn: { display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", background: SLATE_PRIMARY, color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all .2s", fontFamily: "'DM Sans',sans-serif" },

  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 },
  statCard:  { background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 14, padding: "18px 20px" },
  statRow:   { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  statLabel: { fontSize: 11, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: ".6px" },
  statIconWrap: { width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 30, fontWeight: 800, lineHeight: 1, marginBottom: 4 },
  statSub:   { fontSize: 12, color: TEXT_MUTED },

  card:       { background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 14, overflow: "hidden" },
  cardHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1px solid ${SLATE_BORDER}` },
  cardTitleWrap: { display: "flex", alignItems: "center", gap: 8 },
  cardTitle:  { fontSize: 14, fontWeight: 700, color: SLATE_PRIMARY },
  cardBody:   { padding: 20 },

  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th:    { padding: "10px 12px", fontSize: 11, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: ".6px", borderBottom: `1.5px solid ${SLATE_BORDER}`, whiteSpace: "nowrap" },
  tr:    { borderBottom: `1px solid ${SLATE_BORDER}`, transition: "background .15s" },
  td:    { padding: "12px 12px", verticalAlign: "middle" },
  tdTitle: { fontWeight: 600, fontSize: 13, color: SLATE_PRIMARY, marginBottom: 2 },
  tdSub:   { fontSize: 11, color: TEXT_MUTED, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },

  qBadge:     { display: "inline-flex", padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(30,41,59,0.07)", color: SLATE_PRIMARY },
  submBadge:  { display: "inline-flex", padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(34,197,94,0.09)", color: "#16A34A" },
  statusBadge:{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700 },
  timeWrap:   { display: "flex", alignItems: "center", justifyContent: "center", gap: 5 },

  actionWrap:     { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 },
  actionBtn:      { width: 30, height: 30, borderRadius: 8, background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: SLATE_PRIMARY, transition: "all .15s" },
  deleteBtnColor: { color: RED },

  emptyState:    { display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 24px", textAlign: "center" },
  emptyIconWrap: { width: 64, height: 64, borderRadius: 16, background: SLATE_BG, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  emptyTitle:    { fontSize: 16, fontWeight: 700, color: SLATE_PRIMARY, margin: "0 0 8px" },
  emptySub:      { fontSize: 13, color: TEXT_MUTED, marginBottom: 20 },

  tipsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 },
  tipItem:  { display: "flex", alignItems: "flex-start", gap: 10 },
  tipDot:   { width: 7, height: 7, borderRadius: "50%", background: "#94A3B8", flexShrink: 0, marginTop: 5 },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  @keyframes iq-spin { to { transform: rotate(360deg); } }
  .iq-spin { animation: iq-spin 0.7s linear infinite; }

  .iq-card:hover { box-shadow: 0 4px 24px rgba(30,41,59,0.07); }
  .iq-tr:hover   { background: #F8FAFC !important; }

  .iq-create-btn:hover {
    background: #334155 !important;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30,41,59,0.18) !important;
  }
  .iq-view-btn:hover   { background: rgba(30,41,59,0.05) !important; border-color: #94A3B8 !important; }
  .iq-edit-btn:hover   { background: rgba(30,41,59,0.06) !important; border-color: #1E293B !important; }
  .iq-delete-btn:hover { background: rgba(239,68,68,0.06) !important; border-color: #EF4444 !important; }
`;