"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadStorage } from "../../../lib/ruta-neuroesencia";
import { getExerciseById } from "../../../lib/plan-exercises";
import {
  getChildren,
  getExercisePlan,
  getTodayCompletions,
  markExerciseComplete,
  unmarkExerciseComplete,
  getStarReward,
  addStar,
} from "../../../lib/tracker-api";
import styles from "./rutina.module.css";

export default function RutinaPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [child, setChild] = useState(null);
  const [exercises, setExercises] = useState([]); // [{exercise, section_id}]
  const [completed, setCompleted] = useState(new Set()); // exerciseIds done today
  const [starReward, setStarReward] = useState(null);
  const [celebration, setCelebration] = useState(null); // null | "star" | "reward"
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const e = sessionStorage.getItem("qk_email");
    if (!e) { router.replace("/login"); return; }

    const saved = loadStorage();
    if (!saved?.childId) { router.replace("/neuroesencia/plan"); return; }
    const childId = saved.childId;

    Promise.all([
      getChildren(e).then(list => list.find(c => c.id === childId) || { id: childId, child_name: "Tu hijo" }),
      getExercisePlan(childId),
      getTodayCompletions(childId),
      getStarReward(childId),
    ]).then(([childData, plan, doneIds, reward]) => {
      setChild(childData);
      const exList = plan
        .map(p => ({ exercise: getExerciseById(p.exercise_id), section_id: p.section_id }))
        .filter(e => e.exercise !== null);
      setExercises(exList);
      setCompleted(new Set(doneIds));
      setStarReward(reward);
    }).catch(() => {}).finally(() => {
      setMounted(true);
      setLoading(false);
    });
  }, [router]);

  const childId = loadStorage()?.childId;

  async function toggleExercise(exerciseId) {
    if (!childId) return;
    const wasDone = completed.has(exerciseId);
    const nextCompleted = new Set(completed);

    if (wasDone) {
      nextCompleted.delete(exerciseId);
      setCompleted(nextCompleted);
      await unmarkExerciseComplete(childId, exerciseId).catch(() => {});
    } else {
      nextCompleted.add(exerciseId);
      setCompleted(nextCompleted);
      await markExerciseComplete(childId, exerciseId).catch(() => {});

      // Check if all done → earn star
      if (exercises.length > 0 && nextCompleted.size >= exercises.length) {
        const result = await addStar(childId).catch(() => null);
        if (result) {
          setStarReward(result);
          if (result.justEarned) {
            setCelebration("reward");
          } else {
            setCelebration("star");
          }
          setTimeout(() => setCelebration(null), 4000);
        }
      }
    }
  }

  const allDone = exercises.length > 0 && completed.size >= exercises.length;

  if (!mounted || loading) return null;

  if (exercises.length === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.inner}>
          <div className={styles.empty}>
            <p>No hay ejercicios asignados todavía.</p>
            <Link href="/neuroesencia/plan" className={styles.btnPrimary} style={{ marginTop: 16, display: "block", maxWidth: 240, margin: "16px auto 0" }}>
              Ir al plan →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.inner}>

        {/* Celebration banner */}
        {celebration === "reward" && (
          <div className={styles.rewardBanner}>
            <div className={styles.rewardEmoji}>🏆</div>
            <p className={styles.rewardTitle}>¡Premio ganado!</p>
            <p className={styles.rewardSub}>
              {child?.child_name} ganó: <strong>{starReward?.reward_name}</strong>
            </p>
          </div>
        )}

        {celebration === "star" && (
          <div className={styles.starBanner}>
            <div className={styles.starEmoji}>⭐</div>
            <p className={styles.starTitle}>¡Estrella ganada!</p>
            <p className={styles.starSub}>
              {starReward?.current_stars} de {starReward?.stars_needed} para el premio
            </p>
          </div>
        )}

        {/* Header */}
        <div className={styles.header}>
          <p className={styles.childName}>{child?.child_name}</p>
          <h1 className={styles.heading}>Rutina de hoy</h1>
          <p className={styles.sub}>
            {new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>

        {/* Star progress */}
        {starReward && (
          <div className={styles.starProgress}>
            <div className={styles.starDots}>
              {Array.from({ length: starReward.stars_needed }).map((_, i) => (
                <div
                  key={i}
                  className={`${styles.starDot} ${i < starReward.current_stars ? styles.starDotFilled : ""}`}
                >
                  {i < starReward.current_stars ? "⭐" : "☆"}
                </div>
              ))}
            </div>
            <p className={styles.starLabel}>
              {starReward.current_stars} de {starReward.stars_needed} estrellas para: <strong>{starReward.reward_name}</strong>
            </p>
          </div>
        )}

        {!starReward && (
          <Link href="/neuroesencia/ajustes-premio" className={styles.rewardSetup}>
            ⭐ Configurar premio y estrellas →
          </Link>
        )}

        {/* Exercise checklist */}
        <div className={styles.checklist}>
          {exercises.map(({ exercise, section_id }) => {
            const done = completed.has(exercise.id);
            return (
              <div
                key={exercise.id}
                className={`${styles.exerciseRow} ${done ? styles.exerciseRowDone : ""}`}
                onClick={() => toggleExercise(exercise.id)}
                role="checkbox"
                aria-checked={done}
                tabIndex={0}
                onKeyDown={e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleExercise(exercise.id); } }}
              >
                <div className={`${styles.checkCircle} ${done ? styles.checkCircleDone : ""}`}>
                  {done && (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 7l3.5 3.5L12 3"/>
                    </svg>
                  )}
                </div>
                <div className={styles.exerciseInfo}>
                  <p className={styles.exerciseTitle}>{exercise.title}</p>
                  <p className={styles.exerciseMeta}>{exercise.duration} · Nivel {exercise.level}</p>
                </div>
                {done && <span className={styles.doneLabel}>Listo</span>}
              </div>
            );
          })}
        </div>

        {/* All done CTA */}
        {allDone && !celebration && (
          <div className={styles.allDoneCard}>
            <p className={styles.allDoneTitle}>¡Rutina completada! 🎉</p>
            <p className={styles.allDoneSub}>Excelente trabajo hoy.</p>
          </div>
        )}

        <div className={styles.footer}>
          <Link href="/neuroesencia/plan" className={styles.btnOutline}>Ver plan de acción</Link>
          {!starReward && (
            <Link href="/neuroesencia/ajustes-premio" className={styles.btnOutline}>Configurar premio</Link>
          )}
        </div>
      </div>
    </div>
  );
}
