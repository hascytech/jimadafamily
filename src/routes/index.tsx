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

type Mode = "focus" | "full";

function Card({
  m,
  onFocus,
  focus,
  small,
  count,
  expanded,
  onToggle,
}: {
  m: Member;
  onFocus?: () => void;
  focus?: boolean;
  small?: boolean;
  count?: number;
  expanded?: boolean;
  onToggle?: (() => void) | undefined;
}) {
  return (
    <div
      className={`inline-flex items-stretch rounded-md border bg-card shadow-sm ${
        m.gender === "male" ? "border-l-4 border-l-primary" : "border-l-4 border-l-accent"
      } ${focus ? "ring-2 ring-primary" : ""}`}
    >
      {onToggle && count !== undefined && count > 0 && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={expanded ? "Collapse branch" : "Expand branch"}
          className="flex w-8 items-center justify-center border-r border-border text-lg font-bold text-primary hover:bg-muted"
        >
          {expanded ? "−" : "+"}
        </button>
      )}
      <div className={`flex flex-col items-start text-left ${focus ? "px-6 py-4" : small ? "px-3 py-1.5" : "px-4 py-2"}`}>
        <span className={`font-display font-semibold leading-tight ${focus ? "text-2xl" : small ? "text-sm" : "text-lg"}`}>
          {m.full_name}
        </span>
        {m.nickname && <span className="text-sm italic text-muted-foreground">{m.nickname}</span>}
        {lifespan(m) && <span className="text-xs text-muted-foreground">{lifespan(m)}</span>}
        <div className="mt-1 flex items-center gap-3 text-xs">
          {count !== undefined && count > 0 && (
            <span className="text-muted-foreground">
              {count} {count === 1 ? "child" : "children"}
            </span>
          )}
          {onFocus && !focus && (
            <button type="button" onClick={onFocus} className="font-medium text-primary hover:underline">
              ◎ Focus
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Branch({
  m,
  kids,
  expanded,
  toggle,
  setFocus,
  forceOpen,
  depth = 0,
}: {
  m: Member;
  kids: (m: Member) => Member[];
  expanded: Set<string>;
  toggle: (id: string) => void;
  setFocus: (id: string) => void;
  forceOpen?: boolean | undefined;
  depth?: number;
}) {
  const children = kids(m);
  const auto = depth > 1;
  const open = forceOpen || (auto ? !expanded.has(m.id) : expanded.has(m.id));
  return (
    <li className="relative pl-6 before:absolute before:left-0 before:top-6 before:h-px before:w-5 before:bg-border">
      <Card
        m={m}
        count={children.length}
        expanded={open}
        onToggle={forceOpen ? undefined : () => toggle(m.id)}
        onFocus={() => setFocus(m.id)}
      />
      {open && children.length > 0 && (
        <ul className="ml-4 mt-2 space-y-2 border-l border-border">
          {children.map((c) => (
            <Branch key={c.id} m={c} kids={kids} expanded={expanded} toggle={toggle} setFocus={setFocus} forceOpen={forceOpen} depth={depth - 1} />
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
  const [focusId, setFocusId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("focus");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [gens, setGens] = useState(3);
  const showFather = gens >= 3;
  const descDepth = gens - (showFather ? 2 : 1);

  const byId = useMemo(() => new Map(all.map((m) => [m.id, m])), [all]);
  const term = q.trim().toLowerCase();
  const results = term
    ? all.filter((m) => m.full_name.toLowerCase().includes(term) || (m.nickname ?? "").toLowerCase().includes(term)).slice(0, 20)
    : [];
  const kids = (m: Member) => (m.gender === "male" ? all.filter((c) => c.father_id === m.id) : []);
  const toggle = (id: string) =>
    setExpanded((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const setFocus = (id: string) => {
    setFocusId(id);
    setExpanded(new Set());
    if (mode === "full") setMode("focus");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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

  const modes: [Mode, string][] = [
    ["focus", "Explore"],
    ["full", "Full tree"],
  ];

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
          Use + and − to open branches, or ◎ Focus to centre on a person. Sons carry the branches
          forward; daughters are honoured on their father's branch.
        </p>

        {isLoading ? (
          <p className="mt-10 text-muted-foreground">Loading family…</p>
        ) : !focus ? (
          <p className="mt-10 text-muted-foreground">No members yet. Add them from the dashboard.</p>
        ) : (
          <section className="mt-10 space-y-8">
            <div className="relative">
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search family members by name…"
                aria-label="Search family members"
                className="w-full rounded-lg border border-input bg-card px-4 py-3 text-base shadow-sm outline-none focus:ring-2 focus:ring-primary"
              />
              {q.trim() && (
                <div className="absolute z-10 mt-1 max-h-80 w-full overflow-y-auto rounded-lg border border-border bg-card shadow-lg">
                  {results.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground">No one found.</p>
                  ) : (
                    results.map((r) => {
                      const f = r.father_id ? byId.get(r.father_id) : undefined;
                      return (
                        <div key={r.id} className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-0">
                          <div>
                            <p className="font-medium">{r.full_name}</p>
                            {r.nickname && <p className="text-sm italic text-muted-foreground">{r.nickname}</p>}
                            <p className="text-xs text-muted-foreground">
                              {f ? `Child of ${f.full_name}` : "Top of tree"}
                              {lifespan(r) && ` · ${lifespan(r)}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => { setQ(""); setFocus(r.id); }}
                            className="shrink-0 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
                          >
                            Explore family
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {mode !== "full" ? (
                <nav aria-label="Ancestors" className="flex flex-wrap items-center gap-1 rounded-md bg-muted px-3 py-1.5 text-sm text-muted-foreground">
                  <span className="mr-1 text-xs uppercase tracking-widest">Lineage</span>
                  {ancestors.length > 3 && (
                    <span className="flex items-center gap-1">
                      <button className="hover:text-foreground" title="Show earlier ancestors" onClick={() => setFocus(ancestors[0]!.id)}>
                        {ancestors[0]!.full_name}
                      </button>
                      <span>› … ›</span>
                    </span>
                  )}
                  {ancestors.slice(-3).map((a) => (
                    <span key={a.id} className="flex items-center gap-1">
                      <button className="hover:text-foreground hover:underline" onClick={() => setFocus(a.id)}>
                        {a.full_name}
                      </button>
                      <span>›</span>
                    </span>
                  ))}
                  <span className="font-medium text-foreground">{focus.full_name}</span>
                </nav>
              ) : (
                <span className="text-sm text-muted-foreground">The whole family, fully expanded</span>
              )}
              <div className="flex flex-wrap items-center gap-2">
              {mode === "focus" && (
                <div className="inline-flex items-center rounded-md border border-border text-sm" role="group" aria-label="Generations shown">
                  <button type="button" aria-label="Fewer generations" disabled={gens <= 1} onClick={() => { setGens((g) => Math.max(1, g - 1)); setExpanded(new Set()); }} className="h-9 w-9 text-lg font-bold text-primary disabled:opacity-30">−</button>
                  <span className="min-w-[7.5rem] px-2 text-center">{gens} {gens === 1 ? "generation" : "generations"}</span>
                  <button type="button" aria-label="More generations" disabled={gens >= 8} onClick={() => { setGens((g) => Math.min(8, g + 1)); setExpanded(new Set()); }} className="h-9 w-9 text-lg font-bold text-primary disabled:opacity-30">+</button>
                </div>
              )}
              <div className="inline-flex rounded-md border border-border p-0.5 text-sm">
                {modes.map(([k, label]) => (
                  <button
                    key={k}
                    onClick={() => setMode(k)}
                    className={`rounded px-3 py-1 ${mode === k ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              </div>
            </div>

            {mode === "full" ? (
              <div className="overflow-x-auto">
                <ul className="min-w-max space-y-3">
                  {roots.map((r) => (
                    <Branch key={r.id} m={r} kids={kids} expanded={expanded} toggle={toggle} setFocus={setFocus} forceOpen />
                  ))}
                </ul>
              </div>
            ) : (
              <>
                {roots.length > 1 && ancestors.length === 0 && (
                  <div className="flex flex-wrap gap-2">
                    {roots.filter((r) => r.id !== focus.id).map((r) => (
                      <Card key={r.id} m={r} small onFocus={() => setFocus(r.id)} />
                    ))}
                  </div>
                )}

                {showFather && father && (
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">Father</p>
                    <Card m={father} onFocus={() => setFocus(father.id)} />
                    <div className="h-6 w-px bg-border" />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-3">
                  {showFather &&
                    siblings.slice(0, Math.ceil(siblings.length / 2)).map((s) => (
                      <Card key={s.id} m={s} small onFocus={() => setFocus(s.id)} />
                    ))}
                  <Card m={focus} focus />
                  {showFather &&
                    siblings.slice(Math.ceil(siblings.length / 2)).map((s) => (
                      <Card key={s.id} m={s} small onFocus={() => setFocus(s.id)} />
                    ))}
                </div>

                {descDepth < 1 ? null : children.length > 0 ? (
                  <div>
                    <p className="mb-3 text-center text-xs uppercase tracking-widest text-muted-foreground">Children</p>
                    <div className="overflow-x-auto">
                      <ul className="min-w-max space-y-2">
                        {children.map((c) => (
                          <Branch key={c.id} m={c} kids={kids} expanded={expanded} toggle={toggle} setFocus={setFocus} depth={descDepth} />
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-sm text-muted-foreground">No children recorded.</p>
                )}
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
