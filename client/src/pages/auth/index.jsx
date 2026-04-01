import { AuthContext } from "@/context/auth-context";
import { signInFormControls, signUpFormControls } from "@/config";
import { useContext, useState } from "react";
import { Link } from "react-router-dom";

// ─── Inline Input Component (replaces CommonForm for styling) ────────────────
function FormField({ control, value, onChange }) {
  const [showPwd, setShowPwd] = useState(false);
  const [focused, setFocused] = useState(false);
  const isPassword = control.type === "password";
  const inputType = isPassword ? (showPwd ? "text" : "password") : control.type;

  return (
    <div style={f.group}>
      <label style={{ ...f.label, color: focused ? "#2563eb" : "#64748b" }}>
        {control.label}
      </label>
      <div style={{ ...f.inputWrap, ...(focused ? f.inputWrapFocused : {}) }}>
        <span style={f.inputIcon}>
          {isPassword ? "🔒" : control.type === "email" ? "✉️" : "👤"}
        </span>
        <input
          type={inputType}
          placeholder={control.placeholder}
          value={value || ""}
          onChange={e => onChange(control.name, e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={f.input}
          autoComplete={isPassword ? "current-password" : "off"}
        />
        {isPassword && (
          <button
            type="button"
            style={f.eyeBtn}
            onClick={() => setShowPwd(p => !p)}
            tabIndex={-1}
          >
            {showPwd ? "🙈" : "👁️"}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── AUTH PAGE ───────────────────────────────────────────────────────────────
function AuthPage() {
  const [activeTab, setActiveTab] = useState("signin");
  const [animating, setAnimating] = useState(false);

  const {
    signInFormData,
    setSignInFormData,
    signUpFormData,
    setSignUpFormData,
    handleRegisterUser,
    handleLoginUser,
  } = useContext(AuthContext);

  function handleTabChange(tab) {
    if (tab === activeTab) return;
    setAnimating(true);
    setTimeout(() => {
      setActiveTab(tab);
      setAnimating(false);
    }, 200);
  }

  function checkIfSignInFormIsValid() {
    return signInFormData &&
      signInFormData.userEmail !== "" &&
      signInFormData.password !== "";
  }

  function checkIfSignUpFormIsValid() {
    return signUpFormData &&
      signUpFormData.userName !== "" &&
      signUpFormData.userEmail !== "" &&
      signUpFormData.password !== "";
  }

  function handleSignInChange(name, val) {
    setSignInFormData(prev => ({ ...prev, [name]: val }));
  }

  function handleSignUpChange(name, val) {
    setSignUpFormData(prev => ({ ...prev, [name]: val }));
  }

  const isSignIn = activeTab === "signin";
  const isValid  = isSignIn ? checkIfSignInFormIsValid() : checkIfSignUpFormIsValid();

  return (
    <>
      <style>{CSS}</style>
      <div style={s.root}>

        {/* ── LEFT PANEL ─────────────────────────────────────────── */}
        <div style={s.left}>

          {/* Top nav */}
          <div style={s.topBar}>
            <Link to="/" style={s.logoLink}>
              <div style={s.logoMark}>L</div>
              <span style={s.logoText}>LearnFlow</span>
            </Link>
            <Link to="/" style={s.backLink} className="back-link">
              ← Back to Home
            </Link>
          </div>

          {/* Form card */}
          <div style={s.formCard}>

            {/* Tab switcher */}
            <div style={s.tabs}>
              <button
                style={{ ...s.tab, ...(isSignIn ? s.tabActive : {}) }}
                className={isSignIn ? "" : "tab-inactive"}
                onClick={() => handleTabChange("signin")}
              >
                Sign In
              </button>
              <button
                style={{ ...s.tab, ...(!isSignIn ? s.tabActive : {}) }}
                className={!isSignIn ? "" : "tab-inactive"}
                onClick={() => handleTabChange("signup")}
              >
                Sign Up
              </button>
              {/* Sliding indicator */}
              <div style={{ ...s.tabSlider, transform: `translateX(${isSignIn ? "0%" : "100%"})` }} />
            </div>

            {/* Form body */}
            <div style={{ ...s.formBody, opacity: animating ? 0 : 1, transform: animating ? "translateY(8px)" : "translateY(0)", transition: "all 0.2s ease" }}>
              {isSignIn ? (
                <>
                  <div style={s.formHeader}>
                    <h1 style={s.formTitle}>Welcome back 👋</h1>
                    <p style={s.formSub}>Sign in to continue your learning journey</p>
                  </div>

                  <form onSubmit={e => { e.preventDefault(); handleLoginUser(e); }} style={s.form}>
                    {signInFormControls.map(ctrl => (
                      <FormField
                        key={ctrl.name}
                        control={ctrl}
                        value={signInFormData?.[ctrl.name]}
                        onChange={handleSignInChange}
                      />
                    ))}

                    <div style={s.forgotRow}>
                      <a href="#" style={s.forgotLink} className="forgot-link">Forgot password?</a>
                    </div>

                    <button
                      type="submit"
                      disabled={!checkIfSignInFormIsValid()}
                      style={{ ...s.submitBtn, ...(checkIfSignInFormIsValid() ? {} : s.submitBtnDisabled) }}
                      className={checkIfSignInFormIsValid() ? "submit-btn" : ""}
                    >
                      Sign In →
                    </button>
                  </form>

                  <p style={s.switchText}>
                    Don't have an account?{" "}
                    <button style={s.switchBtn} className="switch-btn" onClick={() => handleTabChange("signup")}>
                      Create one free
                    </button>
                  </p>
                </>
              ) : (
                <>
                  <div style={s.formHeader}>
                    <h1 style={s.formTitle}>Start learning today 🚀</h1>
                    <p style={s.formSub}>Create your free account in seconds</p>
                  </div>

                  <form onSubmit={e => { e.preventDefault(); handleRegisterUser(e); }} style={s.form}>
                    {signUpFormControls.map(ctrl => (
                      <FormField
                        key={ctrl.name}
                        control={ctrl}
                        value={signUpFormData?.[ctrl.name]}
                        onChange={handleSignUpChange}
                      />
                    ))}

                    <button
                      type="submit"
                      disabled={!checkIfSignUpFormIsValid()}
                      style={{ ...s.submitBtn, ...(checkIfSignUpFormIsValid() ? {} : s.submitBtnDisabled) }}
                      className={checkIfSignUpFormIsValid() ? "submit-btn" : ""}
                    >
                      Create Account →
                    </button>
                  </form>

                  <p style={s.switchText}>
                    Already have an account?{" "}
                    <button style={s.switchBtn} className="switch-btn" onClick={() => handleTabChange("signin")}>
                      Sign in
                    </button>
                  </p>

                  <p style={s.termsText}>
                    By signing up you agree to our{" "}
                    <a href="#" style={s.termsLink}>Terms of Service</a> and{" "}
                    <a href="#" style={s.termsLink}>Privacy Policy</a>
                  </p>
                </>
              )}
            </div>

            {/* Divider + Social */}
            <div style={s.dividerRow}>
              <div style={s.dividerLine} />
              <span style={s.dividerText}>or continue with</span>
              <div style={s.dividerLine} />
            </div>

            <div style={s.socialRow}>
              {[
                { icon: "G", label: "Google",   bg: "#fff",    color: "#444",  border: "#e2e8f0" },
                { icon: "in", label: "LinkedIn", bg: "#0077b5", color: "#fff",  border: "#0077b5" },
                { icon: "gh", label: "GitHub",   bg: "#24292e", color: "#fff",  border: "#24292e" },
              ].map(provider => (
                <button
                  key={provider.label}
                  style={{ ...s.socialBtn, background: provider.bg, color: provider.color, border: `1.5px solid ${provider.border}` }}
                  className="social-btn"
                  type="button"
                >
                  <strong style={{ fontSize: 13 }}>{provider.icon}</strong>
                  <span style={{ fontSize: 12 }}>{provider.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ────────────────────────────────────────── */}
        <div style={s.right} className="auth-right">
          <div style={s.rightContent}>

            {/* Floating stat cards */}
            <div style={s.floatCard1} className="float-a">
              <span style={{ fontSize: 24 }}>🏆</span>
              <div>
                <div style={s.floatTitle}>Top Rated Platform</div>
                <div style={s.floatSub}>4.9 ⭐ from 12,000+ reviews</div>
              </div>
            </div>

            {/* Center visual */}
            <div style={s.centerCard}>
              <div style={s.centerEmoji}>📚</div>
              <div style={s.centerTitle}>
                {isSignIn ? "Continue Learning" : "Start Your Journey"}
              </div>
              <div style={s.centerSub}>
                {isSignIn
                  ? "Pick up right where you left off"
                  : "Join 50,000+ students worldwide"}
              </div>

              {/* Progress bars */}
              <div style={s.progressList}>
                {[
                  { label: "Web Development", pct: 78, color: "#2563eb" },
                  { label: "Data Science",    pct: 54, color: "#7c3aed" },
                  { label: "UI/UX Design",    pct: 91, color: "#059669" },
                ].map(item => (
                  <div key={item.label} style={s.progressItem}>
                    <div style={s.progressLabel}>
                      <span style={{ fontSize: 13, color: "#475569" }}>{item.label}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: item.color }}>{item.pct}%</span>
                    </div>
                    <div style={s.progressTrack}>
                      <div style={{ ...s.progressFill, width: `${item.pct}%`, background: item.color }} className="prog-fill" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={s.floatCard2} className="float-b">
              <span style={{ fontSize: 24 }}>✅</span>
              <div>
                <div style={s.floatTitle}>Certificate Ready</div>
                <div style={s.floatSub}>Earn on course completion</div>
              </div>
            </div>

            {/* Testimonial */}
            <div style={s.testimonial}>
              <p style={s.testimonialText}>
                "LearnFlow helped me land my first developer job in 6 months. Absolutely worth it!"
              </p>
              <div style={s.testimonialAuthor}>
                <div style={s.testimonialAvatar}>AK</div>
                <div>
                  <div style={s.testimonialName}>Aryan Kumar</div>
                  <div style={s.testimonialRole}>Frontend Developer @ Infosys</div>
                </div>
              </div>
            </div>

            {/* Background decoration dots */}
            <div style={s.dotGrid} />
          </div>
        </div>

      </div>
    </>
  );
}

export default AuthPage;

// ─── Form field styles ────────────────────────────────────────────────────────
const f = {
  group: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 13, fontWeight: 600, transition: "color 0.2s" },
  inputWrap: {
    display: "flex", alignItems: "center", gap: 10,
    border: "1.5px solid #e2e8f0", borderRadius: 12,
    padding: "11px 14px", background: "#f8fafc",
    transition: "all 0.2s ease",
  },
  inputWrapFocused: {
    borderColor: "#2563eb", background: "#fff",
    boxShadow: "0 0 0 3px rgba(37,99,235,0.1)",
  },
  inputIcon: { fontSize: 16, flexShrink: 0 },
  input: {
    flex: 1, border: "none", outline: "none",
    fontSize: 14, color: "#0f172a", background: "transparent",
  },
  eyeBtn: {
    background: "none", border: "none", cursor: "pointer",
    fontSize: 16, padding: 0, flexShrink: 0, opacity: 0.6,
  },
};

// ─── Page styles ──────────────────────────────────────────────────────────────
const s = {
  root: {
    display: "flex", minHeight: "100vh",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    background: "#fff",
  },

  // Left panel
  left: {
    flex: "0 0 50%", display: "flex", flexDirection: "column",
    padding: "0 0 40px", overflowY: "auto",
  },
  topBar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "24px 40px", borderBottom: "1px solid #f1f5f9",
    position: "sticky", top: 0, background: "rgba(255,255,255,0.95)",
    backdropFilter: "blur(8px)", zIndex: 10,
  },
  logoLink: { display: "flex", alignItems: "center", gap: 10, textDecoration: "none" },
  logoMark: {
    width: 36, height: 36, borderRadius: 10,
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
    fontWeight: 800, fontSize: 18,
  },
  logoText: { fontWeight: 800, fontSize: 20, color: "#0f172a", letterSpacing: "-0.5px" },
  backLink: { fontSize: 13, color: "#64748b", textDecoration: "none", fontWeight: 500 },

  formCard: { padding: "40px 40px 0", flex: 1 },

  // Tabs
  tabs: {
    display: "flex", position: "relative",
    background: "#f1f5f9", borderRadius: 12, padding: 4,
    marginBottom: 36,
  },
  tab: {
    flex: 1, padding: "10px 0", border: "none", background: "transparent",
    borderRadius: 9, cursor: "pointer", fontSize: 14, fontWeight: 600,
    color: "#64748b", position: "relative", zIndex: 1, transition: "color 0.2s",
  },
  tabActive: { color: "#0f172a" },
  tabSlider: {
    position: "absolute", top: 4, left: 4,
    width: "calc(50% - 4px)", height: "calc(100% - 8px)",
    background: "#fff", borderRadius: 9,
    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
    transition: "transform 0.28s cubic-bezier(0.34,1.56,0.64,1)",
    zIndex: 0,
  },

  formBody: {},
  formHeader: { marginBottom: 28 },
  formTitle: { fontSize: 26, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.5px", marginBottom: 6 },
  formSub: { fontSize: 14, color: "#64748b", lineHeight: 1.5 },
  form: { display: "flex", flexDirection: "column", gap: 16, marginBottom: 20 },

  forgotRow: { display: "flex", justifyContent: "flex-end" },
  forgotLink: { fontSize: 13, color: "#2563eb", textDecoration: "none", fontWeight: 500 },

  submitBtn: {
    width: "100%", padding: "13px", marginTop: 4,
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    border: "none", borderRadius: 12, color: "#fff",
    fontSize: 15, fontWeight: 700, cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow: "0 4px 14px rgba(37,99,235,0.35)",
  },
  submitBtnDisabled: {
    background: "#e2e8f0", color: "#94a3b8",
    boxShadow: "none", cursor: "not-allowed",
  },

  switchText: { textAlign: "center", fontSize: 14, color: "#64748b", marginTop: 16 },
  switchBtn: { background: "none", border: "none", color: "#2563eb", fontWeight: 700, cursor: "pointer", fontSize: 14 },
  termsText: { textAlign: "center", fontSize: 12, color: "#94a3b8", marginTop: 12, lineHeight: 1.6 },
  termsLink: { color: "#2563eb", textDecoration: "none" },

  dividerRow: { display: "flex", alignItems: "center", gap: 12, margin: "24px 0 16px" },
  dividerLine: { flex: 1, height: 1, background: "#e2e8f0" },
  dividerText: { fontSize: 12, color: "#94a3b8", fontWeight: 500, whiteSpace: "nowrap" },

  socialRow: { display: "flex", gap: 10 },
  socialBtn: {
    flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
    gap: 6, padding: "10px 8px", borderRadius: 10,
    cursor: "pointer", fontWeight: 500, transition: "all 0.2s",
  },

  // Right panel
  right: {
    flex: "0 0 50%",
    background: "linear-gradient(145deg, #0f172a 0%, #1e3a8a 50%, #1d4ed8 100%)",
    display: "flex", alignItems: "center", justifyContent: "center",
    position: "relative", overflow: "hidden",
  },
  rightContent: { padding: 48, display: "flex", flexDirection: "column", gap: 20, width: "100%", maxWidth: 440, position: "relative", zIndex: 2 },

  // Float cards
  floatCard1: {
    display: "flex", alignItems: "center", gap: 14,
    background: "rgba(255,255,255,0.12)", backdropFilter: "blur(12px)",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: 16, padding: "14px 18px",
    alignSelf: "flex-start",
    animation: "floatA 3.5s ease-in-out infinite",
  },
  floatCard2: {
    display: "flex", alignItems: "center", gap: 14,
    background: "rgba(255,255,255,0.12)", backdropFilter: "blur(12px)",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: 16, padding: "14px 18px",
    alignSelf: "flex-end",
    animation: "floatB 4s ease-in-out infinite",
  },
  floatTitle: { fontWeight: 700, fontSize: 14, color: "#fff" },
  floatSub:   { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },

  // Center card
  centerCard: {
    background: "rgba(255,255,255,0.1)", backdropFilter: "blur(20px)",
    border: "1px solid rgba(255,255,255,0.18)",
    borderRadius: 24, padding: "28px 24px",
  },
  centerEmoji: { fontSize: 44, marginBottom: 12 },
  centerTitle: { fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 4, letterSpacing: "-0.3px" },
  centerSub:   { fontSize: 13, color: "rgba(255,255,255,0.65)", marginBottom: 20 },

  progressList: { display: "flex", flexDirection: "column", gap: 14 },
  progressItem: {},
  progressLabel: { display: "flex", justifyContent: "space-between", marginBottom: 6 },
  progressTrack: { height: 6, background: "rgba(255,255,255,0.15)", borderRadius: 99, overflow: "hidden" },
  progressFill:  { height: "100%", borderRadius: 99, transition: "width 1s ease" },

  // Testimonial
  testimonial: {
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: 16, padding: "20px",
  },
  testimonialText:   { fontSize: 14, color: "rgba(255,255,255,0.85)", lineHeight: 1.65, marginBottom: 14, fontStyle: "italic" },
  testimonialAuthor: { display: "flex", alignItems: "center", gap: 10 },
  testimonialAvatar: {
    width: 36, height: 36, borderRadius: 9,
    background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
    color: "#fff", fontSize: 12, fontWeight: 700,
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  testimonialName: { fontWeight: 700, fontSize: 13, color: "#fff" },
  testimonialRole: { fontSize: 12, color: "rgba(255,255,255,0.55)", marginTop: 1 },

  // BG dot grid decoration
  dotGrid: {
    position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none",
    backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)",
    backgroundSize: "28px 28px",
  },
};

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }

  @keyframes floatA {
    0%, 100% { transform: translateY(0px); }
    50%       { transform: translateY(-10px); }
  }
  @keyframes floatB {
    0%, 100% { transform: translateY(0px); }
    50%       { transform: translateY(-7px); }
  }
  @keyframes progGrow {
    from { width: 0 !important; }
  }

  .prog-fill { animation: progGrow 1.2s ease-out; }

  .tab-inactive:hover { color: #0f172a !important; }

  .back-link:hover { color: #2563eb !important; }

  .submit-btn:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 8px 24px rgba(37,99,235,0.4) !important;
  }

  .switch-btn:hover { text-decoration: underline; }

  .forgot-link:hover { text-decoration: underline; }

  .social-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15) !important;
  }

  /* Mobile: stack vertically */
  @media (max-width: 768px) {
    .auth-right { display: none !important; }
    div[style*="flex: 0 0 50%"]:first-child {
      flex: 1 !important;
    }
  }
`;