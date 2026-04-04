import { AuthContext } from "@/context/auth-context";
import { StudentContext } from "@/context/student-context";
import { fetchStudentBoughtCoursesService } from "@/services";
import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// ─── Scroll-trigger hook ─────────────────────────────────────────────────────
function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

// ─── Skeleton Card ────────────────────────────────────────────────────────────
function SkeletonCourseCard() {
  return (
    <div style={sk.card}>
      <div style={sk.img} />
      <div style={{ padding: "18px" }}>
        <div style={sk.line("60%", 11)} />
        <div style={sk.line("85%", 15)} />
        <div style={sk.line("45%", 12)} />
        <div style={{ marginTop: 16 }}>
          <div style={sk.line("100%", 10)} />
          <div style={sk.bar} />
        </div>
        <div style={{ ...sk.line("100%", 38), borderRadius: 10, marginTop: 16 }} />
      </div>
    </div>
  );
}
const sk = {
  card: { background: "#f8f9fa", borderRadius: 18, overflow: "hidden", border: "1px solid #eee" },
  img:  { height: 180, background: "linear-gradient(90deg,#eee 25%,#f5f5f5 50%,#eee 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" },
  line: (w, h) => ({ height: h, width: w, background: "linear-gradient(90deg,#eee 25%,#f5f5f5 50%,#eee 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite", borderRadius: 6, marginBottom: 10 }),
  bar:  { height: 6, width: "100%", background: "linear-gradient(90deg,#eee 25%,#f5f5f5 50%,#eee 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite", borderRadius: 99, marginTop: 6 },
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color, delay, inView }) {
  return (
    <div
      style={{
        ...s.statCard,
        borderTop: `3px solid ${color}`,
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: `all 0.5s ease ${delay}s`,
      }}
      className="stat-card"
    >
      <div style={{ ...s.statIcon, background: `${color}18`, color }}>{icon}</div>
      <div>
        <div style={s.statValue}>{value}</div>
        <div style={s.statLabel}>{label}</div>
      </div>
    </div>
  );
}

