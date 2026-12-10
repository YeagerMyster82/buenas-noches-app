import { getSupabaseServerClient } from "./supabase-server";

/**
 * Extract and verify a Supabase Bearer token from the Authorization header.
 * Returns the authenticated user's email (lowercase) or "" if invalid/missing.
 */
export async function getAuthEmail(request) {
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return "";

  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user?.email) return "";
    return data.user.email.trim().toLowerCase();
  } catch {
    return "";
  }
}
