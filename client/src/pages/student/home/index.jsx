import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// ─── Scroll-trigger hook ────────────────────────────────────────────────────
function useInView(threshold = 0.15) {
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

// ─── Animated counter ───────────────────────────────────────────────────────
function Counter({ target, suffix = "" }) {
  const [count, setCount] = useState(0);
  const [ref, inView] = useInView(0.3);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = Math.ceil(target / 60);
    const id = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(id); }
      else setCount(start);
    }, 20);
    return () => clearInterval(id);
  }, [inView, target]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ─── Skeleton card ──────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div style={sk.card}>
      <div style={sk.img} />
      <div style={{ padding: "20px" }}>
        <div style={sk.line("70%", 14)} />
        <div style={sk.line("90%", 12)} />
        <div style={sk.line("50%", 12)} />
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <div style={sk.pill} /><div style={sk.pill} />
        </div>
      </div>
    </div>
  );
}
const sk = {
  card: { background: "#f8f9fa", borderRadius: 16, overflow: "hidden", border: "1px solid #eee" },
  img: { height: 180, background: "linear-gradient(90deg,#eee 25%,#f5f5f5 50%,#eee 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" },
  line: (w, h) => ({ height: h, width: w, background: "linear-gradient(90deg,#eee 25%,#f5f5f5 50%,#eee 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite", borderRadius: 6, marginBottom: 10 }),
  pill: { height: 26, width: 70, background: "linear-gradient(90deg,#eee 25%,#f5f5f5 50%,#eee 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite", borderRadius: 99 },
};

// ─── Data ───────────────────────────────────────────────────────────────────
const COURSES = [
  { id: 1, title: "Full-Stack Web Development", instructor: "Sarah Chen", level: "Intermediate", students: 4821, rating: 4.9, duration: "42h", tag: "Web Dev", color: "#e8f4fd", accent: "#2196f3", img: "💻" },
  { id: 2, title: "Data Science & Machine Learning", instructor: "Dr. Arjun Mehta", level: "Advanced", students: 3102, rating: 4.8, duration: "58h", tag: "Data Science", color: "#f3e8fd", accent: "#9c27b0", img: "🧠" },
  { id: 3, title: "UI/UX Design Fundamentals", instructor: "Priya Nair", level: "Beginner", students: 6340, rating: 4.7, duration: "28h", tag: "Design", color: "#e8fdf3", accent: "#4caf50", img: "🎨" },
  { id: 4, title: "Digital Marketing Mastery", instructor: "James Walker", level: "Beginner", students: 2890, rating: 4.6, duration: "22h", tag: "Marketing", color: "#fdf8e8", accent: "#ff9800", img: "📊" },
  { id: 5, title: "Cloud Architecture & DevOps", instructor: "Aisha Rahman", level: "Advanced", students: 1975, rating: 4.9, duration: "64h", tag: "DevOps", color: "#fde8e8", accent: "#f44336", img: "☁️" },
  { id: 6, title: "Financial Literacy & Investing", instructor: "Ravi Shankar", level: "Beginner", students: 5120, rating: 4.5, duration: "18h", tag: "Finance", color: "#e8f4fd", accent: "#03a9f4", img: "💰" },
];

const CATEGORIES = [
  { icon: "💻", label: "Web Dev", count: 124 },
  { icon: "🧠", label: "Data Science", count: 89 },
  { icon: "🎨", label: "Design", count: 76 },
  { icon: "📊", label: "Business", count: 103 },
  { icon: "☁️", label: "Cloud", count: 58 },
  { icon: "🔒", label: "Security", count: 44 },
  { icon: "📱", label: "Mobile Dev", count: 67 },
  { icon: "🤖", label: "AI & ML", count: 91 },
];

