"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./lesson.module.css";

function VideoBlock({ lesson }) {
  // Free lesson — YouTube embed, no access check
  if (lesson.youtubeId) {
    return (
      <div className={styles.videoWrapper}>
        <iframe
          src={`https://www.youtube.com/embed/${lesson.youtubeId}`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className={styles.videoFrame}
          title={lesson.title}
        />
      </div>
    );
  }

  // Paid lesson — Bunny.net
  if (lesson.bunnyId) {
    const [libraryId, videoId] = lesson.bunnyId.split("/");
    return (
      <div className={styles.videoWrapper}>
        <iframe
          src={`https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?autoplay=false&responsive=true`}
          loading="lazy"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className={styles.videoFrame}
          title={lesson.title}
        />
      </div>
    );
  }

  // No video yet
  return (
    <div className={styles.videoPlaceholder}>
      <div className={styles.placeholderInner}>
        <span className={styles.placeholderIcon}>▶</span>
        <p className={styles.placeholderText}>Video próximamente</p>
        <p className={styles.placeholderSub}>Pronto disponible</p>
      </div>
    </div>
  );
}

export default function LessonViewer({ lesson, module: mod, prev, next }) {
  const router = useRouter();

  useEffect(() => {
    const email = sessionStorage.getItem("qk_email");
    if (!email) { router.replace("/login"); }
  }, [router]);

  return (
    <article className={styles.article}>
      {/* Module label */}
      <span className={styles.moduleTag}>{mod.title}</span>

      {/* Title */}
      <h1 className={styles.title}>{lesson.title}</h1>

      {/* Video */}
      <VideoBlock lesson={lesson} />

      {/* Navigation */}
      <nav className={styles.nav}>
        {prev ? (
          <Link href={`/neuroesencia/${prev.slug}`} className={styles.navBtn}>
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/neuroesencia/${next.slug}`} className={`${styles.navBtn} ${styles.navBtnNext}`}>
            {next.title} →
          </Link>
        ) : (
          <Link href="/dashboard" className={`${styles.navBtn} ${styles.navBtnNext}`}>
            Volver al inicio →
          </Link>
        )}
      </nav>
    </article>
  );
}
