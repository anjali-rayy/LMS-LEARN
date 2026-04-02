import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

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
  card: { background: "#FFFFFF", borderRadius: 16, overflow: "hidden", border: "1px solid #E2E8F0" },
  img: { height: 180, background: "linear-gradient(90deg,#F1F5F9 25%,#E2E8F0 50%,#F1F5F9 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite" },
  line: (w, h) => ({ height: h, width: w, background: "linear-gradient(90deg,#F1F5F9 25%,#E2E8F0 50%,#F1F5F9 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite", borderRadius: 6, marginBottom: 10 }),
  pill: { height: 26, width: 70, background: "linear-gradient(90deg,#F1F5F9 25%,#E2E8F0 50%,#F1F5F9 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite", borderRadius: 99 },
};

const COURSES = [
  { id: 1, title: "Full-Stack Web Development", instructor: "Sarah Chen", level: "Intermediate", students: 4821, rating: 4.9, duration: "42h", tag: "Web Dev", emoji: "💻" },
  { id: 2, title: "Data Science & Machine Learning", instructor: "Dr. Arjun Mehta", level: "Advanced", students: 3102, rating: 4.8, duration: "58h", tag: "Data Science", emoji: "🧠" },
  { id: 3, title: "UI/UX Design Fundamentals", instructor: "Priya Nair", level: "Beginner", students: 6340, rating: 4.7, duration: "28h", tag: "Design", emoji: "🎨" },
  { id: 4, title: "Digital Marketing Mastery", instructor: "James Walker", level: "Beginner", students: 2890, rating: 4.6, duration: "22h", tag: "Marketing", emoji: "📊" },
  { id: 5, title: "Cloud Architecture & DevOps", instructor: "Aisha Rahman", level: "Advanced", students: 1975, rating: 4.9, duration: "64h", tag: "DevOps", emoji: "☁️" },
  { id: 6, title: "Financial Literacy & Investing", instructor: "Ravi Shankar", level: "Beginner", students: 5120, rating: 4.5, duration: "18h", tag: "Finance", emoji: "💰" },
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
  { name: "Riya Gupta", role: "Frontend Developer", avatar: "RG", text: "This platform completely transformed my career. The structured learning path and hands-on projects gave me the confidence to land my dream job." },
  { name: "Ankit Sharma", role: "Data Analyst", avatar: "AS", text: "The instructors are world-class and the content is always up-to-date. I went from zero to landing a data analyst role in just 6 months." },
  { name: "Meera Pillai", role: "UX Designer", avatar: "MP", text: "Flexible learning that fits around my schedule. The community support and mentor sessions made all the difference for me." },
];

