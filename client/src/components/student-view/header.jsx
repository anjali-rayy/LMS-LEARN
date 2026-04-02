import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const NOTIFICATIONS = [
  { id: 1, icon: "📚", title: "New course available", body: "React Advanced Patterns is now live", time: "2m ago", unread: true },
  { id: 2, icon: "✅", title: "Assignment graded", body: "Your JS assignment scored 92/100", time: "1h ago", unread: true },
  { id: 3, icon: "🏆", title: "Certificate earned!", body: "You completed HTML & CSS Mastery", time: "2h ago", unread: false },
  { id: 4, icon: "💬", title: "Instructor replied", body: "Sarah replied to your question", time: "5h ago", unread: false },
];

const SUGGESTIONS = [
  "React.js Complete Guide", "Python for Beginners", "Data Science Bootcamp",
  "Node.js & Express", "UI/UX Design Fundamentals", "Machine Learning A-Z",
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
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) fn(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, fn]);
}

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const authUser = { userName: "Rahul Singh", role: "student" };
  const isInstructor = authUser?.role === "instructor";
  const navItems = isInstructor ? INSTRUCTOR_NAV : STUDENT_NAV;

  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocus, setSearchFocus] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  useClickOutside(notifRef, () => setNotifOpen(false));
  useClickOutside(profileRef, () => setProfileOpen(false));
  useClickOutside(searchRef, () => setSearchFocus(false));

  const unread = NOTIFICATIONS.filter(n => n.unread).length;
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

          {/* LOGO */}
          <div style={$.logo} onClick={() => navigate("/")} className="hdr-logo">
            <div style={$.logoMark}>L</div>
            <span style={$.logoText}>LearnFlow</span>
            {isInstructor && <span style={$.roleChip}>Instructor</span>}
          </div>

          {/* DESKTOP NAV */}
          <nav style={$.nav} className="hdr-desktop-nav">
            {navItems.map(item => (
              <button
                key={item.path}
                style={{ ...$.navBtn, ...(isActive(item.path) ? $.navBtnActive : {}) }}
                className="hdr-nav-btn"
                onClick={() => navigate(item.path)}
              >
                <span style={$.navIcon}>{item.icon}</span>
                {item.label}
                {isActive(item.path) && <span style={$.activeDot} />}
              </button>
            ))}
          </nav>

          {/* RIGHT */}
          <div style={$.right}>

            {/* Search */}
            <div ref={searchRef} style={$.searchWrap} className="hdr-search-wrap">
              <div style={{ ...$.searchBar, ...(searchFocus ? $.searchBarActive : {}) }}>
                <span style={{ fontSize: 14 }}>🔍</span>
                <input
                  style={$.searchInput}
                  placeholder="Search courses…"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocus(true)}
                />
                {searchQuery && <button style={$.clearBtn} onClick={() => setSearchQuery("")}>✕</button>}
              </div>
              {searchFocus && (
                <div style={$.dropdown} className="hdr-dropdown">
                  {searchQuery.length === 0 ? (
                    <>
                      <div style={$.dropLabel}>🔥 Popular</div>
                      {SUGGESTIONS.slice(0, 5).map(s => (
                        <button key={s} style={$.dropItem} className="hdr-drop-item"
                          onMouseDown={() => { setSearchQuery(s); setSearchFocus(false); }}>
                          <span style={{ color: "#64748B", fontSize: 13 }}>↗</span>{s}
                        </button>
                      ))}
                    </>
                  ) : filtered.length > 0 ? (
                    <>
                      <div style={$.dropLabel}>Results</div>
                      {filtered.map(s => (
                        <button key={s} style={$.dropItem} className="hdr-drop-item"
                          onMouseDown={() => { setSearchQuery(s); setSearchFocus(false); }}>
                          <span style={{ color: "#EF4444", fontSize: 13 }}>↗</span>{s}
                        </button>
                      ))}
                    </>
                  ) : (
                    <div style={{ padding: "18px 16px", color: "#64748B", fontSize: 14, textAlign: "center" }}>
                      No results for "{searchQuery}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications */}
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
                    <div style={{ maxHeight: 300, overflowY: "auto" }}>
                      {NOTIFICATIONS.map(n => (
                        <div key={n.id}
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
                    <button style={$.panelFooter} className="hdr-drop-item">View all →</button>
                  </div>
                )}
              </div>
            )}

            {/* Profile */}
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
                  <span style={{ fontSize: 10, color: "#64748B", transition: "transform .2s", transform: profileOpen ? "rotate(180deg)" : "rotate(0)" }}>▼</span>
                </button>
                {profileOpen && (
                  <div style={{ ...$.dropdown, ...$.profilePanel }} className="hdr-dropdown">
                    <div style={$.profileTop}>
                      <div style={{ ...$.avatar, width: 44, height: 44, fontSize: 16, borderRadius: 12 }}>{initials(authUser.userName)}</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: "#1E293B" }}>{authUser.userName}</div>
                        <div style={{ fontSize: 12, color: "#64748B", textTransform: "capitalize" }}>{authUser.role} Account</div>
                      </div>
                    </div>
                    <div style={$.divider} />
                    {[
                      { icon: "👤", label: "My Profile", path: "/profile" },
                      { icon: "📚", label: isInstructor ? "My Courses" : "Enrolled Courses", path: isInstructor ? "/instructor/courses" : "/student-courses" },
                      { icon: "🏆", label: "Certificates", path: "/certificates" },
                      { icon: "⚙️", label: "Account Settings", path: "/settings" },
                    ].map(item => (
                      <button key={item.label} style={$.profileItem} className="hdr-drop-item"
                        onClick={() => { navigate(item.path); setProfileOpen(false); }}>
                        <span style={$.profileItemIcon}>{item.icon}</span>{item.label}
                      </button>
                    ))}
                    <div style={$.divider} />
                    <button style={{ ...$.profileItem, color: "#EF4444" }} className="hdr-drop-item hdr-logout"
                      onClick={() => { setProfileOpen(false); navigate("/auth"); }}>
                      <span style={$.profileItemIcon}>🚪</span>Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: "flex", gap: 10 }}>
                <button style={$.ghostBtn} onClick={() => navigate("/auth")}>Sign In</button>
                <button style={$.redBtn} className="hdr-red-btn" onClick={() => navigate("/auth")}>Get Started</button>
              </div>
            )}

            {/* Hamburger */}
            <button style={$.hamburger} className="hdr-hamburger" onClick={() => setMobileOpen(p => !p)}>
              <span style={{ ...$.bar, ...(mobileOpen ? $.barTop : {}) }} />
              <span style={{ ...$.bar, opacity: mobileOpen ? 0 : 1 }} />
              <span style={{ ...$.bar, ...(mobileOpen ? $.barBot : {}) }} />
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        <div style={{ ...$.mobileMenu, ...(mobileOpen ? $.mobileMenuOpen : {}) }}>
          <div style={$.mobileInner}>
            <div style={{ ...$.searchBar, marginBottom: 8 }}>
              <span style={{ fontSize: 14 }}>🔍</span>
              <input style={$.searchInput} placeholder="Search courses…" />
            </div>
            {navItems.map(item => (
              <button key={item.path}
                style={{ ...$.mobileNavItem, ...(isActive(item.path) ? $.mobileNavActive : {}) }}
                className="hdr-mobile-nav"
                onClick={() => navigate(item.path)}
              >
                <span style={{ fontSize: 17 }}>{item.icon}</span>
                <span style={{ fontWeight: isActive(item.path) ? 700 : 500 }}>{item.label}</span>
                {isActive(item.path) && <span style={{ marginLeft: "auto", color: "#EF4444" }}>●</span>}
              </button>
            ))}
            <div style={{ height: 1, background: "#E2E8F0", margin: "8px 0" }} />
            {authUser ? (
              <>
                <div style={$.mobileProfile}>
                  <div style={$.avatar}>{initials(authUser.userName)}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#1E293B" }}>{authUser.userName}</div>
                    <div style={{ fontSize: 12, color: "#64748B", textTransform: "capitalize" }}>{authUser.role}</div>
                  </div>
                </div>
                <button style={{ ...$.mobileNavItem, color: "#EF4444" }} className="hdr-mobile-nav" onClick={() => navigate("/auth")}>
                  <span style={{ fontSize: 17 }}>🚪</span> Sign Out
                </button>
              </>
            ) : (
              <div style={{ display: "flex", gap: 10, padding: "8px 0" }}>
                <button style={{ ...$.ghostBtn, flex: 1 }} onClick={() => navigate("/auth")}>Sign In</button>
                <button style={{ ...$.redBtn, flex: 1 }} onClick={() => navigate("/auth")}>Get Started</button>
              </div>
            )}
          </div>
        </div>
      </header>
      <div style={{ height: 68 }} />
    </>
  );
}

