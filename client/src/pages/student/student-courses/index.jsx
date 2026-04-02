import { AuthContext } from "@/context/auth-context";
import { StudentContext } from "@/context/student-context";
import { fetchStudentBoughtCoursesService } from "@/services";
import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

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

function SkeletonCard() {
  return (
    <div style={sk.card}>
      <div style={sk.img} />
      <div style={{ padding: 18 }}>
        <div style={sk.line("55%", 11)} />
        <div style={sk.line("80%", 15)} />
        <div style={sk.line("45%", 12)} />
        <div style={{ marginTop: 14 }}><div style={sk.line("100%", 8)} /><div style={sk.bar} /></div>
        <div style={{ ...sk.line("100%", 38), borderRadius: 9, marginTop: 14 }} />
      </div>
    </div>
  );
}
const sk = {
  card: { background: "#FFFFFF", borderRadius: 16, overflow: "hidden", border: "1px solid #E2E8F0" },
  img: { height: 176, background: "linear-gradient(90deg,#F1F5F9 25%,#E2E8F0 50%,#F1F5F9 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" },
  line: (w, h) => ({ height: h, width: w, background: "linear-gradient(90deg,#F1F5F9 25%,#E2E8F0 50%,#F1F5F9 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite", borderRadius: 6, marginBottom: 9 }),
  bar: { height: 5, width: "100%", background: "linear-gradient(90deg,#F1F5F9 25%,#E2E8F0 50%,#F1F5F9 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite", borderRadius: 99, marginTop: 5 },
};

