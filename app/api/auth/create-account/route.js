import { getSupabaseServerClient } from "../../../../lib/supabase-server";
import { getPremiumAccessByEmail } from "../../../../lib/purchases";

export async function POST(request) {
  const { email, password } = await request.json();
  const normalized = email?.trim().toLowerCase();

  if (!normalized || !password) {
    return Response.json({ error: "Missing email or password" }, { status: 400 });
  }
  if (password.length < 6) {
    return Response.json({ error: "La contraseña debe tener al menos 6 caracteres." }, { status: 400 });
  }

  // Verify purchase before creating account
  const access = await getPremiumAccessByEmail(normalized);
  if (!access.hasAccess) {
    return Response.json({ error: "No encontramos una compra para este correo." }, { status: 403 });
  }

  const supabase = getSupabaseServerClient();

  // Create user with email_confirm: true so no confirmation email is needed
  const { data, error } = await supabase.auth.admin.createUser({
    email: normalized,
    password,
    email_confirm: true,
  });

  if (error) {
    if (error.message?.includes("already been registered") || error.message?.includes("already exists")) {
      return Response.json({ error: "Ya existe una cuenta con este correo. Inicia sesión." }, { status: 409 });
    }
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true, userId: data.user.id });
}