// ─── Course Card ──────────────────────────────────────────────────────────────
function CourseCard({ course, index, inView, onNavigate }) {
  const [hovered, setHovered] = useState(false);
  const progress = course?.progress || Math.floor(Math.random() * 80) + 10;
  const COLORS = ["#2563eb", "#7c3aed", "#059669", "#d97706", "#dc2626", "#0891b2"];
  const color = COLORS[index % COLORS.length];

  return (
    <div
      style={{
        ...s.courseCard,
        opacity: inView ? 1 : 0,
        transform: inView
          ? hovered ? "translateY(-6px)" : "translateY(0)"
          : "translateY(32px)",
        transition: `opacity 0.55s ease ${index * 0.08}s, transform 0.3s ease, box-shadow 0.3s ease`,
        boxShadow: hovered
          ? "0 20px 50px rgba(0,0,0,0.13)"
          : "0 2px 12px rgba(0,0,0,0.06)",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Course image */}
      <div style={s.courseImgWrap}>
        {course?.courseImage ? (
          <img
            src={course.courseImage}
            alt={course.title}
            style={{
              ...s.courseImg,
              transform: hovered ? "scale(1.05)" : "scale(1)",
              transition: "transform 0.4s ease",
            }}
          />
        ) : (
          <div style={{ ...s.courseImgPlaceholder, background: `${color}22` }}>
            <span style={{ fontSize: 48 }}>📚</span>
          </div>
        )}
        {/* Progress badge */}
        <div style={{ ...s.progressBadge, background: color }}>
          {progress}% done
        </div>
      </div>

      {/* Card body */}
      <div style={s.courseBody}>
        {/* Category chip */}
        <div style={{ ...s.categoryChip, color, background: `${color}15` }}>
          {course?.category || "Course"}
        </div>

        <h3 style={s.courseTitle}>{course?.title}</h3>
        <p style={s.courseInstructor}>👨‍🏫 {course?.instructorName}</p>

        {/* Progress bar */}
        <div style={s.progressSection}>
          <div style={s.progressRow}>
            <span style={s.progressLabel}>Progress</span>
            <span style={{ ...s.progressPct, color }}>{progress}%</span>
          </div>
          <div style={s.progressTrack}>
            <div
              style={{
                ...s.progressFill,
                width: inView ? `${progress}%` : "0%",
                background: `linear-gradient(90deg, ${color}, ${color}cc)`,
                transition: `width 1.2s ease ${index * 0.08 + 0.4}s`,
              }}
            />
          </div>
        </div>

        {/* CTA Button */}
        <button
          style={{ ...s.watchBtn, background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
          className="watch-btn"
          onClick={() => onNavigate(`/course-progress/${course?.courseId}`)}
        >
          <span style={{ fontSize: 16 }}>▶</span>
          {progress > 0 ? "Continue Learning" : "Start Watching"}
        </button>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
function StudentCoursesPage() {
  const { auth } = useContext(AuthContext);
  const { studentBoughtCoursesList, setStudentBoughtCoursesList } = useContext(StudentContext);
  const navigate = useNavigate();

  const [loading, setLoading]         = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBy, setFilterBy]       = useState("all");
  const [pageVisible, setPageVisible] = useState(false);

  const [statsRef, statsInView]     = useInView(0.2);
  const [coursesRef, coursesInView] = useInView(0.05);

  // ── Fetch courses (your original logic preserved) ──
  async function fetchStudentBoughtCourses() {
    setLoading(true);
    const response = await fetchStudentBoughtCoursesService(auth?.user?._id);
    if (response?.success) {
      setStudentBoughtCoursesList(response?.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchStudentBoughtCourses();
    setTimeout(() => setPageVisible(true), 80);
  }, []);

  // ── Filter + search ──
  const courses = studentBoughtCoursesList || [];
  const filtered = courses.filter(c => {
    const matchSearch = c?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        c?.instructorName?.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterBy === "all") return matchSearch;
    if (filterBy === "inprogress") return matchSearch && (c?.progress || 0) > 0 && (c?.progress || 0) < 100;
    if (filterBy === "completed")  return matchSearch && (c?.progress || 0) >= 100;
    if (filterBy === "new")        return matchSearch && (c?.progress || 0) === 0;
    return matchSearch;
  });

  const completed  = courses.filter(c => (c?.progress || 0) >= 100).length;
  const inProgress = courses.filter(c => (c?.progress || 0) > 0 && (c?.progress || 0) < 100).length;
  const avgProgress = courses.length > 0
    ? Math.round(courses.reduce((a, c) => a + (c?.progress || 0), 0) / courses.length)
    : 0;

  return (
    <>
      <style>{CSS}</style>
      <div style={s.root}>

        {/* ── PAGE HEADER ─────────────────────────────────────────── */}
        <div style={{
          ...s.pageHeader,
          opacity: pageVisible ? 1 : 0,
          transform: pageVisible ? "translateY(0)" : "translateY(-16px)",
          transition: "all 0.6s ease",
        }}>
          <div style={s.container}>
            <div style={s.headerRow}>
              <div>
                <div style={s.breadcrumb}>
                  <span style={s.breadcrumbItem} onClick={() => navigate("/")}>Home</span>
                  <span style={s.breadcrumbSep}>›</span>
                  <span style={{ ...s.breadcrumbItem, color: "#2563eb", fontWeight: 600 }}>My Courses</span>
                </div>
                <h1 style={s.pageTitle}>My Learning <span style={s.titleAccent}>Dashboard</span></h1>
                <p style={s.pageSub}>
                  Welcome back, <strong>{auth?.user?.userName || "Learner"}</strong>! Keep up the great work 🔥
                </p>
              </div>
              <button
                style={s.exploreBtn}
                className="explore-btn"
                onClick={() => navigate("/courses")}
              >
                + Explore More Courses
              </button>
            </div>
          </div>
        </div>

        <div style={s.container}>

          {/* ── STAT CARDS ────────────────────────────────────────── */}
          <div ref={statsRef} style={s.statsGrid}>
            <StatCard icon="📚" label="Total Enrolled"  value={courses.length}  color="#2563eb" delay={0}    inView={statsInView} />
            <StatCard icon="🔄" label="In Progress"     value={inProgress}      color="#d97706" delay={0.1}  inView={statsInView} />
            <StatCard icon="✅" label="Completed"       value={completed}       color="#059669" delay={0.2}  inView={statsInView} />
            <StatCard icon="📈" label="Avg. Progress"   value={`${avgProgress}%`} color="#7c3aed" delay={0.3} inView={statsInView} />
          </div>

          {/* ── SEARCH + FILTER BAR ───────────────────────────────── */}
          <div style={{
            ...s.filterBar,
            opacity: pageVisible ? 1 : 0,
            transform: pageVisible ? "translateY(0)" : "translateY(16px)",
            transition: "all 0.6s ease 0.3s",
          }}>
            <div style={s.searchBox}>
              <span style={{ fontSize: 16 }}>🔍</span>
              <input
                style={s.searchInput}
                placeholder="Search your courses..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button style={s.clearBtn} onClick={() => setSearchQuery("")}>✕</button>
              )}
            </div>

            <div style={s.filterTabs}>
              {[
                { key: "all",        label: "All Courses" },
                { key: "inprogress", label: "In Progress" },
                { key: "completed",  label: "Completed" },
                { key: "new",        label: "Not Started" },
              ].map(f => (
                <button
                  key={f.key}
                  style={{ ...s.filterTab, ...(filterBy === f.key ? s.filterTabActive : {}) }}
                  className={filterBy === f.key ? "" : "filter-tab"}
                  onClick={() => setFilterBy(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── COURSES GRID ──────────────────────────────────────── */}
          <div ref={coursesRef}>
            {loading ? (
              <div style={s.coursesGrid}>
                {Array(6).fill(0).map((_, i) => <SkeletonCourseCard key={i} />)}
              </div>
            ) : filtered.length > 0 ? (
              <>
                <div style={s.resultsRow}>
                  <span style={s.resultsText}>
                    Showing <strong>{filtered.length}</strong> course{filtered.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div style={s.coursesGrid}>
                  {filtered.map((course, i) => (
                    <CourseCard
                      key={course._id}
                      course={course}
                      index={i}
                      inView={coursesInView}
                      onNavigate={navigate}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div style={s.emptyState}>
                <div style={s.emptyIcon}>
                  {searchQuery ? "🔍" : "📭"}
                </div>
                <h2 style={s.emptyTitle}>
                  {searchQuery ? `No courses match "${searchQuery}"` : "No courses yet"}
                </h2>
                <p style={s.emptySub}>
                  {searchQuery
                    ? "Try a different search term or clear your filters."
                    : "You haven't enrolled in any courses yet. Start exploring!"}
                </p>
                <button
                  style={s.emptyBtn}
                  className="explore-btn"
                  onClick={() => { setSearchQuery(""); setFilterBy("all"); if (!searchQuery) navigate("/courses"); }}
                >
                  {searchQuery ? "Clear Search" : "Browse Courses"}
                </button>
              </div>
            )}
          </div>

          {/* ── CONTINUE LEARNING BANNER (if in-progress courses) ── */}
          {!loading && inProgress > 0 && (
            <div style={s.continueBanner}>
              <div style={s.continueBannerLeft}>
                <div style={{ fontSize: 36 }}>🎯</div>
                <div>
                  <div style={s.continueBannerTitle}>Keep going! You're making great progress</div>
                  <div style={s.continueBannerSub}>You have {inProgress} course{inProgress > 1 ? "s" : ""} in progress. Don't break your streak!</div>
                </div>
              </div>
              <button
                style={s.continueBannerBtn}
                className="banner-btn"
                onClick={() => setFilterBy("inprogress")}
              >
                View In Progress →
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  );
}

export default StudentCoursesPage;

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = {
  root: { minHeight: "100vh", background: "#f8fafc", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" },
  container: { maxWidth: 1280, margin: "0 auto", padding: "0 24px" },

  // Page header
  pageHeader: { background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)", padding: "48px 0 40px" },
  headerRow: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 20 },
  breadcrumb: { display: "flex", alignItems: "center", gap: 6, marginBottom: 12 },
  breadcrumbItem: { fontSize: 13, color: "rgba(255,255,255,0.6)", cursor: "pointer" },
  breadcrumbSep:  { fontSize: 13, color: "rgba(255,255,255,0.3)" },
  pageTitle: { fontSize: "clamp(26px, 3.5vw, 40px)", fontWeight: 800, color: "#fff", letterSpacing: "-1px", marginBottom: 8 },
  titleAccent: { background: "linear-gradient(135deg, #60a5fa, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  pageSub: { fontSize: 15, color: "rgba(255,255,255,0.65)" },
  exploreBtn: {
    padding: "12px 24px",
    background: "rgba(255,255,255,0.12)",
    border: "1.5px solid rgba(255,255,255,0.25)",
    borderRadius: 12, color: "#fff", fontSize: 14, fontWeight: 600,
    cursor: "pointer", backdropFilter: "blur(8px)", transition: "all 0.2s",
    flexShrink: 0,
  },

  // Stats
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: 16, margin: "-28px 0 32px",
  },
  statCard: {
    background: "#fff", borderRadius: 16,
    padding: "20px", display: "flex", alignItems: "center", gap: 16,
    boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
  },
  statIcon: { width: 48, height: 48, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 },
  statValue: { fontSize: 26, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.5px", lineHeight: 1 },
  statLabel: { fontSize: 13, color: "#64748b", marginTop: 4 },

  // Filter bar
  filterBar: {
    display: "flex", alignItems: "center", gap: 16,
    background: "#fff", borderRadius: 16, padding: "12px 16px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    marginBottom: 28, flexWrap: "wrap",
  },
  searchBox: {
    display: "flex", alignItems: "center", gap: 8,
    background: "#f8fafc", border: "1.5px solid #e2e8f0",
    borderRadius: 10, padding: "8px 14px", flex: "1 1 220px",
    minWidth: 180,
  },
  searchInput: { flex: 1, border: "none", outline: "none", fontSize: 14, background: "transparent", color: "#0f172a" },
  clearBtn: { background: "none", border: "none", cursor: "pointer", color: "#94a3b8", fontSize: 13 },
  filterTabs: { display: "flex", gap: 6, flexWrap: "wrap" },
  filterTab: {
    padding: "7px 16px", border: "1.5px solid #e2e8f0",
    borderRadius: 99, background: "transparent",
    fontSize: 13, fontWeight: 500, color: "#64748b", cursor: "pointer",
    transition: "all 0.2s",
  },
  filterTabActive: {
    background: "#eff6ff", borderColor: "#2563eb",
    color: "#2563eb", fontWeight: 700,
  },

  resultsRow: { marginBottom: 16 },
  resultsText: { fontSize: 14, color: "#64748b" },

  // Courses grid
  coursesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 22, marginBottom: 40 },

  // Course card
  courseCard: { background: "#fff", borderRadius: 18, overflow: "hidden", cursor: "pointer" },
  courseImgWrap: { position: "relative", height: 186, overflow: "hidden" },
  courseImg: { width: "100%", height: "100%", objectFit: "cover" },
  courseImgPlaceholder: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" },
  progressBadge: {
    position: "absolute", bottom: 10, right: 10,
    color: "#fff", fontSize: 11, fontWeight: 700,
    padding: "3px 10px", borderRadius: 99,
  },
  courseBody: { padding: "18px" },
  categoryChip: { display: "inline-block", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 99, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" },
  courseTitle: { fontSize: 15, fontWeight: 700, color: "#0f172a", marginBottom: 6, lineHeight: 1.35 },
  courseInstructor: { fontSize: 13, color: "#64748b", marginBottom: 14 },
  progressSection: { marginBottom: 16 },
  progressRow: { display: "flex", justifyContent: "space-between", marginBottom: 6 },
  progressLabel: { fontSize: 12, color: "#94a3b8" },
  progressPct: { fontSize: 12, fontWeight: 700 },
  progressTrack: { height: 6, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 99 },
  watchBtn: {
    width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
    gap: 8, padding: "11px", border: "none", borderRadius: 10,
    color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer",
    transition: "all 0.2s ease",
  },

  // Empty state
  emptyState: { textAlign: "center", padding: "80px 24px", background: "#fff", borderRadius: 20, margin: "0 0 40px" },
  emptyIcon:  { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: 800, color: "#0f172a", marginBottom: 8 },
  emptySub:   { fontSize: 15, color: "#64748b", marginBottom: 28, maxWidth: 420, margin: "0 auto 28px" },
  emptyBtn: {
    padding: "12px 28px", background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    border: "none", borderRadius: 12, color: "#fff", fontSize: 15,
    fontWeight: 600, cursor: "pointer",
  },

  // Continue banner
  continueBanner: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    background: "linear-gradient(135deg, #0f172a, #1e3a8a)",
    borderRadius: 20, padding: "24px 28px", marginBottom: 40,
    flexWrap: "wrap", gap: 16,
  },
  continueBannerLeft:  { display: "flex", alignItems: "center", gap: 16 },
  continueBannerTitle: { fontWeight: 700, fontSize: 16, color: "#fff", marginBottom: 4 },
  continueBannerSub:   { fontSize: 13, color: "rgba(255,255,255,0.65)" },
  continueBannerBtn: {
    padding: "11px 24px",
    background: "rgba(255,255,255,0.15)",
    border: "1.5px solid rgba(255,255,255,0.3)",
    borderRadius: 10, color: "#fff", fontSize: 14,
    fontWeight: 600, cursor: "pointer", transition: "all 0.2s",
    backdropFilter: "blur(8px)", flexShrink: 0,
  },
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }

  @keyframes shimmer {
    0%   { background-position: -200% 0; }
    100% { background-position:  200% 0; }
  }

  .stat-card:hover {
    transform: translateY(-3px) !important;
    box-shadow: 0 8px 28px rgba(0,0,0,0.1) !important;
    transition: all 0.25s ease !important;
  }

  .filter-tab:hover {
    border-color: #2563eb !important;
    color: #2563eb !important;
    background: #f8faff !important;
  }

  .watch-btn:hover {
    opacity: 0.88 !important;
    transform: translateY(-1px) !important;
    box-shadow: 0 6px 18px rgba(0,0,0,0.2) !important;
  }

  .explore-btn:hover {
    background: rgba(255,255,255,0.22) !important;
    transform: translateY(-1px) !important;
  }

  .banner-btn:hover {
    background: rgba(255,255,255,0.25) !important;
    transform: translateY(-1px) !important;
  }

  @media (max-width: 768px) {
    .hdr-desktop-nav { display: none !important; }
  }
`;