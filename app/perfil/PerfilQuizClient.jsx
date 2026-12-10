"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { getQuestions } from "../../lib/quiz";
import styles from "./perfil.module.css";

const PROFILE_SALES_URLS = {
  incansable: process.env.NEXT_PUBLIC_BN_SALES_URL_INCANSABLE || "",
  "vigilante-nocturno": process.env.NEXT_PUBLIC_BN_SALES_URL_VIGILANTE || "",
  negociador: process.env.NEXT_PUBLIC_BN_SALES_URL_NEGOCIADOR || "",
  "volcan-emocional": process.env.NEXT_PUBLIC_BN_SALES_URL_VOLCAN || "",
  "explorador-nocturno": process.env.NEXT_PUBLIC_BN_SALES_URL_EXPLORADOR || "",
};

function getSalesUrl(slug, email, firstName) {
  const base = PROFILE_SALES_URLS[slug] || "/checkout/buenas-noches";
  const params = new URLSearchParams();
  if (email) params.set("email", email);
  if (firstName) params.set("first_name", firstName);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

const QUESTIONS = getQuestions("es");

const STEPS = {
  INTRO: "intro",
  QUIZ: "quiz",
  CONTACT: "contact",
  RESULT: "result",
};

export default function PerfilQuizClient() {
  const [step, setStep] = useState(STEPS.INTRO);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [contact, setContact] = useState({
    parentName: "",
    email: "",
    childName: "",
    childBirthday: "",
    childGender: "boy",
  });
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [utmSource, setUtmSource] = useState("");
  const cardRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      setKeyword(params.get("k") || "");
      setUtmSource(params.get("utm_source") || "");
    }
  }, []);

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAnswer(questionId, optionKey) {
    const newAnswers = [...answers.filter((a) => a.questionId !== questionId), { questionId, optionKey }];
    setAnswers(newAnswers);

    if (qIndex < QUESTIONS.length - 1) {
      setQIndex(qIndex + 1);
      scrollTop();
    } else {
      setStep(STEPS.CONTACT);
      scrollTop();
    }
  }

  function goBack() {
    if (step === STEPS.QUIZ && qIndex === 0) {
      setStep(STEPS.INTRO);
    } else if (step === STEPS.QUIZ) {
      setQIndex(qIndex - 1);
    } else if (step === STEPS.CONTACT) {
      setStep(STEPS.QUIZ);
      setQIndex(QUESTIONS.length - 1);
    }
    scrollTop();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!contact.parentName.trim() || !contact.email.trim() || !contact.childName.trim() || !contact.childBirthday) {
      setError("Por favor completa todos los campos.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentName: contact.parentName.trim(),
          email: contact.email.trim().toLowerCase(),
          childName: contact.childName.trim(),
          childBirthday: contact.childBirthday,
          childGender: contact.childGender,
          answers,
          keyword,
          utmSource,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No pude guardar tu resultado.");
      }

      setResult({ ...data, email: contact.email.trim().toLowerCase(), parentName: contact.parentName.trim() });
      setStep(STEPS.RESULT);
      scrollTop();
    } catch (err) {
      setError(err.message || "Hubo un error. Por favor intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  const progress = step === STEPS.INTRO ? 0 : step === STEPS.CONTACT ? 100 : Math.round(((qIndex + 1) / QUESTIONS.length) * 100);
  const currentQ = QUESTIONS[qIndex];
  const selectedKey = answers.find((a) => a.questionId === currentQ?.id)?.optionKey;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <Image src="/buenas-noches-logotipo.png" alt="Buenas Noches" width={140} height={44} className={styles.logo} />
        </div>

        {/* Progress bar */}
        {step !== STEPS.INTRO && step !== STEPS.RESULT && (
          <div className={styles.progressWrap}>
            <div className={styles.progressBar} style={{ width: `${progress}%` }} />
          </div>
        )}

        <div className={styles.card} ref={cardRef}>
          {/* INTRO */}
          {step === STEPS.INTRO && (
            <div className={styles.intro}>
              <div className={styles.introEmoji}>🌙</div>
              <h1 className={styles.introTitle}>¿Por qué a tu hijo le cuesta tanto dormir?</h1>
              <p className={styles.introBadge}>Test gratuito · 2 minutos</p>
              <p className={styles.introSub}>Para niños de 3 a 8 años</p>
              <p className={styles.introDesc}>
                Descubre el perfil de sueño de tu hijo y qué está pasando realmente en su sistema nervioso a la hora de dormir.
              </p>
              <button className={styles.ctaBtn} onClick={() => { setStep(STEPS.QUIZ); setQIndex(0); scrollTop(); }}>
                Comenzar el test →
              </button>
            </div>
          )}

          {/* QUIZ */}
          {step === STEPS.QUIZ && currentQ && (
            <div className={styles.quizStep}>
              <p className={styles.questionCount}>Pregunta {qIndex + 1} de {QUESTIONS.length}</p>
              <h2 className={styles.question}>{currentQ.prompt}</h2>
              <div className={styles.options}>
                {currentQ.options.map((opt) => (
                  <button
                    key={opt.key}
                    className={`${styles.option} ${selectedKey === opt.key ? styles.optionSelected : ""}`}
                    onClick={() => handleAnswer(currentQ.id, opt.key)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button className={styles.backBtn} onClick={goBack}>← Atrás</button>
            </div>
          )}

          {/* CONTACT FORM */}
          {step === STEPS.CONTACT && (
            <form className={styles.contactForm} onSubmit={handleSubmit}>
              <h2 className={styles.contactTitle}>¡Ya casi terminamos!</h2>
              <p className={styles.contactSub}>Ingresa tus datos para ver el perfil de sueño de tu hijo.</p>

              <label className={styles.label}>Tu nombre</label>
              <input
                className={styles.input}
                type="text"
                placeholder="Tu nombre"
                required
                value={contact.parentName}
                onChange={(e) => setContact((c) => ({ ...c, parentName: e.target.value }))}
              />

              <label className={styles.label}>Tu email</label>
              <input
                className={styles.input}
                type="email"
                placeholder="tu@email.com"
                required
                value={contact.email}
                onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
              />

              <label className={styles.label}>Nombre de tu hijo/a</label>
              <input
                className={styles.input}
                type="text"
                placeholder="Nombre del niño/a"
                required
                value={contact.childName}
                onChange={(e) => setContact((c) => ({ ...c, childName: e.target.value }))}
              />

              <label className={styles.label}>Fecha de nacimiento</label>
              <input
                className={styles.input}
                type="date"
                required
                max={new Date().toISOString().split("T")[0]}
                value={contact.childBirthday}
                onChange={(e) => setContact((c) => ({ ...c, childBirthday: e.target.value }))}
              />

              <label className={styles.label}>Es un/a</label>
              <div className={styles.genderRow}>
                <button
                  type="button"
                  className={`${styles.genderBtn} ${contact.childGender === "boy" ? styles.genderActive : ""}`}
                  onClick={() => setContact((c) => ({ ...c, childGender: "boy" }))}
                >
                  Niño
                </button>
                <button
                  type="button"
                  className={`${styles.genderBtn} ${contact.childGender === "girl" ? styles.genderActive : ""}`}
                  onClick={() => setContact((c) => ({ ...c, childGender: "girl" }))}
                >
                  Niña
                </button>
              </div>

              {error && <p className={styles.error}>{error}</p>}

              <button type="submit" className={styles.ctaBtn} disabled={submitting}>
                {submitting ? "Calculando tu perfil..." : "Ver el perfil de sueño →"}
              </button>

              <button type="button" className={styles.backBtn} onClick={goBack}>← Atrás</button>
            </form>
          )}

          {/* RESULT */}
          {step === STEPS.RESULT && result && (
            <div className={styles.result}>
              <p className={styles.resultLabel}>El perfil de sueño de {contact.childName} es</p>
              <h2 className={styles.resultName}>{result.primaryName}</h2>
              <p className={styles.resultDesc}>{result.primaryDescription}</p>

              {result.secondaryName && (
                <div className={styles.secondaryBlock}>
                  <p className={styles.secondaryLabel}>También presenta rasgos de</p>
                  <p className={styles.secondaryName}>{result.secondaryName}</p>
                </div>
              )}

              <a
                href={getSalesUrl(result.primarySlug, result.email, result.parentName)}
                className={styles.ctaBtn}
              >
                Ver el plan para {result.primaryName} →
              </a>

              <p className={styles.resultHint}>
                Te enviamos un resumen a {result.email}
              </p>
            </div>
          )}
        </div>

        <p className={styles.footer}>
          © QuiroKids · Buenas Noches
        </p>
      </div>
    </div>
  );
}
