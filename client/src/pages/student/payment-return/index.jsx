import { captureAndFinalizePaymentService } from "@/services";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

// ── THEME ─────────────────────────────────────────────────────────────────────
const T = {
  primary: "#1E293B",
  accent:  "#EF4444",
  muted:   "#64748B",
  subtle:  "#94A3B8",
  bg:      "#F8FAFC",
  card:    "#FFFFFF",
  border:  "#E2E8F0",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
  .pp-root * { box-sizing: border-box; }
  .pp-root { font-family: 'DM Sans','Segoe UI',sans-serif; }

  /* Spinner ring */
  @keyframes spin { to { transform: rotate(360deg); } }
  .pp-spinner {
    width: 52px; height: 52px; border-radius: 50%;
    border: 3px solid ${T.border};
    border-top-color: ${T.primary};
    animation: spin .75s linear infinite;
  }

  /* Pulse dots */
  @keyframes pulse-dot {
    0%, 80%, 100% { transform: scale(0.6); opacity: 0.3; }
    40%           { transform: scale(1);   opacity: 1;   }
  }
  .pp-dot { width: 7px; height: 7px; border-radius: 50%; background: ${T.muted}; display: inline-block; animation: pulse-dot 1.4s ease-in-out infinite; }
  .pp-dot:nth-child(2) { animation-delay: .2s; }
  .pp-dot:nth-child(3) { animation-delay: .4s; }

  /* Error shake */
  @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-6px)} 40%,80%{transform:translateX(6px)} }
  .pp-shake { animation: shake .4s ease; }

  /* Fade in */
  @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  .pp-card { animation: fadeUp .35s ease both; }

  /* Step indicator */
  .pp-step {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 0; font-size: 13px; font-weight: 500;
    color: ${T.subtle}; transition: color .3s;
  }
  .pp-step.done  { color: #10B981; }
  .pp-step.active { color: ${T.primary}; }
  .pp-step-icon {
    width: 24px; height: 24px; border-radius: 7px; flex-shrink: 0;
    display: flex; align-items: center; justifyContent: center;
    background: #F1F5F9; border: 1px solid ${T.border};
    transition: all .3s;
  }
  .pp-step.done  .pp-step-icon { background: rgba(16,185,129,0.1); border-color: rgba(16,185,129,0.25); }
  .pp-step.active .pp-step-icon { background: rgba(30,41,59,0.07); border-color: rgba(30,41,59,0.2); }
`;

const STEPS = [
  { id: "verify",   label: "Verifying payment details"   },
  { id: "capture",  label: "Capturing payment"           },
  { id: "enroll",   label: "Enrolling you in the course" },
];

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
      <path d="M2 6.5L5.2 9.5L11 3.5" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function SpinIcon() {
  return (
    <div style={{ width: 13, height: 13, borderRadius: "50%", border: "2px solid #E2E8F0", borderTopColor: T.primary, animation: "spin .7s linear infinite" }} />
  );
}

function DotIcon() {
  return <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#CBD5E1" }} />;
}

export default function PaypalPaymentReturnPage() {
  const location = useLocation();
  const params   = new URLSearchParams(location.search);
  const paymentId = params.get("paymentId");
  const payerId   = params.get("PayerID");
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!paymentId || !payerId) return;

    async function capturePayment() {
      try {
        // Step 0 → 1: verify (brief pause for UX)
        setActiveStep(0);
        await new Promise(r => setTimeout(r, 600));

        setActiveStep(1);
        const orderId = JSON.parse(sessionStorage.getItem("currentOrderId"));
        const response = await captureAndFinalizePaymentService(paymentId, payerId, orderId);

        if (response?.success) {
          setActiveStep(2);
          await new Promise(r => setTimeout(r, 700));
          sessionStorage.removeItem("currentOrderId");
          window.location.href = "/student-courses";
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      }
    }

    capturePayment();
  }, [paymentId, payerId]);

  return (
    <div
      className="pp-root"
      style={{
        minHeight: "100vh", background: T.bg,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24,
      }}
    >
      <style>{CSS}</style>

      <div className={`pp-card${error ? " pp-shake" : ""}`} style={{ width: "100%", maxWidth: 420 }}>

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 32 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: T.primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 18 }}>L</div>
          <span style={{ fontWeight: 800, fontSize: 20, color: T.primary, letterSpacing: "-0.5px" }}>LearnFlow</span>
        </div>

        {/* Card */}
        <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 18, padding: "36px 32px", textAlign: "center" }}>

          {!error ? (
            <>
              {/* Spinner */}
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
                <div className="pp-spinner" />
              </div>

              <h1 style={{ fontSize: 20, fontWeight: 800, color: T.primary, margin: "0 0 8px", letterSpacing: "-0.3px" }}>
                Processing your payment
              </h1>
              <p style={{ fontSize: 14, color: T.muted, margin: "0 0 28px", lineHeight: 1.6 }}>
                Please don't close this tab. We're securing your enrollment.
              </p>

              {/* Step indicators */}
              <div style={{ background: "#F8FAFC", border: `1px solid ${T.border}`, borderRadius: 12, padding: "6px 16px", textAlign: "left", marginBottom: 28 }}>
                {STEPS.map((step, idx) => {
                  const state = idx < activeStep ? "done" : idx === activeStep ? "active" : "";
                  return (
                    <div key={step.id} className={`pp-step${state ? ` ${state}` : ""}`}>
                      <div className="pp-step-icon" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {idx < activeStep ? <CheckIcon /> : idx === activeStep ? <SpinIcon /> : <DotIcon />}
                      </div>
                      {step.label}
                    </div>
                  );
                })}
              </div>

              {/* Pulse dots */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                <span className="pp-dot" />
                <span className="pp-dot" />
                <span className="pp-dot" />
              </div>
            </>
          ) : (
            <>
              {/* Error state */}
              <div style={{ width: 52, height: 52, borderRadius: 15, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <path d="M11 7v5M11 15h.01" stroke={T.accent} strokeWidth="2" strokeLinecap="round"/>
                  <circle cx="11" cy="11" r="9" stroke={T.accent} strokeWidth="2"/>
                </svg>
              </div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: T.primary, margin: "0 0 8px" }}>Payment failed</h1>
              <p style={{ fontSize: 14, color: T.muted, margin: "0 0 24px", lineHeight: 1.6 }}>
                Something went wrong while processing your payment. Please try again.
              </p>
              <button
                onClick={() => window.history.back()}
                style={{
                  width: "100%", padding: "11px 0", borderRadius: 10,
                  background: T.primary, color: "#fff", border: "none",
                  fontSize: 14, fontWeight: 700, cursor: "pointer",
                  fontFamily: "'DM Sans',sans-serif", transition: "background .18s",
                }}
                onMouseEnter={e => e.target.style.background = "#0F172A"}
                onMouseLeave={e => e.target.style.background = T.primary}
              >
                Go back & retry
              </button>
            </>
          )}
        </div>

        {/* Footer note */}
        {!error && (
          <p style={{ textAlign: "center", fontSize: 12, color: T.subtle, marginTop: 18 }}>
            Secured by PayPal · Do not refresh this page
          </p>
        )}
      </div>
    </div>
  );
}