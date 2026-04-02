import FormControls from "./form-controls";

function CommonForm({
    handleSubmit,
    buttonText,
    formControls = [],
    formData,
    setFormData,
    isButtonDisabled = false,
}) {
    return (
        <>
            <style>{CSS}</style>
            <form onSubmit={handleSubmit} style={$.form}>
                <FormControls
                    formControls={formControls}
                    formData={formData}
                    setFormData={setFormData}
                />
                <button
                    type="submit"
                    disabled={isButtonDisabled}
                    style={{
                        ...$.submitBtn,
                        ...(isButtonDisabled ? $.submitBtnDisabled : {}),
                    }}
                    className="cf-submit-btn"
                >
                    {isButtonDisabled ? (
                        <span style={$.btnInner}>
                            <span style={$.spinner} className="cf-spinner" />
                            Processing…
                        </span>
                    ) : (
                        <span style={$.btnInner}>
                            {buttonText || "Submit"}
                        </span>
                    )}
                </button>
            </form>
        </>
    );
}

export default CommonForm;

// ── WARM SLATE THEME ─────────────────────────────────────────────────────────
const RED          = "#EF4444";
const RED_DARK     = "#DC2626";
const SLATE_BORDER = "#E2E8F0";

const $ = {
    form: {
        display: "flex",
        flexDirection: "column",
        gap: 20,
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
    },
    submitBtn: {
        width: "100%",
        padding: "11px 20px",
        background: RED,
        color: "#FFFFFF",
        border: "none",
        borderRadius: 10,
        fontSize: 14,
        fontWeight: 700,
        cursor: "pointer",
        transition: "all .2s ease",
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
        letterSpacing: "0.2px",
    },
    submitBtnDisabled: {
        background: SLATE_BORDER,
        color: "#94A3B8",
        cursor: "not-allowed",
        transform: "none",
        boxShadow: "none",
    },
    btnInner: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    spinner: {
        width: 15,
        height: 15,
        borderRadius: "50%",
        border: "2px solid rgba(255,255,255,0.3)",
        borderTopColor: "#FFFFFF",
        display: "inline-block",
    },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

  .cf-submit-btn:hover:not(:disabled) {
    background: ${RED_DARK} !important;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(239,68,68,0.28) !important;
  }
  .cf-submit-btn:active:not(:disabled) {
    transform: translateY(0);
    box-shadow: none !important;
  }
  @keyframes cf-spin {
    to { transform: rotate(360deg); }
  }
  .cf-spinner {
    animation: cf-spin 0.7s linear infinite;
  }
`;