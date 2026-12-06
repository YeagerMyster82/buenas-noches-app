import { getSupabaseBrowserClient } from "./supabase-client";

// ── Children ─────────────────────────────────────────────────────────────────

export async function getChildren(email) {
  const sb = getSupabaseBrowserClient();
  const { data, error } = await sb
    .from("children")
    .select("id, child_name, age_years, created_at")
    .eq("parent_email", email.toLowerCase())
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createChild(email, name, ageYears) {
  const sb = getSupabaseBrowserClient();
  const { data, error } = await sb
    .from("children")
    .insert({ parent_email: email.toLowerCase(), child_name: name.trim(), age_years: ageYears || null })
    .select("id, child_name, age_years, created_at")
    .single();
  if (error) throw error;
  return data;
}

// ── Symptom ratings ───────────────────────────────────────────────────────────

export async function saveRatings(email, childId, ratings) {
  // ratings: [{ symptom_id, section_id, frequency, life_impact }]
  const sb = getSupabaseBrowserClient();
  const rows = ratings.map(r => ({
    parent_email: email.toLowerCase(),
    child_id: childId,
    symptom_id: r.symptom_id,
    section_id: r.section_id,
    course: "neuroesencia",
    frequency: r.frequency,
    life_impact: r.life_impact,
    notes: r.notes || null,
    rated_at: new Date().toISOString(),
  }));
  const { error } = await sb.from("symptom_ratings").insert(rows);
  if (error) throw error;
}

export async function getRatingsForChild(childId) {
  const sb = getSupabaseBrowserClient();
  const { data, error } = await sb
    .from("symptom_ratings")
    .select("id, symptom_id, section_id, frequency, life_impact, rated_at")
    .eq("child_id", childId)
    .eq("course", "neuroesencia")
    .order("rated_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export const FREQ_LABELS = ["", "Rara vez", "A veces", "Frecuente", "Casi siempre"];
export const IMPACT_LABELS = ["", "Poco", "Algo", "Bastante", "Mucho"];
export const FREQ_COLOR = ["", "#a8d5a2", "#f7c59f", "#f4a261", "#e63946"];
export const IMPACT_COLOR = ["", "#a8d5a2", "#f7c59f", "#f4a261", "#e63946"];

// ── Plan: exercise assignments ────────────────────────────────────────────────

export async function getExercisePlan(childId) {
  const sb = getSupabaseBrowserClient();
  const { data, error } = await sb
    .from("child_exercise_plans")
    .select("*")
    .eq("child_id", childId)
    .order("assigned_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function upsertExercisePlan(childId, sectionId, exerciseId) {
  const sb = getSupabaseBrowserClient();
  const { error } = await sb
    .from("child_exercise_plans")
    .upsert({ child_id: childId, section_id: sectionId, exercise_id: exerciseId, status: "active", updated_at: new Date().toISOString() }, { onConflict: "child_id,section_id" });
  if (error) throw error;
}

export async function saveExerciseRating(childId, exerciseId, { difficulty, liked, wantsDifferent }) {
  const sb = getSupabaseBrowserClient();
  const { error } = await sb.from("exercise_ratings").insert({
    child_id: childId,
    exercise_id: exerciseId,
    difficulty,
    liked,
    wants_different: wantsDifferent,
  });
  if (error) throw error;
}

export async function getLatestRatingForExercise(childId, exerciseId) {
  const sb = getSupabaseBrowserClient();
  const { data, error } = await sb
    .from("exercise_ratings")
    .select("*")
    .eq("child_id", childId)
    .eq("exercise_id", exerciseId)
    .order("rated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ── Reflex check results ──────────────────────────────────────────────────────

export async function saveReflexCheckResult(childId, sectionId, result) {
  const sb = getSupabaseBrowserClient();
  const { error } = await sb
    .from("reflex_check_results")
    .upsert({ child_id: childId, section_id: sectionId, result, checked_at: new Date().toISOString() }, { onConflict: "child_id,section_id" });
  if (error) throw error;
}

export async function getReflexCheckResults(childId) {
  const sb = getSupabaseBrowserClient();
  const { data, error } = await sb
    .from("reflex_check_results")
    .select("*")
    .eq("child_id", childId);
  if (error) throw error;
  return data || [];
}

// ── Daily completions ─────────────────────────────────────────────────────────

export async function getTodayCompletions(childId) {
  const sb = getSupabaseBrowserClient();
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await sb
    .from("daily_completions")
    .select("exercise_id")
    .eq("child_id", childId)
    .eq("completed_date", today);
  if (error) throw error;
  return (data || []).map(r => r.exercise_id);
}

export async function markExerciseComplete(childId, exerciseId) {
  const sb = getSupabaseBrowserClient();
  const today = new Date().toISOString().split("T")[0];
  const { error } = await sb
    .from("daily_completions")
    .upsert({ child_id: childId, exercise_id: exerciseId, completed_date: today }, { onConflict: "child_id,exercise_id,completed_date" });
  if (error) throw error;
}

export async function unmarkExerciseComplete(childId, exerciseId) {
  const sb = getSupabaseBrowserClient();
  const today = new Date().toISOString().split("T")[0];
  const { error } = await sb
    .from("daily_completions")
    .delete()
    .eq("child_id", childId)
    .eq("exercise_id", exerciseId)
    .eq("completed_date", today);
  if (error) throw error;
}

// ── Stars & rewards ───────────────────────────────────────────────────────────

export async function getStarReward(childId) {
  const sb = getSupabaseBrowserClient();
  const { data, error } = await sb
    .from("star_rewards")
    .select("*")
    .eq("child_id", childId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertStarReward(childId, { rewardName, starsNeeded }) {
  const sb = getSupabaseBrowserClient();
  const { error } = await sb
    .from("star_rewards")
    .upsert({ child_id: childId, reward_name: rewardName, stars_needed: starsNeeded, updated_at: new Date().toISOString() }, { onConflict: "child_id" });
  if (error) throw error;
}

export async function addStar(childId) {
  const sb = getSupabaseBrowserClient();
  const current = await getStarReward(childId);
  if (!current) return null;
  const newStars = current.current_stars + 1;
  const earned = newStars >= current.stars_needed;
  const { data, error } = await sb
    .from("star_rewards")
    .update({
      current_stars: earned ? 0 : newStars,
      total_earned: current.total_earned + (earned ? 1 : 0),
      updated_at: new Date().toISOString(),
    })
    .eq("child_id", childId)
    .select()
    .single();
  if (error) throw error;
  return { ...data, justEarned: earned };
}