export default function StudentHomePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);
  const [heroVisible, setHeroVisible] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);

  const [statsRef, statsInView] = useInView();
  const [coursesRef, coursesInView] = useInView();
  const [catsRef, catsInView] = useInView();
  const [testimonialsRef, testimonialsInView] = useInView();
  const [ctaRef, ctaInView] = useInView();
  const [whyRef, whyInView] = useInView();

  useEffect(() => {
    setTimeout(() => setLoading(false), 1800);
    setTimeout(() => setHeroVisible(true), 100);
    const onScroll = () => setNavScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredCourses = COURSES.filter(c =>
    (!activeCategory || c.tag === activeCategory) &&
    (c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.instructor.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={s.root}>
      <style>{css}</style>

      {/* NAV */}
      <nav style={{ ...s.nav, ...(navScrolled ? s.navScrolled : {}) }}>
        <div style={s.navInner}>
          <div style={s.logo}>
            <div style={s.logoMark}>L</div>
            <span style={s.logoText}>LearnFlow</span>
          </div>
          <div style={s.navLinks} className="nav-links">
            {["Courses", "Instructors", "Pricing", "About"].map(l => (
              <a key={l} href="#" style={s.navLink} className="nav-link">{l}</a>
            ))}
          </div>
          <div style={s.navActions}>
            <button style={s.btnGhost} onClick={() => navigate("/auth")}>Sign In</button>
            <button style={s.btnRed} className="btn-red" onClick={() => navigate("/auth")}>Get Started</button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={s.hero}>
        <div style={s.heroGrid} />
        <div style={s.heroInner}>
          <div style={s.heroContent}>
            <div style={{ ...s.heroBadge, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease 0.1s" }}>
              <span style={s.badgeDot} />
              Trusted by 50,000+ learners worldwide
            </div>
            <h1 style={{ ...s.heroTitle, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(30px)", transition: "all 0.7s ease 0.25s" }}>
              Learn Without<br /><span style={s.heroAccent}>Limits.</span>
            </h1>
            <p style={{ ...s.heroSub, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(30px)", transition: "all 0.7s ease 0.4s" }}>
              Expert-led courses built for real-world outcomes. Build skills, earn certificates, and advance your career — at your own pace.
            </p>
            <div style={{ ...s.searchWrap, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(30px)", transition: "all 0.7s ease 0.55s" }}>
              <div style={s.searchBox} className="search-box">
                <span style={{ fontSize: 16 }}>🔍</span>
                <input style={s.searchInput} placeholder="What do you want to learn today?" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                <button style={s.searchBtn} className="btn-red">Search</button>
              </div>
              <div style={s.searchHints}>
                {["Python", "React", "UI/UX", "Excel", "Machine Learning"].map(h => (
                  <button key={h} style={s.hint} className="hint-btn" onClick={() => setSearchQuery(h)}>{h}</button>
                ))}
              </div>
            </div>
            <div style={{ ...s.heroStats, opacity: heroVisible ? 1 : 0, transition: "opacity 0.7s ease 0.7s" }}>
              {[{ n: "500+", l: "Expert Courses" }, { n: "50K+", l: "Active Learners" }, { n: "98%", l: "Satisfaction Rate" }].map(st => (
                <div key={st.l} style={s.heroStat}>
                  <strong style={s.heroStatNum}>{st.n}</strong>
                  <span style={s.heroStatLabel}>{st.l}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Visual */}
          <div style={{ ...s.heroVisual, opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateX(0)" : "translateX(40px)", transition: "all 0.9s ease 0.5s" }} className="hero-visual">
            <div style={s.floatCard1} className="float-a">
              <span style={{ fontSize: 26 }}>🏆</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#F8FAFC" }}>Course Completed!</div>
                <div style={{ fontSize: 12, color: "#94A3B8" }}>Full-Stack Development</div>
              </div>
            </div>
            <div style={s.mainCard}>
              <div style={{ fontSize: 56, marginBottom: 10 }}>📚</div>
              <div style={{ fontWeight: 800, fontSize: 17, color: "#F8FAFC", marginBottom: 4 }}>500+ Courses</div>
              <div style={{ fontSize: 13, color: "#94A3B8", marginBottom: 20 }}>Across 20+ categories</div>
              <div style={s.cardProgress}><div style={s.cardProgressFill} className="prog-fill" /></div>
              <div style={{ fontSize: 12, color: "#64748B", marginTop: 6 }}>Your learning journey — 68%</div>
            </div>
            <div style={s.floatCard2} className="float-b">
              <span style={{ fontSize: 22 }}>⭐</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#F8FAFC" }}>4.8 Avg Rating</div>
                <div style={{ fontSize: 12, color: "#94A3B8" }}>12K+ reviews</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BANNER */}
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

      {/* CATEGORIES */}
      <section style={s.section} ref={catsRef}>
        <div style={s.container}>
          <div style={{ ...s.sectionHeader, opacity: catsInView ? 1 : 0, transform: catsInView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
            <div style={s.sectionTag}>Browse by Category</div>
            <h2 style={s.sectionTitle}>Explore Our <span style={s.heroAccent}>Top Domains</span></h2>
          </div>
          <div style={s.catsGrid}>
            {CATEGORIES.map((cat, i) => (
              <button
                key={cat.label}
                style={{ ...s.catCard, ...(activeCategory === cat.label ? s.catCardActive : {}), opacity: catsInView ? 1 : 0, transform: catsInView ? "translateY(0)" : "translateY(24px)", transition: `all 0.5s ease ${i * 0.06}s` }}
                className="cat-card"
                onClick={() => setActiveCategory(activeCategory === cat.label ? null : cat.label)}
              >
                <span style={{ fontSize: 28 }}>{cat.icon}</span>
                <span style={s.catLabel}>{cat.label}</span>
                <span style={s.catCount}>{cat.count} courses</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* COURSES */}
      <section style={{ ...s.section, background: "#F1F5F9" }} ref={coursesRef}>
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
                  <div style={s.courseImg}>
                    <span style={{ fontSize: 48 }}>{course.emoji}</span>
                    <div style={s.courseTagBadge}>{course.tag}</div>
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
                      <span style={s.levelBadge}>{course.level}</span>
                      <button style={s.enrollBtn} className="enroll-btn">Enroll →</button>
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
          {!loading && filteredCourses.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 0", color: "#64748B" }}>
              <div style={{ fontSize: 40 }}>🔍</div>
              <p style={{ marginTop: 12 }}>No courses match your search.</p>
            </div>
          )}
          <div style={{ textAlign: "center", marginTop: 48 }}>
            <button style={s.btnOutline} className="btn-outline">View All 500+ Courses →</button>
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section style={s.section} ref={whyRef}>
        <div style={s.container}>
          <div style={s.whyGrid}>
            <div style={{ opacity: whyInView ? 1 : 0, transform: whyInView ? "translateX(0)" : "translateX(-24px)", transition: "all 0.7s ease" }}>
              <div style={s.sectionTag}>Why LearnFlow?</div>
              <h2 style={s.sectionTitle}>Built For Your <span style={s.heroAccent}>Success</span></h2>
              <p style={{ color: "#64748B", lineHeight: 1.7, marginBottom: 32, maxWidth: 420 }}>
                We combine expert instruction, real-world projects, and a supportive community to give you the best learning experience possible.
              </p>
              {[
                { icon: "🎯", title: "Goal-Oriented Curriculum", desc: "Every course is built around specific career outcomes and job-ready skills." },
                { icon: "🏅", title: "Recognized Certificates", desc: "Our certificates are valued by 500+ partner companies across India and globally." },
                { icon: "🤝", title: "1-on-1 Mentorship", desc: "Get personal guidance from industry professionals on your learning path." },
                { icon: "♾️", title: "Lifetime Access", desc: "Purchase once and access your courses forever, including all future updates." },
              ].map(f => (
                <div key={f.title} style={s.featureItem} className="feature-item">
                  <div style={s.featureIcon}>{f.icon}</div>
                  <div>
                    <div style={s.featureTitle}>{f.title}</div>
                    <div style={s.featureDesc}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ opacity: whyInView ? 1 : 0, transform: whyInView ? "translateX(0)" : "translateX(24px)", transition: "all 0.7s ease 0.2s" }}>
              <div style={s.whyCard}>
                <div style={s.whyCardTop}>
                  <span style={{ fontSize: 36 }}>🎓</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "#1E293B" }}>Certificate Program</div>
                    <div style={{ fontSize: 13, color: "#64748B", marginTop: 2 }}>Full-Stack Web Dev</div>
                  </div>
                </div>
                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: "#64748B" }}>Progress</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#EF4444" }}>68%</span>
                  </div>
                  <div style={s.whyProgressBar}><div style={s.whyProgressFill} className="prog-fill-wide" /></div>
                </div>
                {["HTML & CSS Mastery ✓", "JavaScript Essentials ✓", "React Fundamentals ✓", "Node.js & APIs →", "Database Design"].map((m, i) => (
                  <div key={m} style={{ ...s.moduleItem, color: i < 3 ? "#EF4444" : i === 3 ? "#1E293B" : "#94A3B8", fontWeight: i === 3 ? 700 : 400 }}>{m}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ ...s.section, background: "#F1F5F9" }} ref={testimonialsRef}>
        <div style={s.container}>
          <div style={{ ...s.sectionHeader, opacity: testimonialsInView ? 1 : 0, transform: testimonialsInView ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease" }}>
            <div style={s.sectionTag}>Student Stories</div>
            <h2 style={s.sectionTitle}>Real Results, <span style={s.heroAccent}>Real People</span></h2>
          </div>
          <div style={s.testimonialsGrid}>
            {TESTIMONIALS.map((t, i) => (
              <div key={t.name} style={{ ...s.testimonialCard, opacity: testimonialsInView ? 1 : 0, transform: testimonialsInView ? "translateY(0)" : "translateY(30px)", transition: `all 0.55s ease ${i * 0.15}s` }} className="t-card">
                <div style={s.quoteIcon}>"</div>
                <p style={s.testimonialText}>{t.text}</p>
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

      {/* CTA */}
      <section style={s.cta} ref={ctaRef}>
        <div style={{ ...s.ctaContent, opacity: ctaInView ? 1 : 0, transform: ctaInView ? "translateY(0)" : "translateY(30px)", transition: "all 0.7s ease" }}>
          <h2 style={s.ctaTitle}>Start Your Learning Journey <span style={{ color: "#EF4444" }}>Today</span></h2>
          <p style={s.ctaSub}>Join 50,000+ learners building the skills of tomorrow. No credit card required.</p>
          <div style={s.ctaActions}>
            <button style={s.ctaBtnRed} className="btn-red" onClick={() => navigate("/auth")}>Get Started for Free</button>
            <button style={s.ctaBtnGhost} onClick={() => navigate("/courses")}>Browse Courses →</button>
          </div>
          <div style={{ display: "flex", gap: 24, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
            {["✅ Free 7-day trial", "✅ Cancel anytime", "✅ Certificate included"].map(f => (
              <span key={f} style={{ fontSize: 14, color: "#CBD5E1" }}>{f}</span>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={s.footer}>
        <div style={s.container}>
          <div style={s.footerGrid}>
            <div>
              <div style={s.logo}>
                <div style={s.logoMark}>L</div>
                <span style={{ ...s.logoText, color: "#F8FAFC" }}>LearnFlow</span>
              </div>
              <p style={{ color: "#64748B", fontSize: 14, marginTop: 12, maxWidth: 240, lineHeight: 1.6 }}>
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
                {col.links.map(l => <a key={l} href="#" style={s.footerLink} className="footer-link">{l}</a>)}
              </div>
            ))}
          </div>
          <div style={s.footerBottom}>
            <span style={{ color: "#475569", fontSize: 13 }}>© 2024 LearnFlow. All rights reserved.</span>
            <div style={{ display: "flex", gap: 10 }}>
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

// ── WARM SLATE THEME ──────────────────────────────────────────────────────────
const SLATE_PRIMARY = "#1E293B";
const SLATE_SECONDARY = "#334155";
const SLATE_BG = "#F8FAFC";
const SLATE_CARD = "#FFFFFF";
const SLATE_BORDER = "#E2E8F0";
const RED = "#EF4444";
const RED_DARK = "#DC2626";
const TEXT_PRIMARY = "#1E293B";
const TEXT_SECONDARY = "#64748B";
const TEXT_MUTED = "#94A3B8";

const s = {
  root: { fontFamily: "'DM Sans','Segoe UI',sans-serif", background: SLATE_BG, color: TEXT_PRIMARY, overflowX: "hidden" },

  nav: { position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "16px 0", transition: "all 0.3s ease" },
  navScrolled: { background: "rgba(248,250,252,0.97)", backdropFilter: "blur(12px)", borderBottom: `1px solid ${SLATE_BORDER}`, boxShadow: "0 2px 20px rgba(30,41,59,0.08)", padding: "12px 0" },
  navInner: { maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", gap: 32 },
  logo: { display: "flex", alignItems: "center", gap: 10, cursor: "pointer" },
  logoMark: { width: 36, height: 36, borderRadius: 10, background: SLATE_PRIMARY, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 18 },
  logoText: { fontWeight: 800, fontSize: 20, color: "#F8FAFC", letterSpacing: "-0.5px" },
  navLinks: { display: "flex", gap: 32, marginLeft: "auto" },
  navLink: { color: "#CBD5E1", textDecoration: "none", fontSize: 15, fontWeight: 500 },
  navActions: { display: "flex", gap: 12, alignItems: "center" },
  btnGhost: { padding: "8px 18px", background: "transparent", border: `1px solid rgba(255,255,255,0.2)`, borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer", color: "#CBD5E1" },
  btnRed: { padding: "9px 20px", background: RED, border: "none", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer", color: "#FFFFFF" },

  hero: { minHeight: "100vh", display: "flex", alignItems: "center", padding: "120px 24px 80px", position: "relative", overflow: "hidden", background: SLATE_PRIMARY },
  heroGrid: { position: "absolute", inset: 0, backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)`, backgroundSize: "32px 32px", opacity: 0.7, pointerEvents: "none" },
  heroInner: { maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", gap: 60, width: "100%" },
  heroContent: { flex: "1 1 520px", maxWidth: 580 },
  heroBadge: { display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(239,68,68,0.12)", border: `1px solid rgba(239,68,68,0.3)`, borderRadius: 99, padding: "6px 14px", fontSize: 13, color: "#FCA5A5", fontWeight: 500, marginBottom: 24 },
  badgeDot: { width: 7, height: 7, borderRadius: "50%", background: RED, animation: "pulse 2s infinite" },
  heroTitle: { fontSize: "clamp(40px,5.5vw,68px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-2px", marginBottom: 20, color: "#F8FAFC" },
  heroAccent: { color: RED },
  heroSub: { fontSize: 18, color: "#94A3B8", lineHeight: 1.7, marginBottom: 36, maxWidth: 480 },
  searchWrap: { marginBottom: 28 },
  searchBox: { display: "flex", alignItems: "center", background: "#334155", border: `1.5px solid #475569`, borderRadius: 14, padding: "6px 6px 6px 16px", gap: 8, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" },
  searchInput: { flex: 1, border: "none", outline: "none", fontSize: 15, color: "#F8FAFC", background: "transparent", padding: "8px 0" },
  searchBtn: { padding: "10px 20px", background: RED, border: "none", borderRadius: 10, color: "#FFFFFF", fontWeight: 700, fontSize: 14, cursor: "pointer", flexShrink: 0 },
  searchHints: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 },
  hint: { padding: "5px 12px", background: "transparent", border: `1px solid #475569`, borderRadius: 99, fontSize: 13, color: "#94A3B8", cursor: "pointer" },
  heroStats: { display: "flex", gap: 32 },
  heroStat: { display: "flex", flexDirection: "column", gap: 2 },
  heroStatNum: { fontSize: 26, fontWeight: 800, color: "#F8FAFC", letterSpacing: "-0.5px" },
  heroStatLabel: { fontSize: 13, color: "#64748B" },

  heroVisual: { flex: "1 1 400px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 },
  mainCard: { background: "#334155", borderRadius: 24, padding: "32px 28px", border: `1px solid #475569`, textAlign: "center", width: "100%", maxWidth: 300 },
  floatCard1: { alignSelf: "flex-start", background: "#334155", borderRadius: 16, padding: "14px 18px", border: `1px solid #475569`, display: "flex", alignItems: "center", gap: 12 },
  floatCard2: { alignSelf: "flex-end", background: "#334155", borderRadius: 16, padding: "14px 18px", border: `1px solid #475569`, display: "flex", alignItems: "center", gap: 12 },
  cardProgress: { height: 6, background: "#475569", borderRadius: 99, overflow: "hidden" },
  cardProgressFill: { height: "100%", width: "68%", background: RED, borderRadius: 99 },

  statsBanner: { background: SLATE_PRIMARY, borderTop: `1px solid #334155`, borderBottom: `1px solid ${SLATE_BORDER}`, padding: "52px 24px", display: "flex", justifyContent: "center", gap: "clamp(32px,6vw,100px)", flexWrap: "wrap" },
  statItem: { textAlign: "center" },
  statNum: { fontSize: "clamp(32px,4vw,48px)", fontWeight: 800, color: RED, letterSpacing: "-1px" },
  statLabel: { fontSize: 14, color: "#64748B", marginTop: 4 },

  section: { padding: "96px 24px", background: SLATE_BG },
  container: { maxWidth: 1200, margin: "0 auto" },
  sectionHeader: { textAlign: "center", marginBottom: 56 },
  sectionTag: { display: "inline-block", fontSize: 12, fontWeight: 700, color: RED, background: "rgba(239,68,68,0.08)", border: `1px solid rgba(239,68,68,0.15)`, padding: "4px 14px", borderRadius: 99, marginBottom: 16, letterSpacing: "0.5px", textTransform: "uppercase" },
  sectionTitle: { fontSize: "clamp(28px,3.5vw,42px)", fontWeight: 800, letterSpacing: "-1px", marginBottom: 16, lineHeight: 1.2, color: TEXT_PRIMARY },
  sectionSub: { color: TEXT_SECONDARY, fontSize: 17, maxWidth: 520, margin: "0 auto" },

  catsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px,1fr))", gap: 12 },
  catCard: { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "22px 14px", background: SLATE_CARD, border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 14, cursor: "pointer", transition: "all 0.25s ease" },
  catCardActive: { border: `1.5px solid ${RED}`, background: "rgba(239,68,68,0.04)" },
  catLabel: { fontWeight: 600, fontSize: 13, color: TEXT_PRIMARY },
  catCount: { fontSize: 11, color: TEXT_MUTED },

  coursesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 22 },
  courseCard: { background: SLATE_CARD, borderRadius: 18, overflow: "hidden", border: `1px solid ${SLATE_BORDER}`, cursor: "pointer", transition: "all 0.3s ease" },
  courseImg: { height: 176, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" },
  courseTagBadge: { position: "absolute", top: 12, right: 12, background: "rgba(239,68,68,0.08)", color: RED, border: `1px solid rgba(239,68,68,0.2)`, padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700 },
  courseBody: { padding: "20px" },
  courseTitle: { fontSize: 15, fontWeight: 700, marginBottom: 6, lineHeight: 1.3, color: TEXT_PRIMARY },
  courseInstructor: { fontSize: 13, color: TEXT_MUTED, marginBottom: 12 },
  courseMeta: { display: "flex", gap: 12, marginBottom: 16 },
  metaItem: { fontSize: 13, color: TEXT_SECONDARY },
  courseFooter: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  levelBadge: { padding: "4px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: "#F1F5F9", color: TEXT_SECONDARY },
  enrollBtn: { padding: "8px 16px", border: "none", borderRadius: 8, background: RED, color: "#FFFFFF", fontSize: 13, fontWeight: 700, cursor: "pointer" },
  btnOutline: { padding: "13px 32px", background: "transparent", border: `2px solid ${RED}`, borderRadius: 12, color: RED, fontWeight: 700, fontSize: 15, cursor: "pointer", transition: "all 0.2s" },

  whyGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" },
  featureItem: { display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 22 },
  featureIcon: { width: 44, height: 44, background: "rgba(239,68,68,0.06)", border: `1px solid rgba(239,68,68,0.12)`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 },
  featureTitle: { fontWeight: 700, fontSize: 15, color: TEXT_PRIMARY, marginBottom: 4 },
  featureDesc: { fontSize: 14, color: TEXT_SECONDARY, lineHeight: 1.5 },
  whyCard: { background: SLATE_CARD, borderRadius: 24, padding: "32px", border: `1px solid ${SLATE_BORDER}`, boxShadow: "0 4px 24px rgba(30,41,59,0.06)" },
  whyCardTop: { display: "flex", alignItems: "center", gap: 16, marginBottom: 24 },
  whyProgressBar: { height: 8, background: "#E2E8F0", borderRadius: 99, overflow: "hidden" },
  whyProgressFill: { height: "100%", width: "68%", background: RED, borderRadius: 99 },
  moduleItem: { fontSize: 14, padding: "10px 14px", background: "#F8FAFC", borderRadius: 8, marginBottom: 8, border: `1px solid ${SLATE_BORDER}` },

  testimonialsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 20 },
  testimonialCard: { background: SLATE_CARD, borderRadius: 20, padding: "28px", border: `1px solid ${SLATE_BORDER}` },
  quoteIcon: { fontSize: 44, color: RED, fontFamily: "Georgia,serif", lineHeight: 1, marginBottom: 8, opacity: 0.4 },
  testimonialText: { color: TEXT_SECONDARY, lineHeight: 1.7, fontSize: 14, marginBottom: 20 },
  testimonialAuthor: { display: "flex", alignItems: "center", gap: 12 },
  avatar: { width: 42, height: 42, borderRadius: "50%", background: SLATE_PRIMARY, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800 },
  authorName: { fontWeight: 700, fontSize: 14, color: TEXT_PRIMARY },
  authorRole: { fontSize: 12, color: TEXT_MUTED },

  cta: { background: SLATE_PRIMARY, padding: "100px 24px", textAlign: "center", borderTop: `1px solid #334155` },
  ctaContent: {},
  ctaTitle: { fontSize: "clamp(28px,4vw,48px)", fontWeight: 800, color: "#F8FAFC", letterSpacing: "-1px", marginBottom: 16, lineHeight: 1.2 },
  ctaSub: { color: "#94A3B8", fontSize: 17, marginBottom: 40, maxWidth: 480, margin: "0 auto 40px" },
  ctaActions: { display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" },
  ctaBtnRed: { padding: "15px 36px", background: RED, border: "none", borderRadius: 12, color: "#FFFFFF", fontWeight: 800, fontSize: 16, cursor: "pointer" },
  ctaBtnGhost: { padding: "15px 32px", background: "transparent", border: `2px solid #475569`, borderRadius: 12, color: "#94A3B8", fontWeight: 600, fontSize: 15, cursor: "pointer" },

  footer: { background: "#0F172A", padding: "72px 24px 32px", borderTop: `1px solid #1E293B` },
  footerGrid: { display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1fr", gap: 48, marginBottom: 48 },
  footerColTitle: { color: "#CBD5E1", fontWeight: 700, fontSize: 13, marginBottom: 16, letterSpacing: "0.5px", textTransform: "uppercase" },
  footerLink: { display: "block", color: "#64748B", fontSize: 14, textDecoration: "none", marginBottom: 10 },
  footerBottom: { borderTop: `1px solid #1E293B`, paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center" },
  socialBtn: { width: 34, height: 34, background: "#1E293B", border: `1px solid #334155`, borderRadius: 8, cursor: "pointer", fontSize: 15 },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }

  @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(.85)} }
  @keyframes float-a { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  @keyframes float-b { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
  @keyframes prog { from{width:0} }

  .float-a { animation: float-a 3.5s ease-in-out infinite; }
  .float-b { animation: float-b 4s ease-in-out infinite 1.5s; }
  .prog-fill,.prog-fill-wide { animation: prog 1.4s ease-out .5s both; }

  .nav-link:hover { color: #F8FAFC !important; }
  .btn-red:hover { background: #DC2626 !important; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(239,68,68,.3) !important; }
  .search-box:focus-within { border-color: #EF4444 !important; box-shadow: 0 0 0 3px rgba(239,68,68,.1) !important; }
  .hint-btn:hover { border-color: #EF4444 !important; color: #EF4444 !important; }
  .cat-card:hover { border-color: #EF4444 !important; transform: translateY(-4px); box-shadow: 0 12px 28px rgba(30,41,59,0.1); }
  .course-card:hover { transform: translateY(-6px) !important; border-color: #CBD5E1 !important; box-shadow: 0 20px 48px rgba(30,41,59,0.12) !important; }
  .enroll-btn:hover { background: #DC2626 !important; }
  .btn-outline:hover { background: #EF4444 !important; color: #FFFFFF !important; }
  .t-card:hover { transform: translateY(-4px); border-color: rgba(239,68,68,.25) !important; transition: all .3s ease; }
  .footer-link:hover { color: #CBD5E1 !important; }
  .social-btn:hover { border-color: #EF4444 !important; }

  @media(max-width:900px){
    .nav-links{display:none!important;}
    .hero-visual{display:none!important;}
  }
`;