"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STORAGE_KEY, computeResult, loadStorage } from "../../../lib/ruta-neuroesencia";
import { getExercisesForSection, getAlternateExercise } from "../../../lib/plan-exercises";
import {
  getChildren,
  getExercisePlan,
  upsertExercisePlan,
  saveExerciseRating,
  saveReflexCheckResult,
  getReflexCheckResults,
} from "../../../lib/tracker-api";
import styles from "./plan.module.css";

// ── Video slug map per section ────────────────────────────────────────────────
const SECTION_VIDEOS = {
  moro:     { check: "como-chequear-moro",              intro: "que-es-moro" },
  atnr:     { check: "como-chequear-atnr",              intro: "que-es-atnr" },
  stnr:     { check: "como-chequear-stnr",              intro: "que-es-stnr" },
  galant:   { check: "como-chequear-spinal-galant-perez", intro: "que-es-spinal-galant-perez" },
  perez:    { check: "como-chequear-spinal-galant-perez", intro: "que-es-spinal-galant-perez" },
  palmar:   { check: "como-chequear-palmar-babinski-rooting", intro: "que-es-palmar" },
  babinski: { check: "como-chequear-palmar-babinski-rooting", intro: "que-es-babinski-plantar" },
  busqueda: { check: "como-chequear-palmar-babinski-rooting", intro: "que-es-rooting" },
};

// ── Screen states ─────────────────────────────────────────────────────────────
// "overview"      → Plan de Acción overview (all steps)
// "reflex-check"  → Per-reflex: watch video + mark result
// "exercise"      → Assigned exercise card
// "rating"        → Rate the exercise

