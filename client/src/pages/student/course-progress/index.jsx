import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import VideoPlayer from "@/components/video-player";
import { AuthContext } from "@/context/auth-context";
import { StudentContext } from "@/context/student-context";
import {
  getCurrentCourseProgressService,
  markLectureAsViewedService,
  resetCourseProgressService,
} from "@/services";
import { Check, ChevronLeft, ChevronRight, Play, BookOpen, RotateCcw, Trophy, Lock } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import Confetti from "react-confetti";
import { useNavigate, useParams } from "react-router-dom";

// ── THEME ─────────────────────────────────────────────────────────────────────
const T = {
  primary:  "#1E293B",
  accent:   "#EF4444",
  muted:    "#64748B",
  subtle:   "#94A3B8",
  border:   "rgba(255,255,255,0.08)",
  surface:  "rgba(255,255,255,0.04)",
  surfaceHover: "rgba(255,255,255,0.07)",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .cp-root * { box-sizing: border-box; }
  .cp-root { font-family: 'DM Sans','Segoe UI',sans-serif; }

  /* Back button */
  .cp-back-btn {
    display: flex; align-items: center; gap: 6px;
    padding: 7px 14px; border-radius: 9px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    color: rgba(255,255,255,0.75); font-size: 13px; font-weight: 500;
    cursor: pointer; font-family: 'DM Sans',sans-serif;
    transition: all .18s;
  }
  .cp-back-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

  /* Toggle sidebar btn */
  .cp-toggle-btn {
    display: flex; align-items: center; justify-content: center;
    width: 36px; height: 36px; border-radius: 9px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    color: rgba(255,255,255,0.7); cursor: pointer;
    transition: all .18s; flex-shrink: 0;
  }
  .cp-toggle-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }

  /* Curriculum item */
  .cp-lecture-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 14px; border-radius: 10px;
    cursor: pointer; transition: all .15s;
    border: 1px solid transparent;
  }
  .cp-lecture-item:hover { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.08); }
  .cp-lecture-item.current { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.25); }

  /* Tab triggers */
  .cp-tab-trigger {
    flex: 1; padding: 10px; background: transparent; border: none;
    color: rgba(255,255,255,0.45); font-size: 13px; font-weight: 600;
    cursor: pointer; font-family: 'DM Sans',sans-serif;
    border-bottom: 2px solid transparent;
    transition: all .18s; letter-spacing: 0.2px;
  }
  .cp-tab-trigger[data-state="active"] { color: #fff; border-bottom-color: ${T.accent}; }

  /* Dialog btn */
  .cp-dialog-btn {
    display: flex; align-items: center; gap: 7px;
    padding: 10px 18px; border-radius: 9px;
    font-size: 13px; font-weight: 600; cursor: pointer;
    font-family: 'DM Sans',sans-serif; transition: all .18s;
  }
  .cp-dialog-btn.primary { background: #1E293B; color: #fff; border: none; }
  .cp-dialog-btn.primary:hover { background: #0F172A; }
  .cp-dialog-btn.secondary { background: transparent; color: #1E293B; border: 1.5px solid #E2E8F0; }
  .cp-dialog-btn.secondary:hover { background: #F8FAFC; }

  /* Progress bar */
  @keyframes progressFill { from { width: 0 } }

  @media (max-width: 768px) {
    .cp-sidebar { display: none !important; }
    .cp-header-title { display: none !important; }
  }
`;

function getProgress(progress, curriculum) {
  if (!progress?.length || !curriculum?.length) return 0;
  const viewed = progress.filter(p => p.viewed).length;
  return Math.round((viewed / curriculum.length) * 100);
}

function StudentViewCourseProgressPage() {
  const navigate = useNavigate();
  const { auth } = useContext(AuthContext);
  const { studentCurrentCourseProgress, setStudentCurrentCourseProgress } = useContext(StudentContext);
  const [lockCourse, setLockCourse] = useState(false);
  const [currentLecture, setCurrentLecture] = useState(null);
  const [showCourseCompleteDialog, setShowCourseCompleteDialog] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isSideBarOpen, setIsSideBarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("content");
  const { id } = useParams();

  async function fetchCurrentCourseProgress() {
    const response = await getCurrentCourseProgressService(auth?.user?._id, id);
    if (response?.success) {
      if (!response?.data?.isPurchased) {
        setLockCourse(true);
      } else {
        setStudentCurrentCourseProgress({
          courseDetails: response?.data?.courseDetails,
          progress: response?.data?.progress,
        });
        if (response?.data?.completed) {
          setCurrentLecture(response?.data?.courseDetails?.curriculum[0]);
          setShowCourseCompleteDialog(true);
          setShowConfetti(true);
          return;
        }
        if (response?.data?.progress?.length === 0) {
          setCurrentLecture(response?.data?.courseDetails?.curriculum[0]);
        } else {
          const lastViewed = response?.data?.progress.reduceRight(
            (acc, obj, index) => (acc === -1 && obj.viewed ? index : acc), -1
          );
          setCurrentLecture(response?.data?.courseDetails?.curriculum[lastViewed + 1]);
        }
      }
    }
  }

  async function updateCourseProgress() {
    if (currentLecture) {
      const response = await markLectureAsViewedService(
        auth?.user?._id,
        studentCurrentCourseProgress?.courseDetails?._id,
        currentLecture._id
      );
      if (response?.success) fetchCurrentCourseProgress();
    }
  }

  async function handleRewatchCourse() {
    const response = await resetCourseProgressService(
      auth?.user?._id,
      studentCurrentCourseProgress?.courseDetails?._id
    );
    if (response?.success) {
      setCurrentLecture(null);
      setShowConfetti(false);
      setShowCourseCompleteDialog(false);
      fetchCurrentCourseProgress();
    }
  }

  useEffect(() => { fetchCurrentCourseProgress(); }, [id]);
  useEffect(() => { if (currentLecture?.progressValue === 1) updateCourseProgress(); }, [currentLecture]);
  useEffect(() => { if (showConfetti) setTimeout(() => setShowConfetti(false), 15000); }, [showConfetti]);

  const curriculum = studentCurrentCourseProgress?.courseDetails?.curriculum || [];
  const progress = studentCurrentCourseProgress?.progress || [];
  const progressPct = getProgress(progress, curriculum);

  return (
    <div
      className="cp-root"
      style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#0F172A", color: "#fff", overflow: "hidden" }}
    >
      <style>{CSS}</style>
      {showConfetti && <Confetti recycle={false} numberOfPieces={400} />}

      {/* ── TOP BAR ── */}
      <header style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 20px", height: 60, flexShrink: 0,
        background: "rgba(15,23,42,0.95)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {/* Logo mark */}
          <div style={{ width: 30, height: 30, borderRadius: 8, background: T.accent, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15, flexShrink: 0 }}>L</div>

          <button className="cp-back-btn" onClick={() => navigate("/student-courses")}>
            <ChevronLeft size={14} />
            My Courses
          </button>

          <div
            className="cp-header-title"
            style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.7)", maxWidth: 340, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
          >
            {studentCurrentCourseProgress?.courseDetails?.title}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Progress pill */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 99, padding: "5px 12px" }}>
            <div style={{ width: 70, height: 4, borderRadius: 99, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${progressPct}%`, background: T.accent, borderRadius: 99, animation: "progressFill .6s ease" }} />
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: progressPct === 100 ? "#10B981" : "rgba(255,255,255,0.6)" }}>{progressPct}%</span>
          </div>

          <button className="cp-toggle-btn" onClick={() => setIsSideBarOpen(p => !p)}>
            {isSideBarOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>
      </header>

      {/* ── BODY ── */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* Video + lecture title */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", transition: "all .3s ease" }}>
          <div style={{ flex: 1, background: "#000", position: "relative" }}>
            <VideoPlayer
              width="100%"
              height="100%"
              url={currentLecture?.videoUrl}
              onProgressUpdate={setCurrentLecture}
              progressData={currentLecture}
            />
          </div>

          {/* Lecture info bar */}
          <div style={{
            padding: "16px 24px", background: "#0F172A",
            borderTop: "1px solid rgba(255,255,255,0.07)",
            display: "flex", alignItems: "center", gap: 14, flexShrink: 0,
          }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Play size={15} fill={T.accent} color={T.accent} />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>{currentLecture?.title}</div>
              <div style={{ fontSize: 12, color: T.muted, marginTop: 2 }}>
                Lecture {curriculum.findIndex(l => l._id === currentLecture?._id) + 1} of {curriculum.length}
              </div>
            </div>
          </div>
        </div>

        {/* ── SIDEBAR ── */}
        <aside
          className="cp-sidebar"
          style={{
            width: isSideBarOpen ? 360 : 0,
            flexShrink: 0, overflow: "hidden",
            transition: "width .3s ease",
            background: "#0F172A",
            borderLeft: "1px solid rgba(255,255,255,0.07)",
            display: "flex", flexDirection: "column",
          }}
        >
          <div style={{ width: 360, height: "100%", display: "flex", flexDirection: "column" }}>

            {/* Tab header */}
            <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.07)", flexShrink: 0 }}>
              {["content", "overview"].map(tab => (
                <button
                  key={tab}
                  className="cp-tab-trigger"
                  data-state={activeTab === tab ? "active" : "inactive"}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "content" ? "Course Content" : "Overview"}
                </button>
              ))}
            </div>

            {/* Content tab */}
            {activeTab === "content" && (
              <ScrollArea style={{ flex: 1 }}>
                <div style={{ padding: "12px 10px" }}>
                  {/* Progress summary */}
                  <div style={{ padding: "10px 14px", marginBottom: 10, background: "rgba(255,255,255,0.03)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 8 }}>Your Progress</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ flex: 1, height: 5, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${progressPct}%`, background: progressPct === 100 ? "#10B981" : T.accent, borderRadius: 99 }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: progressPct === 100 ? "#10B981" : "rgba(255,255,255,0.6)", flexShrink: 0 }}>
                        {progress.filter(p => p.viewed).length}/{curriculum.length}
                      </span>
                    </div>
                  </div>

                  {/* Lecture list */}
                  {curriculum.map((item, idx) => {
                    const isViewed = progress.find(p => p.lectureId === item._id)?.viewed;
                    const isCurrent = currentLecture?._id === item._id;
                    return (
                      <div
                        key={item._id}
                        className={`cp-lecture-item${isCurrent ? " current" : ""}`}
                        onClick={() => setCurrentLecture(item)}
                      >
                        {/* Index / check */}
                        <div style={{
                          width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          background: isViewed ? "rgba(16,185,129,0.12)" : isCurrent ? "rgba(239,68,68,0.12)" : "rgba(255,255,255,0.06)",
                          border: `1px solid ${isViewed ? "rgba(16,185,129,0.25)" : isCurrent ? "rgba(239,68,68,0.3)" : "rgba(255,255,255,0.08)"}`,
                        }}>
                          {isViewed
                            ? <Check size={12} color="#10B981" />
                            : isCurrent
                              ? <Play size={11} fill={T.accent} color={T.accent} />
                              : <span style={{ fontSize: 11, fontWeight: 700, color: T.muted }}>{idx + 1}</span>
                          }
                        </div>
                        <span style={{
                          fontSize: 13, fontWeight: isCurrent ? 600 : 500,
                          color: isViewed ? "rgba(255,255,255,0.45)" : isCurrent ? "#fff" : "rgba(255,255,255,0.7)",
                          lineHeight: 1.4, flex: 1,
                          textDecoration: isViewed ? "line-through" : "none",
                        }}>
                          {item.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}

            {/* Overview tab */}
            {activeTab === "overview" && (
              <ScrollArea style={{ flex: 1 }}>
                <div style={{ padding: "20px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                    <BookOpen size={16} color={T.accent} />
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: "#fff", margin: 0 }}>About this course</h2>
                  </div>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, margin: 0 }}>
                    {studentCurrentCourseProgress?.courseDetails?.description}
                  </p>

                  {/* Stats row */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 20 }}>
                    {[
                      { label: "Total Lectures", value: curriculum.length },
                      { label: "Completed",      value: progress.filter(p => p.viewed).length },
                      { label: "Progress",        value: `${progressPct}%` },
                      { label: "Remaining",       value: curriculum.length - progress.filter(p => p.viewed).length },
                    ].map(s => (
                      <div key={s.label} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "12px 14px" }}>
                        <div style={{ fontSize: 17, fontWeight: 800, color: "#fff" }}>{s.value}</div>
                        <div style={{ fontSize: 11, color: T.muted, marginTop: 2 }}>{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollArea>
            )}
          </div>
        </aside>
      </div>

      {/* ── LOCKED DIALOG ── */}
      <Dialog open={lockCourse}>
        <DialogContent className="sm:w-[425px]" style={{ fontFamily: "'DM Sans',sans-serif", borderRadius: 16 }}>
          <DialogHeader>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Lock size={16} color={T.accent} />
              </div>
              <DialogTitle style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: 17 }}>
                Course Locked
              </DialogTitle>
            </div>
            <DialogDescription style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: T.muted }}>
              Please purchase this course to get access to all lectures.
            </DialogDescription>
          </DialogHeader>
          <div style={{ marginTop: 4 }}>
            <button className="cp-dialog-btn primary" style={{ width: "100%" }} onClick={() => navigate("/student-courses")}>
              Browse Courses
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── COURSE COMPLETE DIALOG ── */}
      <Dialog open={showCourseCompleteDialog}>
        <DialogContent showOverlay={false} className="sm:w-[425px]" style={{ fontFamily: "'DM Sans',sans-serif", borderRadius: 16 }}>
          <DialogHeader>
            <div style={{ textAlign: "center", padding: "8px 0 16px" }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                <Trophy size={24} color="#10B981" />
              </div>
              <DialogTitle style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: 20, marginBottom: 8 }}>
                Course Completed! 🎉
              </DialogTitle>
              <DialogDescription style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: T.muted }}>
                Congratulations! You've successfully completed this course.
              </DialogDescription>
            </div>
          </DialogHeader>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="cp-dialog-btn secondary" style={{ flex: 1 }} onClick={handleRewatchCourse}>
              <RotateCcw size={14} />
              Rewatch
            </button>
            <button className="cp-dialog-btn primary" style={{ flex: 1 }} onClick={() => navigate("/student-courses")}>
              My Courses
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default StudentViewCourseProgressPage;