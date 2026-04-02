import FormControls from "@/components/common-form/form-controls";
import { courseLandingPageFormControls } from "@/config";
import { InstructorContext } from "@/context/instructor-context";
import { LayoutTemplate } from "lucide-react";
import { useContext } from "react";

function CourseLanding() {
  const { courseLandingFormData, setCourseLandingFormData } =
    useContext(InstructorContext);

  return (
    <>
      <style>{CSS}</style>
      <div style={$.card}>

        {/* ── HEADER ── */}
        <div style={$.cardHeader}>
          <div style={$.titleWrap}>
            <div style={$.iconWrap}>
              <LayoutTemplate size={15} color="#1E293B" />
            </div>
            <div>
              <h2 style={$.cardTitle}>Course Landing Page</h2>
              <p style={$.cardSub}>Fill in the details that students will see first</p>
            </div>
          </div>
        </div>

        {/* ── FORM ── */}
        <div style={$.cardBody}>
          <FormControls
            formControls={courseLandingPageFormControls}
            formData={courseLandingFormData}
            setFormData={setCourseLandingFormData}
          />
        </div>

      </div>
    </>
  );
}

export default CourseLanding;

// ── WARM SLATE THEME ─────────────────────────────────────────────────────────
const SLATE_PRIMARY = "#1E293B";
const SLATE_BORDER  = "#E2E8F0";
const TEXT_MUTED    = "#64748B";

const $ = {
  card: {
    background: "#fff",
    border: `1.5px solid ${SLATE_BORDER}`,
    borderRadius: 16,
    overflow: "hidden",
    fontFamily: "'DM Sans','Segoe UI',sans-serif",
  },
  cardHeader: {
    padding: "20px 24px",
    borderBottom: `1.5px solid ${SLATE_BORDER}`,
  },
  titleWrap: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    background: "rgba(30,41,59,0.06)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 800,
    color: SLATE_PRIMARY,
    margin: 0,
    letterSpacing: "-0.3px",
  },
  cardSub: {
    fontSize: 12,
    color: TEXT_MUTED,
    margin: "3px 0 0",
  },
  cardBody: {
    padding: "24px",
  },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
`;