export default function PlanPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState(null);
  const [child, setChild] = useState(null);
  const [topSections, setTopSections] = useState([]); // [{sectionId, moduleLabel, heading, firstLessonSlug}]
  const [reflexResults, setReflexResults] = useState({}); // {sectionId: "positive"|"negative"|"not_sure"}
  const [plan, setPlan] = useState([]); // [{section_id, exercise_id, status}]

  const [screen, setScreen] = useState("overview");
  const [activeSection, setActiveSection] = useState(null); // sectionId being checked
  const [activeExercise, setActiveExercise] = useState(null); // exercise object

  // Rating state
  const [difficulty, setDifficulty] = useState(null); // 1=hard, 2=ok, 3=easy
  const [liked, setLiked] = useState(null);
  const [wantsDifferent, setWantsDifferent] = useState(null);
  const [savingRating, setSavingRating] = useState(false);

  useEffect(() => {
    const e = sessionStorage.getItem("qk_email");
    if (!e) { router.replace("/login"); return; }
    setEmail(e);

    const saved = loadStorage();
    if (!saved || !saved.childId) { router.replace("/neuroesencia/mi-ruta/checklist"); return; }

    // Get child info
    getChildren(e).then(list => {
      const c = list.find(ch => ch.id === saved.childId);
      setChild(c || { id: saved.childId, child_name: "Tu hijo" });
    }).catch(() => {});

    // Compute top 2 sections from quiz
    const sel = new Set(saved.selections || []);
    const skip = new Set(saved.skipped || []);
    const result = computeResult(sel, skip, saved.priority);
    const sections = [];
    if (result.first) sections.push(result.first);
    if (result.second) sections.push(result.second);
    setTopSections(sections);

    // Load existing reflex check results
    getReflexCheckResults(saved.childId).then(rows => {
      const map = {};
      rows.forEach(r => { map[r.section_id] = r.result; });
      setReflexResults(map);
    }).catch(() => {});

    // Load exercise plan
    getExercisePlan(saved.childId).then(setPlan).catch(() => {});

    setMounted(true);
  }, [router]);

  const childId = loadStorage()?.childId;

  // ── Helpers ───────────────────────────────────────────────────────────────

  async function handleReflexResult(sectionId, result) {
    const updated = { ...reflexResults, [sectionId]: result };
    setReflexResults(updated);
    if (childId) await saveReflexCheckResult(childId, sectionId, result).catch(() => {});

    if (result === "positive" || result === "not_sure") {
      // Assign first exercise for this section
      const exercises = getExercisesForSection(sectionId);
      if (exercises.length > 0 && childId) {
        await upsertExercisePlan(childId, sectionId, exercises[0].id).catch(() => {});
        setPlan(prev => {
          const without = prev.filter(p => p.section_id !== sectionId);
          return [...without, { child_id: childId, section_id: sectionId, exercise_id: exercises[0].id, status: "active" }];
        });
        setActiveExercise(exercises[0]);
        setActiveSection(sectionId);
        setScreen("exercise");
      } else {
        setScreen("overview");
      }
    } else {
      // Negative result — no exercise needed
      setScreen("overview");
    }
  }

  async function handleSaveRating() {
    if (!childId || !activeExercise || difficulty === null) return;
    setSavingRating(true);
    try {
      await saveExerciseRating(childId, activeExercise.id, { difficulty, liked, wantsDifferent });

      if (wantsDifferent) {
        // Suggest alternate exercise
        const alt = getAlternateExercise(activeExercise.id);
        if (alt) {
          await upsertExercisePlan(childId, activeSection, alt.id).catch(() => {});
          setPlan(prev => {
            const without = prev.filter(p => p.section_id !== activeSection);
            return [...without, { child_id: childId, section_id: activeSection, exercise_id: alt.id, status: "active" }];
          });
          setActiveExercise(alt);
          setDifficulty(null); setLiked(null); setWantsDifferent(null);
          setScreen("exercise");
        } else {
          setScreen("overview");
        }
      } else {
        setScreen("overview");
      }
    } finally {
      setSavingRating(false);
    }
  }

  // ── Render: loading ───────────────────────────────────────────────────────

  if (!mounted) return null;

  // ── Render: exercise screen ───────────────────────────────────────────────

  if (screen === "exercise" && activeExercise) {
    return (
      <div className={styles.page}>
        <div className={styles.inner}>
          <div className={styles.header}>
            <p className={styles.childName}>{child?.child_name}</p>
            <h1 className={styles.heading}>Ejercicio asignado</h1>
          </div>

          <div className={styles.exerciseCard}>
            <p className={styles.exerciseTitle}>{activeExercise.title}</p>
            <p className={styles.exerciseDesc}>{activeExercise.description}</p>
            <div className={styles.exerciseMeta}>
              <span className={styles.exerciseTag}>⏱ {activeExercise.duration}</span>
              <span className={styles.exerciseTag}>Nivel {activeExercise.level}</span>
            </div>
          </div>

          <div className={styles.ctaBar}>
            <button className={styles.btnPrimary} onClick={() => setScreen("rating")}>
              Lo hice — calificar
            </button>
            <button className={styles.btnSecondary} onClick={() => setScreen("overview")}>
              Lo haré después
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Render: rating screen ─────────────────────────────────────────────────

  if (screen === "rating" && activeExercise) {
    return (
      <div className={styles.page}>
        <div className={styles.inner}>
          <div className={styles.header}>
            <p className={styles.childName}>{child?.child_name}</p>
            <h1 className={styles.heading}>¿Cómo fue?</h1>
            <p className={styles.sub}>{activeExercise.title}</p>
          </div>

          <div className={styles.ratingSection}>
            <div className={styles.ratingRow}>
              <p className={styles.ratingLabel}>¿Qué tan difícil fue para tu hijo?</p>
              <div className={styles.ratingBtns}>
                <button className={`${styles.ratingBtn} ${difficulty === 1 ? styles.ratingBtnActive : ""}`} onClick={() => setDifficulty(1)}>Muy difícil</button>
                <button className={`${styles.ratingBtn} ${difficulty === 2 ? styles.ratingBtnActive : ""}`} onClick={() => setDifficulty(2)}>Estuvo bien</button>
                <button className={`${styles.ratingBtn} ${difficulty === 3 ? styles.ratingBtnActive : ""}`} onClick={() => setDifficulty(3)}>Muy fácil</button>
              </div>
            </div>

            <div className={styles.ratingRow}>
              <p className={styles.ratingLabel}>¿Le gustó el ejercicio?</p>
              <div className={styles.ratingBtns}>
                <button className={`${styles.ratingBtn} ${liked === true ? styles.ratingBtnActive : ""}`} onClick={() => { setLiked(true); setWantsDifferent(false); }}>Sí le gustó</button>
                <button className={`${styles.ratingBtn} ${liked === false ? styles.ratingBtnActive : ""}`} onClick={() => setLiked(false)}>No mucho</button>
              </div>
            </div>

            {liked === false && (
              <div className={styles.ratingRow}>
                <p className={styles.ratingLabel}>¿Quieres probar un ejercicio diferente?</p>
                <div className={styles.ratingBtns}>
                  <button className={`${styles.ratingBtn} ${wantsDifferent === true ? styles.ratingBtnActive : ""}`} onClick={() => setWantsDifferent(true)}>Sí, otro</button>
                  <button className={`${styles.ratingBtn} ${wantsDifferent === false ? styles.ratingBtnActive : ""}`} onClick={() => setWantsDifferent(false)}>Seguimos con este</button>
                </div>
              </div>
            )}
          </div>

          <div className={styles.ctaBar}>
            <button
              className={styles.btnPrimary}
              onClick={handleSaveRating}
              disabled={difficulty === null || savingRating}
            >
              {savingRating ? "Guardando…" : wantsDifferent ? "Buscar otro ejercicio" : "Guardar y continuar"}
            </button>
            <button className={styles.btnSecondary} onClick={() => setScreen("exercise")}>← Atrás</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Render: reflex-check screen ───────────────────────────────────────────

  if (screen === "reflex-check" && activeSection) {
    const sec = topSections.find(s => s.sectionId === activeSection);
    const videos = SECTION_VIDEOS[activeSection] || {};
    const currentResult = reflexResults[activeSection];

    return (
      <div className={styles.page}>
        <div className={styles.inner}>
          <div className={styles.header}>
            <p className={styles.childName}>{child?.child_name}</p>
            <h1 className={styles.heading}>Chequear reflejo {sec?.moduleLabel}</h1>
            <p className={styles.sub}>Sigue los pasos para verificar si el reflejo está activo.</p>
          </div>

          <div className={styles.reflexCard}>
            <div className={styles.reflexBody}>
              {/* Step 1: Intro video */}
              <Link href={`/neuroesencia/${videos.intro || sec?.firstLessonSlug}`} className={styles.checkStep}>
                <div className={styles.checkStepIcon}>
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="10" cy="10" r="7"/>
                    <polygon points="8.5,7.5 8.5,12.5 13,10" fill="currentColor" stroke="none"/>
                  </svg>
                </div>
                <div className={styles.checkStepText}>
                  <p className={styles.checkStepTitle}>1. Ver el video introductorio</p>
                  <p className={styles.checkStepSub}>¿Qué es el reflejo {sec?.moduleLabel}?</p>
                </div>
                <span className={styles.stepArrow}>›</span>
              </Link>

              {/* Step 2: How-to-check video */}
              <Link href={`/neuroesencia/${videos.check || sec?.firstLessonSlug}`} className={styles.checkStep}>
                <div className={styles.checkStepIcon}>
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="10" cy="10" r="7"/>
                    <polygon points="8.5,7.5 8.5,12.5 13,10" fill="currentColor" stroke="none"/>
                  </svg>
                </div>
                <div className={styles.checkStepText}>
                  <p className={styles.checkStepTitle}>2. Ver cómo chequear</p>
                  <p className={styles.checkStepSub}>Cómo verificar el reflejo en casa</p>
                </div>
                <span className={styles.stepArrow}>›</span>
              </Link>

              {/* Step 3: Result */}
              <div className={styles.checkStep} style={{ cursor: "default" }}>
                <div className={styles.checkStepIcon}>
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 10l4 4 8-8"/>
                  </svg>
                </div>
                <div className={styles.checkStepText}>
                  <p className={styles.checkStepTitle}>3. ¿Cuál fue el resultado?</p>
                  <div className={styles.resultButtons}>
                    <button
                      className={`${styles.resultBtn} ${styles.resultBtnPositive} ${currentResult === "positive" ? styles.resultBtnActive : ""}`}
                      onClick={() => handleReflexResult(activeSection, "positive")}
                    >Positivo (activo)</button>
                    <button
                      className={`${styles.resultBtn} ${styles.resultBtnNegative} ${currentResult === "negative" ? styles.resultBtnActive : ""}`}
                      onClick={() => handleReflexResult(activeSection, "negative")}
                    >Negativo</button>
                    <button
                      className={`${styles.resultBtn} ${currentResult === "not_sure" ? styles.resultBtnActive : ""}`}
                      onClick={() => handleReflexResult(activeSection, "not_sure")}
                    >No estoy segura</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button className={styles.btnSecondary} style={{ marginTop: 16 }} onClick={() => setScreen("overview")}>← Volver al plan</button>
        </div>
      </div>
    );
  }

  // ── Render: overview ──────────────────────────────────────────────────────

  const allChecked = topSections.every(s => reflexResults[s.sectionId]);
  const hasAnyExercise = plan.length > 0;

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <p className={styles.childName}>{child?.child_name}</p>
          <h1 className={styles.heading}>Plan de Acción</h1>
          <p className={styles.sub}>Sigue estos pasos para comenzar con los ejercicios de integración.</p>
        </div>

        {/* Step 1: Intro course */}
        <div className={styles.steps}>
          <Link href="/neuroesencia/biblioteca" className={styles.stepCard}>
            <div className={`${styles.stepNumber}`}>1</div>
            <div className={styles.stepContent}>
              <p className={styles.stepTitle}>Ver los videos introductorios</p>
              <p className={styles.stepSub}>Entiende qué son los reflejos primitivos y cómo funciona el curso</p>
            </div>
            <span className={styles.stepArrow}>›</span>
          </Link>
        </div>

        {/* Step 2+: One per top section */}
        {topSections.map((sec, i) => {
          const result = reflexResults[sec.sectionId];
          const sectionPlan = plan.find(p => p.section_id === sec.sectionId);
          const exercises = getExercisesForSection(sec.sectionId);
          const assignedEx = exercises.find(e => e.id === sectionPlan?.exercise_id);

          return (
            <div key={sec.sectionId} className={styles.reflexSection}>
              <p className={styles.reflexLabel}>{i === 0 ? "Reflejo prioritario" : "Segundo reflejo"}</p>
              <div className={styles.reflexCard}>
                <div className={styles.reflexCardHeader}>
                  <span className={styles.reflexBadge}>{sec.moduleLabel}</span>
                  <p className={styles.reflexTitle}>{sec.heading}</p>
                </div>
                <div className={styles.reflexBody}>
                  {/* Check reflex */}
                  <div
                    className={styles.checkStep}
                    onClick={() => { setActiveSection(sec.sectionId); setScreen("reflex-check"); }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { setActiveSection(sec.sectionId); setScreen("reflex-check"); } }}
                  >
                    <div className={styles.checkStepIcon}>
                      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="10" cy="10" r="7"/>
                        <polygon points="8.5,7.5 8.5,12.5 13,10" fill="currentColor" stroke="none"/>
                      </svg>
                    </div>
                    <div className={styles.checkStepText}>
                      <p className={styles.checkStepTitle}>Ver videos y chequear reflejo</p>
                      <p className={styles.checkStepSub}>
                        {result === "positive" ? "✓ Resultado: positivo — ejercicios asignados" :
                         result === "negative" ? "✓ Resultado: negativo" :
                         result === "not_sure" ? "✓ Resultado: no estoy segura — ejercicios asignados" :
                         "Pendiente"}
                      </p>
                    </div>
                    <span className={result ? "✓" : styles.stepArrow}>{result ? "✓" : "›"}</span>
                  </div>

                  {/* Exercise assigned */}
                  {assignedEx && (
                    <div
                      className={styles.checkStep}
                      onClick={() => { setActiveExercise(assignedEx); setActiveSection(sec.sectionId); setScreen("exercise"); }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { setActiveExercise(assignedEx); setActiveSection(sec.sectionId); setScreen("exercise"); } }}
                    >
                      <div className={styles.checkStepIcon}>
                        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="14" height="12" rx="2"/>
                          <path d="M7 8h6M7 11h4"/>
                        </svg>
                      </div>
                      <div className={styles.checkStepText}>
                        <p className={styles.checkStepTitle}>Ejercicio: {assignedEx.title}</p>
                        <p className={styles.checkStepSub}>{assignedEx.duration} · Nivel {assignedEx.level}</p>
                      </div>
                      <span className={styles.stepArrow}>›</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Go to routine */}
        {hasAnyExercise && (
          <Link href="/neuroesencia/rutina" className={styles.btnPrimary} style={{ marginTop: 8 }}>
            Ir a la rutina diaria →
          </Link>
        )}

        <button className={styles.btnSecondary} onClick={() => router.push("/neuroesencia/nino")}>
          Volver al perfil
        </button>
      </div>
    </div>
  );
}
