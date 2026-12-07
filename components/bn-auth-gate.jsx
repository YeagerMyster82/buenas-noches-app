"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "../lib/supabase-client";
import BuenasNochesApp from "./buenas-noches-app";

// Minimal inline styles — matches the app's dark palette
const S = {
  shell: {
    minHeight: "100dvh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(160deg,#1a1f2e 0%,#141922 100%)",
    padding: "24px 20px",
    fontFamily: "'Inter', sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: 380,
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 20,
    padding: "32px 28px",
  },
  logo: {
    textAlign: "center",
    marginBottom: 28,
  },
  moon: { fontSize: 42, lineHeight: 1 },
  title: {
    fontFamily: "'Baloo 2', sans-serif",
    color: "#e8dfc8",
    fontSize: 22,
    fontWeight: 700,
    margin: "10px 0 4px",
  },
  subtitle: { color: "rgba(255,255,255,0.45)", fontSize: 13, margin: 0 },
  label: { color: "rgba(255,255,255,0.7)", fontSize: 13, marginBottom: 6, display: "block" },
  input: {
    width: "100%",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: 10,
    padding: "12px 14px",
    color: "#fff",
    fontSize: 15,
    outline: "none",
    boxSizing: "border-box",
  },
  btn: {
    width: "100%",
    padding: "13px",
    borderRadius: 10,
    border: "none",
    background: "#4a7c59",
    color: "#fff",
    fontWeight: 700,
    fontSize: 15,
    cursor: "pointer",
    marginTop: 4,
  },
  btnGhost: {
    background: "transparent",
    border: "1px solid rgba(255,255,255,0.2)",
    color: "rgba(255,255,255,0.6)",
    marginTop: 10,
  },
  error: {
    background: "rgba(220,80,80,0.15)",
    border: "1px solid rgba(220,80,80,0.3)",
    borderRadius: 8,
    padding: "10px 12px",
    color: "#ff9f9f",
    fontSize: 13,
  },
  success: {
    background: "rgba(74,124,89,0.2)",
    border: "1px solid rgba(74,124,89,0.4)",
    borderRadius: 8,
    padding: "10px 12px",
    color: "#a8d5b5",
    fontSize: 13,
  },
  stack: { display: "flex", flexDirection: "column", gap: 14 },
  link: { color: "rgba(255,255,255,0.45)", fontSize: 13, textAlign: "center", cursor: "pointer", textDecoration: "underline", background: "none", border: "none", padding: 0, marginTop: 8 },
};

function Field({ label, type = "text", value, onChange, autoComplete, placeholder }) {
  return (
    <label style={S.stack}>
      <span style={S.label}>{label}</span>
      <input style={S.input} type={type} value={value} onChange={e => onChange(e.target.value)}
        autoComplete={autoComplete} placeholder={placeholder} required />
    </label>
  );
}

