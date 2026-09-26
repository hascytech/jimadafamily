import { supabase } from "@/integrations/supabase/client";

export type Member = {
  id: string;
  full_name: string;
  gender: "male" | "female";
  father_id: string | null;
  birth_date: string | null;
  death_date: string | null;
  notes: string | null;
  is_deceased: boolean;
};

export async function fetchMembers(): Promise<Member[]> {
  const { data, error } = await supabase
    .from("members")
    .select("id, full_name, gender, father_id, birth_date, death_date, notes, is_deceased")
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as Member[];
}

export const membersQuery = { queryKey: ["members"], queryFn: fetchMembers };

export function lifespan(m: Member) {
  const b = m.birth_date || "";
  const d = m.death_date || "";
  if (!b && !d) return "";
  if (d || m.is_deceased) return `${b || "?"} – ${d || "?"}`;
  return `b. ${b}`;
}
