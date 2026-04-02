import { AuthContext } from "@/context/auth-context";
import { signInFormControls, signUpFormControls } from "@/config";
import { useContext, useState } from "react";
import { Link } from "react-router-dom";

function FormField({ control, value, onChange }) {
  const [showPwd, setShowPwd] = useState(false);
  const [focused, setFocused] = useState(false);
  const isPassword = control.type === "password";
  return (
    <div style={f.group}>
      <label style={{ ...f.label, color: focused ? "#1E293B" : "#64748B" }}>{control.label}</label>
      <div style={{ ...f.inputWrap, ...(focused ? f.inputWrapFocused : {}) }}>
        <span style={{ fontSize: 15 }}>
          {isPassword ? "🔒" : control.type === "email" ? "✉️" : "👤"}
        </span>
        <input
          type={isPassword ? (showPwd ? "text" : "password") : control.type}
          placeholder={control.placeholder}
          value={value || ""}
          onChange={e => onChange(control.name, e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={f.input}
        />
        {isPassword && (
          <button type="button" style={f.eyeBtn} onClick={() => setShowPwd(p => !p)} tabIndex={-1}>
            {showPwd ? "🙈" : "👁️"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState("signin");
  const [animating, setAnimating] = useState(false);
  const { signInFormData, setSignInFormData, signUpFormData, setSignUpFormData, handleRegisterUser, handleLoginUser } = useContext(AuthContext);

  function handleTabChange(tab) {
    if (tab === activeTab) return;
    setAnimating(true);
    setTimeout(() => { setActiveTab(tab); setAnimating(false); }, 200);
  }

  const checkSignIn = () => signInFormData?.userEmail !== "" && signInFormData?.password !== "";
  const checkSignUp = () => signUpFormData?.userName !== "" && signUpFormData?.userEmail !== "" && signUpFormData?.password !== "";
  const handleSignInChange = (name, val) => setSignInFormData(p => ({ ...p, [name]: val }));
  const handleSignUpChange = (name, val) => setSignUpFormData(p => ({ ...p, [name]: val }));

  const isSignIn = activeTab === "signin";

  return (
    <>
      <style>{CSS}</style>
      <div style={s.root}>

        {/* LEFT */}
        <div style={s.left}>
          <div style={s.topBar}>
            <Link to="/" style={s.logoLink}>
              <div style={s.logoMark}>L</div>
              <span style={s.logoText}>LearnFlow</span>
            </Link>
            <Link to="/" style={s.backLink} className="back-link">← Back to Home</Link>
          </div>

          <div style={s.formCard}>
            {/* Tabs */}
            <div style={s.tabs}>
              <button style={{ ...s.tab, ...(isSignIn ? s.tabActive : {}) }} className={isSignIn ? "" : "tab-inactive"} onClick={() => handleTabChange("signin")}>Sign In</button>
              <button style={{ ...s.tab, ...(!isSignIn ? s.tabActive : {}) }} className={!isSignIn ? "" : "tab-inactive"} onClick={() => handleTabChange("signup")}>Sign Up</button>
              <div style={{ ...s.tabSlider, transform: `translateX(${isSignIn ? "0%" : "100%"})` }} />
            </div>

            <div style={{ ...s.formBody, opacity: animating ? 0 : 1, transform: animating ? "translateY(8px)" : "translateY(0)", transition: "all .2s ease" }}>
              {isSignIn ? (
                <>
                  <div style={s.formHeader}>
                    <h1 style={s.formTitle}>Welcome back 👋</h1>
                    <p style={s.formSub}>Sign in to continue your learning journey</p>
                  </div>
                  <form onSubmit={e => { e.preventDefault(); handleLoginUser(e); }} style={s.form}>
                    {signInFormControls.map(ctrl => (
                      <FormField key={ctrl.name} control={ctrl} value={signInFormData?.[ctrl.name]} onChange={handleSignInChange} />
                    ))}
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <a href="#" style={s.forgotLink} className="red-link">Forgot password?</a>
                    </div>
                    <button type="submit" disabled={!checkSignIn()} style={{ ...s.submitBtn, ...(checkSignIn() ? {} : s.submitBtnDisabled) }} className={checkSignIn() ? "submit-btn" : ""}>
                      Sign In →
                    </button>
                  </form>
                  <p style={s.switchText}>Don't have an account? <button style={s.switchBtn} className="red-link" onClick={() => handleTabChange("signup")}>Create one free</button></p>
                </>
              ) : (
                <>
                  <div style={s.formHeader}>
                    <h1 style={s.formTitle}>Start learning today 🚀</h1>
                    <p style={s.formSub}>Create your free account in seconds</p>
                  </div>
                  <form onSubmit={e => { e.preventDefault(); handleRegisterUser(e); }} style={s.form}>
                    {signUpFormControls.map(ctrl => (
                      <FormField key={ctrl.name} control={ctrl} value={signUpFormData?.[ctrl.name]} onChange={handleSignUpChange} />
                    ))}
                    <button type="submit" disabled={!checkSignUp()} style={{ ...s.submitBtn, ...(checkSignUp() ? {} : s.submitBtnDisabled) }} className={checkSignUp() ? "submit-btn" : ""}>
                      Create Account →
                    </button>
                  </form>
                  <p style={s.switchText}>Already have an account? <button style={s.switchBtn} className="red-link" onClick={() => handleTabChange("signin")}>Sign in</button></p>
                  <p style={s.termsText}>By signing up you agree to our <a href="#" style={s.termsLink}>Terms</a> and <a href="#" style={s.termsLink}>Privacy Policy</a></p>
                </>
              )}
            </div>

            <div style={s.dividerRow}>
              <div style={s.dividerLine} /><span style={s.dividerText}>or continue with</span><div style={s.dividerLine} />
            </div>
            <div style={s.socialRow}>
              {[{ icon: "G", label: "Google" }, { icon: "in", label: "LinkedIn" }, { icon: "gh", label: "GitHub" }].map(p => (
                <button key={p.label} style={s.socialBtn} className="social-btn" type="button">
                  <strong style={{ fontSize: 12 }}>{p.icon}</strong>
                  <span style={{ fontSize: 12 }}>{p.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={s.right}>
          <div style={s.rightContent}>
            <div style={s.floatCard1} className="float-a">
              <span style={{ fontSize: 22 }}>🏆</span>
              <div>
                <div style={s.floatTitle}>Top Rated Platform</div>
                <div style={s.floatSub}>4.9 ⭐ from 12,000+ reviews</div>
              </div>
            </div>

            <div style={s.centerCard}>
              <div style={{ fontSize: 44, marginBottom: 10 }}>📚</div>
              <div style={s.centerTitle}>{isSignIn ? "Continue Learning" : "Start Your Journey"}</div>
              <div style={s.centerSub}>{isSignIn ? "Pick up right where you left off" : "Join 50,000+ students worldwide"}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 20 }}>
                {[{ label: "Web Development", pct: 78 }, { label: "Data Science", pct: 54 }, { label: "UI/UX Design", pct: 91 }].map(item => (
                  <div key={item.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: "#64748B" }}>{item.label}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#EF4444" }}>{item.pct}%</span>
                    </div>
                    <div style={s.progressTrack}>
                      <div style={{ ...s.progressFill, width: `${item.pct}%` }} className="prog-fill" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={s.floatCard2} className="float-b">
              <span style={{ fontSize: 22 }}>✅</span>
              <div>
                <div style={s.floatTitle}>Certificate Ready</div>
                <div style={s.floatSub}>Earn on course completion</div>
              </div>
            </div>

            <div style={s.testimonial}>
              <p style={s.testimonialText}>"LearnFlow helped me land my first developer job in 6 months. Absolutely worth it!"</p>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14 }}>
                <div style={s.tAvatar}>AK</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "#1E293B" }}>Aryan Kumar</div>
                  <div style={{ fontSize: 12, color: "#64748B" }}>Frontend Developer @ Infosys</div>
                </div>
              </div>
            </div>

            <div style={s.dotGrid} />
          </div>
        </div>
      </div>
    </>
  );
}

// ── WARM SLATE THEME ──────────────────────────────────────────────────────────
const RED          = "#EF4444";
const SLATE_PRIMARY = "#1E293B";
const SLATE_BG     = "#F8FAFC";
const SLATE_CARD   = "#FFFFFF";
const SLATE_BORDER = "#E2E8F0";
const SLATE_SURFACE = "#F1F5F9";
const TEXT_PRIMARY = "#1E293B";
const TEXT_SEC     = "#94A3B8";
const TEXT_MUTED   = "#64748B";

const f = {
  group: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 13, fontWeight: 600, transition: "color .2s" },
  inputWrap: { display: "flex", alignItems: "center", gap: 9, border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 11, padding: "10px 13px", background: SLATE_BG, transition: "all .2s ease" },
  inputWrapFocused: { borderColor: SLATE_PRIMARY, boxShadow: "0 0 0 3px rgba(30,41,59,0.08)" },
  input: { flex: 1, border: "none", outline: "none", fontSize: 14, color: TEXT_PRIMARY, background: "transparent" },
  eyeBtn: { background: "none", border: "none", cursor: "pointer", fontSize: 15, opacity: 0.6 },
};

const s = {
  root: { display: "flex", minHeight: "100vh", fontFamily: "'DM Sans','Segoe UI',sans-serif", background: SLATE_BG },
  left: { flex: "0 0 50%", display: "flex", flexDirection: "column", overflowY: "auto", background: SLATE_CARD },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 40px", borderBottom: `1px solid ${SLATE_BORDER}`, position: "sticky", top: 0, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)", zIndex: 10 },
  logoLink: { display: "flex", alignItems: "center", gap: 10, textDecoration: "none" },
  logoMark: { width: 34, height: 34, borderRadius: 9, background: SLATE_PRIMARY, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 17 },
  logoText: { fontWeight: 800, fontSize: 19, color: TEXT_PRIMARY, letterSpacing: "-0.5px" },
  backLink: { fontSize: 13, color: TEXT_MUTED, textDecoration: "none", fontWeight: 500 },
  formCard: { padding: "40px 40px 0", flex: 1 },

  tabs: { display: "flex", position: "relative", background: SLATE_BG, borderRadius: 11, padding: 4, marginBottom: 32, border: `1px solid ${SLATE_BORDER}` },
  tab: { flex: 1, padding: "10px 0", border: "none", background: "transparent", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600, color: TEXT_MUTED, position: "relative", zIndex: 1, transition: "color .2s" },
  tabActive: { color: "#FFFFFF" },
  tabSlider: { position: "absolute", top: 4, left: 4, width: "calc(50% - 4px)", height: "calc(100% - 8px)", background: SLATE_PRIMARY, borderRadius: 8, transition: "transform .28s cubic-bezier(.34,1.56,.64,1)", zIndex: 0 },

  formBody: {},
  formHeader: { marginBottom: 26 },
  formTitle: { fontSize: 24, fontWeight: 800, color: TEXT_PRIMARY, letterSpacing: "-0.5px", marginBottom: 6 },
  formSub: { fontSize: 14, color: TEXT_MUTED },
  form: { display: "flex", flexDirection: "column", gap: 15, marginBottom: 18 },
  forgotLink: { fontSize: 13, color: RED, textDecoration: "none", fontWeight: 500 },
  submitBtn: { width: "100%", padding: "13px", background: RED, border: "none", borderRadius: 11, color: "#FFFFFF", fontSize: 15, fontWeight: 800, cursor: "pointer", transition: "all .2s", marginTop: 4 },
  submitBtnDisabled: { background: SLATE_BORDER, color: TEXT_MUTED, cursor: "not-allowed" },
  switchText: { textAlign: "center", fontSize: 14, color: TEXT_MUTED, marginTop: 16 },
  switchBtn: { background: "none", border: "none", color: RED, fontWeight: 700, cursor: "pointer", fontSize: 14 },
  termsText: { textAlign: "center", fontSize: 12, color: TEXT_MUTED, marginTop: 12, lineHeight: 1.6 },
  termsLink: { color: RED, textDecoration: "none" },

  dividerRow: { display: "flex", alignItems: "center", gap: 12, margin: "22px 0 14px" },
  dividerLine: { flex: 1, height: 1, background: SLATE_BORDER },
  dividerText: { fontSize: 12, color: TEXT_MUTED, fontWeight: 500, whiteSpace: "nowrap" },
  socialRow: { display: "flex", gap: 10 },
  socialBtn: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 8px", background: SLATE_BG, border: `1.5px solid ${SLATE_BORDER}`, borderRadius: 9, cursor: "pointer", color: TEXT_MUTED, fontWeight: 500, transition: "all .2s" },

  right: { flex: "0 0 50%", background: SLATE_PRIMARY, borderLeft: `1px solid ${SLATE_BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" },
  rightContent: { padding: 44, display: "flex", flexDirection: "column", gap: 18, width: "100%", maxWidth: 420, position: "relative", zIndex: 2 },

  floatCard1: { display: "flex", alignItems: "center", gap: 12, background: "#334155", border: `1px solid #475569`, borderRadius: 14, padding: "13px 16px", alignSelf: "flex-start", animation: "floatA 3.5s ease-in-out infinite" },
  floatCard2: { display: "flex", alignItems: "center", gap: 12, background: "#334155", border: `1px solid #475569`, borderRadius: 14, padding: "13px 16px", alignSelf: "flex-end", animation: "floatB 4s ease-in-out infinite" },
  floatTitle: { fontWeight: 700, fontSize: 13, color: "#F1F5F9" },
  floatSub: { fontSize: 12, color: "#94A3B8", marginTop: 2 },

  centerCard: { background: "#334155", border: `1px solid #475569`, borderRadius: 20, padding: "26px 22px" },
  centerTitle: { fontSize: 18, fontWeight: 800, color: "#F1F5F9", marginBottom: 4, letterSpacing: "-0.3px" },
  centerSub: { fontSize: 13, color: "#94A3B8", marginBottom: 4 },
  progressTrack: { height: 5, background: "#475569", borderRadius: 99, overflow: "hidden" },
  progressFill: { height: "100%", background: RED, borderRadius: 99 },

  testimonial: { background: "#334155", border: `1px solid #475569`, borderRadius: 14, padding: "18px" },
  testimonialText: { fontSize: 13, color: "#CBD5E1", lineHeight: 1.65, fontStyle: "italic" },
  tAvatar: { width: 34, height: 34, borderRadius: 8, background: RED, color: "#FFFFFF", fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" },
  dotGrid: { position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)`, backgroundSize: "28px 28px" },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  @keyframes floatA { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
  @keyframes floatB { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
  @keyframes prog   { from{width:0!important} }
  .prog-fill { animation: prog 1.2s ease-out; }
  .back-link:hover { color:#EF4444!important; }
  .tab-inactive:hover { color:#1E293B!important; }
  .submit-btn:hover { background:#DC2626!important; transform:translateY(-2px)!important; box-shadow:0 8px 24px rgba(239,68,68,.3)!important; }
  .red-link:hover { text-decoration:underline; }
  .social-btn:hover { border-color:#1E293B!important; color:#1E293B!important; transform:translateY(-2px); }
  @media(max-width:768px){ .auth-right{display:none!important;} }
`;