function StatCard({ icon, label, value, color, delay, inView }) {
  return (
    <div style={{ ...s.statCard, borderTop: `2px solid ${color}`, opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(24px)", transition: `all .5s ease ${delay}s` }} className="stat-card">
      <div style={{ ...s.statIcon, background: `${color}14`, color }}>{icon}</div>
      <div>
        <div style={s.statValue}>{value}</div>
        <div style={s.statLabel}>{label}</div>
      </div>
    </div>
  );
}

// Warm slate-appropriate accent colors
const ACCENT_COLORS = ["#EF4444", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#06B6D4"];

function CourseCard({ course, index, inView, onNavigate }) {
  const [hovered, setHovered] = useState(false);
  const progress = course?.progress || Math.floor(Math.random() * 80) + 10;
  const color = ACCENT_COLORS[index % ACCENT_COLORS.length];
  return (
    <div
      style={{ ...s.courseCard, opacity: inView ? 1 : 0, transform: inView ? (hovered ? "translateY(-6px)" : "translateY(0)") : "translateY(32px)", transition: `opacity .55s ease ${index * .08}s, transform .3s ease, box-shadow .3s ease`, boxShadow: hovered ? "0 20px 48px rgba(30,41,59,0.12)" : "0 2px 10px rgba(30,41,59,0.06)", borderColor: hovered ? color : "#E2E8F0" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={s.courseImgWrap}>
        {course?.courseImage
          ? <img src={course.courseImage} alt={course.title} style={{ ...s.courseImg, transform: hovered ? "scale(1.05)" : "scale(1)", transition: "transform .4s ease" }} />
          : <div style={{ ...s.courseImgPlaceholder }}><span style={{ fontSize: 48 }}>📚</span></div>
        }
        <div style={{ ...s.progressBadge, background: color, color: "#FFFFFF" }}>{progress}% done</div>
        <div style={{ ...s.colorBar, background: color }} />
      </div>
      <div style={s.courseBody}>
        <div style={{ ...s.catChip, color, background: `${color}12`, border: `1px solid ${color}25` }}>
          {course?.category || "Course"}
        </div>
        <h3 style={s.courseTitle}>{course?.title}</h3>
        <p style={s.courseInstructor}>👨‍🏫 {course?.instructorName}</p>
        <div style={s.progressSection}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={s.progressLabel}>Progress</span>
            <span style={{ fontSize: 12, fontWeight: 700, color }}>{progress}%</span>
          </div>
          <div style={s.progressTrack}>
            <div style={{ ...s.progressFill, width: inView ? `${progress}%` : "0%", background: color, transition: `width 1.2s ease ${index * .08 + .4}s` }} />
          </div>
        </div>
        <button style={{ ...s.watchBtn, background: color, color: "#FFFFFF" }} className="watch-btn" onClick={() => onNavigate(`/course-progress/${course?.courseId}`)}>
          <span style={{ fontSize: 14 }}>▶</span>
          {progress > 0 ? "Continue Learning" : "Start Watching"}
        </button>
      </div>
    </div>
  );
}

export default function StudentCoursesPage() {
  const { auth } = useContext(AuthContext);
  const { studentBoughtCoursesList, setStudentBoughtCoursesList } = useContext(StudentContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBy, setFilterBy] = useState("all");
  const [pageVisible, setPageVisible] = useState(false);
  const [statsRef, statsInView] = useInView(0.2);
  const [coursesRef, coursesInView] = useInView(0.05);

  async function fetchStudentBoughtCourses() {
    setLoading(true);
    const response = await fetchStudentBoughtCoursesService(auth?.user?._id);
    if (response?.success) setStudentBoughtCoursesList(response?.data);
    setLoading(false);
  }

  useEffect(() => { fetchStudentBoughtCourses(); setTimeout(() => setPageVisible(true), 80); }, []);

  const courses = studentBoughtCoursesList || [];
  const filtered = courses.filter(c => {
    const match = c?.title?.toLowerCase().includes(searchQuery.toLowerCase()) || c?.instructorName?.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterBy === "all") return match;
    if (filterBy === "inprogress") return match && (c?.progress || 0) > 0 && (c?.progress || 0) < 100;
    if (filterBy === "completed") return match && (c?.progress || 0) >= 100;
    if (filterBy === "new") return match && (c?.progress || 0) === 0;
    return match;
  });

  const completed = courses.filter(c => (c?.progress || 0) >= 100).length;
  const inProgress = courses.filter(c => (c?.progress || 0) > 0 && (c?.progress || 0) < 100).length;
  const avgProgress = courses.length > 0 ? Math.round(courses.reduce((a, c) => a + (c?.progress || 0), 0) / courses.length) : 0;

  return (
    <>
      <style>{CSS}</style>
      <div style={s.root}>
        {/* PAGE HEADER */}
        <div style={{ ...s.pageHeader, opacity: pageVisible ? 1 : 0, transform: pageVisible ? "translateY(0)" : "translateY(-16px)", transition: "all .6s ease" }}>
          <div style={s.container}>
            <div style={s.headerRow}>
              <div>
                <div style={s.breadcrumb}>
                  <span style={s.breadcrumbItem} onClick={() => navigate("/")}>Home</span>
                  <span style={s.breadcrumbSep}>›</span>
                  <span style={{ ...s.breadcrumbItem, color: "#EF4444", fontWeight: 600 }}>My Courses</span>
                </div>
                <h1 style={s.pageTitle}>My Learning <span style={s.titleAccent}>Dashboard</span></h1>
                <p style={s.pageSub}>Welcome back, <strong style={{ color: "#1E293B" }}>{auth?.user?.userName || "Learner"}</strong>! Keep the momentum going 🔥</p>
              </div>
              <button style={s.exploreBtn} className="explore-btn" onClick={() => navigate("/courses")}>+ Explore More Courses</button>
            </div>
          </div>
        </div>

        <div style={s.container}>
          {/* STATS */}
          <div ref={statsRef} style={s.statsGrid}>
            <StatCard icon="📚" label="Total Enrolled" value={courses.length} color="#EF4444" delay={0} inView={statsInView} />
            <StatCard icon="🔄" label="In Progress" value={inProgress} color="#F59E0B" delay={.1} inView={statsInView} />
            <StatCard icon="✅" label="Completed" value={completed} color="#10B981" delay={.2} inView={statsInView} />
            <StatCard icon="📈" label="Avg. Progress" value={`${avgProgress}%`} color="#3B82F6" delay={.3} inView={statsInView} />
          </div>

          {/* FILTER BAR */}
          <div style={{ ...s.filterBar, opacity: pageVisible ? 1 : 0, transform: pageVisible ? "translateY(0)" : "translateY(16px)", transition: "all .6s ease .3s" }}>
            <div style={s.searchBox} className="search-box-f">
              <span style={{ fontSize: 15 }}>🔍</span>
              <input style={s.searchInput} placeholder="Search your courses..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              {searchQuery && <button style={s.clearBtn} onClick={() => setSearchQuery("")}>✕</button>}
            </div>
            <div style={s.filterTabs}>
              {[{ key: "all", label: "All" }, { key: "inprogress", label: "In Progress" }, { key: "completed", label: "Completed" }, { key: "new", label: "Not Started" }].map(f => (
                <button key={f.key} style={{ ...s.filterTab, ...(filterBy === f.key ? s.filterTabActive : {}) }} className={filterBy === f.key ? "" : "filter-tab"} onClick={() => setFilterBy(f.key)}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* COURSES */}
          <div ref={coursesRef}>
            {loading ? (
              <div style={s.coursesGrid}>{Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}</div>
            ) : filtered.length > 0 ? (
              <>
                <div style={{ marginBottom: 16 }}>
                  <span style={{ fontSize: 13, color: "#64748B" }}>Showing <strong style={{ color: "#1E293B" }}>{filtered.length}</strong> course{filtered.length !== 1 ? "s" : ""}</span>
                </div>
                <div style={s.coursesGrid}>
                  {filtered.map((course, i) => <CourseCard key={course._id} course={course} index={i} inView={coursesInView} onNavigate={navigate} />)}
                </div>
              </>
            ) : (
              <div style={s.emptyState}>
                <div style={{ fontSize: 52, marginBottom: 14 }}>{searchQuery ? "🔍" : "📭"}</div>
                <h2 style={s.emptyTitle}>{searchQuery ? `No courses match "${searchQuery}"` : "No courses yet"}</h2>
                <p style={s.emptySub}>{searchQuery ? "Try a different search or clear filters." : "You haven't enrolled in any courses yet. Start exploring!"}</p>
                <button style={s.emptyBtn} className="empty-btn" onClick={() => { setSearchQuery(""); setFilterBy("all"); if (!searchQuery) navigate("/courses"); }}>
                  {searchQuery ? "Clear Search" : "Browse Courses"}
                </button>
              </div>
            )}
          </div>

          {/* CONTINUE BANNER */}
          {!loading && inProgress > 0 && (
            <div style={s.continueBanner}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ fontSize: 34 }}>🎯</span>
                <div>
                  <div style={s.bannerTitle}>Keep going! You're making great progress</div>
                  <div style={s.bannerSub}>You have {inProgress} course{inProgress > 1 ? "s" : ""} in progress. Don't break your streak!</div>
                </div>
              </div>
              <button style={s.bannerBtn} className="banner-btn" onClick={() => setFilterBy("inprogress")}>View In Progress →</button>
            </div>
          )}
        </div>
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
  container: { maxWidth: 1280, margin: "0 auto", padding: "0 24px" },
  pageHeader: { background: SLATE_PRIMARY, borderBottom: `1px solid #334155`, padding: "44px 0 36px" },
  headerRow: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 },
  breadcrumb: { display: "flex", alignItems: "center", gap: 6, marginBottom: 10 },
  breadcrumbItem: { fontSize: 13, color: "#94A3B8", cursor: "pointer" },
  breadcrumbSep: { fontSize: 13, color: "#475569" },
  pageTitle: { fontSize: "clamp(24px,3.5vw,38px)", fontWeight: 800, color: "#F8FAFC", letterSpacing: "-1px", marginBottom: 6 },
  titleAccent: { color: RED },
  pageSub: { fontSize: 14, color: "#94A3B8" },
  exploreBtn: { padding: "11px 22px", background: "transparent", border: `1.5px solid #475569`, borderRadius: 11, color: "#94A3B8", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all .2s", flexShrink: 0 },

  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: 14, margin: "-26px 0 28px" },
  statCard: { background: SLATE_CARD, borderRadius: 14, padding: "18px", display: "flex", alignItems: "center", gap: 14, border: `1px solid ${SLATE_BORDER}`, boxShadow: "0 2px 8px rgba(30,41,59,0.06)" },
  statIcon: { width: 44, height: 44, borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 },
  statValue: { fontSize: 24, fontWeight: 800, color: TEXT_PRIMARY, letterSpacing: "-0.5px", lineHeight: 1 },
  statLabel: { fontSize: 12, color: TEXT_MUTED, marginTop: 4 },

  filterBar: { display: "flex", alignItems: "center", gap: 14, background: SLATE_CARD, borderRadius: 14, padding: "12px 14px", border: `1px solid ${SLATE_BORDER}`, marginBottom: 24, flexWrap: "wrap", boxShadow: "0 2px 8px rgba(30,41,59,0.04)" },
  searchBox: { display: "flex", alignItems: "center", gap: 8, background: "#F8FAFC", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 9, padding: "8px 12px", flex: "1 1 200px", minWidth: 160 },
  searchInput: { flex: 1, border: "none", outline: "none", fontSize: 13, background: "transparent", color: TEXT_PRIMARY },
  clearBtn: { background: "none", border: "none", cursor: "pointer", color: TEXT_MUTED, fontSize: 12 },
  filterTabs: { display: "flex", gap: 6, flexWrap: "wrap" },
  filterTab: { padding: "6px 14px", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 99, background: "transparent", fontSize: 12, fontWeight: 500, color: TEXT_SEC, cursor: "pointer", transition: "all .2s" },
  filterTabActive: { background: "rgba(239,68,68,0.08)", borderColor: RED, color: RED, fontWeight: 700 },

  coursesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(285px,1fr))", gap: 20, marginBottom: 36 },
  courseCard: { background: SLATE_CARD, borderRadius: 16, overflow: "hidden", cursor: "pointer", border: `1px solid ${SLATE_BORDER}`, transition: "all .3s ease" },
  courseImgWrap: { position: "relative", height: 178, overflow: "hidden" },
  courseImg: { width: "100%", height: "100%", objectFit: "cover" },
  courseImgPlaceholder: { width: "100%", height: "100%", background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center" },
  progressBadge: { position: "absolute", bottom: 10, right: 10, fontSize: 10, fontWeight: 800, padding: "3px 9px", borderRadius: 99 },
  colorBar: { position: "absolute", bottom: 0, left: 0, right: 0, height: 3 },
  courseBody: { padding: 16 },
  catChip: { display: "inline-block", fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 99, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" },
  courseTitle: { fontSize: 14, fontWeight: 700, color: TEXT_PRIMARY, marginBottom: 5, lineHeight: 1.35 },
  courseInstructor: { fontSize: 12, color: TEXT_MUTED, marginBottom: 13 },
  progressSection: { marginBottom: 14 },
  progressLabel: { fontSize: 11, color: TEXT_MUTED },
  progressTrack: { height: 5, background: "#E2E8F0", borderRadius: 99, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 99 },
  watchBtn: { width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "10px", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all .2s" },

  emptyState: { textAlign: "center", padding: "72px 24px", background: SLATE_CARD, borderRadius: 18, border: `1px solid ${SLATE_BORDER}`, margin: "0 0 36px" },
  emptyTitle: { fontSize: 20, fontWeight: 800, color: TEXT_PRIMARY, marginBottom: 8 },
  emptySub: { fontSize: 14, color: TEXT_SEC, marginBottom: 24, maxWidth: 380, margin: "0 auto 24px" },
  emptyBtn: { padding: "11px 26px", background: RED, border: "none", borderRadius: 11, color: "#FFFFFF", fontSize: 14, fontWeight: 700, cursor: "pointer" },

  continueBanner: { display: "flex", alignItems: "center", justifyContent: "space-between", background: SLATE_CARD, border: `1px solid ${SLATE_BORDER}`, borderLeft: `3px solid ${RED}`, borderRadius: 16, padding: "22px 24px", marginBottom: 36, flexWrap: "wrap", gap: 14, boxShadow: "0 2px 8px rgba(30,41,59,0.04)" },
  bannerTitle: { fontWeight: 700, fontSize: 15, color: TEXT_PRIMARY, marginBottom: 3 },
  bannerSub: { fontSize: 13, color: TEXT_MUTED },
  bannerBtn: { padding: "10px 20px", background: "rgba(239,68,68,0.08)", border: `1.5px solid rgba(239,68,68,0.2)`, borderRadius: 9, color: RED, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all .2s", flexShrink: 0 },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
  .stat-card:hover { transform:translateY(-3px)!important; box-shadow:0 10px 28px rgba(30,41,59,0.1)!important; transition:all .25s ease!important; }
  .filter-tab:hover { border-color:#EF4444!important; color:#EF4444!important; }
  .watch-btn:hover { opacity:.85!important; transform:translateY(-1px)!important; }
  .explore-btn:hover { border-color:#EF4444!important; color:#EF4444!important; }
  .banner-btn:hover { background:rgba(239,68,68,0.15)!important; }
  .empty-btn:hover { background:#DC2626!important; }
  .search-box-f:focus-within { border-color:#EF4444!important; }
`;