import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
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

function Person({ m, all }: { m: Member; all: Member[] }) {
  const children = m.gender === "male" ? all.filter((c) => c.father_id === m.id) : [];
  const deceased = m.is_deceased || !!m.death_date;
  return (
    <li className="relative pl-6 before:absolute before:left-0 before:top-5 before:h-px before:w-5 before:bg-border">
      <div
        className={`inline-flex flex-col rounded-md border bg-card px-4 py-2 shadow-sm ${
          m.gender === "male" ? "border-l-4 border-l-primary" : "border-l-4 border-l-accent"
        }`}
      >
        <span className="font-display text-lg font-semibold leading-tight">
          {m.full_name} {deceased && <span className="text-muted-foreground">†</span>}
        </span>
        {lifespan(m) && <span className="text-xs text-muted-foreground">{lifespan(m)}</span>}
      </div>
      {children.length > 0 && (
        <ul className="ml-4 mt-2 space-y-2 border-l border-border">
          {children.map((c) => (
            <Person key={c.id} m={c} all={all} />
          ))}
        </ul>
      )}
    </li>
  );
}

function Index() {
  const { data, isLoading } = useQuery(membersQuery);
  const all = data ?? [];
  const roots = all.filter((m) => !m.father_id);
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
          Generations traced through the male line. Sons carry the branches forward; daughters are
          honoured on their father's branch.
        </p>
        <div className="mt-6 flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-2"><i className="h-3 w-1 bg-primary" /> Male</span>
          <span className="flex items-center gap-2"><i className="h-3 w-1 bg-accent" /> Female</span>
          <span>† Deceased</span>
        </div>
        <section className="mt-10 overflow-x-auto">
          {isLoading ? (
            <p className="text-muted-foreground">Loading family…</p>
          ) : roots.length === 0 ? (
            <p className="text-muted-foreground">No members yet. Add them from the dashboard.</p>
          ) : (
            <ul className="space-y-3">
              {roots.map((r) => (
                <Person key={r.id} m={r} all={all} />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
