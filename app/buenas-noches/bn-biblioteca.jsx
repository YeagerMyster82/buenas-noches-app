"use client";

import Link from "next/link";
import { BUENAS_NOCHES_COURSE, isLessonFree } from "../../lib/courses";
import styles from "./bn-biblioteca.module.css";

function LessonCard({ lesson, mod, hasAccess }) {
  const free = isLessonFree(lesson);
  const locked = !free && !hasAccess;

  return (
    <div className={`${styles.card} ${locked ? styles.cardLocked : ""}`}>
      <div className={styles.thumb}>
        {locked ? (
          <span className={styles.lockOverlay}>🔒</span>
        ) : (
          <span className={styles.playIcon}>▶</span>
        )}
        {free && <span className={styles.freePill}>Gratis</span>}
      </div>
      <div className={styles.cardBody}>
        <span className={styles.modLabel}>{mod.title}</span>
        <p className={styles.lessonTitle}>{lesson.title}</p>
        {locked ? (
          <span className={styles.lockLabel}>Premium</span>
        ) : (
          <span className={styles.watchLabel}>Ver video</span>
        )}
      </div>
    </div>
  );
}

export default function BnBiblioteca({ hasAccess }) {
  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <h2 className={styles.heading}>Videos del curso</h2>
        {!hasAccess && (
          <Link href="/checkout/buenas-noches" className={styles.upgradeBanner}>
            🔓 Ver el programa completo →
          </Link>
        )}
      </div>

      {BUENAS_NOCHES_COURSE.modules.map(mod => (
        <section key={mod.id} className={styles.section}>
          <h3 className={styles.moduleHeading}>{mod.title}</h3>
          <div className={styles.grid}>
            {mod.lessons.map(lesson => (
              <LessonCard
                key={lesson.slug}
                lesson={lesson}
                mod={mod}
                hasAccess={hasAccess}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