// ── WARM SLATE THEME ──────────────────────────────────────────────────────────
const SLATE_PRIMARY  = "#1E293B";
const SLATE_SECONDARY = "#334155";
const SLATE_ACCENT   = "#64748B";
const SLATE_BG       = "#F8FAFC";
const SLATE_CARD     = "#FFFFFF";
const SLATE_BORDER   = "#E2E8F0";
const RED            = "#EF4444";
const TEXT_PRIMARY   = "#1E293B";
const TEXT_MUTED     = "#64748B";
const TEXT_SEC       = "#94A3B8";

const $ = {
  header: { position: "fixed", top: 0, left: 0, right: 0, zIndex: 999, background: "rgba(248,250,252,0.9)", backdropFilter: "blur(16px)", borderBottom: "1px solid transparent", transition: "all .3s ease", fontFamily: "'DM Sans','Segoe UI',sans-serif" },
  scrolled: { background: "rgba(248,250,252,0.97)", borderBottom: `1px solid ${SLATE_BORDER}`, boxShadow: "0 2px 20px rgba(30,41,59,0.08)" },
  inner: { maxWidth: 1280, margin: "0 auto", padding: "0 24px", height: 68, display: "flex", alignItems: "center", gap: 24 },

  logo: { display: "flex", alignItems: "center", gap: 10, cursor: "pointer", flexShrink: 0 },
  logoMark: { width: 36, height: 36, borderRadius: 10, background: SLATE_PRIMARY, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 18 },
  logoText: { fontWeight: 800, fontSize: 20, color: TEXT_PRIMARY, letterSpacing: "-0.5px" },
  roleChip: { fontSize: 11, fontWeight: 700, color: SLATE_SECONDARY, background: "rgba(30,41,59,0.08)", border: `1px solid rgba(30,41,59,0.2)`, padding: "2px 8px", borderRadius: 99, textTransform: "uppercase", letterSpacing: "0.5px" },

  nav: { display: "flex", alignItems: "center", gap: 2, flex: 1, justifyContent: "center" },
  navBtn: { display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", background: "transparent", border: "none", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 500, color: TEXT_MUTED, position: "relative", transition: "all .2s ease" },
  navBtnActive: { color: SLATE_PRIMARY, background: "rgba(30,41,59,0.06)", fontWeight: 600 },
  navIcon: { fontSize: 14 },
  activeDot: { position: "absolute", bottom: 4, left: "50%", transform: "translateX(-50%)", width: 4, height: 4, borderRadius: "50%", background: RED },

  right: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 },
  searchWrap: { position: "relative" },
  searchBar: { display: "flex", alignItems: "center", gap: 8, background: SLATE_CARD, border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 10, padding: "7px 12px", width: 210, transition: "all .2s ease" },
  searchBarActive: { borderColor: SLATE_PRIMARY, boxShadow: "0 0 0 3px rgba(30,41,59,0.08)", width: 250 },
  searchInput: { flex: 1, border: "none", outline: "none", fontSize: 13, color: TEXT_PRIMARY, background: "transparent" },
  clearBtn: { background: "none", border: "none", cursor: "pointer", color: TEXT_MUTED, fontSize: 12 },

  dropdown: { position: "absolute", top: "calc(100% + 10px)", right: 0, background: SLATE_CARD, borderRadius: 14, boxShadow: "0 8px 40px rgba(30,41,59,0.12)", border: `1px solid ${SLATE_BORDER}`, minWidth: 270, zIndex: 1000, animation: "dropIn .2s ease" },
  dropLabel: { fontSize: 11, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: ".8px", padding: "12px 16px 6px" },
  dropItem: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 16px", background: "transparent", border: "none", cursor: "pointer", fontSize: 13, color: TEXT_PRIMARY, textAlign: "left", transition: "background .15s" },

  notifPanel: { width: 330 },
  panelHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 16px 12px", borderBottom: `1px solid ${SLATE_BORDER}` },
  panelTitle: { fontWeight: 700, fontSize: 14, color: TEXT_PRIMARY },
  unreadChip: { fontSize: 11, fontWeight: 700, color: RED, background: "rgba(239,68,68,0.08)", padding: "2px 8px", borderRadius: 99 },
  notifItem: { display: "flex", alignItems: "flex-start", gap: 10, padding: "11px 16px", cursor: "pointer", transition: "background .15s" },
  notifUnread: { background: "rgba(30,41,59,0.03)" },
  notifIconWrap: { width: 36, height: 36, borderRadius: 9, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 },
  notifTitle: { fontWeight: 600, fontSize: 13, color: TEXT_PRIMARY, marginBottom: 2 },
  notifBody: { fontSize: 12, color: TEXT_MUTED, lineHeight: 1.4 },
  notifTime: { fontSize: 11, color: TEXT_SEC, marginTop: 3 },
  unreadDot: { width: 7, height: 7, borderRadius: "50%", background: RED, flexShrink: 0, marginTop: 4 },
  panelFooter: { display: "block", width: "100%", padding: "11px 16px", background: "transparent", border: "none", borderTop: `1px solid ${SLATE_BORDER}`, cursor: "pointer", fontSize: 13, color: SLATE_PRIMARY, fontWeight: 600, textAlign: "center", borderRadius: "0 0 14px 14px" },

  iconBtn: { width: 38, height: 38, borderRadius: 9, background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, cursor: "pointer", fontSize: 16, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", transition: "all .2s" },
  iconBtnActive: { background: "rgba(30,41,59,0.06)", borderColor: SLATE_PRIMARY },
  badge: { position: "absolute", top: -5, right: -5, background: RED, color: "#fff", fontSize: 9, fontWeight: 700, width: 17, height: 17, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${SLATE_BG}` },

  avatarBtn: { display: "flex", alignItems: "center", gap: 8, background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 11, padding: "4px 10px 4px 5px", cursor: "pointer", transition: "all .2s" },
  avatarBtnActive: { background: "rgba(30,41,59,0.06)", borderColor: SLATE_PRIMARY },
  avatar: { width: 32, height: 32, borderRadius: 8, background: SLATE_PRIMARY, color: "#FFFFFF", fontSize: 12, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  avatarInfo: { display: "flex", flexDirection: "column", textAlign: "left" },
  avatarName: { fontSize: 12, fontWeight: 600, color: TEXT_PRIMARY, lineHeight: 1.2 },
  avatarRole: { fontSize: 10, color: TEXT_MUTED, textTransform: "capitalize" },

  profilePanel: { width: 230 },
  profileTop: { display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", background: "#F8FAFC", borderRadius: "14px 14px 0 0" },
  profileItem: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 16px", background: "transparent", border: "none", cursor: "pointer", fontSize: 13, color: TEXT_PRIMARY, textAlign: "left", transition: "background .15s", fontWeight: 500 },
  profileItemIcon: { fontSize: 15, width: 22, textAlign: "center" },
  divider: { height: 1, background: SLATE_BORDER, margin: "4px 0" },

  ghostBtn: { padding: "7px 14px", background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: "pointer", color: TEXT_MUTED, transition: "all .2s" },
  redBtn: { padding: "7px 14px", background: RED, border: "none", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer", color: "#FFFFFF", transition: "all .2s" },

  hamburger: { display: "none", flexDirection: "column", gap: 5, background: "transparent", border: "none", cursor: "pointer", padding: 6, borderRadius: 8 },
  bar: { display: "block", width: 22, height: 2, background: TEXT_MUTED, borderRadius: 2, transition: "all .3s ease" },
  barTop: { transform: "translateY(7px) rotate(45deg)" },
  barBot: { transform: "translateY(-7px) rotate(-45deg)" },

  mobileMenu: { maxHeight: 0, overflow: "hidden", transition: "max-height .35s ease", background: SLATE_CARD, borderTop: `1px solid ${SLATE_BORDER}` },
  mobileMenuOpen: { maxHeight: 600 },
  mobileInner: { padding: "12px 20px 20px" },
  mobileNavItem: { display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "11px 12px", borderRadius: 10, background: "transparent", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500, color: TEXT_MUTED, transition: "all .15s" },
  mobileNavActive: { background: "rgba(30,41,59,0.06)", color: SLATE_PRIMARY },
  mobileProfile: { display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", marginBottom: 4 },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  @keyframes dropIn { from{opacity:0;transform:translateY(-8px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }

  .hdr-logo:hover { opacity:.8; }
  .hdr-nav-btn:hover { background:rgba(30,41,59,0.05)!important; color:#1E293B!important; }
  .hdr-icon-btn:hover { background:rgba(30,41,59,0.06)!important; border-color:#1E293B!important; }
  .hdr-avatar-btn:hover { background:rgba(30,41,59,0.04)!important; border-color:#94A3B8!important; }
  .hdr-drop-item:hover { background:#F1F5F9!important; color:#1E293B!important; }
  .hdr-logout:hover { background:rgba(239,68,68,0.06)!important; color:#EF4444!important; }
  .hdr-notif-item:hover { background:#F8FAFC!important; }
  .hdr-red-btn:hover { background:#DC2626!important; transform:translateY(-1px); box-shadow:0 6px 20px rgba(239,68,68,.25)!important; }
  .hdr-mobile-nav:hover { background:rgba(30,41,59,0.05)!important; color:#1E293B!important; }

  @media(max-width:900px){
    .hdr-desktop-nav{display:none!important;}
    .hdr-desktop-only{display:none!important;}
    .hdr-hamburger{display:flex!important;}
  }
  @media(max-width:640px){ .hdr-search-wrap{display:none!important;} }
`;