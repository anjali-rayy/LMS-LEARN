import VideoPlayer from "@/components/video-player";
import { AuthContext } from "@/context/auth-context";
import { StudentContext } from "@/context/student-context";
import { createPaymentService, fetchStudentViewCourseDetailsService } from "@/services";
import { useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function PageSkeleton() {
  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif", background: "#F8FAFC", minHeight: "100vh" }}>
      <style>{`@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`}</style>
      <div style={{ background: "#1E293B", padding: "48px 24px", marginBottom: 28 }}>
        <div style={sk.line("55%", 36)} /><div style={sk.line("38%", 18)} />
        <div style={{ display: "flex", gap: 14, marginTop: 14 }}>{[90, 110, 80, 100].map((w, i) => <div key={i} style={sk.line(w, 13)} />)}</div>
      </div>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px", display: "flex", gap: 28 }}>
        <div style={{ flex: 1 }}>
          {[1, 2, 3].map(i => (<div key={i} style={{ background: "#FFFFFF", borderRadius: 14, padding: 22, marginBottom: 20, border: "1px solid #E2E8F0" }}><div style={sk.line("28%", 18)} /><div style={sk.line("100%", 13)} /><div style={sk.line("80%", 13)} /></div>))}
        </div>
        <div style={{ width: 340 }}><div style={{ background: "#FFFFFF", borderRadius: 14, padding: 22, border: "1px solid #E2E8F0" }}><div style={sk.line("100%", 190)} /><div style={sk.line("35%", 30)} /><div style={sk.line("100%", 46)} /></div></div>
      </div>
    </div>
  );
}
const sk = {
  line: (w, h) => ({ height: h, width: w, borderRadius: 7, marginBottom: 11, background: "linear-gradient(90deg,rgba(255,255,255,0.06) 25%,rgba(255,255,255,0.12) 50%,rgba(255,255,255,0.06) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" }),
};

function Stars({ n = 4.7 }) {
  return <span style={{ color: "#EF4444", fontSize: 13, letterSpacing: 1 }}>{"★".repeat(Math.floor(n))}{"☆".repeat(5 - Math.floor(n))}</span>;
}

