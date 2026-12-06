"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loadStorage } from "../../../lib/ruta-neuroesencia";
import { getStarReward, upsertStarReward } from "../../../lib/tracker-api";
import styles from "./ajustes-premio.module.css";

export default function AjustesPremioPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [rewardName, setRewardName] = useState("");
  const [starsNeeded, setStarsNeeded] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [childId, setChildId] = useState(null);

  useEffect(() => {
    const e = sessionStorage.getItem("qk_email");
    if (!e) { router.replace("/login"); return; }
    const storage = loadStorage();
    if (!storage?.childId) { router.replace("/neuroesencia/plan"); return; }
    const id = storage.childId;
    setChildId(id);
    getStarReward(id).then(reward => {
      if (reward) {
        setRewardName(reward.reward_name || "");
        setStarsNeeded(reward.stars_needed || 1);
      }
    }).catch(() => {}).finally(() => setMounted(true));
  }, [router]);

  async function handleSave(e) {
    e.preventDefault();
    if (!childId || !rewardName.trim()) return;
    setSaving(true);
    try {
      await upsertStarReward(childId, { rewardName: rewardName.trim(), starsNeeded });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {}
    setSaving(false);
  }

  if (!mounted) return null;

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <Link href="/neuroesencia/rutina" className={styles.back}>← Volver</Link>
          <h1 className={styles.heading}>Configurar premio</h1>
          <p className={styles.sub}>Elige cuántas estrellas necesita tu hijo para ganar su premio.</p>
        </div>

        <form onSubmit={handleSave} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="rewardName">¿Cuál es el premio?</label>
            <input
              id="rewardName"
              className={styles.input}
              type="text"
              value={rewardName}
              onChange={e => setRewardName(e.target.value)}
              placeholder="Ej: Ver una película, helado, juego especial…"
              maxLength={80}
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>¿Cuántas estrellas necesita?</label>
            <p className={styles.fieldHint}>Empieza con 1 para facilitar el éxito, y aumenta cuando sea más fácil.</p>
            <div className={styles.starPicker}>
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  className={`${styles.starBtn} ${starsNeeded === n ? styles.starBtnActive : ""}`}
                  onClick={() => setStarsNeeded(n)}
                  aria-label={`${n} estrella${n > 1 ? "s" : ""}`}
                >
                  <span className={styles.starIcon}>{n <= starsNeeded ? "⭐" : "☆"}</span>
                  <span className={styles.starNum}>{n}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.preview}>
            <p className={styles.previewLabel}>Vista previa</p>
            <div className={styles.previewCard}>
              <div className={styles.previewStars}>
                {Array.from({ length: starsNeeded }).map((_, i) => (
                  <span key={i} style={{ fontSize: 20 }}>⭐</span>
                ))}
              </div>
              <p className={styles.previewText}>
                {rewardName.trim() || "Tu premio aquí"}
              </p>
            </div>
          </div>

          <button
            type="submit"
            className={styles.btnPrimary}
            disabled={saving || !rewardName.trim()}
          >
            {saved ? "¡Guardado! ✓" : saving ? "Guardando…" : "Guardar premio"}
          </button>
        </form>
      </div>
    </div>
  );
}
