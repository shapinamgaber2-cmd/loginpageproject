import { useState, useCallback } from "react";

// ─── Static Credentials ──────────────────────────────────────────────────────
const VALID_EMAIL    = "user@skillboost.com";
const VALID_PASSWORD = "123456";

// ─── Validation Helpers ───────────────────────────────────────────────────────
const validators = {
  email: (v) => {
    if (!v.trim())      return "البريد الإلكتروني مطلوب.";
    if (!v.includes("@")) return 'يجب أن يحتوي البريد على رمز "@".';
    return "";
  },
  password: (v) => {
    if (!v)             return "كلمة المرور مطلوبة.";
    if (v.length < 6)  return "يجب أن تكون كلمة المرور 6 أحرف على الأقل.";
    return "";
  },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

/** A single labelled input with inline error, password-toggle support */
function FormField({
  id, label, type = "text", value, error, touched,
  onChange, onBlur, rightSlot,
}) {
  const hasError = touched && error;
  return (
    <div style={styles.fieldWrapper}>
      <label htmlFor={id} style={styles.label}>{label}</label>
      <div style={styles.inputRow}>
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          autoComplete={id === "email" ? "email" : "current-password"}
          style={{
            ...styles.input,
            ...(hasError ? styles.inputError : {}),
          }}
          aria-describedby={hasError ? `${id}-error` : undefined}
          aria-invalid={hasError ? "true" : "false"}
        />
        {rightSlot && <div style={styles.inputSlot}>{rightSlot}</div>}
      </div>
      {hasError && (
        <p id={`${id}-error`} role="alert" style={styles.errorMsg}>
          ⚠ {error}
        </p>
      )}
    </div>
  );
}

/** Eye / Eye-off toggle button inside password field */
function EyeToggle({ visible, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      style={styles.eyeBtn}
      aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
    >
      {visible ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  );
}

/** Success banner shown after a valid login */
function SuccessBanner() {
  return (
    <div role="status" aria-live="polite" style={styles.successBanner}>
      <span style={styles.successCheck}>✓</span>
      <div>
        <p style={styles.successTitle}>تم تسجيل الدخول بنجاح</p>
        <p style={styles.successSub}>مرحبًا بك في SkillBoost!</p>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function LoginPage() {
  // Form state
  const [fields, setFields]   = useState({ email: "", password: "" });
  const [errors, setErrors]   = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({ email: false, password: false });
  const [showPw, setShowPw]   = useState(false);
  const [status, setStatus]   = useState("idle"); // "idle" | "loading" | "success" | "wrongCreds"

  // Validate a single field and return the error string
  const validateField = (name, value) => validators[name](value);

  // Real-time validation on change
  const handleChange = useCallback((name) => (e) => {
    const val = e.target.value;
    setFields((prev) => ({ ...prev, [name]: val }));
    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, val) }));
    }
    // Clear wrong-creds banner on new input
    if (status === "wrongCreds") setStatus("idle");
  }, [touched, status]);

  // Mark field as touched on blur and validate
  const handleBlur = useCallback((name) => () => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, fields[name]) }));
  }, [fields]);

  // Submit handler
  const handleSubmit = (e) => {
    e.preventDefault();

    // Touch all fields to reveal errors
    setTouched({ email: true, password: true });

    const emailErr = validateField("email",    fields.email);
    const passErr  = validateField("password", fields.password);
    setErrors({ email: emailErr, password: passErr });

    if (emailErr || passErr) return; // Validation failed

    // Simulate brief async check
    setStatus("loading");
    setTimeout(() => {
      if (fields.email === VALID_EMAIL && fields.password === VALID_PASSWORD) {
        setStatus("success");
      } else {
        setStatus("wrongCreds");
      }
    }, 700);
  };

  const isLoading = status === "loading";

  return (
    <div style={styles.page} dir="rtl">
      {/* ── Centered form panel ── */}
      <div style={styles.formPanel}>
        <div style={styles.formCard}>

          {/* Logo */}
          <div style={styles.cardLogo}>
            <LogoIcon size={28} />
            <span style={styles.mobileLogoText}>SkillBoost</span>
          </div>

          {/* Heading */}
          <div style={styles.formHeader}>
            <h1 style={styles.formTitle}>مرحبًا بعودتك 👋</h1>
            <p style={styles.formSub}>سجّل دخولك للوصول إلى دوراتك ومسارك التعليمي.</p>
          </div>

          {/* ── Success state ── */}
          {status === "success" ? (
            <SuccessBanner />
          ) : (
            <form onSubmit={handleSubmit} noValidate style={styles.form}>

              {/* Wrong credentials error */}
              {status === "wrongCreds" && (
                <div role="alert" style={styles.credError}>
                  البريد الإلكتروني أو كلمة المرور غير صحيحة.
                </div>
              )}

              {/* Email */}
              <FormField
                id="email"
                label="البريد الإلكتروني"
                type="email"
                value={fields.email}
                error={errors.email}
                touched={touched.email}
                onChange={handleChange("email")}
                onBlur={handleBlur("email")}
              />

              {/* Password */}
              <FormField
                id="password"
                label="كلمة المرور"
                type={showPw ? "text" : "password"}
                value={fields.password}
                error={errors.password}
                touched={touched.password}
                onChange={handleChange("password")}
                onBlur={handleBlur("password")}
                rightSlot={
                  <EyeToggle
                    visible={showPw}
                    onToggle={() => setShowPw((v) => !v)}
                  />
                }
              />

              {/* Submit */}
              <SubmitButton loading={isLoading} />
            </form>
          )}
        </div>
      </div>

      {/* Responsive style injection */}
      <ResponsiveStyle />
    </div>
  );
}

