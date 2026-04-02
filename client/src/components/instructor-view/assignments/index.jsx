import { QuizAssignmentContext } from "@/context/quiz-assignment-context";
import { AuthContext } from "@/context/auth-context";
import {
  Edit, Trash2, Plus, Calendar, Users, FileText,
  Clock, AlertTriangle, CheckCircle, XCircle,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";

function InstructorAssignments() {
  const {
    instructorAssignmentList,
    fetchInstructorAssignments,
    deleteAssignment,
    loading,
  } = useContext(QuizAssignmentContext);
  const { auth } = useContext(AuthContext);

  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => { fetchInstructorAssignments(); }, []);

  const handleDeleteAssignment = async (assignmentId, assignmentTitle) => {
    if (!confirm(`Are you sure you want to delete "${assignmentTitle}"? This cannot be undone.`)) return;
    try {
      setDeleteLoading(assignmentId);
      const response = await deleteAssignment(assignmentId);
      if (response.success) alert("Assignment deleted successfully!");
      else alert("Failed to delete assignment. Please try again.");
    } catch (error) {
      console.error("Delete assignment error:", error);
      alert("Error deleting assignment. Please try again.");
    } finally {
      setDeleteLoading(null);
    }
  };

  const getAssignmentStats = () => ({
    totalAssignments: instructorAssignmentList.length,
    totalSubmissions: instructorAssignmentList.reduce(
      (acc, a) => acc + (a.submissions?.length || 0), 0
    ),
    overdue: instructorAssignmentList.filter(
      a => new Date(a.dueDate) < new Date() && a.submissions?.some(s => !s.submittedAt)
    ).length,
  });

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return {
      date: d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
      time: d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    };
  };

  const getStatusInfo = (assignment) => {
    const isOverdue = new Date(assignment.dueDate) < new Date();
    const subCount = assignment.submissions?.length || 0;
    if (isOverdue) return { label: "Overdue", bg: "rgba(239,68,68,0.08)", color: "#EF4444", Icon: XCircle };
    if (subCount > 0) return { label: "Active", bg: "rgba(34,197,94,0.08)", color: "#16A34A", Icon: CheckCircle };
    return { label: "Pending", bg: "rgba(234,179,8,0.10)", color: "#B45309", Icon: Clock };
  };

  const stats = getAssignmentStats();

  const TIPS = [
    { title: "Clear Instructions", body: "Provide detailed requirements and grading criteria" },
    { title: "Due Dates", body: "Set realistic deadlines considering assignment complexity" },
    { title: "File Types", body: "Specify accepted file formats and size limits" },
    { title: "Feedback", body: "Provide constructive feedback to help students improve" },
  ];

  const STAT_CARDS = [
    { label: "Total Assignments", value: stats.totalAssignments, sub: "Active assignments",    Icon: FileText, color: "#1E293B" },
    { label: "Total Submissions",  value: stats.totalSubmissions, sub: "Student submissions", Icon: Users,    color: "#16A34A" },
    { label: "Overdue",            value: stats.overdue,          sub: "Past due date",        Icon: AlertTriangle, color: "#EF4444" },
  ];

  const TH_COLS = [
    "Assignment Title", "Course", "Type",
    "Due Date", "Max Marks", "Submissions", "Status", "Actions"
  ];

  if (loading) {
    return (
      <div style={$.loadWrap}>
        <style>{CSS}</style>
        <div style={$.spinner} className="ia-spin" />
        <span style={{ color: "#64748B", fontSize: 14, fontFamily: "'DM Sans',sans-serif" }}>
          Loading assignments…
        </span>
      </div>
    );
  }

  return (
    <>
      <style>{CSS}</style>
      <div style={$.page}>

        {/* ── HEADER ── */}
        <div style={$.pageHeader}>
          <div>
            <h2 style={$.pageTitle}>Assignment Management</h2>
            <p style={$.pageSub}>Create and manage assignments for your courses</p>
          </div>
          <button style={$.createBtn} className="ia-create-btn"
            onClick={() => {/* Navigate to create */}}>
            <Plus size={15} strokeWidth={2.5} />
            Create Assignment
          </button>
        </div>

        {/* ── STAT CARDS ── */}
        <div style={$.statsGrid}>
          {STAT_CARDS.map(({ label, value, sub, Icon, color }) => (
            <div key={label} style={$.statCard} className="ia-card">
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

        {/* ── ASSIGNMENTS TABLE ── */}
        <div style={$.card} className="ia-card">
          <div style={$.cardHeader}>
            <div style={$.cardTitleWrap}>
              <FileText size={16} color="#1E293B" />
              <span style={$.cardTitle}>Your Assignments</span>
            </div>
          </div>
          <div style={$.cardBody}>
            {instructorAssignmentList?.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table style={$.table}>
                  <thead>
                    <tr>
                      {TH_COLS.map(col => (
                        <th key={col} style={{
                          ...$.th,
                          textAlign: ["Due Date","Max Marks","Submissions","Status"].includes(col)
                            ? "center" : col === "Actions" ? "right" : "left"
                        }}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {instructorAssignmentList.map((assignment) => {
                      const { label, bg, color, Icon: SIcon } = getStatusInfo(assignment);
                      const { date, time } = formatDate(assignment.dueDate);
                      return (
                        <tr key={assignment._id} style={$.tr} className="ia-tr">
                          <td style={$.td}>
                            <div style={$.tdTitle}>{assignment.title}</div>
                            <div style={$.tdSub}>{assignment.description}</div>
                          </td>
                          <td style={$.td}>
                            <div style={{ ...$.tdTitle, fontSize: 13 }}>{assignment.courseTitle}</div>
                            <div style={$.tdSub}>{assignment.courseCategory}</div>
                          </td>
                          <td style={$.td}>
                            <span style={$.typeBadge}>{assignment.assignmentType}</span>
                          </td>
                          <td style={{ ...$.td, textAlign: "center" }}>
                            <div style={$.dateWrap}>
                              <Calendar size={13} color="#94A3B8" />
                              <div>
                                <div style={{ fontSize: 12, color: "#1E293B", fontWeight: 600 }}>{date}</div>
                                <div style={$.tdSub}>{time}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ ...$.td, textAlign: "center", fontWeight: 700, color: "#1E293B" }}>
                            {assignment.maxMarks}
                          </td>
                          <td style={{ ...$.td, textAlign: "center" }}>
                            <span style={{ ...$.submBadge }}>
                              {assignment.submissions?.length || 0}
                            </span>
                          </td>
                          <td style={{ ...$.td, textAlign: "center" }}>
                            <span style={{ ...$.statusBadge, background: bg, color }}>
                              <SIcon size={11} strokeWidth={2.5} />
                              {label}
                            </span>
                          </td>
                          <td style={{ ...$.td, textAlign: "right" }}>
                            <div style={$.actionWrap}>
                              <button style={$.editBtn} className="ia-edit-btn"
                                onClick={() => {/* Navigate to edit */}}>
                                <Edit size={14} />
                              </button>
                              <button
                                style={{ ...$.deleteBtn, opacity: deleteLoading === assignment._id ? 0.6 : 1 }}
                                className="ia-delete-btn"
                                onClick={() => handleDeleteAssignment(assignment._id, assignment.title)}
                                disabled={deleteLoading === assignment._id}
                              >
                                {deleteLoading === assignment._id
                                  ? <div style={$.miniSpinner} className="ia-spin" />
                                  : <Trash2 size={14} />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={$.emptyState}>
                <div style={$.emptyIconWrap}><FileText size={32} color="#94A3B8" /></div>
                <h3 style={$.emptyTitle}>No Assignments Created</h3>
                <p style={$.emptySub}>Get started by creating your first assignment for students</p>
                <button style={$.createBtn} className="ia-create-btn"
                  onClick={() => {/* Navigate to create */}}>
                  <Plus size={15} strokeWidth={2.5} />
                  Create Your First Assignment
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── TIPS CARD ── */}
        <div style={{ ...$.card, background: "rgba(30,41,59,0.02)", border: "1.5px solid #E2E8F0" }} className="ia-card">
          <div style={$.cardHeader}>
            <div style={$.cardTitleWrap}>
              <AlertTriangle size={16} color="#B45309" />
              <span style={$.cardTitle}>Assignment Management Tips</span>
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

export default InstructorAssignments;

// ── WARM SLATE THEME ─────────────────────────────────────────────────────────
const RED          = "#EF4444";
const SLATE_PRIMARY = "#1E293B";
const SLATE_BORDER  = "#E2E8F0";
const TEXT_MUTED    = "#64748B";

const $ = {
  page: { display: "flex", flexDirection: "column", gap: 24, fontFamily: "'DM Sans','Segoe UI',sans-serif" },

  loadWrap: { display: "flex", alignItems: "center", justifyContent: "center", gap: 12, padding: 48, fontFamily: "'DM Sans',sans-serif" },
  spinner:  { width: 36, height: 36, borderRadius: "50%", border: "3px solid #E2E8F0", borderTopColor: SLATE_PRIMARY },
  miniSpinner: { width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(239,68,68,0.3)", borderTopColor: RED },

  pageHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 },
  pageTitle:  { fontSize: 22, fontWeight: 800, color: SLATE_PRIMARY, margin: 0, letterSpacing: "-0.4px" },
  pageSub:    { fontSize: 13, color: TEXT_MUTED, margin: "4px 0 0" },

  createBtn: { display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", background: SLATE_PRIMARY, color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all .2s", fontFamily: "'DM Sans',sans-serif" },

  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 },
  statCard:  { background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 14, padding: "18px 20px" },
  statRow:   { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  statLabel: { fontSize: 12, fontWeight: 600, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: ".5px" },
  statIconWrap: { width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 30, fontWeight: 800, lineHeight: 1, marginBottom: 4 },
  statSub:   { fontSize: 12, color: TEXT_MUTED },

  card:       { background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 14, overflow: "hidden" },
  cardHeader: { padding: "16px 20px", borderBottom: `1px solid ${SLATE_BORDER}` },
  cardTitleWrap: { display: "flex", alignItems: "center", gap: 8 },
  cardTitle:  { fontSize: 14, fontWeight: 700, color: SLATE_PRIMARY },
  cardBody:   { padding: 20 },

  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th:    { padding: "10px 12px", fontSize: 11, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: ".6px", borderBottom: `1.5px solid ${SLATE_BORDER}`, whiteSpace: "nowrap" },
  tr:    { borderBottom: `1px solid ${SLATE_BORDER}`, transition: "background .15s" },
  td:    { padding: "12px 12px", verticalAlign: "middle" },
  tdTitle: { fontWeight: 600, fontSize: 13, color: SLATE_PRIMARY, marginBottom: 2 },
  tdSub:   { fontSize: 11, color: TEXT_MUTED, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },

  typeBadge:   { display: "inline-flex", padding: "3px 9px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(139,92,246,0.09)", color: "#7C3AED", textTransform: "capitalize" },
  submBadge:   { display: "inline-flex", padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(34,197,94,0.09)", color: "#16A34A" },
  statusBadge: { display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700 },
  dateWrap:    { display: "flex", alignItems: "center", justifyContent: "center", gap: 6 },

  actionWrap:  { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 },
  editBtn:     { width: 32, height: 32, borderRadius: 8, background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: SLATE_PRIMARY, transition: "all .15s" },
  deleteBtn:   { width: 32, height: 32, borderRadius: 8, background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: RED, transition: "all .15s" },

  emptyState:   { display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 24px", textAlign: "center" },
  emptyIconWrap:{ width: 64, height: 64, borderRadius: 16, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  emptyTitle:   { fontSize: 16, fontWeight: 700, color: SLATE_PRIMARY, margin: "0 0 8px" },
  emptySub:     { fontSize: 13, color: TEXT_MUTED, marginBottom: 20 },

  tipsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 },
  tipItem:  { display: "flex", alignItems: "flex-start", gap: 10 },
  tipDot:   { width: 7, height: 7, borderRadius: "50%", background: "#94A3B8", flexShrink: 0, marginTop: 5 },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  @keyframes ia-spin { to { transform: rotate(360deg); } }
  .ia-spin { animation: ia-spin 0.7s linear infinite; }

  .ia-card { transition: box-shadow .2s; }
  .ia-card:hover { box-shadow: 0 4px 24px rgba(30,41,59,0.07); }

  .ia-tr:hover { background: #F8FAFC !important; }

  .ia-create-btn:hover {
    background: #334155 !important;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30,41,59,0.18) !important;
  }
  .ia-edit-btn:hover {
    background: rgba(30,41,59,0.06) !important;
    border-color: #1E293B !important;
  }
  .ia-delete-btn:hover {
    background: rgba(239,68,68,0.06) !important;
    border-color: #EF4444 !important;
  }
`;