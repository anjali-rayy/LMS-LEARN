import CourseCurriculum from "@/components/instructor-view/courses/add-new-course/course-curriculum";
import CourseLanding from "@/components/instructor-view/courses/add-new-course/course-landing";
import CourseSettings from "@/components/instructor-view/courses/add-new-course/course-settings";
import {
  courseCurriculumInitialFormData,
  courseLandingInitialFormData,
} from "@/config";
import { AuthContext } from "@/context/auth-context";
import { InstructorContext } from "@/context/instructor-context";
import {
  addNewCourseService,
  fetchInstructorCourseDetailsService,
  updateCourseByIdService,
} from "@/services";
import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

// ── WARM SLATE THEME (matches header.jsx) ────────────────────────────────────
const SLATE_PRIMARY   = "#1E293B";
const SLATE_SECONDARY = "#334155";
const SLATE_ACCENT    = "#64748B";
const SLATE_BG        = "#F8FAFC";
const SLATE_CARD      = "#FFFFFF";
const SLATE_BORDER    = "#E2E8F0";
const RED             = "#EF4444";
const TEXT_PRIMARY    = "#1E293B";
const TEXT_MUTED      = "#64748B";

const TABS = [
  { id: "curriculum",         label: "Curriculum",         icon: "🎬", desc: "Add video lessons" },
  { id: "course-landing-page",label: "Landing Page",       icon: "🖼️",  desc: "Title & description" },
  { id: "settings",           label: "Settings",           icon: "⚙️",  desc: "Pricing & access" },
];

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .anc-wrap * { font-family: 'DM Sans','Segoe UI',sans-serif; box-sizing: border-box; }

  @keyframes anc-fadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes anc-slideIn {
    from { opacity: 0; transform: translateX(-10px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  .anc-wrap        { animation: anc-fadeUp .35s ease both; }
  .anc-tab-content { animation: anc-slideIn .25s ease both; }

  .anc-tab-btn:hover:not(.anc-tab-active) {
    background: rgba(30,41,59,0.05) !important;
    border-color: #CBD5E1 !important;
    color: ${TEXT_PRIMARY} !important;
  }
  .anc-submit:hover:not(:disabled) {
    background: #DC2626 !important;
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(239,68,68,.28) !important;
  }
  .anc-submit:disabled {
    opacity: .45;
    cursor: not-allowed;
  }
  .anc-back:hover {
    background: rgba(30,41,59,0.06) !important;
    border-color: ${SLATE_ACCENT} !important;
    color: ${TEXT_PRIMARY} !important;
  }
  .anc-step-dot:hover { transform: scale(1.08); }
`;

function AddNewCoursePage() {
  const {
    courseLandingFormData,
    courseCurriculumFormData,
    setCourseLandingFormData,
    setCourseCurriculumFormData,
    currentEditedCourseId,
    setCurrentEditedCourseId,
  } = useContext(InstructorContext);

  const { auth } = useContext(AuthContext);
  const navigate  = useNavigate();
  const params    = useParams();

  const [activeTab, setActiveTab] = useState("curriculum");
  const activeIdx = TABS.findIndex(t => t.id === activeTab);

  useEffect(() => {
    if (params?.courseId) setCurrentEditedCourseId(params.courseId);
  }, [params?.courseId]);

  useEffect(() => {
    async function fetchCourse() {
      if (!currentEditedCourseId) return;
      const response = await fetchInstructorCourseDetailsService(currentEditedCourseId);
      if (response?.success) {
        const filled = Object.keys(courseLandingInitialFormData).reduce((acc, key) => {
          acc[key] = response.data[key] ?? courseLandingInitialFormData[key];
          return acc;
        }, {});
        setCourseLandingFormData(filled);
        setCourseCurriculumFormData(response.data?.curriculum || []);
      }
    }
    fetchCourse();
  }, [currentEditedCourseId]);

  const isEmpty = (v) =>
    v === "" || v === null || v === undefined || (Array.isArray(v) && v.length === 0);

  const validateFormData = () => {
    for (const key in courseLandingFormData) {
      if (isEmpty(courseLandingFormData[key])) return false;
    }
    let hasFreePreview = false;
    for (const item of courseCurriculumFormData) {
      if (isEmpty(item.title) || isEmpty(item.videoUrl) || isEmpty(item.public_id)) return false;
      if (item.freePreview) hasFreePreview = true;
    }
    return hasFreePreview;
  };

  const handleCreateCourse = async () => {
    const courseData = {
      instructorId: auth?.user?._id,
      instructorName: auth?.user?.userName,
      date: new Date(),
      ...courseLandingFormData,
      students: [],
      curriculum: courseCurriculumFormData,
      isPublished: true,
    };
    const response = currentEditedCourseId
      ? await updateCourseByIdService(currentEditedCourseId, courseData)
      : await addNewCourseService(courseData);

    if (response?.success) {
      setCourseLandingFormData(courseLandingInitialFormData);
      setCourseCurriculumFormData(courseCurriculumInitialFormData);
      setCurrentEditedCourseId(null);
      navigate(-1);
    }
  };

  const isValid = validateFormData();

  return (
    <>
      <style>{CSS}</style>
      <div className="anc-wrap" style={$.page}>

        {/* ── PAGE HEADER ─────────────────────────────────────────── */}
        <div style={$.pageHeader}>
          <div style={$.pageHeaderLeft}>
            <button className="anc-back" style={$.backBtn} onClick={() => navigate(-1)}>
              ← Back
            </button>
            <div>
              <div style={$.pageMeta}>
                {currentEditedCourseId ? "Editing course" : "New course"} · Step {activeIdx + 1} of {TABS.length}
              </div>
              <h1 style={$.pageTitle}>
                {currentEditedCourseId ? "Edit Course" : "Create a New Course"}
              </h1>
            </div>
          </div>

          <button
            className="anc-submit"
            style={$.submitBtn}
            disabled={!isValid}
            onClick={handleCreateCourse}
          >
            {currentEditedCourseId ? "Update Course" : "Publish Course"}
            <span style={{ fontSize: 16 }}>🚀</span>
          </button>
        </div>

        {/* ── PROGRESS STRIP ──────────────────────────────────────── */}
        <div style={$.progressStrip}>
          {TABS.map((tab, i) => {
            const done   = i < activeIdx;
            const active = i === activeIdx;
            return (
              <div key={tab.id} style={{ display: "flex", alignItems: "center", gap: 0 }}>
                <button
                  className="anc-step-dot"
                  style={{ ...$.stepDot, ...(active ? $.stepDotActive : done ? $.stepDotDone : {}) }}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {done ? "✓" : i + 1}
                </button>
                <div style={{ ...$.stepLabel, ...(active ? { color: TEXT_PRIMARY, fontWeight: 600 } : {}) }}>
                  {tab.label}
                </div>
                {i < TABS.length - 1 && (
                  <div style={{ ...$.stepLine, ...(done ? $.stepLineDone : {}) }} />
                )}
              </div>
            );
          })}
        </div>

        {/* ── TABS + CONTENT ──────────────────────────────────────── */}
        <div style={$.card}>

          {/* Tab nav */}
          <div style={$.tabNav}>
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  className={`anc-tab-btn${active ? " anc-tab-active" : ""}`}
                  style={{ ...$.tabBtn, ...(active ? $.tabBtnActive : {}) }}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span style={$.tabIcon}>{tab.icon}</span>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontWeight: active ? 700 : 500, fontSize: 14, color: active ? TEXT_PRIMARY : TEXT_MUTED }}>
                      {tab.label}
                    </div>
                    <div style={{ fontSize: 11, color: active ? SLATE_ACCENT : "#94A3B8", marginTop: 1 }}>
                      {tab.desc}
                    </div>
                  </div>
                  {active && <span style={$.tabActivePill} />}
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div style={$.divider} />

          {/* Content area */}
          <div key={activeTab} className="anc-tab-content" style={$.tabContent}>
            {activeTab === "curriculum"          && <CourseCurriculum />}
            {activeTab === "course-landing-page" && <CourseLanding />}
            {activeTab === "settings"            && <CourseSettings />}
          </div>

          {/* Bottom nav */}
          <div style={$.bottomNav}>
            <button
              className="anc-back"
              style={{ ...$.backBtn, ...(activeIdx === 0 ? { opacity: 0.4, pointerEvents: "none" } : {}) }}
              onClick={() => setActiveTab(TABS[activeIdx - 1].id)}
            >
              ← Previous
            </button>

            <div style={$.stepPills}>
              {TABS.map((tab, i) => (
                <button
                  key={tab.id}
                  style={{
                    ...$.pill,
                    ...(i === activeIdx ? $.pillActive : i < activeIdx ? $.pillDone : {}),
                  }}
                  onClick={() => setActiveTab(tab.id)}
                />
              ))}
            </div>

            {activeIdx < TABS.length - 1 ? (
              <button
                style={$.nextBtn}
                className="anc-submit"
                onClick={() => setActiveTab(TABS[activeIdx + 1].id)}
              >
                Next: {TABS[activeIdx + 1].label} →
              </button>
            ) : (
              <button
                className="anc-submit"
                style={{ ...$.submitBtn, fontSize: 13 }}
                disabled={!isValid}
                onClick={handleCreateCourse}
              >
                {currentEditedCourseId ? "Update Course" : "Publish Course"} 🚀
              </button>
            )}
          </div>
        </div>

        {/* ── VALIDATION HINT ─────────────────────────────────────── */}
        {!isValid && (
          <div style={$.hintBar}>
            <span style={{ fontSize: 15 }}>💡</span>
            <span>
              Complete all fields in <strong>Landing Page</strong>, add at least one lesson with a video in{" "}
              <strong>Curriculum</strong>, and mark one lesson as <strong>Free Preview</strong> to publish.
            </span>
          </div>
        )}
      </div>
    </>
  );
}

export default AddNewCoursePage;

// ── STYLES ────────────────────────────────────────────────────────────────────
const $ = {
  page: {
    minHeight: "100vh",
    background: SLATE_BG,
    padding: "32px 24px 64px",
    maxWidth: 1100,
    margin: "0 auto",
  },

  // Header
  pageHeader: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 28,
    gap: 16,
    flexWrap: "wrap",
  },
  pageHeaderLeft: {
    display: "flex",
    alignItems: "flex-end",
    gap: 16,
  },
  backBtn: {
    padding: "8px 16px",
    background: SLATE_CARD,
    border: `1.5px solid ${SLATE_BORDER}`,
    borderRadius: 9,
    fontSize: 13,
    fontWeight: 500,
    color: TEXT_MUTED,
    cursor: "pointer",
    transition: "all .2s",
    fontFamily: "inherit",
    marginBottom: 2,
  },
  pageMeta: {
    fontSize: 12,
    color: TEXT_MUTED,
    fontWeight: 500,
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: "0.6px",
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: 800,
    color: TEXT_PRIMARY,
    margin: 0,
    letterSpacing: "-0.5px",
    lineHeight: 1.1,
  },
  submitBtn: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "11px 24px",
    background: RED,
    border: "none",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 700,
    color: "#FFFFFF",
    cursor: "pointer",
    transition: "all .2s",
    fontFamily: "inherit",
    letterSpacing: "0.2px",
    flexShrink: 0,
  },

  // Progress strip
  progressStrip: {
    display: "flex",
    alignItems: "center",
    gap: 0,
    marginBottom: 24,
    flexWrap: "wrap",
    rowGap: 12,
  },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: "50%",
    border: `2px solid ${SLATE_BORDER}`,
    background: SLATE_CARD,
    color: TEXT_MUTED,
    fontSize: 12,
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all .2s",
    flexShrink: 0,
    fontFamily: "inherit",
  },
  stepDotActive: {
    border: `2px solid ${SLATE_PRIMARY}`,
    background: SLATE_PRIMARY,
    color: "#FFFFFF",
  },
  stepDotDone: {
    border: `2px solid #22C55E`,
    background: "#22C55E",
    color: "#FFFFFF",
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: 500,
    color: TEXT_MUTED,
    margin: "0 8px 0 6px",
    whiteSpace: "nowrap",
  },
  stepLine: {
    width: 32,
    height: 2,
    background: SLATE_BORDER,
    borderRadius: 2,
    transition: "background .3s",
    flexShrink: 0,
  },
  stepLineDone: {
    background: "#22C55E",
  },

  // Card
  card: {
    background: SLATE_CARD,
    borderRadius: 16,
    border: `1px solid ${SLATE_BORDER}`,
    boxShadow: "0 2px 24px rgba(30,41,59,0.07)",
    overflow: "hidden",
  },

  // Tab nav
  tabNav: {
    display: "flex",
    gap: 4,
    padding: "16px 16px 0",
    background: SLATE_BG,
    borderBottom: `1px solid ${SLATE_BORDER}`,
    overflowX: "auto",
  },
  tabBtn: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 18px 14px",
    background: "transparent",
    border: `1.5px solid transparent`,
    borderRadius: "10px 10px 0 0",
    cursor: "pointer",
    transition: "all .2s",
    fontFamily: "inherit",
    flexShrink: 0,
  },
  tabBtnActive: {
    background: SLATE_CARD,
    borderColor: SLATE_BORDER,
    borderBottomColor: SLATE_CARD,
    marginBottom: -1,
    zIndex: 1,
  },
  tabIcon: {
    fontSize: 18,
    flexShrink: 0,
  },
  tabActivePill: {
    position: "absolute",
    top: 0,
    left: "20%",
    right: "20%",
    height: 3,
    background: RED,
    borderRadius: "0 0 3px 3px",
  },

  divider: {
    height: 1,
    background: SLATE_BORDER,
  },

  // Content
  tabContent: {
    padding: "28px 28px 24px",
    minHeight: 420,
  },

  // Bottom nav
  bottomNav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 24px",
    borderTop: `1px solid ${SLATE_BORDER}`,
    background: SLATE_BG,
    gap: 12,
    flexWrap: "wrap",
  },
  stepPills: {
    display: "flex",
    gap: 6,
    alignItems: "center",
  },
  pill: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: SLATE_BORDER,
    border: "none",
    cursor: "pointer",
    padding: 0,
    transition: "all .2s",
  },
  pillActive: {
    background: SLATE_PRIMARY,
    width: 22,
    borderRadius: 4,
  },
  pillDone: {
    background: "#22C55E",
  },
  nextBtn: {
    padding: "9px 20px",
    background: SLATE_PRIMARY,
    border: "none",
    borderRadius: 9,
    fontSize: 13,
    fontWeight: 700,
    color: "#FFFFFF",
    cursor: "pointer",
    transition: "all .2s",
    fontFamily: "inherit",
  },

  // Hint
  hintBar: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 16,
    padding: "12px 16px",
    background: "rgba(239,68,68,0.05)",
    border: `1px solid rgba(239,68,68,0.15)`,
    borderRadius: 10,
    fontSize: 13,
    color: SLATE_SECONDARY,
    lineHeight: 1.5,
  },
};