import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { adminMembersQuery, lifespan, type AdminMember, type Member } from "@/lib/members";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — JIMADA FAMILY" },
      { name: "description", content: "Add and manage JIMADA family members." },
      { property: "og:title", content: "Dashboard — JIMADA FAMILY" },
      { property: "og:description", content: "Add and manage JIMADA family members." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

type DeathMode = "none" | "unknown" | "date" | "year";
const empty = { full_name: "", nickname: "", gender: "male" as "male" | "female", father_id: "", birth_date: "", death_mode: "none" as DeathMode, death_date: "", notes: "" };

function Dashboard() {
  const { user } = Route.useRouteContext();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data: members = [] } = useQuery(adminMembersQuery);
  const { data: isAdmin, isLoading: roleLoading } = useQuery({
    queryKey: ["isAdmin", user.id],
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin");
      return (data?.length ?? 0) > 0;
    },
  });
  const { data: numbers = {} } = useQuery({
    queryKey: ["memberNumbers", members.length],
    enabled: !!isAdmin,
    queryFn: async () => {
      const { data } = await supabase.from("member_numbers").select("member_id, number");
      return Object.fromEntries((data ?? []).map((r) => [r.member_id, r.number])) as Record<string, number>;
    },
  });
  const num = (id: string) => (numbers[id] ? `#${numbers[id]} ` : "");
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [fq, setFq] = useState("");
  const males = members.filter((m) => m.gender === "male" && m.id !== editId);

  function startEdit(m: AdminMember) {
    setEditId(m.id);
    const d = m.death_date ?? "";
    setForm({
      full_name: m.full_name, nickname: m.nickname ?? "", gender: m.gender, father_id: m.father_id ?? "", birth_date: m.birth_date ?? "",
      death_mode: !d ? (m.is_deceased ? "unknown" : "none") : /^\d{4}$/.test(d) ? "year" : "date", death_date: d, notes: m.notes ?? "",
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    let death: string | null = null;
    if (form.death_mode === "date") {
      if (!/^\d{2}-\d{2}-\d{4}$/.test(form.death_date)) { toast.error("Date of death must be dd-mm-yyyy"); return; }
      death = form.death_date;
    } else if (form.death_mode === "year") {
      if (!/^\d{4}$/.test(form.death_date)) { toast.error("Year of death must be yyyy"); return; }
      death = form.death_date;
    }
    const payload = {
      full_name: form.full_name.trim(), nickname: form.nickname.trim() || null, gender: form.gender, father_id: form.father_id || null,
      birth_date: form.birth_date || null, death_date: death, notes: form.notes || null, is_deceased: form.death_mode !== "none",
    };
    if (form.gender === "female" && editId && members.some((m) => m.father_id === editId))
      { toast.error("This member has descendants; only males can have downlines."); return; }
    const { error } = editId
      ? await supabase.from("members").update(payload).eq("id", editId)
      : await supabase.from("members").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(editId ? "Member updated" : "Member added");
    setForm(empty); setEditId(null);
    qc.invalidateQueries({ queryKey: ["admin-members"] }); qc.invalidateQueries({ queryKey: ["members"] }); qc.invalidateQueries({ queryKey: ["memberNumbers"] });
  }

  async function remove(id: string) {
    if (!confirm("Delete this member?")) return;
    const { error } = await supabase.from("members").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["admin-members"] }); qc.invalidateQueries({ queryKey: ["members"] }); qc.invalidateQueries({ queryKey: ["memberNumbers"] });
  }

  async function signOut() { await supabase.auth.signOut(); qc.clear(); nav({ to: "/" }); }

  const nameOf = (id: string | null) => members.find((m) => m.id === id)?.full_name;

  const [drag, setDrag] = useState<{ id: string; fid: string } | null>(null);
  const [q, setQ] = useState("");
  const [closed, setClosed] = useState<Set<string>>(new Set());
  useEffect(() => {
    try { setClosed(new Set(JSON.parse(localStorage.getItem("jimada-closed-families") ?? "[]"))); } catch { /* ignore */ }
  }, []);
  const toggleFamily = (k: string) => setClosed((s) => {
    const n = new Set(s);
    if (n.has(k)) n.delete(k); else n.add(k);
    localStorage.setItem("jimada-closed-families", JSON.stringify([...n]));
    return n;
  });
  const familyMap = new Map<string, Member[]>();
  for (const m of members) {
    const k = m.father_id ?? "";
    if (!familyMap.has(k)) familyMap.set(k, []);
    familyMap.get(k)!.push(m);
  }
  const families = [...familyMap.entries()].sort(([a], [b]) => (a === "" ? -1 : b === "" ? 1 : 0));

  async function drop(targetId: string, fid: string, group: Member[]) {
    if (!drag || drag.fid !== fid || drag.id === targetId) { setDrag(null); return; }
    const ids = group.map((g) => g.id).filter((id) => id !== drag.id);
    const from = group.findIndex((g) => g.id === drag.id);
    const to = group.findIndex((g) => g.id === targetId);
    ids.splice(ids.indexOf(targetId) + (from < to ? 1 : 0), 0, drag.id);
    setDrag(null);
    qc.setQueryData<AdminMember[]>(["admin-members"], (old) => {
      if (!old) return old;
      const others = old.filter((m) => (m.father_id ?? "") !== fid);
      return [...others, ...ids.map((id) => old.find((m) => m.id === id)!)];
    });
    const results = await Promise.all(ids.map((id, i) => supabase.from("members").update({ sort_order: i + 1 }).eq("id", id)));
    if (results.some((r) => r.error)) toast.error("Couldn't save the new order");
    qc.invalidateQueries({ queryKey: ["admin-members"] });
    qc.invalidateQueries({ queryKey: ["members"] });
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link to="/" className="font-display text-2xl font-bold tracking-[0.2em]">JIMADA</Link>
          <div className="flex items-center gap-3 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-foreground">View tree</Link>
            <Link to="/gallery-admin" className="text-muted-foreground hover:text-foreground">Manage gallery</Link>
            <Button variant="outline" size="sm" onClick={signOut}>Sign out</Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="font-display text-4xl font-bold">Dashboard</h1>
        {roleLoading ? null : !isAdmin ? (
          <p className="mt-4 text-muted-foreground">Your account doesn't have permission to edit the family tree.</p>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[380px_1fr]">
            <form onSubmit={save} className="space-y-4 rounded-lg border bg-card p-6 h-fit">
              <h2 className="font-display text-2xl font-semibold">{editId ? "Edit member" : "Add member"}</h2>
              <div className="space-y-2">
                <Label>Full name</Label>
                <Input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Nickname (optional)</Label>
                <Input value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value as "male" | "female" })}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Father</Label>
                {form.father_id ? (
                  <div className="flex items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <span className="truncate">{num(form.father_id)}{nameOf(form.father_id)}</span>
                    <button type="button" className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setForm({ ...form, father_id: "" })}>Change</button>
                  </div>
                ) : (
                  <div className="relative">
                    <Input type="search" value={fq} onChange={(e) => setFq(e.target.value)} placeholder="Type to search fathers… (empty = top of tree)" aria-label="Search father" />
                    {fq.trim() && (
                      <div className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-md border bg-card shadow-lg">
                        {(() => {
                          const t = fq.trim().toLowerCase();
                          const res = males.filter((m) => m.full_name.toLowerCase().includes(t) || (m.nickname ?? "").toLowerCase().includes(t)).slice(0, 30);
                          if (!res.length) return <p className="p-3 text-sm text-muted-foreground">No one found.</p>;
                          return res.map((m) => (
                            <button type="button" key={m.id} onClick={() => { setForm({ ...form, father_id: m.id }); setFq(""); }}
                              className="block w-full border-b px-3 py-2 text-left text-sm last:border-0 hover:bg-muted">
                              <span className="text-muted-foreground">{num(m.id)}</span>{m.full_name}
                              <span className="block text-xs text-muted-foreground">{m.father_id ? `Son of ${num(m.father_id)}${nameOf(m.father_id) ?? ""}` : "Top of tree"}</span>
                            </button>
                          ));
                        })()}
                      </div>
                    )}
                  </div>
                )}
                <p className="text-xs text-muted-foreground">Only male members can have children listed.</p>
              </div>
              <div className="space-y-2">
                <Label>Birth (optional)</Label>
                <Input placeholder="dd-mm-yyyy or yyyy" value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Death</Label>
                <div className="flex flex-wrap gap-2 text-sm">
                  {(["none", "unknown", "date", "year"] as DeathMode[]).map((m) => (
                    <button type="button" key={m} onClick={() => setForm({ ...form, death_mode: m, death_date: "" })}
                      className={`rounded-md border px-3 py-1 ${form.death_mode === m ? "bg-primary text-primary-foreground" : "bg-background"}`}>
                      {m === "none" ? "Living" : m === "unknown" ? "Deceased (date unknown)" : m === "date" ? "Full date" : "Year only"}
                    </button>
                  ))}
                </div>
                {(form.death_mode === "date" || form.death_mode === "year") && (
                  <Input placeholder={form.death_mode === "date" ? "dd-mm-yyyy" : "yyyy"} value={form.death_date}
                    onChange={(e) => setForm({ ...form, death_date: e.target.value })} />
                )}
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">{editId ? "Save changes" : "Add member"}</Button>
                {editId && <Button type="button" variant="outline" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</Button>}
              </div>
            </form>
            <div>
              <h2 className="font-display text-2xl font-semibold">Members ({members.length})</h2>
              <p className="mt-1 text-sm text-muted-foreground">Drag ⋮⋮ to reorder brothers and sisters within their family.</p>
              <div className="relative mt-4">
                <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members by name…" aria-label="Search members" />
                {q.trim() && (
                  <div className="absolute z-10 mt-1 max-h-[60vh] w-full overflow-y-auto rounded-lg border bg-card shadow-lg">
                    {(() => {
                      const t = q.trim().toLowerCase();
                      const res = members.filter((m) => m.full_name.toLowerCase().includes(t) || (m.nickname ?? "").toLowerCase().includes(t)).slice(0, 30);
                      if (!res.length) return <p className="p-3 text-sm text-muted-foreground">No one found.</p>;
                      return res.map((m) => (
                        <div key={m.id} className="flex items-center justify-between gap-3 border-b px-3 py-2 last:border-0">
                          <div className="min-w-0">
                            <p className="truncate font-medium"><span className="text-muted-foreground">{num(m.id)}</span>{m.full_name}{m.nickname && <em className="text-muted-foreground"> ({m.nickname})</em>}</p>
                            <p className="text-xs text-muted-foreground">
                              {m.father_id ? `${m.gender === "male" ? "Son" : "Daughter"} of ${num(m.father_id)}${nameOf(m.father_id) ?? ""}` : "Top of tree"}
                            </p>
                          </div>
                          <Button size="sm" variant="outline" onClick={() => { setQ(""); startEdit(m); }}>Edit</Button>
                        </div>
                      ));
                    })()}
                  </div>
                )}
              </div>
              {members.length === 0 && <p className="mt-4 rounded-lg border bg-card p-4 text-sm text-muted-foreground">No members yet.</p>}
              {families.map(([fid, group]) => (
                <div key={fid || "root"} className="mt-6">
                  <button type="button" onClick={() => toggleFamily(fid || "root")} aria-expanded={!closed.has(fid || "root")}
                    className="mb-2 flex w-full items-center gap-2 text-left text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
                    <span aria-hidden className="w-4 text-base font-bold text-primary">{closed.has(fid || "root") ? "+" : "−"}</span>
                    {fid ? `Children of ${num(fid)}${nameOf(fid) ?? ""}` : "Top of tree"}
                    <span className="normal-case tracking-normal">({group.length})</span>
                  </button>
                  {!closed.has(fid || "root") && <div className="divide-y divide-border rounded-lg border bg-card">
                    {group.map((m) => (
                      <div key={m.id}
                        draggable
                        onDragStart={() => setDrag({ id: m.id, fid })}
                        onDragOver={(e) => { if (drag && drag.fid === fid) e.preventDefault(); }}
                        onDrop={(e) => { e.preventDefault(); drop(m.id, fid, group); }}
                        onDragEnd={() => setDrag(null)}
                        className={`flex items-center justify-between gap-4 p-4 ${drag?.id === m.id ? "opacity-50" : ""} ${drag && drag.fid !== fid ? "opacity-60" : ""}`}>
                        <div className="flex items-center gap-3">
                          <span className="cursor-grab select-none text-muted-foreground" aria-label="Drag to reorder">⋮⋮</span>
                          <div>
                            <p className="font-medium"><span className="text-muted-foreground">{num(m.id)}</span>{m.full_name}{m.nickname && <em className="text-muted-foreground"> ({m.nickname})</em>} <span className="text-xs text-muted-foreground">({m.gender})</span></p>
                            {lifespan(m) && <p className="text-xs text-muted-foreground">{lifespan(m)}</p>}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => startEdit(m)}>Edit</Button>
                          <Button size="sm" variant="destructive" onClick={() => remove(m.id)}>Delete</Button>
                        </div>
                      </div>
                    ))}
                  </div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
