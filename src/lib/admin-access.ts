import { supabase } from "@/integrations/supabase/client";
import { isApprovedAdminEmail } from "@/lib/admin-access-policy";

export async function hasAdminAccess(user: {
  id: string;
  email?: string | null;
}): Promise<boolean> {
  if (!isApprovedAdminEmail(user.email)) return false;

  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();

  return !error && data !== null;
}