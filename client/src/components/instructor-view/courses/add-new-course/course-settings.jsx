import MediaProgressbar from "@/components/media-progress-bar";
import { InstructorContext } from "@/context/instructor-context";
import { mediaUploadService } from "@/services";
import { ImagePlus, Settings, Trash2 } from "lucide-react";
import { useContext } from "react";

function CourseSettings() {
  const {
    courseLandingFormData,
    setCourseLandingFormData,
    mediaUploadProgress,
    setMediaUploadProgress,
    mediaUploadProgressPercentage,
    setMediaUploadProgressPercentage,
  } = useContext(InstructorContext);

  async function handleImageUploadChange(event) {
    const selectedImage = event.target.files[0];
    if (!selectedImage) return;

    const imageFormData = new FormData();
    imageFormData.append("file", selectedImage);

    try {
      setMediaUploadProgress(true);
      const response = await mediaUploadService(
        imageFormData,
        setMediaUploadProgressPercentage
      );
      if (response.success) {
        setCourseLandingFormData({
          ...courseLandingFormData,
          image: response.data.url,
        });
        setMediaUploadProgress(false);
      }
    } catch (e) {
      console.log(e);
    }
  }

  function handleRemoveImage() {
    setCourseLandingFormData({ ...courseLandingFormData, image: "" });
  }

  return (
    <>
      <style>{CSS}</style>
      <div style={$.card}>

        {/* ── HEADER ── */}
        <div style={$.cardHeader}>
          <div style={$.titleWrap}>
            <div style={$.iconWrap}>
              <Settings size={15} color="#1E293B" />
            </div>
            <div>
              <h2 style={$.cardTitle}>Course Settings</h2>
              <p style={$.cardSub}>Upload a thumbnail image for your course</p>
            </div>
          </div>
        </div>

        {/* ── PROGRESS ── */}
        {mediaUploadProgress && (
          <div style={$.progressWrap}>
            <MediaProgressbar
              isMediaUploading={mediaUploadProgress}
              progress={mediaUploadProgressPercentage}
            />
          </div>
        )}

        {/* ── BODY ── */}
        <div style={$.cardBody}>
          {courseLandingFormData?.image ? (
            /* ── IMAGE PREVIEW ── */
            <div style={$.previewWrap}>
              <img
                src={courseLandingFormData.image}
                alt="Course thumbnail"
                style={$.previewImg}
              />
              <div style={$.previewOverlay} className="cs-overlay">
                <button
                  style={$.removeBtn}
                  className="cs-remove-btn"
                  onClick={handleRemoveImage}
                >
                  <Trash2 size={14} strokeWidth={2.5} />
                  Remove Image
                </button>
              </div>
            </div>
          ) : (
            /* ── UPLOAD ZONE ── */
            <label style={$.uploadZone} className="cs-upload-zone" htmlFor="course-image-upload">
              <input
                id="course-image-upload"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleImageUploadChange}
                disabled={mediaUploadProgress}
              />
              <div style={$.uploadIconWrap}>
                <ImagePlus size={24} color="#64748B" />
              </div>
              <p style={$.uploadTitle}>Click to upload course image</p>
              <p style={$.uploadHint}>PNG, JPG, WEBP — recommended 1280×720</p>
            </label>
          )}
        </div>

      </div>
    </>
  );
}

export default CourseSettings;

// ── WARM SLATE THEME ─────────────────────────────────────────────────────────
const RED           = "#EF4444";
const SLATE_PRIMARY = "#1E293B";
const SLATE_BORDER  = "#E2E8F0";
const SLATE_BG      = "#F8FAFC";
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
  titleWrap: { display: "flex", alignItems: "center", gap: 12 },
  iconWrap: {
    width: 36, height: 36, borderRadius: 10,
    background: "rgba(30,41,59,0.06)",
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0,
  },
  cardTitle: { fontSize: 16, fontWeight: 800, color: SLATE_PRIMARY, margin: 0, letterSpacing: "-0.3px" },
  cardSub:   { fontSize: 12, color: TEXT_MUTED, margin: "3px 0 0" },

  progressWrap: { padding: "0 24px 4px" },
  cardBody:     { padding: 24 },

  // Upload zone
  uploadZone: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", padding: "44px 24px",
    border: `2px dashed ${SLATE_BORDER}`, borderRadius: 12,
    cursor: "pointer", transition: "all .2s", textAlign: "center",
    background: SLATE_BG,
  },
  uploadIconWrap: {
    width: 52, height: 52, borderRadius: 12,
    background: "#fff", border: `1.5px solid ${SLATE_BORDER}`,
    display: "flex", alignItems: "center", justifyContent: "center",
    marginBottom: 14,
  },
  uploadTitle: { fontSize: 14, fontWeight: 700, color: SLATE_PRIMARY, margin: "0 0 5px" },
  uploadHint:  { fontSize: 12, color: TEXT_MUTED, margin: 0 },

  // Image preview
  previewWrap: {
    position: "relative", borderRadius: 12,
    overflow: "hidden", border: `1.5px solid ${SLATE_BORDER}`,
    lineHeight: 0,
  },
  previewImg: {
    width: "100%", maxHeight: 300,
    objectFit: "cover", display: "block",
  },
  previewOverlay: {
    position: "absolute", inset: 0,
    background: "rgba(15,23,42,0)",
    display: "flex", alignItems: "flex-end", justifyContent: "flex-end",
    padding: 12, transition: "background .2s",
  },
  removeBtn: {
    display: "flex", alignItems: "center", gap: 6,
    padding: "7px 13px",
    background: "rgba(239,68,68,0.90)",
    border: "none", borderRadius: 8,
    fontSize: 12, fontWeight: 700, color: "#fff",
    cursor: "pointer", transition: "all .15s",
    fontFamily: "'DM Sans',sans-serif",
    opacity: 0,
  },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .cs-upload-zone:hover {
    border-color: #94A3B8 !important;
    background: #fff !important;
  }
  .cs-overlay:hover { background: rgba(15,23,42,0.35) !important; }
  .cs-overlay:hover .cs-remove-btn { opacity: 1 !important; }
  .cs-remove-btn:hover { background: rgba(220,38,38,0.95) !important; transform: translateY(-1px); }
`;