export default function StudentViewCourseDetailsPage() {
  const { studentViewCourseDetails, setStudentViewCourseDetails, currentCourseDetailsId, setCurrentCourseDetailsId, loadingState, setLoadingState } = useContext(StudentContext);
  const { auth } = useContext(AuthContext);

  const [displayCurrentVideoFreePreview, setDisplayCurrentVideoFreePreview] = useState(null);
  const [showFreePreviewDialog, setShowFreePreviewDialog] = useState(false);
  const [approvalUrl, setApprovalUrl] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [paying, setPaying] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const [objRef, objInView] = useInView();
  const [currRef, currInView] = useInView();
  const [descRef, descInView] = useInView();

  async function fetchStudentViewCourseDetails() {
    const response = await fetchStudentViewCourseDetailsService(currentCourseDetailsId);
    if (response?.success) { setStudentViewCourseDetails(response?.data); setLoadingState(false); }
    else { setStudentViewCourseDetails(null); setLoadingState(false); }
  }

  function handleSetFreePreview(info) { setDisplayCurrentVideoFreePreview(info?.videoUrl); }

  async function handleCreatePayment() {
    setPaying(true);
    const payload = {
      userId: auth?.user?._id, userName: auth?.user?.userName, userEmail: auth?.user?.userEmail,
      orderStatus: "pending", paymentMethod: "paypal", paymentStatus: "initiated",
      orderDate: new Date(), paymentId: "", payerId: "",
      instructorId: studentViewCourseDetails?.instructorId, instructorName: studentViewCourseDetails?.instructorName,
      courseImage: studentViewCourseDetails?.image, courseTitle: studentViewCourseDetails?.title,
      courseId: studentViewCourseDetails?._id, coursePricing: studentViewCourseDetails?.pricing,
    };
    const response = await createPaymentService(payload);
    if (response.success) { sessionStorage.setItem("currentOrderId", JSON.stringify(response?.data?.orderId)); setApprovalUrl(response?.data?.approveUrl); }
    setPaying(false);
  }

  useEffect(() => { if (displayCurrentVideoFreePreview !== null) setShowFreePreviewDialog(true); }, [displayCurrentVideoFreePreview]);
  useEffect(() => { if (currentCourseDetailsId !== null) fetchStudentViewCourseDetails(); }, [currentCourseDetailsId]);
  useEffect(() => { if (id) setCurrentCourseDetailsId(id); }, [id]);
  useEffect(() => { if (!location.pathname.includes("course/details")) { setStudentViewCourseDetails(null); setCurrentCourseDetailsId(null); } }, [location.pathname]);

  if (approvalUrl !== "") { window.location.href = approvalUrl; }
  if (loadingState) return <PageSkeleton />;

  const course = studentViewCourseDetails;
  const freePreviewIdx = course?.curriculum?.findIndex(i => i.freePreview) ?? -1;
  const objectives = course?.objectives?.split(",") || [];
  const totalLessons = course?.curriculum?.length || 0;
  const freeLessons = course?.curriculum?.filter(c => c.freePreview).length || 0;

  return (
    <>
      <style>{CSS}</style>
      <div style={s.root}>

        {/* HERO */}
        <div style={s.hero}>
          <div style={s.heroDots} />
          <div style={s.heroInner}>
            <div style={s.heroBreadcrumb}>
              <span style={s.bItem} onClick={() => navigate("/")}>Home</span>
              <span style={s.bSep}>›</span>
              <span style={s.bItem} onClick={() => navigate("/courses")}>Courses</span>
              <span style={s.bSep}>›</span>
              <span style={{ ...s.bItem, color: "#EF4444" }}>{course?.title?.slice(0, 28)}…</span>
            </div>
            <div style={s.heroCategory}>{course?.category || "Course"}</div>
            <h1 style={s.heroTitle}>{course?.title}</h1>
            <p style={s.heroSubtitle}>{course?.subtitle}</p>
            <div style={s.heroMeta}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Stars n={4.7} />
                <span style={{ color: "#EF4444", fontWeight: 700, fontSize: 13 }}>4.7</span>
                <span style={{ color: "#94A3B8", fontSize: 12 }}>({course?.students?.length || 0} students)</span>
              </div>
              <span style={s.metaItem}>👨‍🏫 {course?.instructorName}</span>
              <span style={s.metaItem}>🌐 {course?.primaryLanguage}</span>
              <span style={s.metaItem}>📅 {course?.date?.split("T")[0]}</span>
            </div>
            <div style={s.heroPills}>
              {[{ icon: "🎯", t: course?.level || "All Levels" }, { icon: "📖", t: `${totalLessons} Lessons` }, { icon: "🆓", t: `${freeLessons} Free Preview` }].map(p => (
                <div key={p.t} style={s.heroPill}>{p.icon} {p.t}</div>
              ))}
            </div>
          </div>
        </div>

        {/* STICKY TABS */}
        <div style={s.stickyTabs}>
          <div style={s.stickyInner}>
            {["overview", "curriculum", "instructor"].map(tab => (
              <button key={tab} style={{ ...s.tabBtn, ...(activeTab === tab ? s.tabBtnActive : {}) }} className="cd-tab" onClick={() => setActiveTab(tab)}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {activeTab === tab && <div style={s.tabLine} />}
              </button>
            ))}
          </div>
        </div>

        {/* BODY */}
        <div style={s.body}>
          <div style={s.bodyInner}>

            {/* MAIN */}
            <main style={s.main}>

              {/* What you'll learn */}
              <div ref={objRef} style={{ ...s.card, opacity: objInView ? 1 : 0, transform: objInView ? "translateY(0)" : "translateY(24px)", transition: "all .6s ease" }}>
                <div style={s.cardHeader}>
                  <div style={s.cardIcon}>🎯</div>
                  <h2 style={s.cardTitle}>What You'll Learn</h2>
                </div>
                <div style={s.objGrid}>
                  {objectives.map((obj, i) => (
                    <div key={i} style={s.objItem} className="obj-item">
                      <div style={s.checkIcon}>✓</div>
                      <span style={s.objText}>{obj.trim()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div ref={descRef} style={{ ...s.card, opacity: descInView ? 1 : 0, transform: descInView ? "translateY(0)" : "translateY(24px)", transition: "all .6s ease .1s" }}>
                <div style={s.cardHeader}>
                  <div style={s.cardIcon}>📄</div>
                  <h2 style={s.cardTitle}>Course Description</h2>
                </div>
                <p style={s.descText}>{course?.description}</p>
              </div>

              {/* Curriculum */}
              <div ref={currRef} style={{ ...s.card, opacity: currInView ? 1 : 0, transform: currInView ? "translateY(0)" : "translateY(24px)", transition: "all .6s ease .2s" }}>
                <div style={s.cardHeader}>
                  <div style={s.cardIcon}>📚</div>
                  <h2 style={s.cardTitle}>Course Curriculum</h2>
                  <span style={s.currMeta}>{totalLessons} lessons · {freeLessons} free</span>
                </div>
                <div style={s.currList}>
                  {course?.curriculum?.map((item, i) => (
                    <div key={item._id || i}
                      style={{ ...s.lessonRow, ...(item.freePreview ? s.lessonFree : s.lessonLocked) }}
                      className={item.freePreview ? "lesson-free" : ""}
                      onClick={item.freePreview ? () => handleSetFreePreview(item) : null}
                    >
                      <div style={s.lessonLeft}>
                        <div style={{ ...s.lessonIcon, background: item.freePreview ? "rgba(239,68,68,0.1)" : "#F1F5F9", color: item.freePreview ? "#EF4444" : "#94A3B8" }}>
                          {item.freePreview ? "▶" : "🔒"}
                        </div>
                        <div>
                          <div style={s.lessonTitle}>{item.title}</div>
                          {item.freePreview && <div style={s.freeLabel}>Free Preview</div>}
                        </div>
                      </div>
                      {item.freePreview && <span style={s.previewBtn}>Watch →</span>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructor */}
              <div style={s.card}>
                <div style={s.cardHeader}>
                  <div style={s.cardIcon}>👨‍🏫</div>
                  <h2 style={s.cardTitle}>Your Instructor</h2>
                </div>
                <div style={s.instructorWrap}>
                  <div style={s.instructorAvatar}>{course?.instructorName?.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)}</div>
                  <div>
                    <div style={s.instructorName}>{course?.instructorName}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}><Stars n={4.8} /><span style={{ fontSize: 12, color: "#64748B" }}>Expert Instructor</span></div>
                    <div style={{ display: "flex", gap: 20 }}>
                      {[{ v: `${course?.students?.length || 0}+`, l: "Students" }, { v: "12+", l: "Courses" }, { v: "4.8", l: "Rating" }].map(st => (
                        <div key={st.l} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                          <span style={{ fontWeight: 700, fontSize: 15, color: "#EF4444" }}>{st.v}</span>
                          <span style={{ fontSize: 11, color: "#64748B" }}>{st.l}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </main>

            {/* SIDEBAR */}
            <aside style={s.aside}>
              <div style={s.sideCard} className="side-card">
                <div style={s.videoWrap}>
                  {freePreviewIdx !== -1
                    ? <VideoPlayer url={course?.curriculum[freePreviewIdx]?.videoUrl} width="100%" height="200px" />
                    : <div style={s.videoPlaceholder}><span style={{ fontSize: 36 }}>🎬</span><span style={{ fontSize: 12, color: "#64748B", marginTop: 6 }}>No preview</span></div>
                  }
                  <div style={s.videoLabel}>👁 Course Preview</div>
                </div>
                <div style={s.priceRow}>
                  <div style={s.price}>${course?.pricing}</div>
                  <div style={s.priceBadge}>Best Value</div>
                </div>
                <button style={{ ...s.enrollBtn, ...(paying ? s.enrollBtnLoading : {}) }} className={paying ? "" : "enroll-btn"} onClick={handleCreatePayment} disabled={paying}>
                  {paying ? "⏳ Processing..." : `🛒 Enroll Now — $${course?.pricing}`}
                </button>
                <div style={s.moneyBack}>🔒 30-day money-back guarantee</div>
                <div style={s.includesTitle}>This course includes:</div>
                <div style={s.includesList}>
                  {[
                    { icon: "🎬", t: `${totalLessons} on-demand video lessons` },
                    { icon: "📱", t: "Access on mobile & desktop" },
                    { icon: "♾️", t: "Full lifetime access" },
                    { icon: "🏆", t: "Certificate of completion" },
                    { icon: "💬", t: "Community & Q&A support" },
                    { icon: "🌐", t: `Language: ${course?.primaryLanguage}` },
                  ].map(item => (
                    <div key={item.t} style={s.includeItem}>
                      <span>{item.icon}</span><span style={s.includeText}>{item.t}</span>
                    </div>
                  ))}
                </div>
                {freeLessons > 0 && (
                  <div style={s.freeSection}>
                    <div style={s.freeSectionTitle}>🆓 Free Preview Lessons</div>
                    {course?.curriculum?.filter(c => c.freePreview).map((item, i) => (
                      <button key={item._id || i} style={s.freeLessonBtn} className="free-lesson-btn" onClick={() => handleSetFreePreview(item)}>
                        <span style={{ color: "#EF4444" }}>▶</span>
                        <span style={s.freeLessonTitle}>{item.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>

        {/* DIALOG */}
        {showFreePreviewDialog && (
          <div style={s.overlay} onClick={() => { setShowFreePreviewDialog(false); setDisplayCurrentVideoFreePreview(null); }}>
            <div style={s.dialog} onClick={e => e.stopPropagation()} className="cd-dialog">
              <div style={s.dialogHeader}>
                <h3 style={s.dialogTitle}>🎬 Course Preview</h3>
                <button style={s.dialogClose} className="dialog-close" onClick={() => { setShowFreePreviewDialog(false); setDisplayCurrentVideoFreePreview(null); }}>✕</button>
              </div>
              <div style={{ background: "#1E293B", padding: "0" }}>
                <VideoPlayer url={displayCurrentVideoFreePreview} width="100%" height="320px" />
              </div>
              <div style={{ padding: "18px 22px" }}>
                <div style={s.dialogLessonsTitle}>More Free Previews</div>
                {course?.curriculum?.filter(i => i.freePreview).map((item, i) => (
                  <button key={item._id || i}
                    style={{ ...s.dialogLessonRow, background: displayCurrentVideoFreePreview === item.videoUrl ? "rgba(239,68,68,0.06)" : "transparent", color: displayCurrentVideoFreePreview === item.videoUrl ? "#EF4444" : "#1E293B", borderColor: displayCurrentVideoFreePreview === item.videoUrl ? "rgba(239,68,68,0.3)" : "#E2E8F0" }}
                    className="dialog-lesson"
                    onClick={() => handleSetFreePreview(item)}
                  >
                    <span style={{ color: "#EF4444", fontSize: 13 }}>▶</span>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{item.title}</span>
                  </button>
                ))}
              </div>
              <div style={s.dialogFooter}>
                <button style={s.dialogEnrollBtn} className="enroll-btn" onClick={() => { setShowFreePreviewDialog(false); handleCreatePayment(); }}>
                  🛒 Enroll — ${course?.pricing}
                </button>
                <button style={s.dialogCloseBtn} onClick={() => { setShowFreePreviewDialog(false); setDisplayCurrentVideoFreePreview(null); }}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ── WARM SLATE THEME ──────────────────────────────────────────────────────────
const RED          = "#EF4444";
const SLATE_PRIMARY = "#1E293B";
const SLATE_BG     = "#F8FAFC";
const SLATE_CARD   = "#FFFFFF";
const SLATE_BORDER = "#E2E8F0";
const TEXT_PRIMARY = "#1E293B";
const TEXT_SEC     = "#94A3B8";
const TEXT_MUTED   = "#64748B";

const s = {
  root: { minHeight: "100vh", background: SLATE_BG, fontFamily: "'DM Sans','Segoe UI',sans-serif" },
  hero: { background: SLATE_PRIMARY, borderBottom: `1px solid #334155`, padding: "52px 0 44px", position: "relative", overflow: "hidden" },
  heroDots: { position: "absolute", inset: 0, backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)`, backgroundSize: "28px 28px", pointerEvents: "none" },
  heroInner: { maxWidth: 1280, margin: "0 auto", padding: "0 24px", maxWidth: 760 },
  heroBreadcrumb: { display: "flex", alignItems: "center", gap: 6, marginBottom: 18 },
  bItem: { fontSize: 12, color: "#94A3B8", cursor: "pointer" },
  bSep: { fontSize: 12, color: "#475569" },
  heroCategory: { display: "inline-block", fontSize: 11, fontWeight: 700, color: RED, background: "rgba(239,68,68,0.12)", border: `1px solid rgba(239,68,68,0.25)`, padding: "3px 12px", borderRadius: 99, marginBottom: 14, textTransform: "uppercase", letterSpacing: "0.5px" },
  heroTitle: { fontSize: "clamp(22px,3.2vw,40px)", fontWeight: 800, color: "#F8FAFC", letterSpacing: "-1px", lineHeight: 1.2, marginBottom: 10 },
  heroSubtitle: { fontSize: 16, color: "#CBD5E1", lineHeight: 1.65, marginBottom: 18 },
  heroMeta: { display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 18 },
  metaItem: { fontSize: 12, color: "#94A3B8" },
  heroPills: { display: "flex", gap: 8, flexWrap: "wrap" },
  heroPill: { fontSize: 12, color: "#CBD5E1", background: "#334155", border: `1px solid #475569`, padding: "4px 12px", borderRadius: 99 },

  stickyTabs: { background: SLATE_CARD, borderBottom: `1px solid ${SLATE_BORDER}`, position: "sticky", top: 68, zIndex: 50 },
  stickyInner: { maxWidth: 1280, margin: "0 auto", padding: "0 24px", display: "flex", gap: 0 },
  tabBtn: { padding: "15px 22px", background: "transparent", border: "none", fontSize: 14, fontWeight: 600, color: TEXT_MUTED, cursor: "pointer", position: "relative", transition: "color .2s" },
  tabBtnActive: { color: SLATE_PRIMARY },
  tabLine: { position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: RED, borderRadius: "2px 2px 0 0" },

  body: { maxWidth: 1280, margin: "0 auto", padding: "28px 24px 60px" },
  bodyInner: { display: "flex", gap: 28, alignItems: "flex-start" },
  main: { flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 20 },

  card: { background: SLATE_CARD, borderRadius: 18, padding: "26px", border: `1px solid ${SLATE_BORDER}` },
  cardHeader: { display: "flex", alignItems: "center", gap: 10, marginBottom: 20, flexWrap: "wrap" },
  cardIcon: { width: 38, height: 38, borderRadius: 9, background: "rgba(239,68,68,0.08)", border: `1px solid rgba(239,68,68,0.15)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 },
  cardTitle: { fontSize: 18, fontWeight: 800, color: TEXT_PRIMARY, flex: 1 },
  currMeta: { fontSize: 12, color: TEXT_MUTED, background: "#F1F5F9", padding: "3px 10px", borderRadius: 99 },

  objGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 10 },
  objItem: { display: "flex", alignItems: "flex-start", gap: 9, padding: "9px 12px", background: "#F8FAFC", borderRadius: 9, transition: "all .2s", border: `1px solid ${SLATE_BORDER}` },
  checkIcon: { width: 20, height: 20, borderRadius: "50%", background: "rgba(239,68,68,0.1)", color: RED, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, flexShrink: 0 },
  objText: { fontSize: 13, color: TEXT_MUTED, lineHeight: 1.5 },

  descText: { fontSize: 14, color: TEXT_MUTED, lineHeight: 1.8 },

  currList: { display: "flex", flexDirection: "column", gap: 7 },
  lessonRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: 10, border: `1px solid ${SLATE_BORDER}`, transition: "all .2s" },
  lessonFree: { cursor: "pointer", background: "#F8FAFC" },
  lessonLocked: { cursor: "default", opacity: 0.55 },
  lessonLeft: { display: "flex", alignItems: "center", gap: 10 },
  lessonIcon: { width: 32, height: 32, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0 },
  lessonTitle: { fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY },
  freeLabel: { fontSize: 10, color: RED, fontWeight: 700, marginTop: 2 },
  previewBtn: { fontSize: 11, fontWeight: 700, color: RED, background: "rgba(239,68,68,0.08)", border: `1px solid rgba(239,68,68,0.2)`, padding: "3px 10px", borderRadius: 99 },

  instructorWrap: { display: "flex", alignItems: "flex-start", gap: 18, flexWrap: "wrap" },
  instructorAvatar: { width: 66, height: 66, borderRadius: 16, background: SLATE_PRIMARY, color: "#FFFFFF", fontSize: 22, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  instructorName: { fontSize: 19, fontWeight: 800, color: TEXT_PRIMARY, marginBottom: 5 },

  aside: { width: 340, flexShrink: 0, position: "sticky", top: 120 },
  sideCard: { background: SLATE_CARD, borderRadius: 18, overflow: "hidden", border: `1px solid ${SLATE_BORDER}`, boxShadow: "0 4px 16px rgba(30,41,59,0.06)" },
  videoWrap: { position: "relative", background: "#1E293B" },
  videoPlaceholder: { height: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" },
  videoLabel: { position: "absolute", bottom: 8, left: 10, fontSize: 11, color: "#F8FAFC", background: "rgba(0,0,0,.55)", padding: "2px 9px", borderRadius: 99, backdropFilter: "blur(4px)" },
  priceRow: { display: "flex", alignItems: "center", gap: 10, padding: "18px 18px 0" },
  price: { fontSize: 32, fontWeight: 800, color: TEXT_PRIMARY, letterSpacing: "-1px" },
  priceBadge: { fontSize: 10, fontWeight: 700, color: RED, background: "rgba(239,68,68,0.08)", border: `1px solid rgba(239,68,68,0.2)`, padding: "3px 9px", borderRadius: 99 },
  enrollBtn: { margin: "12px 18px 0", width: "calc(100% - 36px)", padding: "14px", background: RED, border: "none", borderRadius: 11, color: "#FFFFFF", fontSize: 14, fontWeight: 800, cursor: "pointer", display: "block", transition: "all .2s" },
  enrollBtnLoading: { background: SLATE_BORDER, color: TEXT_MUTED, cursor: "not-allowed" },
  moneyBack: { textAlign: "center", fontSize: 11, color: TEXT_MUTED, padding: "8px 18px 0" },
  includesTitle: { fontSize: 12, fontWeight: 700, color: TEXT_PRIMARY, padding: "16px 18px 8px", borderTop: `1px solid ${SLATE_BORDER}`, marginTop: 12, textTransform: "uppercase", letterSpacing: "0.5px" },
  includesList: { padding: "0 18px", display: "flex", flexDirection: "column", gap: 9 },
  includeItem: { display: "flex", alignItems: "center", gap: 9, fontSize: 12 },
  includeText: { color: TEXT_MUTED },
  freeSection: { padding: "14px 18px 18px", borderTop: `1px solid ${SLATE_BORDER}`, marginTop: 12 },
  freeSectionTitle: { fontSize: 12, fontWeight: 700, color: RED, marginBottom: 9 },
  freeLessonBtn: { display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "8px 10px", background: "#F8FAFC", border: `1px solid ${SLATE_BORDER}`, borderRadius: 7, cursor: "pointer", marginBottom: 5, transition: "all .2s" },
  freeLessonTitle: { fontSize: 12, color: TEXT_MUTED, textAlign: "left", fontWeight: 500 },

  overlay: { position: "fixed", inset: 0, background: "rgba(30,41,59,0.7)", backdropFilter: "blur(6px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, animation: "fadeIn .2s ease" },
  dialog: { background: SLATE_CARD, borderRadius: 20, width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto", border: `1px solid ${SLATE_BORDER}`, boxShadow: "0 24px 80px rgba(30,41,59,0.2)", animation: "slideUp .3s ease" },
  dialogHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 22px", borderBottom: `1px solid ${SLATE_BORDER}` },
  dialogTitle: { fontSize: 16, fontWeight: 800, color: TEXT_PRIMARY },
  dialogClose: { width: 32, height: 32, borderRadius: 7, background: "#F1F5F9", border: "none", cursor: "pointer", fontSize: 13, color: TEXT_MUTED, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 },
  dialogLessonsTitle: { fontSize: 11, fontWeight: 700, color: TEXT_MUTED, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" },
  dialogLessonRow: { display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "9px 12px", borderRadius: 9, border: `1px solid`, cursor: "pointer", marginBottom: 5, transition: "all .15s" },
  dialogFooter: { display: "flex", gap: 10, padding: "14px 22px", borderTop: `1px solid ${SLATE_BORDER}` },
  dialogEnrollBtn: { flex: 1, padding: "12px", background: RED, border: "none", borderRadius: 10, color: "#FFFFFF", fontSize: 14, fontWeight: 800, cursor: "pointer" },
  dialogCloseBtn: { padding: "12px 20px", background: "#F1F5F9", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", color: TEXT_MUTED },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
  @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
  @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }

  .cd-tab:hover { color:#1E293B!important; }
  .obj-item:hover { background:rgba(239,68,68,0.04)!important; transform:translateX(4px); }
  .lesson-free:hover { background:rgba(239,68,68,0.03)!important; border-color:rgba(239,68,68,0.2)!important; transform:translateX(3px); }
  .enroll-btn:hover { background:#DC2626!important; transform:translateY(-2px)!important; box-shadow:0 8px 24px rgba(239,68,68,.3)!important; }
  .free-lesson-btn:hover { border-color:rgba(239,68,68,.25)!important; background:rgba(239,68,68,0.03)!important; }
  .dialog-close:hover { background:#FEE2E2!important; color:#EF4444!important; }
  .dialog-lesson:hover { background:rgba(239,68,68,0.04)!important; }
  .side-card:hover { box-shadow:0 16px 48px rgba(30,41,59,0.1)!important; transition:box-shadow .3s ease; }
`;