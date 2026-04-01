import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// ─── Replace these with your real context imports ────────────────────────────
// import { useAuthContext } from "@/context/auth-context";
// import { useStudentContext } from "@/context/student-context";

const NOTIFICATIONS = [
  { id: 1, icon: "📚", title: "New course available", body: "React Advanced Patterns is now live", time: "2m ago", unread: true },
  { id: 2, icon: "✅", title: "Assignment graded", body: "Your JS assignment scored 92/100", time: "1h ago", unread: true },
  { id: 3, icon: "🏆", title: "Certificate earned!", body: "You completed HTML & CSS Mastery", time: "2h ago", unread: false },
  { id: 4, icon: "💬", title: "Instructor replied", body: "Sarah replied to your question", time: "5h ago", unread: false },
];

const SUGGESTIONS = [
  "React.js Complete Guide", "Python for Beginners", "Data Science Bootcamp",
  "Node.js & Express", "UI/UX Design Fundamentals", "Machine Learning A-Z",
  "JavaScript ES6+", "AWS Cloud Practitioner",
];

const STUDENT_NAV = [
  { label: "Home", path: "/", icon: "🏠" },
  { label: "My Courses", path: "/student-courses", icon: "📚" },
  { label: "Progress", path: "/course-progress", icon: "📈" },
  { label: "Assignments", path: "/assignments", icon: "📝" },
];

const INSTRUCTOR_NAV = [
  { label: "Dashboard", path: "/instructor", icon: "📊" },
  { label: "My Courses", path: "/instructor/courses", icon: "🎓" },
  { label: "Students", path: "/instructor/students", icon: "👥" },
  { label: "Earnings", path: "/instructor/earnings", icon: "💰" },
];

