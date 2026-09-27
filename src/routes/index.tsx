import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { membersQuery, lifespan, type Member } from "@/lib/members";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "JIMADA FAMILY — Family Tree" },
      { name: "description", content: "Explore the generations of the JIMADA family." },
      { property: "og:title", content: "JIMADA FAMILY — Family Tree" },
      { property: "og:description", content: "Explore the generations of the JIMADA family." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Card({
  m,
  onClick,
  focus,
  small,
  count,
}: {
  m: Member;
  onClick?: () => void;
  focus?: boolean;
  small?: boolean;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`flex flex-col items-start rounded-md border bg-card text-left shadow-sm transition ${
        m.gender === "male" ? "border-l-4 border-l-primary" : "border-l-4 border-l-accent"
      } ${focus ? "px-6 py-4 ring-2 ring-primary" : small ? "px-3 py-1.5" : "px-4 py-2"} ${
        onClick ? "hover:-translate-y-0.5 hover:shadow-md cursor-pointer" : "cursor-default"
      }`}
    >
      <span
        className={`font-display font-semibold leading-tight ${
          focus ? "text-2xl" : small ? "text-sm" : "text-lg"
        }`}
      >
        {m.full_name}
      </span>
      {m.nickname && <span className="text-sm italic text-muted-foreground">{m.nickname}</span>}
      {lifespan(m) && <span className="text-xs text-muted-foreground">{lifespan(m)}</span>}
      {count !== undefined && count > 0 && (
        <span className="mt-1 text-xs text-muted-foreground">
          {count} {count === 1 ? "child" : "children"} →
        </span>
      )}
    </button>
  );
}

function Index() {
  const { data, isLoading } = useQuery(membersQuery);
  const all = data ?? [];
  const roots = all.filter((m) => !m.father_id);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [threeGen, setThreeGen] = useState(false);

  const byId = useMemo(() => new Map(all.map((m) => [m.id, m])), [all]);
  const kids = (m: Member) => (m.gender === "male" ? all.filter((c) => c.father_id === m.id) : []);

  const focus = (focusId && byId.get(focusId)) || roots[0];
  const ancestors: Member[] = [];
  if (focus) {
    let p = focus.father_id ? byId.get(focus.father_id) : undefined;
    while (p && ancestors.length < 50) {
      ancestors.unshift(p);
      p = p.father_id ? byId.get(p.father_id) : undefined;
    }
  }
  const father = ancestors[ancestors.length - 1];
  const siblings = father ? kids(father).filter((s) => s.id !== focus?.id) : [];
  const children = focus ? kids(focus) : [];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <span className="font-display text-2xl font-bold tracking-[0.2em]">JIMADA</span>
          <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
            Dashboard
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-14">
        <p className="text-xs uppercase tracking-[0.3em] text-accent-foreground/70">Our lineage</p>
        <h1 className="font-display text-5xl font-bold md:text-7xl">JIMADA FAMILY</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Tap a child to follow their branch. Sons carry the branches forward; daughters are
          honoured on their father's branch.
        </p>

        {isLoading ? (
          <p className="mt-10 text-muted-foreground">Loading family…</p>
        ) : !focus ? (
          <p className="mt-10 text-muted-foreground">No members yet. Add them from the dashboard.</p>
        ) : (
          <section className="mt-10 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <nav className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
                {ancestors.map((a) => (
                  <span key={a.id} className="flex items-center gap-1">
                    <button className="hover:text-foreground hover:underline" onClick={() => setFocusId(a.id)}>
                      {a.full_name}
                    </button>
                    <span>›</span>
                  </span>
                ))}
                <span className="font-medium text-foreground">{focus.full_name}</span>
              </nav>
              <div className="inline-flex rounded-md border border-border p-0.5 text-sm">
                <button
                  onClick={() => setThreeGen(false)}
                  className={`rounded px-3 py-1 ${!threeGen ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  Focus
                </button>
                <button
                  onClick={() => setThreeGen(true)}
                  className={`rounded px-3 py-1 ${threeGen ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  3 generations
                </button>
              </div>
            </div>

            {roots.length > 1 && ancestors.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {roots.filter((r) => r.id !== focus.id).map((r) => (
                  <Card key={r.id} m={r} small onClick={() => setFocusId(r.id)} />
                ))}
              </div>
            )}

            {threeGen && father && (
              <div className="flex flex-col items-center gap-2">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Father</p>
                <Card m={father} onClick={() => setFocusId(father.id)} />
                <div className="h-6 w-px bg-border" />
              </div>
            )}

            <div className="flex flex-col items-center gap-3">
              <div className="flex flex-wrap items-center justify-center gap-3">
                {threeGen &&
                  siblings.slice(0, Math.ceil(siblings.length / 2)).map((s) => (
                    <Card key={s.id} m={s} small onClick={() => setFocusId(s.id)} />
                  ))}
                <Card m={focus} focus />
                {threeGen &&
                  siblings.slice(Math.ceil(siblings.length / 2)).map((s) => (
                    <Card key={s.id} m={s} small onClick={() => setFocusId(s.id)} />
                  ))}
              </div>
            </div>

            {children.length > 0 ? (
              <div className="flex flex-col items-center gap-3">
                <div className="h-6 w-px bg-border" />
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Children</p>
                <div className="flex flex-wrap justify-center gap-3">
                  {children.map((c) => (
                    <Card key={c.id} m={c} count={kids(c).length} onClick={() => setFocusId(c.id)} />
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground">No children recorded.</p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
