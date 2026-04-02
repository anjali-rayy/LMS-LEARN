import InstructorCourses from "@/components/instructor-view/courses";
import InstructorDashboard from "@/components/instructor-view/dashboard";
import InstructorQuizzes from "@/components/instructor-view/quizzes";
import InstructorAssignments from "@/components/instructor-view/assignments";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AuthContext } from "@/context/auth-context";
import { InstructorContext } from "@/context/instructor-context";
import { QuizAssignmentContext } from "@/context/quiz-assignment-context";
import { fetchInstructorCourseListService } from "@/services";
import { BarChart2, BookOpen, LogOut, FileText, ClipboardList, Users, TrendingUp } from "lucide-react";
import { useContext, useEffect, useState } from "react";

// ── THEME (matches your header) ───────────────────────────────────────────────
const T = {
  primary:   "#1E293B",
  secondary: "#334155",
  accent:    "#EF4444",
  accentHover: "#DC2626",
  muted:     "#64748B",
  subtle:    "#94A3B8",
  bg:        "#F8FAFC",
  card:      "#FFFFFF",
  border:    "#E2E8F0",
  borderHover: "#CBD5E1",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&display=swap');

  .idp-root * { box-sizing: border-box; }
  .idp-root { font-family: 'DM Sans', 'Segoe UI', sans-serif; }

  /* Sidebar nav button */
  .idp-nav-btn {
    display: flex; align-items: center; gap: 10px;
    width: 100%; padding: 10px 14px;
    background: transparent; border: none; border-radius: 10px;
    cursor: pointer; font-size: 14px; font-weight: 500;
    color: ${T.muted}; text-align: left;
    font-family: 'DM Sans', sans-serif;
    transition: all .18s ease;
    position: relative;
  }
  .idp-nav-btn:hover { background: rgba(30,41,59,0.05); color: ${T.primary}; }
  .idp-nav-btn.active {
    background: rgba(30,41,59,0.07); color: ${T.primary}; font-weight: 700;
  }
  .idp-nav-btn.active::before {
    content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
    width: 3px; height: 60%; background: ${T.accent}; border-radius: 0 3px 3px 0;
  }
  .idp-nav-btn.logout:hover { background: rgba(239,68,68,0.06); color: ${T.accent}; }

  /* Stat card */
  .idp-stat {
    background: ${T.card}; border: 1px solid ${T.border};
    border-radius: 12px; padding: 14px;
    display: flex; flex-direction: column; align-items: center;
    gap: 2px; transition: all .2s;
  }
  .idp-stat:hover { border-color: ${T.borderHover}; box-shadow: 0 4px 16px rgba(30,41,59,0.07); }

  /* Mobile nav tab */
  .idp-mob-btn {
    display: flex; align-items: center; gap: 6px;
    padding: 8px 14px; border-radius: 8px;
    border: 1.5px solid ${T.border}; background: transparent;
    font-size: 13px; font-weight: 500; color: ${T.muted};
    cursor: pointer; font-family: 'DM Sans', sans-serif;
    transition: all .18s;
  }
  .idp-mob-btn:hover { border-color: ${T.primary}; color: ${T.primary}; }
  .idp-mob-btn.active { background: ${T.primary}; color: #fff; border-color: ${T.primary}; }
  .idp-mob-btn.logout { color: ${T.accent}; border-color: rgba(239,68,68,0.3); }
  .idp-mob-btn.logout:hover { background: rgba(239,68,68,0.06); }

  /* Badge */
  .idp-badge {
    margin-left: auto; font-size: 11px; font-weight: 700;
    padding: 2px 8px; border-radius: 99px;
    background: rgba(30,41,59,0.07); color: ${T.muted};
  }

  /* Welcome card */
  .idp-welcome {
    background: ${T.primary}; border-radius: 16px;
    padding: 28px 32px; margin-bottom: 28px;
    display: flex; align-items: center; justify-content: space-between;
    position: relative; overflow: hidden;
  }
  .idp-welcome::before {
    content: ''; position: absolute; right: -40px; top: -40px;
    width: 200px; height: 200px; border-radius: 50%;
    background: rgba(255,255,255,0.04);
  }
  .idp-welcome::after {
    content: ''; position: absolute; right: 60px; bottom: -60px;
    width: 160px; height: 160px; border-radius: 50%;
    background: rgba(239,68,68,0.12);
  }

  /* Loading spinner */
  @keyframes spin { to { transform: rotate(360deg); } }
  .idp-spinner {
    width: 36px; height: 36px; border-radius: 50%;
    border: 3px solid ${T.border};
    border-top-color: ${T.primary};
    animation: spin .7s linear infinite;
    margin: 0 auto 16px;
  }

  @media (max-width: 768px) {
    .idp-sidebar { display: none !important; }
    .idp-mob-nav { display: block !important; }
    .idp-welcome { padding: 20px; }
  }
`;

function getInitials(name = "") {
  if (name.includes("@")) return name.charAt(0).toUpperCase();
  return name.split(" ").map(n => n.charAt(0)).join("").toUpperCase().slice(0, 2);
}

export default function InstructorDashboardpage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);

  const { resetCredentials, auth } = useContext(AuthContext);
  const { instructorCoursesList, setInstructorCoursesList } = useContext(InstructorContext);
  const { fetchInstructorQuizzes, fetchInstructorAssignments, instructorQuizList, instructorAssignmentList } =
    useContext(QuizAssignmentContext);

  const instructorName = auth?.user?.userName || auth?.user?.userEmail || "Instructor";
  const instructorEmail = auth?.user?.userEmail || "";
  const firstName = instructorName.includes("@")
    ? instructorName.split("@")[0]
    : instructorName.split(" ")[0];

  async function fetchAllData() {
    try {
      const res = await fetchInstructorCourseListService();
      if (res?.success) setInstructorCoursesList(res?.data || []);
      await fetchInstructorQuizzes();
      await fetchInstructorAssignments();
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setInstructorCoursesList([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchAllData(); }, []);

  function handleLogout() {
    resetCredentials();
    sessionStorage.clear();
  }

  const totalStudents = instructorCoursesList.reduce((a, c) => a + (c.students?.length || 0), 0);

  const stats = [
    { label: "Courses",     value: instructorCoursesList.length, icon: BookOpen,     color: T.primary },
    { label: "Students",    value: totalStudents,                 icon: Users,        color: "#10B981" },
    { label: "Quizzes",     value: instructorQuizList.length,     icon: FileText,     color: "#8B5CF6" },
    { label: "Assignments", value: instructorAssignmentList.length,icon: ClipboardList,color: "#F59E0B" },
  ];

  const menuItems = [
    { icon: BarChart2,     label: "Dashboard",   value: "dashboard",   component: <InstructorDashboard listOfCourses={instructorCoursesList} /> },
    { icon: BookOpen,      label: "Courses",     value: "courses",     component: <InstructorCourses listOfCourses={instructorCoursesList} />, badge: instructorCoursesList.length },
    { icon: FileText,      label: "Quizzes",     value: "quizzes",     component: <InstructorQuizzes />, badge: instructorQuizList.length },
    { icon: ClipboardList, label: "Assignments", value: "assignments", component: <InstructorAssignments />, badge: instructorAssignmentList.length },
  ];

  return (
    <div className="idp-root" style={{ display: "flex", minHeight: "100vh", background: T.bg }}>
      <style>{CSS}</style>

      {/* ── SIDEBAR ── */}
      <aside
        className="idp-sidebar"
        style={{
          width: 248, flexShrink: 0,
          background: T.card,
          borderRight: `1px solid ${T.border}`,
          display: "flex", flexDirection: "column",
          position: "sticky", top: 0, height: "100vh",
          overflowY: "auto",
        }}
      >
        {/* Logo strip */}
        <div style={{ padding: "24px 20px 16px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: T.primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 17 }}>L</div>
            <span style={{ fontWeight: 800, fontSize: 18, color: T.primary, letterSpacing: "-0.4px" }}>LearnFlow</span>
          </div>
          <div style={{ marginTop: 6, fontSize: 11, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: "0.6px" }}>Instructor Portal</div>
        </div>

        {/* Profile */}
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: T.primary, color: "#fff", fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {getInitials(instructorName)}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.primary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{instructorName}</div>
              <div style={{ fontSize: 11, color: T.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{instructorEmail}</div>
            </div>
          </div>
          <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#10B981" }} />
            <span style={{ fontSize: 11, color: "#10B981", fontWeight: 600 }}>Online</span>
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: T.subtle, textTransform: "uppercase", letterSpacing: "0.7px", marginBottom: 10 }}>Overview</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {stats.map(s => (
              <div key={s.label} className="idp-stat">
                <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 11, color: T.muted, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 12px", flex: 1 }}>
          {menuItems.map(item => (
            <button
              key={item.value}
              className={`idp-nav-btn${activeTab === item.value ? " active" : ""}`}
              onClick={() => setActiveTab(item.value)}
              style={{ marginBottom: 2 }}
            >
              <item.icon size={16} />
              {item.label}
              {item.badge > 0 && <span className="idp-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: "12px 12px", borderTop: `1px solid ${T.border}` }}>
          <button className="idp-nav-btn logout" onClick={handleLogout}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main style={{ flex: 1, padding: "32px 28px", overflowY: "auto", minWidth: 0 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>

          {/* Welcome banner */}
          <div className="idp-welcome">
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.55)", marginBottom: 6, letterSpacing: "0.3px" }}>
                Good to see you back 👋
              </div>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: "#fff", margin: 0, letterSpacing: "-0.5px" }}>
                {firstName}
              </h1>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", marginTop: 6 }}>
                Manage your courses, quizzes and assignments.
              </p>
            </div>
            <div style={{ position: "relative", zIndex: 1, textAlign: "right", flexShrink: 0 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(255,255,255,0.1)", border: "1.5px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 800, color: "#fff", marginLeft: "auto" }}>
                {getInitials(instructorName)}
              </div>
            </div>
          </div>

          {/* Mobile nav */}
          <div className="idp-mob-nav" style={{ display: "none", marginBottom: 24 }}>
            <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: 16 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {menuItems.map(item => (
                  <button
                    key={item.value}
                    className={`idp-mob-btn${activeTab === item.value ? " active" : ""}`}
                    onClick={() => setActiveTab(item.value)}
                  >
                    <item.icon size={13} />
                    {item.label}
                    {item.badge > 0 && <span style={{ fontSize: 11, marginLeft: 2, opacity: 0.7 }}>({item.badge})</span>}
                  </button>
                ))}
                <button className="idp-mob-btn logout" onClick={handleLogout}>
                  <LogOut size={13} />
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "48px 24px", textAlign: "center" }}>
              <div className="idp-spinner" />
              <p style={{ color: T.muted, fontSize: 14, fontWeight: 500 }}>Loading your dashboard…</p>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              {menuItems.map(item => (
                <TabsContent key={item.value} value={item.value}>
                  {item.component}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </div>
      </main>
    </div>
  );
}