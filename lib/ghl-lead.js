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

/**
 * Send a lead to GoHighLevel (or fall back to Captivation Hub).
 * Fields: first_name, email, child_name, child_gender, child_age,
 *         sleep_profile, primary_profile, secondary_profile,
 *         profile_tag, secondary_profile_tag, source, keyword.
 */
export async function sendGhlLead({
  firstName,
  email,
  childName,
  childGender,
  childAge,
  primaryProfile,
  secondaryProfile,
  source,
  keyword,
}) {
  const primarySlug = toSlug(primaryProfile);
  const secondarySlug = toSlug(secondaryProfile);

  const body = {
    first_name: firstName || "",
    email: email || "",
    child_name: childName || "",
    child_gender: childGender || "",
    child_age: childAge || "",
    sleep_profile: primarySlug,
    primary_profile: primaryProfile || "",
    secondary_profile: secondaryProfile || "",
    profile_tag: primarySlug ? `bn-perfil-${primarySlug}` : "",
    secondary_profile_tag: secondarySlug ? `bn-perfil2-${secondarySlug}` : "",
    source: source || "buenas_noches",
    keyword: keyword || "",
  };

  const ghlUrl = process.env.GHL_LEAD_WEBHOOK_URL;
  const captivationUrl = process.env.CAPTIVATION_HUB_FREE_PROFILE_WEBHOOK_URL;

  const webhookUrl = ghlUrl || captivationUrl;
  if (!webhookUrl) return { ok: true, skipped: true };

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Lead webhook failed: ${res.status}`);
  }

  return { ok: true };
}
