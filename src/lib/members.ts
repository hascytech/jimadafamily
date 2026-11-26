import { supabase } from "@/integrations/supabase/client";

export type Member = {
  id: string;
  full_name: string;
  nickname: string | null;
  gender: "male" | "female";
  father_id: string | null;
  birth_date: string | null;
  death_date: string | null;
  is_deceased: boolean;
};

export type AdminMember = Member & { notes: string | null };

export async function fetchMembers(): Promise<Member[]> {
  const { data, error } = await supabase.rpc("get_public_members");
  if (error) throw error;
  return (data ?? []) as Member[];
}

export async function fetchAdminMembers(): Promise<AdminMember[]> {
  const { data, error } = await supabase
    .from("members")
    .select("id, full_name, nickname, gender, father_id, birth_date, death_date, notes, is_deceased")
    .order("sort_order")
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as AdminMember[];
}

export const membersQuery = { queryKey: ["members"], queryFn: fetchMembers };
export const adminMembersQuery = { queryKey: ["admin-members"], queryFn: fetchAdminMembers };

export function lifespan(m: Member) {
  const parts: string[] = [];
  if (m.birth_date) parts.push(`Born ${m.birth_date}`);
  if (m.death_date) parts.push(`Passed ${m.death_date}`);
  return parts.join(" · ");
}
