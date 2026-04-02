import { DollarSign, Users, BookOpen, TrendingUp, GraduationCap } from "lucide-react";

function InstructorDashboard({ listOfCourses }) {
  function calculateTotalStudentsAndProfit() {
    const { totalStudents, totalProfit, studentList } = listOfCourses.reduce(
      (acc, course) => {
        const studentCount = course.students.length;
        acc.totalStudents += studentCount;
        acc.totalProfit += course.pricing * studentCount;
        course.students.forEach((student) => {
          acc.studentList.push({
            courseTitle: course.title,
            studentName: student.studentName,
            studentEmail: student.studentEmail,
          });
        });
        return acc;
      },
      { totalStudents: 0, totalProfit: 0, studentList: [] }
    );
    return { totalProfit, totalStudents, studentList };
  }

  const { totalStudents, totalProfit, studentList } = calculateTotalStudentsAndProfit();

  const stats = [
    {
      Icon: Users,
      label: "Total Students",
      value: totalStudents,
      color: "#16A34A",
      sub: "Enrolled across all courses",
    },
    {
      Icon: DollarSign,
      label: "Total Revenue",
      value: `$${totalProfit.toLocaleString()}`,
      color: "#7C3AED",
      sub: "Lifetime earnings",
    },
    {
      Icon: BookOpen,
      label: "Total Courses",
      value: listOfCourses.length,
      color: "#1E293B",
      sub: "Published courses",
    },
  ];

  return (
    <>
      <style>{CSS}</style>
      <div style={$.page}>

        {/* ── PAGE HEADER ── */}
        <div style={$.pageHeader}>
          <div style={$.pageTitleWrap}>
            <div style={$.pageIconWrap}>
              <TrendingUp size={16} color="#1E293B" />
            </div>
            <div>
              <h2 style={$.pageTitle}>Dashboard</h2>
              <p style={$.pageSub}>Overview of your teaching performance</p>
            </div>
          </div>
        </div>

        {/* ── STAT CARDS ── */}
        <div style={$.statsGrid}>
          {stats.map(({ Icon, label, value, color, sub }) => (
            <div key={label} style={$.statCard} className="id-card">
              <div style={$.statRow}>
                <span style={$.statLabel}>{label}</span>
                <div style={{ ...$.statIconWrap, background: color + "12" }}>
                  <Icon size={15} color={color} />
                </div>
              </div>
              <div style={{ ...$.statValue, color }}>{value}</div>
              <div style={$.statSub}>{sub}</div>
            </div>
          ))}
        </div>

        {/* ── STUDENTS TABLE ── */}
        <div style={$.card} className="id-card">
          <div style={$.cardHeader}>
            <div style={$.cardTitleWrap}>
              <GraduationCap size={16} color="#1E293B" />
              <span style={$.cardTitle}>Students List</span>
            </div>
            {studentList.length > 0 && (
              <span style={$.countChip}>{studentList.length} students</span>
            )}
          </div>

          <div style={{ overflowX: "auto" }}>
            {studentList.length > 0 ? (
              <table style={$.table}>
                <thead>
                  <tr>
                    {["Course Name", "Student Name", "Student Email"].map((col) => (
                      <th key={col} style={$.th}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {studentList.map((item, index) => (
                    <tr key={index} style={$.tr} className="id-tr">
                      <td style={$.td}>
                        <div style={$.courseCell}>
                          <div style={$.courseDot} />
                          <span style={$.courseTitle}>{item.courseTitle}</span>
                        </div>
                      </td>
                      <td style={$.td}>
                        <div style={$.nameCell}>
                          <div style={$.avatar}>
                            {item.studentName?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                          <span style={$.studentName}>{item.studentName}</span>
                        </div>
                      </td>
                      <td style={$.td}>
                        <span style={$.emailCell}>{item.studentEmail}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={$.emptyState}>
                <div style={$.emptyIconWrap}>
                  <GraduationCap size={28} color="#94A3B8" />
                </div>
                <p style={$.emptyTitle}>No students yet</p>
                <p style={$.emptySub}>Students will appear here once they enroll in your courses</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </>
  );
}

export default InstructorDashboard;

// ── WARM SLATE THEME ─────────────────────────────────────────────────────────
const SLATE_PRIMARY = "#1E293B";
const SLATE_BORDER  = "#E2E8F0";
const SLATE_BG      = "#F8FAFC";
const TEXT_MUTED    = "#64748B";

const $ = {
  page: { display: "flex", flexDirection: "column", gap: 24, fontFamily: "'DM Sans','Segoe UI',sans-serif" },

  pageHeader:    { display: "flex", alignItems: "center" },
  pageTitleWrap: { display: "flex", alignItems: "center", gap: 12 },
  pageIconWrap:  { width: 38, height: 38, borderRadius: 10, background: "rgba(30,41,59,0.06)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  pageTitle:     { fontSize: 22, fontWeight: 800, color: SLATE_PRIMARY, margin: 0, letterSpacing: "-0.4px" },
  pageSub:       { fontSize: 13, color: TEXT_MUTED, margin: "3px 0 0" },

  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 },
  statCard:  { background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 14, padding: "18px 20px", transition: "box-shadow .2s" },
  statRow:   { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  statLabel: { fontSize: 11, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: ".6px" },
  statIconWrap: { width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 30, fontWeight: 800, lineHeight: 1, marginBottom: 4 },
  statSub:   { fontSize: 12, color: TEXT_MUTED },

  card:       { background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 14, overflow: "hidden" },
  cardHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1.5px solid ${SLATE_BORDER}` },
  cardTitleWrap: { display: "flex", alignItems: "center", gap: 8 },
  cardTitle:  { fontSize: 14, fontWeight: 700, color: SLATE_PRIMARY },
  countChip:  { fontSize: 11, fontWeight: 700, color: TEXT_MUTED, background: SLATE_BG, border: `1px solid ${SLATE_BORDER}`, padding: "3px 10px", borderRadius: 99 },

  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th:    { padding: "11px 20px", fontSize: 11, fontWeight: 700, color: TEXT_MUTED, textTransform: "uppercase", letterSpacing: ".6px", borderBottom: `1.5px solid ${SLATE_BORDER}`, textAlign: "left", whiteSpace: "nowrap" },
  tr:    { borderBottom: `1px solid ${SLATE_BORDER}`, transition: "background .15s" },
  td:    { padding: "13px 20px", verticalAlign: "middle" },

  courseCell:  { display: "flex", alignItems: "center", gap: 8 },
  courseDot:   { width: 7, height: 7, borderRadius: "50%", background: "#1E293B", flexShrink: 0 },
  courseTitle: { fontWeight: 600, fontSize: 13, color: SLATE_PRIMARY },

  nameCell:    { display: "flex", alignItems: "center", gap: 9 },
  avatar:      { width: 28, height: 28, borderRadius: 8, background: SLATE_PRIMARY, color: "#fff", fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  studentName: { fontWeight: 500, fontSize: 13, color: SLATE_PRIMARY },

  emailCell: { fontSize: 13, color: TEXT_MUTED },

  emptyState:    { display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 24px", textAlign: "center" },
  emptyIconWrap: { width: 56, height: 56, borderRadius: 14, background: SLATE_BG, border: `1.5px solid ${SLATE_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 },
  emptyTitle:    { fontSize: 15, fontWeight: 700, color: SLATE_PRIMARY, margin: "0 0 6px" },
  emptySub:      { fontSize: 13, color: TEXT_MUTED },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  .id-card:hover { box-shadow: 0 4px 24px rgba(30,41,59,0.07); }
  .id-tr:hover   { background: #F8FAFC !important; }
`;