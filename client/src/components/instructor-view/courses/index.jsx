import {
  courseCurriculumInitialFormData,
  courseLandingInitialFormData,
} from "@/config";
import { InstructorContext } from "@/context/instructor-context";
import { Delete, Edit, BookOpen, Users, DollarSign, Plus } from "lucide-react";
import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

function InstructorCourses({ listOfCourses }) {
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    setCurrentEditedCourseId,
    setCourseLandingFormData,
    setCourseCurriculumFormData,
    deleteCourse,
    setInstructorCoursesList,
  } = useContext(InstructorContext);

  const handleDeleteClick = (courseId) => {
    setCourseToDelete(courseId);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!courseToDelete) return;
    setIsDeleting(true);
    try {
      const response = await deleteCourse(courseToDelete);
      if (response.success) {
        setInstructorCoursesList(listOfCourses.filter(c => c._id !== courseToDelete));
        setShowDeleteModal(false);
        setCourseToDelete(null);
      }
    } catch (error) {
      console.error("Error deleting course:", error);
      alert("Failed to delete course. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setCourseToDelete(null);
  };

  const totalStudents = listOfCourses?.reduce((acc, c) => acc + (c.students?.length || 0), 0);
  const totalRevenue  = listOfCourses?.reduce((acc, c) => acc + (c.students?.length || 0) * (c.pricing || 0), 0);

  return (
    <>
      <style>{CSS}</style>

      <div style={$.page}>

        {/* ── PAGE HEADER ── */}
        <div style={$.pageHeader}>
          <div>
            <h2 style={$.pageTitle}>All Courses</h2>
            <p style={$.pageSub}>Manage and track all your published courses</p>
          </div>
          <button
            style={$.createBtn}
            className="ic-create-btn"
            onClick={() => {
              setCurrentEditedCourseId(null);
              setCourseLandingFormData(courseLandingInitialFormData);
              setCourseCurriculumFormData(courseCurriculumInitialFormData);
              navigate("/instructor/create-new-course");
            }}
          >
            <Plus size={15} strokeWidth={2.5} />
            Create New Course
          </button>
        </div>

        {/* ── SUMMARY CHIPS ── */}
        <div style={$.summaryRow}>
          {[
            { Icon: BookOpen,    label: "Total Courses",  value: listOfCourses?.length || 0,  color: "#1E293B" },
            { Icon: Users,       label: "Total Students", value: totalStudents,                color: "#16A34A" },
            { Icon: DollarSign,  label: "Total Revenue",  value: `$${totalRevenue?.toLocaleString()}`, color: "#7C3AED" },
          ].map(({ Icon, label, value, color }) => (
            <div key={label} style={$.summaryChip} className="ic-card">
              <div style={{ ...$.chipIcon, background: color + "12" }}>
                <Icon size={15} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px" }}>{label}</div>
                <div style={{ fontSize: 20, fontWeight: 800, color, lineHeight: 1.2 }}>{value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── TABLE CARD ── */}
        <div style={$.card} className="ic-card">
          {listOfCourses?.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table style={$.table}>
                <thead>
                  <tr>
                    {["Course", "Students", "Revenue", "Actions"].map((col, i) => (
                      <th key={col} style={{ ...$.th, textAlign: i === 3 ? "right" : "left" }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {listOfCourses.map((course) => {
                    const students = course?.students?.length || 0;
                    const revenue  = students * (course?.pricing || 0);
                    return (
                      <tr key={course._id} style={$.tr} className="ic-tr">
                        <td style={$.td}>
                          <div style={$.courseTitle}>{course?.title}</div>
                          {course?.category && (
                            <div style={$.courseSub}>{course.category}</div>
                          )}
                        </td>
                        <td style={$.td}>
                          <span style={$.studentBadge}>
                            <Users size={11} />
                            {students}
                          </span>
                        </td>
                        <td style={$.td}>
                          <span style={$.revBadge}>${revenue.toLocaleString()}</span>
                        </td>
                        <td style={{ ...$.td, textAlign: "right" }}>
                          <div style={$.actionWrap}>
                            <button
                              style={$.editBtn}
                              className="ic-edit-btn"
                              onClick={() => navigate(`/instructor/edit-course/${course?._id}`)}
                              title="Edit course"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              style={$.deleteBtn}
                              className="ic-delete-btn"
                              onClick={() => handleDeleteClick(course?._id)}
                              title="Delete course"
                            >
                              <Delete size={14} />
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
              <div style={$.emptyIconWrap}><BookOpen size={32} color="#94A3B8" /></div>
              <h3 style={$.emptyTitle}>No Courses Yet</h3>
              <p style={$.emptySub}>Create your first course and start teaching today</p>
              <button
                style={$.createBtn}
                className="ic-create-btn"
                onClick={() => {
                  setCurrentEditedCourseId(null);
                  setCourseLandingFormData(courseLandingInitialFormData);
                  setCourseCurriculumFormData(courseCurriculumInitialFormData);
                  navigate("/instructor/create-new-course");
                }}
              >
                <Plus size={15} strokeWidth={2.5} />
                Create Your First Course
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── DELETE MODAL ── */}
      {showDeleteModal && (
        <div style={$.overlay} className="ic-overlay">
          <div style={$.modal} className="ic-modal">
            <div style={$.modalIconWrap}>
              <Delete size={22} color="#EF4444" />
            </div>
            <h3 style={$.modalTitle}>Delete Course?</h3>
            <p style={$.modalBody}>
              This action is permanent and cannot be undone. All course data will be removed.
            </p>
            <div style={$.modalActions}>
              <button style={$.cancelBtn} className="ic-cancel-btn" onClick={cancelDelete}>
                Cancel
              </button>
              <button
                style={{ ...$.confirmBtn, opacity: isDeleting ? 0.7 : 1 }}
                className="ic-confirm-btn"
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={$.miniSpinner} className="ic-spin" /> Deleting…
                  </span>
                ) : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default InstructorCourses;

// ── WARM SLATE THEME ─────────────────────────────────────────────────────────
const RED           = "#EF4444";
const SLATE_PRIMARY = "#1E293B";
const SLATE_BORDER  = "#E2E8F0";
const TEXT_MUTED    = "#64748B";

const $ = {
  page: { display: "flex", flexDirection: "column", gap: 20, fontFamily: "'DM Sans','Segoe UI',sans-serif" },

  pageHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 },
  pageTitle:  { fontSize: 22, fontWeight: 800, color: SLATE_PRIMARY, margin: 0, letterSpacing: "-0.4px" },
  pageSub:    { fontSize: 13, color: TEXT_MUTED, margin: "4px 0 0" },

  createBtn: { display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", background: SLATE_PRIMARY, color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all .2s", fontFamily: "'DM Sans',sans-serif" },

  summaryRow:  { display: "flex", gap: 14, flexWrap: "wrap" },
  summaryChip: { display: "flex", alignItems: "center", gap: 12, background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 12, padding: "14px 18px", flex: "1 1 160px" },
  chipIcon:    { width: 34, height: 34, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },

  card: { background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 14, overflow: "hidden" },

  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th:    { padding: "12px 16px", fontSize: 11, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: ".6px", borderBottom: `1.5px solid ${SLATE_BORDER}` },
  tr:    { borderBottom: `1px solid ${SLATE_BORDER}`, transition: "background .15s" },
  td:    { padding: "13px 16px", verticalAlign: "middle" },

  courseTitle: { fontWeight: 700, fontSize: 14, color: SLATE_PRIMARY, marginBottom: 2 },
  courseSub:   { fontSize: 11, color: TEXT_MUTED },

  studentBadge: { display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 99, fontSize: 12, fontWeight: 700, background: "rgba(34,197,94,0.09)", color: "#16A34A" },
  revBadge:     { fontSize: 13, fontWeight: 700, color: "#7C3AED" },

  actionWrap: { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 },
  editBtn:    { width: 32, height: 32, borderRadius: 8, background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: SLATE_PRIMARY, transition: "all .15s" },
  deleteBtn:  { width: 32, height: 32, borderRadius: 8, background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: RED, transition: "all .15s" },

  emptyState:    { display: "flex", flexDirection: "column", alignItems: "center", padding: "52px 24px", textAlign: "center" },
  emptyIconWrap: { width: 64, height: 64, borderRadius: 16, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  emptyTitle:    { fontSize: 16, fontWeight: 700, color: SLATE_PRIMARY, margin: "0 0 8px" },
  emptySub:      { fontSize: 13, color: TEXT_MUTED, marginBottom: 20 },

  // Modal
  overlay:      { position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal:        { background: "#fff", borderRadius: 16, padding: "32px 28px", width: "100%", maxWidth: 380, boxShadow: "0 20px 60px rgba(30,41,59,0.18)", textAlign: "center", animation: "ic-modal-in .2s ease" },
  modalIconWrap:{ width: 52, height: 52, borderRadius: 14, background: "rgba(239,68,68,0.08)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  modalTitle:   { fontSize: 17, fontWeight: 800, color: SLATE_PRIMARY, margin: "0 0 10px", letterSpacing: "-0.3px" },
  modalBody:    { fontSize: 13, color: TEXT_MUTED, lineHeight: 1.6, margin: "0 0 24px" },
  modalActions: { display: "flex", gap: 10 },
  cancelBtn:    { flex: 1, padding: "10px", background: "#F8FAFC", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 10, fontSize: 13, fontWeight: 600, color: TEXT_MUTED, cursor: "pointer", transition: "all .15s", fontFamily: "'DM Sans',sans-serif" },
  confirmBtn:   { flex: 1, padding: "10px", background: RED, border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, color: "#fff", cursor: "pointer", transition: "all .2s", fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", justifyContent: "center" },
  miniSpinner:  { width: 13, height: 13, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff" },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  @keyframes ic-spin      { to { transform: rotate(360deg); } }
  @keyframes ic-modal-in  { from { opacity:0; transform:translateY(-10px) scale(.97) } to { opacity:1; transform:translateY(0) scale(1) } }

  .ic-spin { animation: ic-spin 0.7s linear infinite; }

  .ic-card:hover { box-shadow: 0 4px 24px rgba(30,41,59,0.07); }
  .ic-tr:hover   { background: #F8FAFC !important; }

  .ic-create-btn:hover {
    background: #334155 !important;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30,41,59,0.18) !important;
  }
  .ic-edit-btn:hover   { background: rgba(30,41,59,0.06)  !important; border-color: #1E293B !important; }
  .ic-delete-btn:hover { background: rgba(239,68,68,0.06) !important; border-color: #EF4444 !important; }
  .ic-cancel-btn:hover  { background: #F1F5F9 !important; border-color: #94A3B8 !important; }
  .ic-confirm-btn:hover { background: #DC2626 !important; box-shadow: 0 6px 20px rgba(239,68,68,0.28) !important; }

  .ic-overlay { animation: ic-fadein .15s ease; }
  @keyframes ic-fadein { from { opacity:0 } to { opacity:1 } }
`;