function useClickOutside(ref, fn) {
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) fn(); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref, fn]);
}

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  // ── Wire up your real auth context here ──
  // const { authUser, setAuthUser } = useAuthContext();
  const authUser = { userName: "Rahul Singh", role: "student" }; // REPLACE with real context
  const isInstructor = authUser?.role === "instructor";
  const navItems = isInstructor ? INSTRUCTOR_NAV : STUDENT_NAV;

  const [scrolled,     setScrolled]     = useState(false);
  const [searchQuery,  setSearchQuery]  = useState("");
  const [searchFocus,  setSearchFocus]  = useState(false);
  const [notifOpen,    setNotifOpen]    = useState(false);
  const [profileOpen,  setProfileOpen]  = useState(false);
  const [mobileOpen,   setMobileOpen]   = useState(false);

  const notifRef   = useRef(null);
  const profileRef = useRef(null);
  const searchRef  = useRef(null);

  useClickOutside(notifRef,   () => setNotifOpen(false));
  useClickOutside(profileRef, () => setProfileOpen(false));
  useClickOutside(searchRef,  () => setSearchFocus(false));

  const unread   = NOTIFICATIONS.filter(n => n.unread).length;
  const filtered = SUGGESTIONS.filter(s =>
    searchQuery.length > 0 && s.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const initials = (name = "") =>
    name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <>
      <style>{CSS}</style>

      <header style={{ ...$.header, ...(scrolled ? $.scrolled : {}) }}>
        <div style={$.inner}>

          {/* ── LOGO ─────────────────────────────────────────────────── */}
          <div style={$.logo} onClick={() => navigate("/")} className="hdr-logo">
            <div style={$.logoMark}>L</div>
            <span style={$.logoText}>LearnFlow</span>
            {isInstructor && <span style={$.roleChip}>Instructor</span>}
          </div>

          {/* ── DESKTOP NAV ──────────────────────────────────────────── */}
          <nav style={$.nav} className="hdr-desktop-nav">
            {navItems.map(item => (
              <button
                key={item.path}
                style={{ ...$.navBtn, ...(isActive(item.path) ? $.navBtnActive : {}) }}
                className="hdr-nav-btn"
                onClick={() => navigate(item.path)}
              >
                <span style={$.navIcon}>{item.icon}</span>
                <span>{item.label}</span>
                {isActive(item.path) && <span style={$.activeDot} />}
              </button>
            ))}
          </nav>

          {/* ── RIGHT SIDE ───────────────────────────────────────────── */}
          <div style={$.right}>

            {/* Search */}
            <div ref={searchRef} style={$.searchWrap} className="hdr-search-wrap">
              <div style={{ ...$.searchBar, ...(searchFocus ? $.searchBarActive : {}) }}>
                <span style={{ fontSize: 15 }}>🔍</span>
                <input
                  style={$.searchInput}
                  placeholder="Search courses…"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocus(true)}
                />
                {searchQuery && (
                  <button style={$.clearBtn} onClick={() => setSearchQuery("")}>✕</button>
                )}
              </div>

              {searchFocus && (
                <div style={$.dropdown} className="hdr-dropdown">
                  {searchQuery.length === 0 ? (
                    <>
                      <div style={$.dropLabel}>🔥 Popular Searches</div>
                      {SUGGESTIONS.slice(0, 5).map(s => (
                        <button key={s} style={$.dropItem} className="hdr-drop-item"
                          onMouseDown={() => { setSearchQuery(s); setSearchFocus(false); }}>
                          <span style={{ color: "#94a3b8", fontSize: 13 }}>↗</span>{s}
                        </button>
                      ))}
                    </>
                  ) : filtered.length > 0 ? (
                    <>
                      <div style={$.dropLabel}>Results</div>
                      {filtered.map(s => (
                        <button key={s} style={$.dropItem} className="hdr-drop-item"
                          onMouseDown={() => { setSearchQuery(s); setSearchFocus(false); }}>
                          <span style={{ color: "#2563eb", fontSize: 13 }}>↗</span>{s}
                        </button>
                      ))}
                    </>
                  ) : (
                    <div style={{ padding: "20px 16px", color: "#94a3b8", fontSize: 14, textAlign: "center" }}>
                      No results for "{searchQuery}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            {authUser && (
              <div ref={notifRef} style={{ position: "relative" }}>
                <button
                  style={{ ...$.iconBtn, ...(notifOpen ? $.iconBtnActive : {}) }}
                  className="hdr-icon-btn"
                  onClick={() => { setNotifOpen(p => !p); setProfileOpen(false); }}
                >
                  🔔
                  {unread > 0 && <span style={$.badge}>{unread}</span>}
                </button>

                {notifOpen && (
                  <div style={{ ...$.dropdown, ...$.notifPanel }} className="hdr-dropdown">
                    <div style={$.panelHeader}>
                      <span style={$.panelTitle}>Notifications</span>
                      {unread > 0 && <span style={$.unreadChip}>{unread} new</span>}
                    </div>
                    <div style={{ maxHeight: 320, overflowY: "auto" }}>
                      {NOTIFICATIONS.map(n => (
                        <div
                          key={n.id}
                          style={{ ...$.notifItem, ...(n.unread ? $.notifUnread : {}) }}
                          className="hdr-notif-item"
                        >
                          <div style={$.notifIconWrap}>{n.icon}</div>
                          <div style={{ flex: 1 }}>
                            <div style={$.notifTitle}>{n.title}</div>
                            <div style={$.notifBody}>{n.body}</div>
                            <div style={$.notifTime}>{n.time}</div>
                          </div>
                          {n.unread && <div style={$.unreadDot} />}
                        </div>
                      ))}
                    </div>
                    <button style={$.panelFooter} className="hdr-drop-item">
                      View all notifications →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Profile Dropdown */}
            {authUser ? (
              <div ref={profileRef} style={{ position: "relative" }}>
                <button
                  style={{ ...$.avatarBtn, ...(profileOpen ? $.avatarBtnActive : {}) }}
                  className="hdr-avatar-btn"
                  onClick={() => { setProfileOpen(p => !p); setNotifOpen(false); }}
                >
                  <div style={$.avatar}>{initials(authUser.userName)}</div>
                  <div style={$.avatarInfo} className="hdr-desktop-only">
                    <span style={$.avatarName}>{authUser.userName}</span>
                    <span style={$.avatarRole}>{authUser.role}</span>
                  </div>
                  <span style={{
                    fontSize: 11, color: "#94a3b8",
                    transition: "transform 0.2s",
                    transform: profileOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}>▼</span>
                </button>

                {profileOpen && (
                  <div style={{ ...$.dropdown, ...$.profilePanel }} className="hdr-dropdown">
                    <div style={$.profileTop}>
                      <div style={{ ...$.avatar, width: 44, height: 44, fontSize: 16, borderRadius: 12 }}>
                        {initials(authUser.userName)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a" }}>{authUser.userName}</div>
                        <div style={{ fontSize: 12, color: "#64748b", textTransform: "capitalize" }}>{authUser.role} Account</div>
                      </div>
                    </div>

                    <div style={$.divider} />

                    {[
                      { icon: "👤", label: "My Profile",        path: "/profile" },
                      { icon: "📚", label: isInstructor ? "My Courses" : "Enrolled Courses", path: isInstructor ? "/instructor/courses" : "/student-courses" },
                      { icon: "🏆", label: "Certificates",      path: "/certificates" },
                      { icon: "⚙️", label: "Account Settings",  path: "/settings" },
                    ].map(item => (
                      <button key={item.label} style={$.profileItem} className="hdr-drop-item"
                        onClick={() => { navigate(item.path); setProfileOpen(false); }}>
                        <span style={$.profileItemIcon}>{item.icon}</span>
                        {item.label}
                      </button>
                    ))}

                    {isInstructor && (
                      <>
                        <div style={$.divider} />
                        <button style={$.profileItem} className="hdr-drop-item"
                          onClick={() => { navigate("/instructor"); setProfileOpen(false); }}>
                          <span style={$.profileItemIcon}>📊</span>
                          Instructor Dashboard
                        </button>
                      </>
                    )}

                    <div style={$.divider} />
                    <button
                      style={{ ...$.profileItem, color: "#ef4444" }}
                      className="hdr-drop-item hdr-logout"
                      onClick={() => { setProfileOpen(false); navigate("/auth"); }}
                    >
                      <span style={$.profileItemIcon}>🚪</span>
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: "flex", gap: 10 }}>
                <button style={$.ghostBtn} onClick={() => navigate("/auth")}>Sign In</button>
                <button style={$.primaryBtn} className="hdr-primary-btn" onClick={() => navigate("/auth")}>Get Started</button>
              </div>
            )}

            {/* Hamburger */}
            <button
              style={$.hamburger}
              className="hdr-hamburger"
              onClick={() => setMobileOpen(p => !p)}
            >
              <span style={{ ...$.bar, ...(mobileOpen ? $.barTop : {}) }} />
              <span style={{ ...$.bar, opacity: mobileOpen ? 0 : 1, transform: mobileOpen ? "scaleX(0)" : "scaleX(1)" }} />
              <span style={{ ...$.bar, ...(mobileOpen ? $.barBot : {}) }} />
            </button>
          </div>
        </div>

        {/* ── MOBILE MENU ────────────────────────────────────────────── */}
        <div style={{ ...$.mobileMenu, ...(mobileOpen ? $.mobileMenuOpen : {}) }}>
          <div style={$.mobileInner}>
            <div style={{ ...$.searchBar, marginBottom: 8 }}>
              <span style={{ fontSize: 15 }}>🔍</span>
              <input style={$.searchInput} placeholder="Search courses…" />
            </div>

            {navItems.map(item => (
              <button
                key={item.path}
                style={{ ...$.mobileNavItem, ...(isActive(item.path) ? $.mobileNavActive : {}) }}
                className="hdr-mobile-nav"
                onClick={() => navigate(item.path)}
              >
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                <span style={{ fontWeight: isActive(item.path) ? 700 : 500 }}>{item.label}</span>
                {isActive(item.path) && <span style={{ marginLeft: "auto", color: "#2563eb" }}>●</span>}
              </button>
            ))}

            <div style={{ height: 1, background: "#f1f5f9", margin: "8px 0" }} />

            {authUser ? (
              <>
                <div style={$.mobileProfile}>
                  <div style={$.avatar}>{initials(authUser.userName)}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{authUser.userName}</div>
                    <div style={{ fontSize: 12, color: "#64748b", textTransform: "capitalize" }}>{authUser.role}</div>
                  </div>
                </div>
                <button
                  style={{ ...$.mobileNavItem, color: "#ef4444" }}
                  className="hdr-mobile-nav"
                  onClick={() => navigate("/auth")}
                >
                  <span style={{ fontSize: 18 }}>🚪</span> Sign Out
                </button>
              </>
            ) : (
              <div style={{ display: "flex", gap: 10, padding: "8px 0" }}>
                <button style={{ ...$.ghostBtn, flex: 1 }} onClick={() => navigate("/auth")}>Sign In</button>
                <button style={{ ...$.primaryBtn, flex: 1 }} onClick={() => navigate("/auth")}>Get Started</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Spacer to prevent content hiding under fixed header */}
      <div style={{ height: 68 }} />
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const $ = {
  header: {
    position: "fixed", top: 0, left: 0, right: 0, zIndex: 999,
    background: "rgba(255,255,255,0.85)", backdropFilter: "blur(16px)",
    borderBottom: "1px solid transparent", transition: "all 0.3s ease",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },
  scrolled: {
    background: "rgba(255,255,255,0.97)",
    borderBottom: "1px solid #e2e8f0",
    boxShadow: "0 2px 20px rgba(0,0,0,0.07)",
  },
  inner: {
    maxWidth: 1280, margin: "0 auto", padding: "0 24px",
    height: 68, display: "flex", alignItems: "center", gap: 24,
  },
  logo: { display: "flex", alignItems: "center", gap: 10, cursor: "pointer", flexShrink: 0 },
  logoMark: {
    width: 36, height: 36, borderRadius: 10,
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
    fontWeight: 800, fontSize: 18,
  },
  logoText: { fontWeight: 800, fontSize: 20, color: "#0f172a", letterSpacing: "-0.5px" },
  roleChip: {
    fontSize: 11, fontWeight: 700, color: "#7c3aed",
    background: "#f3e8ff", padding: "2px 8px", borderRadius: 99,
    textTransform: "uppercase", letterSpacing: "0.5px",
  },
  nav: { display: "flex", alignItems: "center", gap: 4, flex: 1, justifyContent: "center" },
  navBtn: {
    display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
    background: "transparent", border: "none", borderRadius: 10, cursor: "pointer",
    fontSize: 14, fontWeight: 500, color: "#475569", position: "relative",
    transition: "all 0.2s ease",
  },
  navBtnActive: { color: "#2563eb", background: "#eff6ff", fontWeight: 600 },
  navIcon: { fontSize: 15 },
  activeDot: {
    position: "absolute", bottom: 4, left: "50%", transform: "translateX(-50%)",
    width: 4, height: 4, borderRadius: "50%", background: "#2563eb",
  },
  right: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 },
  searchWrap: { position: "relative" },
  searchBar: {
    display: "flex", alignItems: "center", gap: 8,
    background: "#f8fafc", border: "1.5px solid #e2e8f0",
    borderRadius: 10, padding: "7px 12px", width: 220,
    transition: "all 0.2s ease",
  },
  searchBarActive: {
    borderColor: "#2563eb", background: "#fff",
    boxShadow: "0 0 0 3px rgba(37,99,235,0.1)", width: 260,
  },
  searchInput: {
    flex: 1, border: "none", outline: "none",
    fontSize: 13, color: "#1a1a2e", background: "transparent",
  },
  clearBtn: { background: "none", border: "none", cursor: "pointer", color: "#94a3b8", fontSize: 12 },
  dropdown: {
    position: "absolute", top: "calc(100% + 10px)", right: 0,
    background: "#fff", borderRadius: 16,
    boxShadow: "0 8px 40px rgba(0,0,0,0.12)", border: "1px solid #f1f5f9",
    minWidth: 280, zIndex: 1000, animation: "dropIn 0.2s ease",
  },
  dropLabel: {
    fontSize: 11, fontWeight: 700, color: "#94a3b8",
    textTransform: "uppercase", letterSpacing: "0.8px",
    padding: "12px 16px 6px",
  },
  dropItem: {
    display: "flex", alignItems: "center", gap: 10,
    width: "100%", padding: "10px 16px",
    background: "transparent", border: "none", cursor: "pointer",
    fontSize: 14, color: "#1a1a2e", textAlign: "left", transition: "background 0.15s",
  },
  notifPanel: { width: 340 },
  panelHeader: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 16px 12px", borderBottom: "1px solid #f1f5f9",
  },
  panelTitle: { fontWeight: 700, fontSize: 15, color: "#0f172a" },
  unreadChip: {
    fontSize: 11, fontWeight: 700, color: "#2563eb",
    background: "#eff6ff", padding: "2px 8px", borderRadius: 99,
  },
  notifItem: {
    display: "flex", alignItems: "flex-start", gap: 12,
    padding: "12px 16px", cursor: "pointer", transition: "background 0.15s",
  },
  notifUnread: { background: "#fafbff" },
  notifIconWrap: {
    width: 38, height: 38, borderRadius: 10, background: "#f1f5f9",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 18, flexShrink: 0,
  },
  notifTitle: { fontWeight: 600, fontSize: 13, color: "#0f172a", marginBottom: 2 },
  notifBody:  { fontSize: 12, color: "#64748b", lineHeight: 1.4 },
  notifTime:  { fontSize: 11, color: "#94a3b8", marginTop: 4 },
  unreadDot:  { width: 8, height: 8, borderRadius: "50%", background: "#2563eb", flexShrink: 0, marginTop: 4 },
  panelFooter: {
    display: "block", width: "100%", padding: "12px 16px",
    background: "transparent", border: "none", borderTop: "1px solid #f1f5f9",
    cursor: "pointer", fontSize: 13, color: "#2563eb",
    fontWeight: 600, textAlign: "center", borderRadius: "0 0 16px 16px",
  },
  iconBtn: {
    width: 40, height: 40, borderRadius: 10,
    background: "transparent", border: "1.5px solid #e2e8f0",
    cursor: "pointer", fontSize: 17, position: "relative",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all 0.2s ease",
  },
  iconBtnActive: { background: "#eff6ff", borderColor: "#2563eb" },
  badge: {
    position: "absolute", top: -6, right: -6,
    background: "#ef4444", color: "#fff", fontSize: 10, fontWeight: 700,
    width: 18, height: 18, borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    border: "2px solid #fff",
  },
  avatarBtn: {
    display: "flex", alignItems: "center", gap: 10,
    background: "transparent", border: "1.5px solid #e2e8f0",
    borderRadius: 12, padding: "5px 12px 5px 6px",
    cursor: "pointer", transition: "all 0.2s ease",
  },
  avatarBtnActive: { background: "#eff6ff", borderColor: "#2563eb" },
  avatar: {
    width: 34, height: 34, borderRadius: 9,
    background: "linear-gradient(135deg, #2563eb, #7c3aed)",
    color: "#fff", fontSize: 13, fontWeight: 700,
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  avatarInfo: { display: "flex", flexDirection: "column", textAlign: "left" },
  avatarName: { fontSize: 13, fontWeight: 600, color: "#0f172a", lineHeight: 1.2 },
  avatarRole: { fontSize: 11, color: "#94a3b8", textTransform: "capitalize" },
  profilePanel: { width: 240 },
  profileTop: {
    display: "flex", alignItems: "center", gap: 12,
    padding: "16px", background: "#f8fafc", borderRadius: "16px 16px 0 0",
  },
  profileItem: {
    display: "flex", alignItems: "center", gap: 10,
    width: "100%", padding: "10px 16px",
    background: "transparent", border: "none", cursor: "pointer",
    fontSize: 14, color: "#1a1a2e", textAlign: "left",
    transition: "background 0.15s", fontWeight: 500,
  },
  profileItemIcon: { fontSize: 17, width: 24, textAlign: "center" },
  divider: { height: 1, background: "#f1f5f9", margin: "4px 0" },
  ghostBtn: {
    padding: "8px 16px", background: "transparent",
    border: "1.5px solid #e2e8f0", borderRadius: 9,
    fontSize: 13, fontWeight: 500, cursor: "pointer", color: "#475569",
    transition: "all 0.2s",
  },
  primaryBtn: {
    padding: "8px 16px",
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    border: "none", borderRadius: 9,
    fontSize: 13, fontWeight: 600, cursor: "pointer", color: "#fff",
    transition: "all 0.2s",
  },
  hamburger: {
    display: "none", flexDirection: "column", gap: 5,
    background: "transparent", border: "none", cursor: "pointer",
    padding: 6, borderRadius: 8,
  },
  bar: {
    display: "block", width: 22, height: 2,
    background: "#475569", borderRadius: 2, transition: "all 0.3s ease",
  },
  barTop: { transform: "translateY(7px) rotate(45deg)" },
  barBot: { transform: "translateY(-7px) rotate(-45deg)" },
  mobileMenu: {
    maxHeight: 0, overflow: "hidden",
    transition: "max-height 0.35s ease",
    background: "#fff", borderTop: "1px solid #f1f5f9",
  },
  mobileMenuOpen: { maxHeight: 600 },
  mobileInner: { padding: "12px 20px 20px" },
  mobileNavItem: {
    display: "flex", alignItems: "center", gap: 12,
    width: "100%", padding: "12px 14px", borderRadius: 12,
    background: "transparent", border: "none", cursor: "pointer",
    fontSize: 14, fontWeight: 500, color: "#475569", transition: "all 0.15s",
  },
  mobileNavActive: { background: "#eff6ff", color: "#2563eb" },
  mobileProfile: { display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", marginBottom: 4 },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  @keyframes dropIn {
    from { opacity: 0; transform: translateY(-8px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  .hdr-logo:hover { opacity: 0.82; }
  .hdr-logo { transition: opacity 0.2s; }

  .hdr-nav-btn:hover {
    background: #f8fafc !important;
    color: #2563eb !important;
  }
  .hdr-icon-btn:hover {
    background: #eff6ff !important;
    border-color: #2563eb !important;
  }
  .hdr-avatar-btn:hover {
    background: #f8fafc !important;
    border-color: #cbd5e1 !important;
  }
  .hdr-drop-item:hover {
    background: #f8fafc !important;
    color: #2563eb !important;
  }
  .hdr-logout:hover {
    background: #fef2f2 !important;
    color: #ef4444 !important;
  }
  .hdr-notif-item:hover { background: #f8fafc !important; }
  .hdr-primary-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(37,99,235,0.35) !important;
  }
  .hdr-mobile-nav:hover {
    background: #f8fafc !important;
    color: #2563eb !important;
  }

  @media (max-width: 900px) {
    .hdr-desktop-nav { display: none !important; }
    .hdr-desktop-only { display: none !important; }
    .hdr-hamburger { display: flex !important; }
  }
  @media (max-width: 640px) {
    .hdr-search-wrap { display: none !important; }
  }
`;