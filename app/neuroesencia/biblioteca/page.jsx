"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NEUROESENCIA } from "../../../lib/courses";
import styles from "./biblioteca.module.css";

function LessonCard({ lesson, mod }) {
  return (
    <Link href={`/neuroesencia/${lesson.slug}`} className={styles.card}>
      <div className={styles.thumb}>
        <span className={styles.playIcon}>▶</span>
      </div>
      <div className={styles.cardBody}>
        <span className={styles.modLabel}>{mod.title}</span>
        <p className={styles.lessonTitle}>{lesson.title}</p>
      </div>
    </Link>
  );
}

export default function BibliotecaPage() {
  const router = useRouter();

  useEffect(() => {
    const email = sessionStorage.getItem("qk_email");
    if (!email) { router.replace("/login"); }
  }, [router]);

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <h1 className={styles.heading}>Biblioteca de videos</h1>
      </div>

      {NEUROESENCIA.modules.map(mod => (
        <section key={mod.id} className={styles.section}>
          <h2 className={styles.moduleHeading}>{mod.title}</h2>
          <div className={styles.grid}>
            {mod.lessons.map(lesson => (
              <LessonCard key={lesson.slug} lesson={lesson} mod={mod} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
