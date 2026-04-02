import MediaProgressbar from "@/components/media-progress-bar";
import VideoPlayer from "@/components/video-player";
import { courseCurriculumInitialFormData } from "@/config";
import { InstructorContext } from "@/context/instructor-context";
import {
  mediaBulkUploadService,
  mediaDeleteService,
  mediaUploadService,
} from "@/services";
import { Upload, Plus, Trash2, RefreshCw, Video, GripVertical, Eye } from "lucide-react";
import { useContext, useRef } from "react";
import { v4 as uuidv4 } from "uuid";

function CourseCurriculum() {
  const {
    courseCurriculumFormData,
    setCourseCurriculumFormData,
    mediaUploadProgress,
    setMediaUploadProgress,
    mediaUploadProgressPercentage,
    setMediaUploadProgressPercentage,
  } = useContext(InstructorContext);

  const bulkUploadInputRef = useRef(null);

  function handleNewLecture() {
    setCourseCurriculumFormData([
      ...courseCurriculumFormData,
      { ...courseCurriculumInitialFormData[0], tempId: uuidv4() },
    ]);
  }

  function handleCourseTitleChange(event, currentIndex) {
    const updated = [...courseCurriculumFormData];
    updated[currentIndex] = { ...updated[currentIndex], title: event.target.value };
    setCourseCurriculumFormData(updated);
  }

  function handleFreePreviewChange(currentValue, currentIndex) {
    const updated = [...courseCurriculumFormData];
    updated[currentIndex] = { ...updated[currentIndex], freePreview: currentValue };
    setCourseCurriculumFormData(updated);
  }

  async function handleSingleLectureUpload(event, currentIndex) {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;
    const videoFormData = new FormData();
    videoFormData.append("file", selectedFile);
    try {
      setMediaUploadProgress(true);
      const response = await mediaUploadService(videoFormData, setMediaUploadProgressPercentage);
      if (response.success) {
        const updated = [...courseCurriculumFormData];
        updated[currentIndex] = {
          ...updated[currentIndex],
          videoUrl: response?.data?.url,
          public_id: response?.data?.public_id,
        };
        setCourseCurriculumFormData(updated);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setMediaUploadProgress(false);
    }
  }

  async function handleReplaceVideo(currentIndex) {
    const updated = [...courseCurriculumFormData];
    const response = await mediaDeleteService(updated[currentIndex].public_id);
    if (response?.success) {
      updated[currentIndex] = { ...updated[currentIndex], videoUrl: "", public_id: "" };
      setCourseCurriculumFormData(updated);
    }
  }

  async function handleDeleteLecture(currentIndex) {
    const updated = [...courseCurriculumFormData];
    const response = await mediaDeleteService(updated[currentIndex].public_id);
    if (response?.success) {
      setCourseCurriculumFormData(updated.filter((_, i) => i !== currentIndex));
    }
  }

  function isCourseCurriculumFormDataValid() {
    return courseCurriculumFormData.every(
      (item) => item?.title?.trim() !== "" && item?.videoUrl?.trim() !== ""
    );
  }

  function areAllCourseCurriculumFormDataObjectsEmpty(arr) {
    return arr.every((obj) =>
      Object.entries(obj).every(([key, value]) => (typeof value === "boolean" ? true : value === ""))
    );
  }

  async function handleMediaBulkUpload(event) {
    const selectedFiles = Array.from(event.target.files);
    const bulkFormData = new FormData();
    selectedFiles.forEach((file) => bulkFormData.append("files", file));
    try {
      setMediaUploadProgress(true);
      const response = await mediaBulkUploadService(bulkFormData, setMediaUploadProgressPercentage);
      if (response?.success) {
        let updated = areAllCourseCurriculumFormDataObjectsEmpty(courseCurriculumFormData)
          ? [] : [...courseCurriculumFormData];
        updated = [
          ...updated,
          ...response.data.map((item, index) => ({
            videoUrl: item.url,
            public_id: item.public_id,
            title: `Lecture ${updated.length + index + 1}`,
            freePreview: false,
            tempId: uuidv4(),
          })),
        ];
        setCourseCurriculumFormData(updated);
      }
    } catch (e) {
      console.log(e);
    } finally {
      setMediaUploadProgress(false);
    }
  }

  return (
    <>
      <style>{CSS}</style>
      <div style={$.card}>

        {/* ── CARD HEADER ── */}
        <div style={$.cardHeader}>
          <div>
            <h2 style={$.cardTitle}>Course Curriculum</h2>
            <p style={$.cardSub}>Add lectures and upload video content</p>
          </div>
          <div style={$.headerActions}>
            <input
              type="file"
              ref={bulkUploadInputRef}
              accept="video/*"
              multiple
              style={{ display: "none" }}
              id="bulk-media-upload"
              onChange={handleMediaBulkUpload}
            />
            <button
              style={$.outlineBtn}
              className="cc-outline-btn"
              onClick={() => bulkUploadInputRef.current?.click()}
            >
              <Upload size={14} strokeWidth={2.5} />
              Bulk Upload
            </button>
            <button
              style={{
                ...$.addBtn,
                ...(!isCourseCurriculumFormDataValid() || mediaUploadProgress ? $.addBtnDisabled : {}),
              }}
              className="cc-add-btn"
              disabled={!isCourseCurriculumFormDataValid() || mediaUploadProgress}
              onClick={handleNewLecture}
            >
              <Plus size={15} strokeWidth={2.5} />
              Add Lecture
            </button>
          </div>
        </div>

        {/* ── PROGRESS BAR ── */}
        {mediaUploadProgress && (
          <div style={$.progressWrap}>
            <MediaProgressbar
              isMediaUploading={mediaUploadProgress}
              progress={mediaUploadProgressPercentage}
            />
          </div>
        )}

        {/* ── LECTURES LIST ── */}
        <div style={$.lecturesList}>
          {courseCurriculumFormData.length === 0 ? (
            <div style={$.emptyState}>
              <div style={$.emptyIconWrap}><Video size={28} color="#94A3B8" /></div>
              <p style={$.emptyTitle}>No lectures yet</p>
              <p style={$.emptySub}>Click "Add Lecture" to start building your curriculum</p>
            </div>
          ) : (
            courseCurriculumFormData.map((curriculumItem, index) => (
              <div
                key={curriculumItem.public_id || curriculumItem.tempId || index}
                style={$.lectureCard}
                className="cc-lecture-card"
              >
                {/* ── LECTURE HEADER ── */}
                <div style={$.lectureHeader}>
                  <div style={$.lectureLeft}>
                    <div style={$.lectureNumWrap}>
                      <span style={$.lectureNum}>{index + 1}</span>
                    </div>
                    <input
                      name={`title-${index + 1}`}
                      placeholder="Enter lecture title…"
                      style={$.titleInput}
                      className="cc-input"
                      value={curriculumItem.title}
                      onChange={(e) => handleCourseTitleChange(e, index)}
                    />
                  </div>
                  <div style={$.lectureRight}>
                    {/* Free Preview Toggle */}
                    <label style={$.toggleLabel} className="cc-toggle-label">
                      <div
                        style={{
                          ...$.toggleTrack,
                          background: curriculumItem.freePreview ? "#1E293B" : "#E2E8F0",
                        }}
                        onClick={() => handleFreePreviewChange(!curriculumItem.freePreview, index)}
                        className="cc-toggle-track"
                      >
                        <div style={{
                          ...$.toggleThumb,
                          transform: curriculumItem.freePreview ? "translateX(16px)" : "translateX(2px)",
                        }} />
                      </div>
                      <span style={{ ...$.toggleText, color: curriculumItem.freePreview ? "#1E293B" : "#94A3B8" }}>
                        <Eye size={12} />
                        Free Preview
                      </span>
                    </label>
                    {/* Delete Lecture */}
                    <button
                      style={$.deleteLectureBtn}
                      className="cc-delete-btn"
                      onClick={() => handleDeleteLecture(index)}
                      title="Delete lecture"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* ── VIDEO AREA ── */}
                <div style={$.videoArea}>
                  {curriculumItem.videoUrl ? (
                    <div style={$.videoRow}>
                      <div style={$.playerWrap}>
                        <VideoPlayer url={curriculumItem.videoUrl} width="100%" height="200px" />
                      </div>
                      <div style={$.videoActions}>
                        <button style={$.replaceBtn} className="cc-replace-btn" onClick={() => handleReplaceVideo(index)}>
                          <RefreshCw size={13} strokeWidth={2.5} />
                          Replace Video
                        </button>
                        <button style={$.deleteVideoBtn} className="cc-delete-video-btn" onClick={() => handleDeleteLecture(index)}>
                          <Trash2 size={13} strokeWidth={2.5} />
                          Delete Lecture
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label style={$.uploadZone} className="cc-upload-zone" htmlFor={`video-upload-${index}`}>
                      <input
                        id={`video-upload-${index}`}
                        type="file"
                        accept="video/*"
                        style={{ display: "none" }}
                        onChange={(event) => handleSingleLectureUpload(event, index)}
                      />
                      <div style={$.uploadIconWrap}><Upload size={20} color="#64748B" /></div>
                      <p style={$.uploadText}>Click to upload video</p>
                      <p style={$.uploadHint}>MP4, MOV, AVI supported</p>
                    </label>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </>
  );
}

export default CourseCurriculum;

// ── WARM SLATE THEME ─────────────────────────────────────────────────────────
const RED           = "#EF4444";
const SLATE_PRIMARY = "#1E293B";
const SLATE_BORDER  = "#E2E8F0";
const SLATE_BG      = "#F8FAFC";
const TEXT_MUTED    = "#64748B";

const $ = {
  card:       { background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 16, overflow: "hidden", fontFamily: "'DM Sans','Segoe UI',sans-serif" },
  cardHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, padding: "20px 24px", borderBottom: `1.5px solid ${SLATE_BORDER}` },
  cardTitle:  { fontSize: 17, fontWeight: 800, color: SLATE_PRIMARY, margin: 0, letterSpacing: "-0.3px" },
  cardSub:    { fontSize: 12, color: TEXT_MUTED, margin: "3px 0 0" },
  headerActions: { display: "flex", gap: 10, flexWrap: "wrap" },

  outlineBtn: { display: "flex", alignItems: "center", gap: 7, padding: "8px 14px", background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 9, fontSize: 13, fontWeight: 600, color: TEXT_MUTED, cursor: "pointer", transition: "all .2s", fontFamily: "'DM Sans',sans-serif" },
  addBtn:     { display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", background: SLATE_PRIMARY, border: "none", borderRadius: 9, fontSize: 13, fontWeight: 700, color: "#fff", cursor: "pointer", transition: "all .2s", fontFamily: "'DM Sans',sans-serif" },
  addBtnDisabled: { background: SLATE_BORDER, color: "#94A3B8", cursor: "not-allowed" },

  progressWrap: { padding: "0 24px 16px" },

  lecturesList: { display: "flex", flexDirection: "column", gap: 12, padding: 20 },

  emptyState:    { display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 24px", textAlign: "center" },
  emptyIconWrap: { width: 56, height: 56, borderRadius: 14, background: SLATE_BG, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14, border: `1.5px solid ${SLATE_BORDER}` },
  emptyTitle:    { fontSize: 15, fontWeight: 700, color: SLATE_PRIMARY, margin: "0 0 6px" },
  emptySub:      { fontSize: 13, color: TEXT_MUTED },

  lectureCard:   { border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 12, overflow: "hidden", background: SLATE_BG, transition: "box-shadow .2s" },
  lectureHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "14px 16px", background: "#fff", borderBottom: `1px solid ${SLATE_BORDER}`, flexWrap: "wrap" },
  lectureLeft:   { display: "flex", alignItems: "center", gap: 12, flex: 1 },
  lectureRight:  { display: "flex", alignItems: "center", gap: 10 },

  lectureNumWrap: { width: 28, height: 28, borderRadius: 8, background: SLATE_PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  lectureNum:     { fontSize: 12, fontWeight: 800, color: "#fff" },

  titleInput: { flex: 1, maxWidth: 360, padding: "7px 12px", fontSize: 13, fontWeight: 600, color: SLATE_PRIMARY, background: SLATE_BG, border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 8, outline: "none", transition: "all .2s", fontFamily: "'DM Sans',sans-serif" },

  toggleLabel: { display: "flex", alignItems: "center", gap: 8, cursor: "pointer" },
  toggleTrack: { width: 36, height: 20, borderRadius: 99, transition: "background .2s", position: "relative", cursor: "pointer", flexShrink: 0 },
  toggleThumb: { position: "absolute", top: 2, width: 16, height: 16, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.18)", transition: "transform .2s" },
  toggleText:  { display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, transition: "color .2s" },

  deleteLectureBtn: { width: 30, height: 30, borderRadius: 7, background: "transparent", border: `1.5px solid ${SLATE_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: RED, transition: "all .15s" },

  videoArea: { padding: 16 },
  videoRow:  { display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" },
  playerWrap:{ flex: "1 1 320px", borderRadius: 10, overflow: "hidden", border: `1.5px solid ${SLATE_BORDER}` },
  videoActions: { display: "flex", flexDirection: "column", gap: 8 },

  replaceBtn:     { display: "flex", alignItems: "center", gap: 7, padding: "8px 14px", background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 8, fontSize: 12, fontWeight: 600, color: SLATE_PRIMARY, cursor: "pointer", transition: "all .15s", fontFamily: "'DM Sans',sans-serif" },
  deleteVideoBtn: { display: "flex", alignItems: "center", gap: 7, padding: "8px 14px", background: "rgba(239,68,68,0.06)", border: `1.5px solid rgba(239,68,68,0.2)`, borderRadius: 8, fontSize: 12, fontWeight: 600, color: RED, cursor: "pointer", transition: "all .15s", fontFamily: "'DM Sans',sans-serif" },

  uploadZone:     { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 24px", border: `2px dashed ${SLATE_BORDER}`, borderRadius: 10, cursor: "pointer", transition: "all .2s", textAlign: "center" },
  uploadIconWrap: { width: 44, height: 44, borderRadius: 10, background: "#fff", border: `1.5px solid ${SLATE_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 },
  uploadText:     { fontSize: 13, fontWeight: 600, color: SLATE_PRIMARY, margin: "0 0 4px" },
  uploadHint:     { fontSize: 11, color: TEXT_MUTED, margin: 0 },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .cc-lecture-card:hover { box-shadow: 0 4px 20px rgba(30,41,59,0.07); }

  .cc-input:focus {
    border-color: #1E293B !important;
    box-shadow: 0 0 0 3px rgba(30,41,59,0.08) !important;
    background: #fff !important;
  }
  .cc-input::placeholder { color: #94A3B8; }

  .cc-add-btn:hover:not(:disabled) {
    background: #334155 !important;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30,41,59,0.18) !important;
  }
  .cc-outline-btn:hover {
    border-color: #94A3B8 !important;
    color: #1E293B !important;
    background: #F8FAFC !important;
  }
  .cc-delete-btn:hover     { background: rgba(239,68,68,0.06) !important; border-color: #EF4444 !important; }
  .cc-replace-btn:hover    { background: #F1F5F9 !important; border-color: #94A3B8 !important; }
  .cc-delete-video-btn:hover { background: rgba(239,68,68,0.12) !important; border-color: rgba(239,68,68,0.4) !important; }
  .cc-upload-zone:hover    { border-color: #94A3B8 !important; background: #fff !important; }
  .cc-toggle-track { user-select: none; }
`;