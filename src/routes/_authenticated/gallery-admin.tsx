import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { galleryQuery, type GalleryImage } from "@/lib/gallery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/gallery-admin")({
  head: () => ({
    meta: [
      { title: "Manage Gallery — JIMADA FAMILY" },
      { name: "description", content: "Upload, caption and arrange family photos." },
      { property: "og:title", content: "Manage Gallery — JIMADA FAMILY" },
      { property: "og:description", content: "Upload, caption and arrange family photos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GalleryAdmin,
});

function GalleryAdmin() {
  const qc = useQueryClient();
  const { data = [] } = useQuery(galleryQuery);
  const [items, setItems] = useState<GalleryImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => setItems(data), [data]);
  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: u }) => {
      if (!u.user) return setIsAdmin(false);
      const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin");
      setIsAdmin(!!r?.length);
    });
  }, []);

  const refresh = () => qc.invalidateQueries({ queryKey: ["gallery"] });

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    let order = items.length;
    for (const f of Array.from(files)) {
      if (!f.type.startsWith("image/")) continue;
      const path = `${crypto.randomUUID()}.${f.name.split(".").pop() || "jpg"}`;
      const { error } = await supabase.storage.from("gallery").upload(path, f, { contentType: f.type });
      if (error) { toast.error(`${f.name}: ${error.message}`); continue; }
      const { error: e2 } = await supabase.from("gallery_images").insert({ path, sort_order: order++ });
      if (e2) toast.error(e2.message);
    }
    setUploading(false);
    toast.success("Upload complete");
    refresh();
  }

  async function saveCaption(id: string, caption: string) {
    const { error } = await supabase.from("gallery_images").update({ caption: caption.trim() || null }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Caption saved"); refresh(); }
  }

  async function remove(img: GalleryImage) {
    if (!confirm("Delete this photo?")) return;
    await supabase.storage.from("gallery").remove([img.path]);
    const { error } = await supabase.from("gallery_images").delete().eq("id", img.id);
    if (error) toast.error(error.message); else refresh();
  }

  async function reorder(from: number, to: number) {
    if (from === to || to < 0 || to >= items.length) return;
    const next = [...items];
    const m = next.splice(from, 1)[0]!;
    next.splice(to, 0, m);
    setItems(next);
    const results = await Promise.all(next.map((it, i) => supabase.from("gallery_images").update({ sort_order: i }).eq("id", it.id)));
    if (results.some((r) => r.error)) toast.error("Could not save order");
    refresh();
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
          <Link to="/" className="font-display text-2xl font-bold tracking-[0.2em]">JIMADA</Link>
          <div className="flex items-center gap-3 text-sm">
            <Link to="/dashboard" className="text-muted-foreground hover:text-foreground">Members</Link>
            <Link to="/gallery" className="text-muted-foreground hover:text-foreground">View gallery</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-4xl font-bold">Manage Gallery</h1>
        {isAdmin === null ? null : !isAdmin ? (
          <p className="mt-4 text-muted-foreground">Only the administrator can manage the gallery.</p>
        ) : (
          <>
            <label className="mt-6 flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card p-6 text-center hover:bg-muted">
              <span className="font-medium">{uploading ? "Uploading…" : "Tap to upload photos"}</span>
              <span className="text-xs text-muted-foreground">You can pick several at once (max 10 MB each)</span>
              <input type="file" accept="image/*" multiple className="sr-only" disabled={uploading} onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
            </label>
            <p className="mt-6 text-sm text-muted-foreground">Drag ⋮⋮ or use the arrows to change the order.</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((img, i) => (
                <li key={img.id} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { if (drag !== null) reorder(drag, i); setDrag(null); }}
                  className={`rounded-xl border border-border bg-card p-3 ${drag === i ? "opacity-50" : ""}`}>
                  <div className="flex items-center justify-between gap-2 pb-2 text-sm">
                    <span className="cursor-grab select-none text-muted-foreground" aria-hidden>⋮⋮ #{i + 1}</span>
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" aria-label="Move earlier" disabled={i === 0} onClick={() => reorder(i, i - 1)}>↑</Button>
                      <Button size="sm" variant="outline" aria-label="Move later" disabled={i === items.length - 1} onClick={() => reorder(i, i + 1)}>↓</Button>
                      <Button size="sm" variant="destructive" onClick={() => remove(img)}>Delete</Button>
                    </div>
                  </div>
                  <img src={img.url} alt={img.caption ?? ""} className="aspect-video w-full rounded-md object-cover" />
                  <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); saveCaption(img.id, new FormData(e.currentTarget).get("c") as string); }}>
                    <Input name="c" defaultValue={img.caption ?? ""} placeholder="Add a caption" />
                    <Button type="submit" size="sm">Save</Button>
                  </form>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
