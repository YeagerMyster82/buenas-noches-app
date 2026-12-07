import { getPremiumAccessByEmail } from "../../../lib/purchases";

export async function POST(request) {
  const payload = await request.json();
  const email = payload.email?.trim().toLowerCase();

  if (!email) {
    return Response.json({ error: "Missing email" }, { status: 400 });
  }

  try {
    const result = await getPremiumAccessByEmail(email);
    return Response.json({ hasAccess: result.hasAccess });
  } catch {
    return Response.json({ hasAccess: false });
  }
}
