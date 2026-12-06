"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NEUROESENCIA, isLessonFree } from "../../../lib/courses";
import styles from "./biblioteca.module.css";

function LessonCard({ lesson, mod, hasAccess }) {
  const free = isLessonFree(lesson);
  const locked = !free && !hasAccess;

  return (
    <Link
      href={`/neuroesencia/${lesson.slug}`}
      className={`${styles.card} ${locked ? styles.cardLocked : ""}`}
    >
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
        {locked && (
          <span className={styles.lockLabel}>Premium</span>
        )}
      </div>
    </Link>
  );
}

export default function BibliotecaPage() {
  const router = useRouter();
  const [hasAccess, setHasAccess] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const email = sessionStorage.getItem("qk_email");
    if (!email) { router.replace("/login"); return; }
    fetch("/api/premium-access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
      .then(r => r.json())
      .then(data => { setHasAccess(data.neuroesencia || false); setChecked(true); })
      .catch(() => setChecked(true));
  }, [router]);

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <h1 className={styles.heading}>Biblioteca de videos</h1>
        {checked && !hasAccess && (
          <Link href="/checkout/neuroesencia" className={styles.upgradeBanner}>
            🔓 Accede a todos los videos →
          </Link>
        )}
      </div>

      {NEUROESENCIA.modules.map(mod => (
        <section key={mod.id} className={styles.section}>
          <h2 className={styles.moduleHeading}>{mod.title}</h2>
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
