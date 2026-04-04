import { initialSignInFormData, initialSignUpFormData } from "@/config";
import { checkAuthService, loginService, registerService } from "@/services";
import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext(null);

// ── FULL-PAGE LOADER ──────────────────────────────────────────────────────────
function AuthLoader() {
  return (
    <>
      <style>{LOADER_CSS}</style>
      <div style={L.wrap}>
        <div style={L.card}>
          {/* Logo */}
          <div style={L.logoRow}>
            <div style={L.logoMark}>L</div>
            <span style={L.logoText}>LearnFlow</span>
          </div>

          {/* Spinner */}
          <div style={L.spinnerWrap}>
            <div className="lf-spinner" style={L.spinner} />
            <div className="lf-pulse"   style={L.pulse}   />
          </div>

          {/* Message */}
          <div style={L.msg} className="lf-msg">Preparing your experience…</div>

          {/* Skeleton bars */}
          <div style={L.skeletons}>
            {[100, 75, 88].map((w, i) => (
              <div
                key={i}
                className="lf-skel"
                style={{ ...L.skelBar, width: `${w}%`, animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

const L = {
  wrap:       { position: "fixed", inset: 0, background: "#F8FAFC", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, fontFamily: "'DM Sans','Segoe UI',sans-serif" },
  card:       { display: "flex", flexDirection: "column", alignItems: "center", gap: 24, padding: "48px 56px", background: "#FFFFFF", borderRadius: 20, border: "1px solid #E2E8F0", boxShadow: "0 8px 40px rgba(30,41,59,0.08)", minWidth: 300 },
  logoRow:    { display: "flex", alignItems: "center", gap: 10 },
  logoMark:   { width: 40, height: 40, borderRadius: 12, background: "#1E293B", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 20 },
  logoText:   { fontWeight: 800, fontSize: 22, color: "#1E293B", letterSpacing: "-0.5px" },
  spinnerWrap:{ position: "relative", width: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center" },
  spinner:    { width: 44, height: 44, borderRadius: "50%", border: "3px solid #E2E8F0", borderTopColor: "#1E293B", borderRightColor: "#EF4444" },
  pulse:      { position: "absolute", inset: 0, borderRadius: "50%", border: "3px solid transparent", borderTopColor: "rgba(239,68,68,0.2)" },
  msg:        { fontSize: 13, color: "#64748B", fontWeight: 500, letterSpacing: "0.1px" },
  skeletons:  { display: "flex", flexDirection: "column", gap: 8, width: "100%" },
  skelBar:    { height: 8, borderRadius: 99, background: "linear-gradient(90deg, #E2E8F0 25%, #F1F5F9 50%, #E2E8F0 75%)", backgroundSize: "200% 100%" },
};

const LOADER_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@500;700;800&display=swap');
  @keyframes lf-spin    { to { transform: rotate(360deg); } }
  @keyframes lf-spin2   { to { transform: rotate(-360deg); } }
  @keyframes lf-shimmer { to { background-position: -200% 0; } }
  @keyframes lf-fade    { 0%,100%{opacity:.5} 50%{opacity:1} }
  .lf-spinner { animation: lf-spin .8s linear infinite; }
  .lf-pulse   { animation: lf-spin2 1.4s linear infinite; }
  .lf-skel    { animation: lf-shimmer 1.6s ease infinite; }
  .lf-msg     { animation: lf-fade 2s ease infinite; }
`;

// ── AUTH PROVIDER ─────────────────────────────────────────────────────────────
export default function AuthProvider({ children }) {
  const [signInFormData, setSignInFormData] = useState(initialSignInFormData);
  const [signUpFormData, setSignUpFormData] = useState(initialSignUpFormData);
  const [auth, setAuth] = useState({
    authenticate: false,
    user: null,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  async function handleRegisterUser(event) {
    event.preventDefault();

    try {
      console.log("Registering user with data:", signUpFormData);
      const data = await registerService(signUpFormData);

      if (data.success) {
        console.log("Registration successful:", data);

        const loginData = {
          userEmail: signUpFormData.userEmail,
          password:  signUpFormData.password,
        };

        console.log("Auto-logging in with:", loginData);
        const loginResponse = await loginService(loginData);

        if (loginResponse.success) {
          sessionStorage.setItem(
            "accessToken",
            JSON.stringify(loginResponse.data.accessToken)
          );

          const userData = loginResponse.data.user;
          console.log("Auto-login successful! User data:", userData);

          setAuth({ authenticate: true, user: userData });
          setSignUpFormData(initialSignUpFormData);

          setTimeout(() => {
            if (userData.role === "instructor") {
              console.log("New instructor user, navigating to /instructor");
              navigate("/instructor");
            } else {
              console.log("New student user, navigating to /");
              navigate("/");
            }
          }, 100);
        } else {
          alert("Registration successful but auto-login failed. Please sign in manually.");
        }
      } else {
        console.error("Registration failed:", data.message);
        alert(`Registration failed: ${data.message}`);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error("Registration error:", errorMessage);
      alert(`Registration error: ${errorMessage}`);
    }
  }

  async function handleLoginUser(event) {
    event.preventDefault();

    console.log("Attempting login with:", signInFormData);

    try {
      const data = await loginService(signInFormData);
      console.log("Full login response:", data);

      if (data.success) {
        sessionStorage.setItem(
          "accessToken",
          JSON.stringify(data.data.accessToken)
        );

        const userData = data.data.user;
        console.log("User data from response:", userData);
        console.log("User role:", userData.role);

        setAuth({ authenticate: true, user: userData });
        console.log("Login successful! User data:", userData);

        setTimeout(() => {
          if (userData.role === "instructor") {
            console.log("User is instructor, navigating to /instructor");
            navigate("/instructor");
          } else {
            console.log("User is student, navigating to /");
            navigate("/");
          }
        }, 100);
      } else {
        console.error("Login failed with response:", data);
        setAuth({ authenticate: false, user: null });
        alert(`Login failed: ${data.message}`);
      }
    } catch (error) {
      console.error("Full error object:", error);
      console.error("Error response:", error.response);
      const errorMessage = error.response?.data?.message || error.message;
      console.error("Login error:", errorMessage);
      alert(`Login error: ${errorMessage}`);
      setAuth({ authenticate: false, user: null });
    }
  }

  async function checkAuthUser() {
    try {
      const data = await checkAuthService();
      if (data.success) {
        setAuth({ authenticate: true, user: data.data.user });
      } else {
        setAuth({ authenticate: false, user: null });
      }
    } catch (error) {
      console.error("Auth check error:", error);
      setAuth({ authenticate: false, user: null });
    } finally {
      setLoading(false);
    }
  }

  function resetCredentials() {
    setAuth({ authenticate: false, user: null });
    sessionStorage.removeItem("accessToken");
    navigate("/auth");
  }

  useEffect(() => {
    checkAuthUser();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        signInFormData,
        setSignInFormData,
        signUpFormData,
        setSignUpFormData,
        handleRegisterUser,
        handleLoginUser,
        auth,
        resetCredentials,
      }}
    >
      {loading ? <AuthLoader /> : children}
    </AuthContext.Provider>
  );
}