export default function BnAuthGate() {
  const supabase = getSupabaseBrowserClient();
  const [step, setStep] = useState("loading"); // loading | email | password | setup | forgot | done
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [userEmail, setUserEmail] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  // Check for existing session on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.email) {
        setUserEmail(data.session.user.email);
        setStep("done");
      } else {
        setStep("email");
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user?.email) {
        setUserEmail(session.user.email);
        setStep("done");
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  function reset() { setError(""); setMsg(""); }

  // Step 1: user enters email → we figure out if they have an account or are first-time
  async function handleEmailSubmit(e) {
    e.preventDefault();
    reset();
    setBusy(true);
    const normalized = email.trim().toLowerCase();

    // Try a dummy sign-in to detect account existence
    const { error: signInErr } = await supabase.auth.signInWithPassword({
      email: normalized,
      password: "____probe____",
    });

    setBusy(false);

    if (!signInErr) {
      // Shouldn't happen with a probe password, but handle it
      setStep("done");
      return;
    }

    if (signInErr.message?.includes("Invalid login credentials")) {
      // Account exists — show password field
      setStep("password");
    } else if (
      signInErr.message?.includes("Email not confirmed") ||
      signInErr.message?.includes("not confirmed")
    ) {
      // Account exists but unconfirmed
      setStep("password");
    } else {
      // No account yet — go to setup (server will verify purchase)
      setStep("setup");
    }
  }

  // Step 2a: existing account — sign in
  async function handleLogin(e) {
    e.preventDefault();
    reset();
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setBusy(false);
    if (err) setError("Correo o contraseña incorrectos.");
  }

  // Step 2b: first-time — create account via server (auto-confirmed, no email verification)
  async function handleSetup(e) {
    e.preventDefault();
    reset();
    if (password.length < 6) { setError("La contraseña debe tener al menos 6 caracteres."); return; }
    if (password !== confirmPw) { setError("Las contraseñas no coinciden."); return; }
    setBusy(true);

    // Create account server-side with email_confirm:true
    const res = await fetch("/api/auth/create-account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    const data = await res.json();

    if (!res.ok) {
      setBusy(false);
      if (res.status === 409) {
        // Account already exists — just sign them in
        setStep("password");
        setPassword("");
        setConfirmPw("");
        setError(data.error);
      } else {
        setError(data.error || "Ocurrió un error. Intenta de nuevo.");
      }
      return;
    }

    // Auto sign-in immediately
    const { error: signInErr } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setBusy(false);
    if (signInErr) setError("Cuenta creada. Ahora inicia sesión con tu contraseña.");
    // onAuthStateChange listener will set step to "done"
  }

  // Forgot password
  async function handleForgot(e) {
    e.preventDefault();
    reset();
    setBusy(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: window.location.origin + "/reset-password" }
    );
    setBusy(false);
    if (err) {
      setError(err.message);
    } else {
      setMsg("Te enviamos un enlace para restablecer tu contraseña.");
      setStep("email");
    }
  }

  if (step === "loading") {
    return (
      <div style={{ ...S.shell }}>
        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>Cargando…</div>
      </div>
    );
  }

  if (step === "done" && userEmail) {
    return <BuenasNochesApp initialEmail={userEmail} />;
  }

  return (
    <div style={S.shell}>
      <div style={S.card}>
        <div style={S.logo}>
          <div style={S.moon}>🌙</div>
          <h1 style={S.title}>Buenas Noches</h1>
          <p style={S.subtitle}>Rutinas de sueño personalizadas</p>
        </div>

        {error && <p style={{ ...S.error, marginBottom: 16 }}>{error}</p>}
        {msg && <p style={{ ...S.success, marginBottom: 16 }}>{msg}</p>}

        {/* Step: email */}
        {step === "email" && (
          <form onSubmit={handleEmailSubmit} style={S.stack}>
            <Field label="Correo electrónico" type="email" value={email} onChange={setEmail}
              autoComplete="email" placeholder="tu@correo.com" />
            <button style={S.btn} type="submit" disabled={busy}>
              {busy ? "Verificando…" : "Continuar →"}
            </button>
          </form>
        )}

        {/* Step: sign in */}
        {step === "password" && (
          <form onSubmit={handleLogin} style={S.stack}>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, margin: 0 }}>{email}</p>
            <Field label="Contraseña" type="password" value={password} onChange={setPassword}
              autoComplete="current-password" placeholder="••••••••" />
            <button style={S.btn} type="submit" disabled={busy}>
              {busy ? "Entrando…" : "Iniciar sesión"}
            </button>
            <button type="button" style={S.link} onClick={() => { reset(); setStep("forgot"); }}>
              Olvidé mi contraseña
            </button>
            <button type="button" style={S.link} onClick={() => { reset(); setStep("email"); setPassword(""); }}>
              ← Cambiar correo
            </button>
          </form>
        )}

        {/* Step: first-time setup */}
        {step === "setup" && (
          <form onSubmit={handleSetup} style={S.stack}>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, margin: 0 }}>
              Primera vez aquí. Crea tu contraseña para <strong>{email}</strong>.
            </p>
            <Field label="Contraseña (mín. 6 caracteres)" type="password" value={password} onChange={setPassword}
              autoComplete="new-password" placeholder="••••••••" />
            <Field label="Confirmar contraseña" type="password" value={confirmPw} onChange={setConfirmPw}
              autoComplete="new-password" placeholder="••••••••" />
            <button style={S.btn} type="submit" disabled={busy}>
              {busy ? "Creando cuenta…" : "Crear contraseña"}
            </button>
            <button type="button" style={S.link} onClick={() => { reset(); setStep("email"); setPassword(""); setConfirmPw(""); }}>
              ← Cambiar correo
            </button>
          </form>
        )}

        {/* Step: forgot password */}
        {step === "forgot" && (
          <form onSubmit={handleForgot} style={S.stack}>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, margin: 0 }}>
              Te enviaremos un enlace para restablecer tu contraseña.
            </p>
            <Field label="Correo electrónico" type="email" value={email} onChange={setEmail}
              autoComplete="email" placeholder="tu@correo.com" />
            <button style={S.btn} type="submit" disabled={busy}>
              {busy ? "Enviando…" : "Enviar enlace"}
            </button>
            <button type="button" style={S.link} onClick={() => { reset(); setStep("email"); }}>
              ← Volver
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