// ─── Submit button with loading state ────────────────────────────────────────

function SubmitButton({ loading }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="submit"
      disabled={loading}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...styles.submitBtn,
        ...(hovered && !loading ? styles.submitBtnHover : {}),
        ...(loading ? styles.submitBtnLoading : {}),
      }}
      aria-busy={loading}
    >
      {loading ? <Spinner /> : "تسجيل الدخول"}
    </button>
  );
}

function Spinner() {
  return (
    <span style={styles.spinner} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="8" stroke="rgba(255,255,255,0.35)" strokeWidth="2.5" />
        <path d="M10 2a8 8 0 018 8" stroke="white" strokeWidth="2.5" strokeLinecap="round">
          <animateTransform
            attributeName="transform" type="rotate"
            from="0 10 10" to="360 10 10" dur="0.75s" repeatCount="indefinite"
          />
        </path>
      </svg>
    </span>
  );
}

// ─── Inline SVG Icons ─────────────────────────────────────────────────────────

function LogoIcon({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="#6D28D9" />
      <path d="M10 27L20 13L30 27" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 27L20 20L25 27" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

// ─── Responsive styles via injected <style> tag ───────────────────────────────

function ResponsiveStyle() {
  return (
    <style>{`
      @media (max-width: 480px) {
        /* Tighten card padding on small phones */
        .sb-form-card { padding: 1.75rem 1.25rem !important; }
      }
      @media (prefers-reduced-motion: reduce) {
        * { transition: none !important; animation: none !important; }
      }
      input:-webkit-autofill {
        -webkit-box-shadow: 0 0 0 100px #f5f3ff inset !important;
        -webkit-text-fill-color: #1e1b4b !important;
      }
    `}</style>
  );
}

// ─── Styles object ────────────────────────────────────────────────────────────
//     All values derived from the design token system:
//     Brand: violet #6D28D9 · Dark: #1E1B4B · Bg: #F5F3FF · Error: #DC2626
//     Surface: #FFFFFF · Muted text: #6B7280

const T = {
  violet:      "#6D28D9",
  violetDark:  "#5B21B6",
  violetDeep:  "#1E1B4B",
  violetBg:    "#F5F3FF",
  violetLight: "#EDE9FE",
  white:       "#FFFFFF",
  gray50:      "#F9FAFB",
  gray100:     "#F3F4F6",
  gray300:     "#D1D5DB",
  gray500:     "#6B7280",
  gray700:     "#374151",
  error:       "#DC2626",
  errorBg:     "#FEF2F2",
  success:     "#059669",
  successBg:   "#ECFDF5",
};

const styles = {
  // Page shell — full-screen centered layout
  page: {
    display:         "flex",
    minHeight:       "100vh",
    alignItems:      "center",
    justifyContent:  "center",
    fontFamily:      "'Segoe UI', 'Noto Sans Arabic', Tahoma, Arial, sans-serif",
    backgroundColor: T.violetBg,
    direction:       "rtl",
    padding:         "2rem 1.5rem",
  },

  // ── Form panel ──────────────────────────────────────────────────────────────
  formPanel: {
    width:  "100%",
    display: "flex",
    justifyContent: "center",
  },

  formCard: {
    width:           "100%",
    maxWidth:        "440px",
    backgroundColor: T.white,
    borderRadius:    "20px",
    boxShadow:       "0 20px 60px rgba(109,40,217,0.10), 0 2px 8px rgba(0,0,0,0.06)",
    padding:         "2.5rem 2.25rem",
    border:          `1px solid ${T.violetLight}`,
  },

  // Logo displayed at top of card (always visible)
  cardLogo: {
    display:      "flex",
    alignItems:   "center",
    gap:          "8px",
    marginBottom: "1.75rem",
  },

  mobileLogoText: {
    fontSize:   "1.2rem",
    fontWeight: 800,
    color:      T.violetDeep,
  },

  formHeader: {
    marginBottom: "2rem",
  },

  formTitle: {
    fontSize:      "1.75rem",
    fontWeight:    900,
    color:         T.violetDeep,
    marginBottom:  "0.5rem",
    letterSpacing: "-0.03em",
  },

  formSub: {
    fontSize: "0.95rem",
    color:    T.gray500,
  },

  form: {
    display:       "flex",
    flexDirection: "column",
    gap:           "1.25rem",
  },

  // ── Form fields ─────────────────────────────────────────────────────────────
  fieldWrapper: {
    display:       "flex",
    flexDirection: "column",
    gap:           "0.4rem",
  },

  label: {
    fontSize:   "0.875rem",
    fontWeight: 600,
    color:      T.gray700,
  },

  inputRow: {
    position: "relative",
  },

  input: {
    width:          "100%",
    padding:        "0.75rem 1rem",
    fontSize:       "1rem",
    fontFamily:     "inherit",
    color:          T.violetDeep,
    background:     T.gray50,
    border:         `1.5px solid ${T.gray300}`,
    borderRadius:   "10px",
    outline:        "none",
    transition:     "border-color 0.2s, box-shadow 0.2s, background 0.2s",
    boxSizing:      "border-box",
    direction:      "ltr",
    textAlign:      "right",
  },

  inputError: {
    borderColor: T.error,
    background:  T.errorBg,
  },

  inputSlot: {
    position:   "absolute",
    top:        "50%",
    left:       "0.75rem",
    transform:  "translateY(-50%)",
    display:    "flex",
    alignItems: "center",
  },

  eyeBtn: {
    background:  "none",
    border:      "none",
    cursor:      "pointer",
    color:       T.gray500,
    padding:     "2px",
    display:     "flex",
    alignItems:  "center",
    borderRadius: "4px",
    transition:  "color 0.15s",
  },

  errorMsg: {
    fontSize:  "0.82rem",
    color:     T.error,
    margin:    0,
    fontWeight: 500,
  },

  // ── Submit button ────────────────────────────────────────────────────────────
  submitBtn: {
    width:          "100%",
    padding:        "0.85rem",
    fontSize:       "1rem",
    fontFamily:     "inherit",
    fontWeight:     700,
    color:          T.white,
    background:     T.violet,
    border:         "none",
    borderRadius:   "12px",
    cursor:         "pointer",
    marginTop:      "0.5rem",
    transition:     "background 0.2s, transform 0.15s, box-shadow 0.2s",
    boxShadow:      `0 4px 18px rgba(109,40,217,0.30)`,
    display:        "flex",
    alignItems:     "center",
    justifyContent: "center",
    gap:            "8px",
    letterSpacing:  "0.01em",
  },

  submitBtnHover: {
    background:  T.violetDark,
    transform:   "translateY(-2px)",
    boxShadow:   `0 8px 28px rgba(109,40,217,0.38)`,
  },

  submitBtnLoading: {
    background: T.violetDark,
    cursor:     "not-allowed",
    opacity:    0.85,
  },

  spinner: {
    display:    "inline-flex",
    alignItems: "center",
  },

  // ── Status banners ───────────────────────────────────────────────────────────
  successBanner: {
    display:      "flex",
    alignItems:   "center",
    gap:          "1rem",
    background:   T.successBg,
    border:       `1.5px solid ${T.success}`,
    borderRadius: "14px",
    padding:      "1.25rem 1.25rem",
    marginTop:    "0.25rem",
  },

  successCheck: {
    width:           "44px",
    height:          "44px",
    minWidth:        "44px",
    background:      T.success,
    borderRadius:    "50%",
    display:         "flex",
    alignItems:      "center",
    justifyContent:  "center",
    fontSize:        "1.3rem",
    color:           T.white,
    fontWeight:      700,
  },

  successTitle: {
    margin:     0,
    fontWeight: 800,
    fontSize:   "1.05rem",
    color:      "#065F46",
  },

  successSub: {
    margin:   0,
    fontSize: "0.875rem",
    color:    "#047857",
  },

  credError: {
    background:   T.errorBg,
    border:       `1.5px solid ${T.error}`,
    borderRadius: "10px",
    padding:      "0.75rem 1rem",
    fontSize:     "0.9rem",
    fontWeight:   600,
    color:        T.error,
  },

};
