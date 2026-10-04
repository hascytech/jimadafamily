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
type Stats = { children: number; grandchildren: number; descendants: number; siblings?: number };

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

function Card({
  m,
  onFocus,
  focus,
  small,
  stats,
  expanded,
  onToggle,
}: {
  m: Member;
  onFocus?: () => void;
  focus?: boolean;
  small?: boolean;
  stats?: Stats;
  expanded?: boolean;
  onToggle?: (() => void) | undefined;
}) {
  const count = stats?.children ?? 0;
  if (focus) {
    return (
      <div className="w-full max-w-md rounded-xl border-2 border-primary bg-card p-5 text-center shadow-lg ring-4 ring-accent/40 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-accent-foreground/70">Exploring the family of</p>
        <h2 className="mt-1 font-display text-3xl font-bold leading-tight sm:text-4xl">{m.full_name}</h2>
        {m.nickname && <p className="text-base italic text-muted-foreground">{m.nickname}</p>}
        {lifespan(m) && <p className="mt-1 text-sm text-muted-foreground">{lifespan(m)}</p>}
        {stats && (
          <dl className={`mt-4 grid gap-2 text-xs text-muted-foreground ${m.gender === "male" ? "grid-cols-2 sm:grid-cols-4" : "mx-auto max-w-[10rem] grid-cols-1"}`}>
            {(m.gender === "male"
              ? [
                  ["Children", stats.children],
                  ["Grandchildren", stats.grandchildren],
                  ["Descendants", stats.descendants],
                  ["Siblings", stats.siblings ?? 0],
                ]
              : [["Siblings", stats.siblings ?? 0]]
            ).map(([k, v]) => (
              <div key={k} className="rounded-md bg-muted px-2 py-1.5">
                <dd className="text-base font-semibold text-foreground">{v}</dd>
                <dt>{k}</dt>
              </div>
            ))}
          </dl>
        )}
      </div>
    );
  }
  return (
    <div
      className={`flex w-full items-stretch rounded-lg border bg-card/80 shadow-sm sm:w-auto sm:min-w-[14rem] ${
        m.gender === "male" ? "border-l-4 border-l-primary" : "border-l-4 border-l-accent"
      }`}
    >
      {onToggle && count > 0 && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${expanded ? "Collapse" : "Expand"} the children of ${m.full_name}`}
          aria-expanded={expanded}
          className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-l-md border-r border-border text-xl font-bold text-primary active:bg-muted hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <span aria-hidden>{expanded ? "−" : "+"}</span>
        </button>
      )}
      <button
        type="button"
        onClick={onFocus}
        disabled={!onFocus}
        aria-label={`Focus the tree on ${m.full_name}${m.nickname ? ` (${m.nickname})` : ""}${lifespan(m) ? `, ${lifespan(m)}` : ""}${count ? `, ${plural(count, "child", "children")}` : ""}`}
        className={`flex min-h-11 min-w-0 flex-1 flex-col items-start text-left active:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${small ? "px-3 py-2" : "px-4 py-2.5"}`}
      >
        <span className={`w-full truncate font-display font-semibold leading-tight ${small ? "text-base" : "text-lg"}`}>{m.full_name}</span>
        {m.nickname && <span className="text-sm italic text-muted-foreground">{m.nickname}</span>}
        {lifespan(m) && <span className="text-xs text-muted-foreground">{lifespan(m)}</span>}
        {stats && (stats.children > 0 || stats.descendants > 0) && (
          <span className="mt-0.5 text-[11px] text-muted-foreground/80">
            {plural(stats.children, "child", "children")}
            {stats.grandchildren > 0 && ` · ${plural(stats.grandchildren, "grandchild", "grandchildren")}`}
          </span>
        )}
      </button>
      {onFocus && (
        <span aria-hidden className="flex shrink-0 items-center pr-3 text-sm text-primary">◎</span>
      )}
    </div>
  );
}

function Branch({
  m, statsOf, kids, expanded, toggle, setFocus, forceOpen, depth = 0,
}: {
  m: Member;
  statsOf: (m: Member) => Stats;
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
    <li className="relative pl-4 before:absolute before:left-0 before:top-7 before:h-px before:w-3 before:bg-border sm:pl-6 sm:before:w-5">
      <Card
        m={m}
        stats={statsOf(m)}
        expanded={open}
        onToggle={forceOpen ? undefined : () => toggle(m.id)}
        onFocus={() => setFocus(m.id)}
      />
      {open && children.length > 0 && (
        <ul className="ml-3 mt-2 space-y-2 border-l border-border sm:ml-5">
          {children.map((c) => (
            <Branch key={c.id} m={c} statsOf={statsOf} kids={kids} expanded={expanded} toggle={toggle} setFocus={setFocus} forceOpen={forceOpen} depth={depth - 1} />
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
  const childMap = useMemo(() => {
    const map = new Map<string, Member[]>();
    for (const m of all) if (m.father_id) {
      const f = byId.get(m.father_id);
      if (f?.gender !== "male") continue;
      map.set(m.father_id, [...(map.get(m.father_id) ?? []), m]);
    }
    return map;
  }, [all, byId]);
  const kids = (m: Member) => (m.gender === "male" ? childMap.get(m.id) ?? [] : []);
  // Stats computed lazily and memoised per person, so only people on screen are counted.
  const statsCache = useMemo(() => new Map<string, Stats>(), [childMap]);
  const descCache = useMemo(() => new Map<string, number>(), [childMap]);
  const desc = (m: Member, guard = 0): number => {
    const hit = descCache.get(m.id);
    if (hit !== undefined) return hit;
    const n = guard > 200 ? 0 : kids(m).reduce((s, c) => s + 1 + desc(c, guard + 1), 0);
    descCache.set(m.id, n);
    return n;
  };
  const statsOf = (m: Member): Stats => {
    const hit = statsCache.get(m.id);
    if (hit) return hit;
    const c = kids(m);
    const s = {
      children: c.length,
      grandchildren: c.reduce((t, x) => t + kids(x).length, 0),
      descendants: desc(m),
      siblings: m.father_id ? Math.max(0, (childMap.get(m.father_id)?.length ?? 1) - 1) : 0,
    };
    statsCache.set(m.id, s);
    return s;
  };

  const term = q.trim().toLowerCase();
  const results = term
    ? all.filter((m) => m.full_name.toLowerCase().includes(term) || (m.nickname ?? "").toLowerCase().includes(term)).slice(0, 20)
    : [];
  const toggle = (id: string) =>
    setExpanded((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const resetTree = () => {
    setFocusId(null);
    setGens(3);
    setMode("focus");
    setExpanded(new Set());
    setQ("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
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
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="font-display text-2xl font-bold tracking-[0.2em]">JIMADA</span>
          <Link to="/dashboard" className="px-2 py-2 text-sm text-muted-foreground hover:text-foreground">
            Dashboard
          </Link>
        </div>
      </header>
      {focus && mode === "focus" && (
        <div className="pointer-events-none sticky top-0 z-20 flex justify-center px-4 pt-2">
          <div
            key={focus.id}
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex max-w-full animate-scale-in items-center gap-2 rounded-full border border-primary/30 bg-card/95 px-4 py-1.5 text-sm shadow-md backdrop-blur motion-reduce:animate-none"
          >
            <span className="shrink-0 text-xs uppercase tracking-widest text-muted-foreground">You are here</span>
            <span className="truncate font-semibold">{focus.full_name}</span>
            <span className="shrink-0 rounded-full bg-accent/30 px-2 py-0.5 text-xs font-medium">Gen {ancestors.length + 1}</span>
          </div>
        </div>
      )}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14">
        <p className="text-xs uppercase tracking-[0.3em] text-accent-foreground/70">Our lineage</p>
        <h1 className="font-display text-4xl font-bold sm:text-5xl md:text-7xl">JIMADA FAMILY</h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
          Tap a person to centre the tree on them. Use + and − to open or close branches. Sons carry the
          branches forward; daughters are honoured on their father's branch.
        </p>

        {isLoading ? (
          <p className="mt-10 text-muted-foreground">Loading family…</p>
        ) : !focus ? (
          <p className="mt-10 text-muted-foreground">No members yet. Add them from the dashboard.</p>
        ) : (
          <section className="mt-8 space-y-6 sm:mt-10 sm:space-y-8">
            <div className="relative">
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search family members by name…"
                aria-label="Search family members"
                className="h-12 w-full rounded-lg border border-input bg-card px-4 text-base shadow-sm outline-none focus:ring-2 focus:ring-primary"
              />
              {q.trim() && (
                <div className="absolute z-10 mt-1 max-h-[60vh] w-full overflow-y-auto rounded-lg border border-border bg-card shadow-lg">
                  {results.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground">No one found.</p>
                  ) : (
                    results.map((r) => {
                      const f = r.father_id ? byId.get(r.father_id) : undefined;
                      return (
                        <div key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-3 last:border-0">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{r.full_name}</p>
                            {r.nickname && <p className="text-sm italic text-muted-foreground">{r.nickname}</p>}
                            <p className="text-xs text-muted-foreground">
                              {f ? `Child of ${f.full_name}` : "Top of tree"}
                              {lifespan(r) && ` · ${lifespan(r)}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => { setQ(""); setFocus(r.id); }}
                            className="min-h-11 shrink-0 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
                          >
                            Explore
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {mode !== "full" ? (
                <nav aria-label="Ancestors" className="flex items-center gap-1 overflow-x-auto whitespace-nowrap rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                  <span className="mr-1 text-xs uppercase tracking-widest">Lineage</span>
                  {ancestors.length > 3 && (
                    <span className="flex items-center gap-1">
                      <button className="py-1 hover:text-foreground" onClick={() => setFocus(ancestors[0]!.id)}>{ancestors[0]!.full_name}</button>
                      <span>› … ›</span>
                    </span>
                  )}
                  {ancestors.slice(-3).map((a) => (
                    <span key={a.id} className="flex items-center gap-1">
                      <button className="py-1 hover:text-foreground hover:underline" onClick={() => setFocus(a.id)}>{a.full_name}</button>
                      <span>›</span>
                    </span>
                  ))}
                  <span className="font-semibold text-foreground">{focus.full_name}</span>
                </nav>
              ) : (
                <span className="text-sm text-muted-foreground">The whole family — deeper branches open with +</span>
              )}
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <button
                  type="button"
                  onClick={resetTree}
                  aria-label="Return to the family founder with 3 generations"
                  className="col-span-2 min-h-11 rounded-md border border-primary bg-card px-4 text-sm font-medium text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-1"
                >
                  ⌂ Back to founder
                </button>
                {mode === "focus" && (
                  <div className="col-span-2 flex items-center justify-between rounded-md border border-border bg-card text-sm sm:col-span-1" role="group" aria-label="Generations shown">
                    <button type="button" aria-label="Show fewer generations" disabled={gens <= 1} onClick={() => { setGens((g) => Math.max(1, g - 1)); setExpanded(new Set()); }} className="h-11 w-11 rounded text-xl font-bold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30">−</button>
                    <span className="min-w-[7.5rem] px-2 text-center" aria-live="polite">{plural(gens, "generation", "generations")}</span>
                    <button type="button" aria-label="Show more generations" disabled={gens >= 8} onClick={() => { setGens((g) => Math.min(8, g + 1)); setExpanded(new Set()); }} className="h-11 w-11 rounded text-xl font-bold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30">+</button>
                  </div>
                )}
                <div className="col-span-2 grid grid-cols-2 rounded-md border border-border bg-card p-0.5 text-sm sm:col-span-1 sm:inline-flex" role="group" aria-label="Tree view">
                  {modes.map(([k, label]) => (
                    <button key={k} type="button" aria-pressed={mode === k} onClick={() => { setMode(k); setExpanded(new Set()); }} className={`min-h-10 rounded px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${mode === k ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {mode === "full" ? (
              <div className="overflow-x-auto pb-2">
                <ul className="min-w-max space-y-3" aria-label="Full family tree">
                  {roots.map((r) => (
                    <Branch key={r.id} m={r} statsOf={statsOf} kids={kids} expanded={expanded} toggle={toggle} setFocus={setFocus} depth={4} />
                  ))}
                </ul>
              </div>
            ) : (
              <div key={focus.id} className="animate-fade-in space-y-6 motion-reduce:animate-none sm:space-y-8">
                {roots.length > 1 && ancestors.length === 0 && (
                  <div className="flex flex-col gap-2 opacity-80 sm:flex-row sm:flex-wrap">
                    {roots.filter((r) => r.id !== focus.id).map((r) => (
                      <Card key={r.id} m={r} small stats={statsOf(r)} onFocus={() => setFocus(r.id)} />
                    ))}
                  </div>
                )}

                {showFather && father && (
                  <div className="flex flex-col items-center gap-2 opacity-80">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">Father</p>
                    <div className="w-full sm:w-auto"><Card m={father} stats={statsOf(father)} onFocus={() => setFocus(father.id)} /></div>
                    <div className="h-6 w-px bg-border" />
                  </div>
                )}

                <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
                  {showFather && siblings.length > 0 && (
                    <div className="order-2 flex flex-col gap-2 opacity-75 lg:order-1 lg:items-end">
                      <p className="text-xs uppercase tracking-widest text-muted-foreground lg:hidden">Siblings</p>
                      {siblings.slice(0, Math.ceil(siblings.length / 2)).map((s) => (
                        <Card key={s.id} m={s} small stats={statsOf(s)} onFocus={() => setFocus(s.id)} />
                      ))}
                    </div>
                  )}
                  <div className="order-1 flex justify-center lg:order-2 lg:col-start-2">
                    <Card m={focus} focus stats={statsOf(focus)} />
                  </div>
                  {showFather && siblings.length > 1 && (
                    <div className="order-3 flex flex-col gap-2 opacity-75 lg:items-start">
                      {siblings.slice(Math.ceil(siblings.length / 2)).map((s) => (
                        <Card key={s.id} m={s} small stats={statsOf(s)} onFocus={() => setFocus(s.id)} />
                      ))}
                    </div>
                  )}
                </div>

                {descDepth < 1 ? null : children.length > 0 ? (
                  <div>
                    <div className="mx-auto mb-3 h-6 w-px bg-border" />
                    <p className="mb-3 text-center text-xs uppercase tracking-widest text-muted-foreground">Children</p>
                    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {children.map((c) => (
                        <Branch key={c.id} m={c} statsOf={statsOf} kids={kids} expanded={expanded} toggle={toggle} setFocus={setFocus} depth={descDepth} />
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-center text-sm text-muted-foreground">No children recorded.</p>
                )}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