const TESTIMONIALS = [
  { name: "Riya Gupta", role: "Frontend Developer", avatar: "RG", text: "This platform completely transformed my career. The structured learning path and hands-on projects gave me the confidence to land my dream job.", rating: 5 },
  { name: "Ankit Sharma", role: "Data Analyst", avatar: "AS", text: "The instructors are world-class and the content is always up-to-date. I went from zero to landing a data analyst role in just 6 months.", rating: 5 },
  { name: "Meera Pillai", role: "UX Designer", avatar: "MP", text: "Flexible learning that fits around my schedule. The community support and mentor sessions made the difference for me.", rating: 5 },
];

// ─── Main Component ──────────────────────────────────────────────────────────
export default function StudentHomePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);
  const [heroVisible, setHeroVisible] = useState(false);

  // ✅ REMOVED: navScrolled state (no longer needed — layout handles the navbar)

  const [statsRef, statsInView] = useInView();
  const [coursesRef, coursesInView] = useInView();
  const [catsRef, catsInView] = useInView();
  const [testimonialsRef, testimonialsInView] = useInView();
  const [ctaRef, ctaInView] = useInView();

  useEffect(() => {
    setTimeout(() => setLoading(false), 1800);
    setTimeout(() => setHeroVisible(true), 100);
    // ✅ REMOVED: scroll listener for navScrolled (no longer needed)
  }, []);

  const filteredCourses = COURSES.filter(c =>
    (!activeCategory || c.tag === activeCategory) &&
    (c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
     c.instructor.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={s.root}>
      <style>{css}</style>

      {/* ✅ NAV REMOVED — layout's navbar handles navigation */}

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section style={s.hero}>
        <div style={s.heroBg} />
        <div style={s.heroContent}>
          <div style={{ ...s.heroBadge, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease 0.1s" }}>
            <span style={s.badgeDot} />
            <span>Trusted by 50,000+ learners worldwide</span>
          </div>
          <h1 style={{ ...s.heroTitle, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(30px)", transition: "all 0.7s ease 0.25s" }}>
            Learn Without<br />
            <span style={s.heroAccent}>Limits.</span>
          </h1>
          <p style={{ ...s.heroSub, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(30px)", transition: "all 0.7s ease 0.4s" }}>
            Expert-led courses designed for real-world outcomes. Build skills, earn certificates, and advance your career — at your own pace.
          </p>

          {/* Search bar */}
          <div style={{ ...s.searchWrap, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(30px)", transition: "all 0.7s ease 0.55s" }}>
            <div style={s.searchBox}>
              <span style={s.searchIcon}>🔍</span>
              <input
                style={s.searchInput}
                placeholder="What do you want to learn today?"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              <button style={s.searchBtn} className="btn-primary">Search</button>
            </div>
            <div style={s.searchHints}>
              {["Python", "React", "UI/UX", "Excel", "Machine Learning"].map(h => (
                <button key={h} style={s.hint} className="hint-btn" onClick={() => setSearchQuery(h)}>{h}</button>
              ))}
            </div>
          </div>

          {/* Hero stats */}
          <div style={{ ...s.heroStats, opacity: heroVisible ? 1 : 0, transition: "opacity 0.7s ease 0.7s" }}>
            {[{ n: "500+", l: "Expert Courses" }, { n: "50K+", l: "Active Learners" }, { n: "98%", l: "Satisfaction Rate" }].map(st => (
              <div key={st.l} style={s.heroStat}>
                <strong style={s.heroStatNum}>{st.n}</strong>
                <span style={s.heroStatLabel}>{st.l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Floating cards */}
        <div style={{ ...s.heroVisual, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateX(0)" : "translateX(40px)", transition: "all 0.9s ease 0.5s" }}>
          <div style={s.floatCard1} className="float-card">
            <span style={{ fontSize: 28 }}>🏆</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#1a1a2e" }}>Course Completed!</div>
              <div style={{ fontSize: 12, color: "#666" }}>Full-Stack Development</div>
            </div>
          </div>
          <div style={s.mainVisualCard}>
            <div style={{ fontSize: 64, marginBottom: 12 }}>📚</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: "#1a1a2e", marginBottom: 4 }}>500+ Courses</div>
            <div style={{ fontSize: 13, color: "#666" }}>Across 20+ categories</div>
            <div style={s.progressBar}>
              <div style={s.progressFill} className="progress-fill" />
            </div>
            <div style={{ fontSize: 12, color: "#999", marginTop: 4 }}>Your learning journey</div>
          </div>
          <div style={s.floatCard2} className="float-card">
            <span style={{ fontSize: 22 }}>⭐</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#1a1a2e" }}>4.8 Avg Rating</div>
              <div style={{ fontSize: 12, color: "#666" }}>From 12K+ reviews</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BANNER ─────────────────────────────────────── */}
      <section ref={statsRef} style={s.statsBanner}>
        {[
          { target: 500, suffix: "+", label: "Expert Courses" },
          { target: 50000, suffix: "+", label: "Students Enrolled" },
          { target: 120, suffix: "+", label: "World-Class Instructors" },
          { target: 98, suffix: "%", label: "Completion Rate" },
        ].map((st, i) => (
          <div key={st.label} style={{ ...s.statItem, opacity: statsInView ? 1 : 0, transform: statsInView ? "translateY(0)" : "translateY(20px)", transition: `all 0.5s ease ${i * 0.1}s` }}>
            <div style={s.statNum}>{statsInView ? <Counter target={st.target} suffix={st.suffix} /> : `0${st.suffix}`}</div>
            <div style={s.statLabel}>{st.label}</div>
          </div>
        ))}
      </section>

      {/* ── CATEGORIES ───────────────────────────────────────── */}
      <section style={s.section} ref={catsRef}>
        <div style={s.container}>
          <div style={{ ...s.sectionHeader, opacity: catsInView ? 1 : 0, transform: catsInView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
            <div style={s.sectionTag}>Browse by Category</div>
            <h2 style={s.sectionTitle}>Explore Our <span style={s.heroAccent}>Top Domains</span></h2>
          </div>
          <div style={s.categoriesGrid}>
            {CATEGORIES.map((cat, i) => (
              <button
                key={cat.label}
                style={{ ...s.catCard, ...(activeCategory === cat.label ? s.catCardActive : {}), opacity: catsInView ? 1 : 0, transform: catsInView ? "translateY(0)" : "translateY(24px)", transition: `all 0.5s ease ${i * 0.06}s` }}
                className="cat-card"
                onClick={() => setActiveCategory(activeCategory === cat.label ? null : cat.label)}
              >
                <span style={s.catIcon}>{cat.icon}</span>
                <span style={s.catLabel}>{cat.label}</span>
                <span style={s.catCount}>{cat.count} courses</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── COURSES ──────────────────────────────────────────── */}
      <section style={{ ...s.section, background: "#f8f9fa" }} ref={coursesRef}>
        <div style={s.container}>
          <div style={{ ...s.sectionHeader, opacity: coursesInView ? 1 : 0, transform: coursesInView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
            <div style={s.sectionTag}>Featured Courses</div>
            <h2 style={s.sectionTitle}>Learn From The <span style={s.heroAccent}>Best</span></h2>
            <p style={s.sectionSub}>Handpicked courses crafted by industry experts, updated regularly for relevance.</p>
          </div>

          <div style={s.coursesGrid}>
            {loading
              ? Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
              : filteredCourses.map((course, i) => (
                <div
                  key={course.id}
                  style={{ ...s.courseCard, opacity: coursesInView ? 1 : 0, transform: coursesInView ? "translateY(0)" : "translateY(30px)", transition: `all 0.55s ease ${i * 0.09}s` }}
                  className="course-card"
                  onClick={() => navigate(`/course/details/${course.id}`)}
                >
                  <div style={{ ...s.courseImg, background: course.color }}>
                    <span style={{ fontSize: 52 }}>{course.img}</span>
                    <div style={{ ...s.courseTag, color: course.accent, background: `${course.accent}18` }}>{course.tag}</div>
                  </div>
                  <div style={s.courseBody}>
                    <h3 style={s.courseTitle}>{course.title}</h3>
                    <p style={s.courseInstructor}>by {course.instructor}</p>
                    <div style={s.courseMeta}>
                      <span style={s.metaItem}>⭐ {course.rating}</span>
                      <span style={s.metaItem}>👥 {course.students.toLocaleString()}</span>
                      <span style={s.metaItem}>⏱ {course.duration}</span>
                    </div>
                    <div style={s.courseFooter}>
                      <span style={{ ...s.levelBadge, color: course.accent, background: `${course.accent}15` }}>{course.level}</span>
                      <button style={{ ...s.enrollBtn, background: course.accent }} className="enroll-btn">Enroll Now →</button>
                    </div>
                  </div>
                </div>
              ))
            }
          </div>

          {!loading && filteredCourses.length === 0 && (
            <div style={s.emptyState}>
              <span style={{ fontSize: 48 }}>🔍</span>
              <p style={{ color: "#666", marginTop: 12 }}>No courses match your search. Try a different keyword.</p>
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: 48 }}>
            <button style={s.btnOutline} className="btn-outline">View All 500+ Courses →</button>
          </div>
        </div>
      </section>

      {/* ── WHY US ───────────────────────────────────────────── */}
      <section style={s.section}>
        <div style={s.container}>
          <div style={s.whyGrid}>
            <div style={s.whyLeft}>
              <div style={s.sectionTag}>Why LearnFlow?</div>
              <h2 style={s.sectionTitle}>Built For Your <span style={s.heroAccent}>Success</span></h2>
              <p style={{ color: "#555", lineHeight: 1.7, marginBottom: 32, maxWidth: 420 }}>
                We combine expert instruction, real-world projects, and a supportive community to give you the best learning experience possible.
              </p>
              {[
                { icon: "🎯", title: "Goal-Oriented Curriculum", desc: "Every course is built around specific career outcomes and job-ready skills." },
                { icon: "🏅", title: "Recognized Certificates", desc: "Our certificates are valued by 500+ partner companies across India and globally." },
                { icon: "🤝", title: "1-on-1 Mentorship", desc: "Get personal guidance from industry professionals on your learning path." },
                { icon: "♾️", title: "Lifetime Access", desc: "Purchase once and access your courses forever, including all future updates." },
              ].map((f) => (
                <div key={f.title} style={s.featureItem} className="feature-item">
                  <div style={s.featureIcon}>{f.icon}</div>
                  <div>
                    <div style={s.featureTitle}>{f.title}</div>
                    <div style={s.featureDesc}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={s.whyRight}>
              <div style={s.whyCard}>
                <div style={s.whyCardTop}>
                  <div style={{ fontSize: 40 }}>🎓</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>Certificate Program</div>
                    <div style={{ fontSize: 13, color: "#888", marginTop: 2 }}>Full-Stack Web Dev</div>
                  </div>
                </div>
                <div style={s.whyProgress}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: "#555" }}>Progress</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>68%</span>
                  </div>
                  <div style={s.whyProgressBar}><div style={s.whyProgressFill} className="progress-fill-wide" /></div>
                </div>
                <div style={s.moduleList}>
                  {["HTML & CSS Mastery ✓", "JavaScript Essentials ✓", "React Fundamentals ✓", "Node.js & APIs →", "Database Design"].map((m, i) => (
                    <div key={m} style={{ ...s.moduleItem, color: i < 3 ? "#2e7d32" : i === 3 ? "#1a1a2e" : "#aaa", fontWeight: i === 3 ? 600 : 400 }}>{m}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      <section style={{ ...s.section, background: "#f8f9fa" }} ref={testimonialsRef}>
        <div style={s.container}>
          <div style={{ ...s.sectionHeader, opacity: testimonialsInView ? 1 : 0, transform: testimonialsInView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
            <div style={s.sectionTag}>Student Stories</div>
            <h2 style={s.sectionTitle}>Real Results, <span style={s.heroAccent}>Real People</span></h2>
          </div>
          <div style={s.testimonialsGrid}>
            {TESTIMONIALS.map((t, i) => (
              <div key={t.name} style={{ ...s.testimonialCard, opacity: testimonialsInView ? 1 : 0, transform: testimonialsInView ? "translateY(0)" : "translateY(30px)", transition: `all 0.55s ease ${i * 0.15}s` }} className="testimonial-card">
                <div style={s.quoteIcon}>"</div>
                <p style={s.testimonialText}>{t.text}</p>
                <div style={s.testimonialRating}>{"⭐".repeat(t.rating)}</div>
                <div style={s.testimonialAuthor}>
                  <div style={s.avatar}>{t.avatar}</div>
                  <div>
                    <div style={s.authorName}>{t.name}</div>
                    <div style={s.authorRole}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section style={s.cta} ref={ctaRef}>
        <div style={{ ...s.ctaContent, opacity: ctaInView ? 1 : 0, transform: ctaInView ? "translateY(0)" : "translateY(30px)", transition: "all 0.7s ease" }}>
          <h2 style={s.ctaTitle}>Start Your Learning Journey <span style={{ color: "#ffd700" }}>Today</span></h2>
          <p style={s.ctaSub}>Join 50,000+ learners who are building the skills of tomorrow. No credit card required.</p>
          <div style={s.ctaActions}>
            <button style={s.ctaBtn} className="cta-btn" onClick={() => navigate("/auth")}>Get Started for Free</button>
            <button style={s.ctaBtnGhost} onClick={() => navigate("/courses")}>Browse Courses →</button>
          </div>
          <div style={{ display: "flex", gap: 24, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
            {["✅ Free 7-day trial", "✅ Cancel anytime", "✅ Certificate included"].map(f => (
              <span key={f} style={{ fontSize: 14, color: "rgba(255,255,255,0.8)" }}>{f}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <footer style={s.footer}>
        <div style={s.container}>
          <div style={s.footerGrid}>
            <div>
              <div style={s.logo}>
                <div style={s.logoMark}>L</div>
                <span style={{ ...s.logoText, color: "#fff" }}>LearnFlow</span>
              </div>
              <p style={{ color: "#999", fontSize: 14, marginTop: 12, maxWidth: 240, lineHeight: 1.6 }}>
                Empowering learners everywhere with world-class education, accessible to all.
              </p>
            </div>
            {[
              { title: "Learn", links: ["All Courses", "Certifications", "Instructors", "Pricing"] },
              { title: "Company", links: ["About Us", "Careers", "Blog", "Press"] },
              { title: "Support", links: ["Help Center", "Contact Us", "Privacy Policy", "Terms"] },
            ].map(col => (
              <div key={col.title}>
                <div style={s.footerColTitle}>{col.title}</div>
                {col.links.map(l => <a key={l} href="#" style={s.footerLink}>{l}</a>)}
              </div>
            ))}
          </div>
          <div style={s.footerBottom}>
            <span style={{ color: "#666", fontSize: 13 }}>© 2024 LearnFlow. All rights reserved.</span>
            <div style={{ display: "flex", gap: 16 }}>
              {["🐦", "💼", "📘", "📸"].map((ic, i) => (
                <button key={i} style={s.socialBtn} className="social-btn">{ic}</button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = {
  root: { fontFamily: "'DM Sans', 'Segoe UI', sans-serif", color: "#1a1a2e", background: "#fff", overflowX: "hidden" },

  // ✅ Nav styles REMOVED (nav, navScrolled, navInner, navLinks, navLink, navActions, btnGhost, btnPrimary)
  // Logo kept because it's reused in the footer
  logo: { display: "flex", alignItems: "center", gap: 10, textDecoration: "none" },
  logoMark: { width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #2563eb, #1d4ed8)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 18 },
  logoText: { fontWeight: 800, fontSize: 20, color: "#1a1a2e", letterSpacing: "-0.5px" },

  // ✅ Hero padding reduced from 120px top → 40px (layout navbar already occupies top space)
  hero: { minHeight: "calc(100vh - 64px)", display: "flex", alignItems: "center", padding: "40px 24px 80px", maxWidth: 1200, margin: "0 auto", gap: 60, position: "relative" },
  heroBg: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "radial-gradient(ellipse at 20% 50%, rgba(37,99,235,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.05) 0%, transparent 50%)", pointerEvents: "none", zIndex: -1 },
  heroContent: { flex: "1 1 520px", maxWidth: 580 },
  heroBadge: { display: "inline-flex", alignItems: "center", gap: 8, background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 99, padding: "6px 14px", fontSize: 13, color: "#2563eb", fontWeight: 500, marginBottom: 24 },
  badgeDot: { width: 8, height: 8, borderRadius: "50%", background: "#2563eb", animation: "pulse 2s infinite" },
  heroTitle: { fontSize: "clamp(40px, 5.5vw, 68px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-2px", marginBottom: 20, color: "#0f172a" },
  heroAccent: { background: "linear-gradient(135deg, #2563eb, #7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  heroSub: { fontSize: 18, color: "#64748b", lineHeight: 1.7, marginBottom: 36, maxWidth: 480 },
  searchWrap: { marginBottom: 28 },
  searchBox: { display: "flex", alignItems: "center", background: "#fff", border: "2px solid #e2e8f0", borderRadius: 14, padding: "6px 6px 6px 16px", gap: 8, boxShadow: "0 4px 20px rgba(0,0,0,0.06)", transition: "border-color 0.2s" },
  searchIcon: { fontSize: 16, flexShrink: 0 },
  searchInput: { flex: 1, border: "none", outline: "none", fontSize: 15, color: "#1a1a2e", background: "transparent", padding: "8px 0" },
  searchBtn: { padding: "10px 20px", background: "linear-gradient(135deg, #2563eb, #1d4ed8)", border: "none", borderRadius: 10, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", flexShrink: 0 },
  searchHints: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 },
  hint: { padding: "5px 12px", background: "transparent", border: "1px solid #e2e8f0", borderRadius: 99, fontSize: 13, color: "#64748b", cursor: "pointer" },
  heroStats: { display: "flex", gap: 32 },
  heroStat: { display: "flex", flexDirection: "column", gap: 2 },
  heroStatNum: { fontSize: 26, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.5px" },
  heroStatLabel: { fontSize: 13, color: "#94a3b8" },

  // Hero visual
  heroVisual: { flex: "1 1 400px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16, position: "relative" },
  mainVisualCard: { background: "#fff", borderRadius: 24, padding: "32px 28px", boxShadow: "0 20px 60px rgba(0,0,0,0.1)", border: "1px solid #f1f5f9", textAlign: "center", width: "100%", maxWidth: 300 },
  floatCard1: { alignSelf: "flex-start", background: "#fff", borderRadius: 16, padding: "14px 18px", boxShadow: "0 8px 30px rgba(0,0,0,0.1)", display: "flex", alignItems: "center", gap: 12, border: "1px solid #f1f5f9" },
  floatCard2: { alignSelf: "flex-end", background: "#fff", borderRadius: 16, padding: "14px 18px", boxShadow: "0 8px 30px rgba(0,0,0,0.1)", display: "flex", alignItems: "center", gap: 12, border: "1px solid #f1f5f9" },
  progressBar: { height: 8, background: "#f1f5f9", borderRadius: 99, marginTop: 20, overflow: "hidden" },
  progressFill: { height: "100%", width: "68%", background: "linear-gradient(90deg, #2563eb, #7c3aed)", borderRadius: 99 },

  // Stats banner
  statsBanner: { background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)", padding: "52px 24px", display: "flex", justifyContent: "center", gap: "clamp(32px, 6vw, 100px)", flexWrap: "wrap" },
  statItem: { textAlign: "center" },
  statNum: { fontSize: "clamp(32px, 4vw, 48px)", fontWeight: 800, color: "#fff", letterSpacing: "-1px" },
  statLabel: { fontSize: 14, color: "rgba(255,255,255,0.6)", marginTop: 4 },

  // Sections
  section: { padding: "96px 24px" },
  container: { maxWidth: 1200, margin: "0 auto" },
  sectionHeader: { textAlign: "center", marginBottom: 56 },
  sectionTag: { display: "inline-block", fontSize: 13, fontWeight: 600, color: "#2563eb", background: "#eff6ff", padding: "4px 14px", borderRadius: 99, marginBottom: 16, letterSpacing: "0.5px", textTransform: "uppercase" },
  sectionTitle: { fontSize: "clamp(28px, 3.5vw, 42px)", fontWeight: 800, letterSpacing: "-1px", marginBottom: 16, lineHeight: 1.2 },
  sectionSub: { color: "#64748b", fontSize: 17, maxWidth: 520, margin: "0 auto" },

  // Categories
  categoriesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 16 },
  catCard: { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "24px 16px", background: "#fff", border: "2px solid #f1f5f9", borderRadius: 16, cursor: "pointer", transition: "all 0.25s ease" },
  catCardActive: { border: "2px solid #2563eb", background: "#eff6ff" },
  catIcon: { fontSize: 32 },
  catLabel: { fontWeight: 600, fontSize: 14, color: "#1a1a2e" },
  catCount: { fontSize: 12, color: "#94a3b8" },

  // Courses
  coursesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 24 },
  courseCard: { background: "#fff", borderRadius: 20, overflow: "hidden", border: "1px solid #f1f5f9", cursor: "pointer", transition: "all 0.3s ease", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" },
  courseImg: { height: 180, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" },
  courseTag: { position: "absolute", top: 12, right: 12, padding: "4px 12px", borderRadius: 99, fontSize: 12, fontWeight: 600 },
  courseBody: { padding: "20px" },
  courseTitle: { fontSize: 16, fontWeight: 700, marginBottom: 6, lineHeight: 1.3, color: "#0f172a" },
  courseInstructor: { fontSize: 13, color: "#64748b", marginBottom: 12 },
  courseMeta: { display: "flex", gap: 12, marginBottom: 16 },
  metaItem: { fontSize: 13, color: "#64748b" },
  courseFooter: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  levelBadge: { padding: "4px 12px", borderRadius: 99, fontSize: 12, fontWeight: 600 },
  enrollBtn: { padding: "8px 16px", border: "none", borderRadius: 8, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  emptyState: { textAlign: "center", padding: "64px 0", color: "#94a3b8" },
  btnOutline: { padding: "13px 32px", background: "transparent", border: "2px solid #2563eb", borderRadius: 12, color: "#2563eb", fontWeight: 600, fontSize: 16, cursor: "pointer" },

  // Why us
  whyGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" },
  whyLeft: {},
  whyRight: {},
  featureItem: { display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 24 },
  featureIcon: { fontSize: 24, flexShrink: 0, width: 48, height: 48, background: "#f8faff", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" },
  featureTitle: { fontWeight: 700, fontSize: 15, color: "#0f172a", marginBottom: 4 },
  featureDesc: { fontSize: 14, color: "#64748b", lineHeight: 1.5 },
  whyCard: { background: "#fff", borderRadius: 24, padding: "32px", boxShadow: "0 16px 48px rgba(0,0,0,0.08)", border: "1px solid #f1f5f9" },
  whyCardTop: { display: "flex", alignItems: "center", gap: 16, marginBottom: 24 },
  whyProgress: { marginBottom: 24 },
  whyProgressBar: { height: 10, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" },
  whyProgressFill: { height: "100%", width: "68%", background: "linear-gradient(90deg, #2563eb, #7c3aed)", borderRadius: 99 },
  moduleList: { display: "flex", flexDirection: "column", gap: 12 },
  moduleItem: { fontSize: 14, padding: "10px 14px", background: "#f8f9fa", borderRadius: 8 },

  // Testimonials
  testimonialsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 },
  testimonialCard: { background: "#fff", borderRadius: 20, padding: "32px", border: "1px solid #f1f5f9", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", position: "relative" },
  quoteIcon: { fontSize: 48, color: "#dbeafe", fontFamily: "Georgia, serif", lineHeight: 1, marginBottom: 8 },
  testimonialText: { color: "#475569", lineHeight: 1.7, fontSize: 15, marginBottom: 16 },
  testimonialRating: { fontSize: 14, marginBottom: 16 },
  testimonialAuthor: { display: "flex", alignItems: "center", gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg, #2563eb, #7c3aed)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 },
  authorName: { fontWeight: 700, fontSize: 14, color: "#0f172a" },
  authorRole: { fontSize: 13, color: "#94a3b8" },

  // CTA
  cta: { background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #1d4ed8 100%)", padding: "100px 24px", textAlign: "center" },
  ctaContent: {},
  ctaTitle: { fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, color: "#fff", letterSpacing: "-1px", marginBottom: 16, lineHeight: 1.2 },
  ctaSub: { color: "rgba(255,255,255,0.7)", fontSize: 18, marginBottom: 40, maxWidth: 480, margin: "0 auto 40px" },
  ctaActions: { display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" },
  ctaBtn: { padding: "15px 36px", background: "#fff", border: "none", borderRadius: 12, color: "#1d4ed8", fontWeight: 700, fontSize: 16, cursor: "pointer" },
  ctaBtnGhost: { padding: "15px 32px", background: "transparent", border: "2px solid rgba(255,255,255,0.4)", borderRadius: 12, color: "#fff", fontWeight: 600, fontSize: 16, cursor: "pointer" },

  // Footer
  footer: { background: "#0a0f1e", padding: "72px 24px 32px" },
  footerGrid: { display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1fr", gap: 48, marginBottom: 48 },
  footerColTitle: { color: "#e2e8f0", fontWeight: 700, fontSize: 14, marginBottom: 16, letterSpacing: "0.5px", textTransform: "uppercase" },
  footerLink: { display: "block", color: "#64748b", fontSize: 14, textDecoration: "none", marginBottom: 10, transition: "color 0.2s" },
  footerBottom: { borderTop: "1px solid #1e293b", paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center" },
  socialBtn: { width: 36, height: 36, background: "#1e293b", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" },
};

// ─── CSS animations ──────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #fff; }

  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.6; transform: scale(0.85); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-8px); }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .btn-primary { transition: all 0.2s ease !important; }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(37,99,235,0.35) !important; }

  .float-card { animation: float 3s ease-in-out infinite; }
  .float-card:nth-of-type(3) { animation-delay: 1.5s; }

  .progress-fill { animation: progress-grow 1.5s ease-out 0.5s both; }
  @keyframes progress-grow {
    from { width: 0; }
    to { width: 68%; }
  }
  .progress-fill-wide { animation: progress-grow-wide 1.5s ease-out 0.5s both; }
  @keyframes progress-grow-wide {
    from { width: 0; }
    to { width: 68%; }
  }

  .cat-card:hover {
    border-color: #2563eb !important;
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(37,99,235,0.12);
  }

  .course-card:hover {
    transform: translateY(-6px);
    box-shadow: 0 20px 50px rgba(0,0,0,0.12) !important;
  }
  .enroll-btn:hover { opacity: 0.88; transform: translateX(2px); }

  .hint-btn:hover { border-color: #2563eb !important; color: #2563eb !important; background: #eff6ff !important; }

  .btn-outline:hover { background: #2563eb !important; color: #fff !important; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(37,99,235,0.25); }

  .testimonial-card:hover { transform: translateY(-4px); box-shadow: 0 16px 40px rgba(0,0,0,0.1) !important; transition: all 0.3s ease; }

  .cta-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(255,255,255,0.25); }

  .social-btn:hover { background: #2563eb !important; }

  @media (max-width: 900px) {
    .hero { flex-direction: column !important; text-align: center; padding-top: 40px !important; }
    .heroVisual { display: none !important; }
    .whyGrid { grid-template-columns: 1fr !important; }
    .footerGrid { grid-template-columns: 1fr 1fr !important; }
    .navLinks { display: none !important; }
  }
  @media (max-width: 600px) {
    .footerGrid { grid-template-columns: 1fr !important; }
    .heroStats { flex-wrap: wrap; gap: 16px !important; }
  }
`;