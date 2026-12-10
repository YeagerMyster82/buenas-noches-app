import { sendGhlLead } from "../../../lib/ghl-lead";

export async function POST(request) {
  const payload = await request.json();

  if (!payload.email || !payload.parentName) {
    return Response.json({ error: "Missing required lead fields" }, { status: 400 });
  }

  try {
    const result = await sendGhlLead({
      firstName: payload.parentName,
      email: payload.email,
      childName: payload.childName,
      childGender: payload.childGender,
      childAge: payload.childAge,
      primaryProfile: payload.primaryProfile || payload.sleepProfile || "",
      secondaryProfile: payload.secondaryProfile || "",
      source: payload.source || "buenas_noches_free_profile",
      keyword: payload.keyword || "",
    });

    return Response.json(result);
  } catch (err) {
    return Response.json({ error: err.message || "Lead webhook failed" }, { status: 502 });
  }
}
