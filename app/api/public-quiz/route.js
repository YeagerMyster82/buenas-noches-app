import { getQuestions, getProfileMap, scoreAnswers } from "../../../lib/quiz";
import { saveQuizResult } from "../../../lib/member-data";
import { sendGhlLead } from "../../../lib/ghl-lead";
import { getSupabaseServerClient } from "../../../lib/supabase-server";
import { calculateAgeFromBirthday } from "../../../lib/routine";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const PROFILE_SLUGS = {
  EL_INAGOTABLE: "incansable",
  EL_DESVELADO: "vigilante-nocturno",
  EL_NEGOCIADOR: "negociador",
  EL_BERRINCHE: "volcan-emocional",
  EL_SONAMBULO: "explorador-nocturno",
};

function toSlug(profile) {
  if (!profile) return "";
  const upper = profile.toUpperCase().replace(/-/g, "_");
  return PROFILE_SLUGS[upper] || profile.toLowerCase();
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { parentName, email, childName, childBirthday, childGender, answers, keyword, utmSource } = body;

  // Validate
  if (!EMAIL_RE.test((email || "").trim())) {
    return Response.json({ error: "Email inválido" }, { status: 400 });
  }
  if (!parentName?.trim()) {
    return Response.json({ error: "Falta el nombre del padre/madre" }, { status: 400 });
  }
  if (!childName?.trim()) {
    return Response.json({ error: "Falta el nombre del niño" }, { status: 400 });
  }
  if (!DATE_RE.test(childBirthday || "")) {
    return Response.json({ error: "Fecha de nacimiento inválida (use YYYY-MM-DD)" }, { status: 400 });
  }
  if (!Array.isArray(answers) || answers.length !== 10) {
    return Response.json({ error: "Se esperan exactamente 10 respuestas" }, { status: 400 });
  }

  const questions = getQuestions("es");
  const validKeys = new Set();
  questions.forEach((q) => q.options.forEach((o) => validKeys.add(o.key)));
  for (const a of answers) {
    if (!a.questionId || !a.optionKey || !validKeys.has(a.optionKey)) {
      return Response.json({ error: `Respuesta inválida para pregunta ${a.questionId}` }, { status: 400 });
    }
  }

  const normalEmail = email.trim().toLowerCase();
  const normalChildName = childName.trim();

  // Score on the server — never trust a profile from the browser
  const scored = scoreAnswers(answers);
  const { primary, secondary } = scored;

  const profileContent = getProfileMap("es");
  const primaryName = profileContent[primary]?.name || primary;
  const primaryDescription = profileContent[primary]?.description || "";
  const secondaryName = secondary ? (profileContent[secondary]?.name || secondary) : null;
  const primarySlug = toSlug(primary);

  // De-dup: if same email already has a landing_quiz row for this child, update it
  const supabase = getSupabaseServerClient();
  const { data: existing } = await supabase
    .from("quiz_results")
    .select("id, child_id")
    .eq("parent_email", normalEmail)
    .filter("answers->source", "eq", "landing_quiz")
    .filter("answers->childName", "eq", normalChildName)
    .maybeSingle();

  const childAge = calculateAgeFromBirthday(childBirthday);

  const answersMetadata = {
    responses: answers,
    source: "landing_quiz",
    keyword: keyword || "",
    utm_source: utmSource || "",
  };

  try {
    if (existing?.id) {
      // Update existing row + child record
      await supabase
        .from("quiz_results")
        .update({
          answers: { ...answersMetadata, parentName, childName: normalChildName, childBirthday, childGender },
          primary_profile: primary,
          secondary_profile: secondary || null,
        })
        .eq("id", existing.id);

      if (existing.child_id) {
        await supabase
          .from("children")
          .update({ primary_profile: primary, secondary_profile: secondary || null, age_years: childAge })
          .eq("id", existing.child_id);
      }
    } else {
      await saveQuizResult({
        parentEmail: normalEmail,
        clientChildId: null,
        childName: normalChildName,
        childBirthday,
        childGender: childGender || "boy",
        parentName: parentName.trim(),
        isFreeProfile: true,
        answers: answersMetadata,
        primaryProfile: primary,
        secondaryProfile: secondary || null,
      });
    }
  } catch (err) {
    console.error("public-quiz: save error", err.message);
    return Response.json({ error: "No se pudo guardar el resultado" }, { status: 500 });
  }

  // Send lead async (don't block the response on failure)
  sendGhlLead({
    firstName: parentName.trim(),
    email: normalEmail,
    childName: normalChildName,
    childGender: childGender || "",
    childAge: String(childAge),
    primaryProfile: primary,
    secondaryProfile: secondary || null,
    source: "landing_quiz",
    keyword: keyword || "",
  }).catch((err) => console.error("public-quiz: lead error", err.message));

  return Response.json({
    ok: true,
    primary,
    secondary,
    primaryName,
    primaryDescription,
    secondaryName,
    primarySlug,
  });
}
