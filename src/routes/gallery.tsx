import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { galleryQuery, type GalleryImage } from "@/lib/gallery";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — JIMADA FAMILY" },
      { name: "description", content: "Photographs and memories of the JIMADA family." },
      { property: "og:title", content: "Gallery — JIMADA FAMILY" },
      { property: "og:description", content: "Photographs and memories of the JIMADA family." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GalleryPage,
});

const STYLES = [
  { id: "grid", label: "Grid" },
  { id: "masonry", label: "Collage" },
  { id: "slideshow", label: "Slideshow" },
  { id: "album", label: "Album" },
] as const;
type Style = (typeof STYLES)[number]["id"];
const KEY = "jimada-gallery-style";

function GalleryPage() {
  const { data: images = [], isLoading, error } = useQuery(galleryQuery);
  const [style, setStyle] = useState<Style>("grid");
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const s = localStorage.getItem(KEY) as Style | null;
    if (s && STYLES.some((x) => x.id === s)) setStyle(s);
  }, []);
  const pick = (s: Style) => { setStyle(s); localStorage.setItem(KEY, s); };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link to="/" className="font-display text-2xl font-bold tracking-[0.2em]">JIMADA</Link>
          <nav aria-label="Main menu" className="flex items-center gap-1 text-sm">
            <Link to="/" className="flex min-h-11 items-center rounded-md px-3 text-muted-foreground hover:bg-muted hover:text-foreground">Home</Link>
            <span className="flex min-h-11 items-center rounded-md px-3 font-semibold">Gallery</span>
            <Link to="/contact" className="flex min-h-11 items-center rounded-md px-3 text-muted-foreground hover:bg-muted hover:text-foreground">Contact</Link>
            <Link to="/dashboard" className="flex min-h-11 items-center rounded-md px-3 text-muted-foreground hover:bg-muted hover:text-foreground">Dashboard</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs uppercase tracking-[0.3em] text-accent-foreground/70">Memories</p>
        <h1 className="font-display text-4xl font-bold sm:text-6xl">Family Gallery</h1>

        <p className="mt-4 text-sm text-muted-foreground">Select your preferred way to view the photos:</p>
        <div role="radiogroup" aria-label="Display style" className="mt-6 flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={style === s.id} onClick={() => pick(s.id)}
              className={`min-h-11 rounded-full border px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${style === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`}>
              {s.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {isLoading ? <p className="text-muted-foreground">Loading…</p>
            : error ? <p className="text-destructive">Could not load the gallery.</p>
            : images.length === 0 ? <p className="text-muted-foreground">No photos yet.</p>
            : style === "grid" ? <Grid images={images} onOpen={setOpen} />
            : style === "masonry" ? <Masonry images={images} onOpen={setOpen} />
            : style === "slideshow" ? <Slideshow images={images} />
            : <Album images={images} onOpen={setOpen} />}
        </div>
      </main>
      <SiteFooter />
      {open !== null && images[open] && (
        <Lightbox images={images} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}

type P = { images: GalleryImage[]; onOpen: (i: number) => void };

function Grid({ images, onOpen }: P) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {images.map((img, i) => (
        <button key={img.id} type="button" onClick={() => onOpen(i)} aria-label={img.caption || `Photo ${i + 1}`}
          className="group overflow-hidden rounded-lg bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <img src={img.url} alt={img.caption ?? ""} loading="lazy" className="aspect-square w-full object-cover transition-transform group-hover:scale-105" />
          {img.caption && <p className="truncate px-2 py-1.5 text-xs sm:text-sm">{img.caption}</p>}
        </button>
      ))}
    </div>
  );
}

function Masonry({ images, onOpen }: P) {
  return (
    <div className="columns-2 gap-2 sm:columns-3 sm:gap-4 lg:columns-4">
      {images.map((img, i) => (
        <button key={img.id} type="button" onClick={() => onOpen(i)} aria-label={img.caption || `Photo ${i + 1}`}
          className="relative mb-2 block w-full break-inside-avoid overflow-hidden rounded-lg sm:mb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <img src={img.url} alt={img.caption ?? ""} loading="lazy" className="w-full" />
          {img.caption && <span className="absolute inset-x-0 bottom-0 bg-foreground/60 px-2 py-1 text-left text-xs text-background">{img.caption}</span>}
        </button>
      ))}
    </div>
  );
}

function Slideshow({ images }: { images: GalleryImage[] }) {
  const [i, setI] = useState(0);
  const n = images.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  const [tx, setTx] = useState<number | null>(null);
  const cur = images[i]!;
  return (
    <div className="mx-auto max-w-4xl">
      <div className="relative overflow-hidden rounded-xl bg-foreground/90"
        onTouchStart={(e) => setTx(e.touches[0]!.clientX)}
        onTouchEnd={(e) => { if (tx === null) return; const dx = e.changedTouches[0]!.clientX - tx; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); setTx(null); }}>
        <img key={cur.id} src={cur.url} alt={cur.caption ?? ""} className="mx-auto h-[60vh] max-h-[640px] w-full object-contain animate-in fade-in" />
        <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 h-11 w-11 -translate-y-1/2 rounded-full bg-background/80 text-xl">‹</button>
        <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-2 top-1/2 h-11 w-11 -translate-y-1/2 rounded-full bg-background/80 text-xl">›</button>
      </div>
      <p className="mt-3 min-h-6 text-center text-sm">{cur.caption} <span className="text-muted-foreground">({i + 1}/{n})</span></p>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
        {images.map((img, j) => (
          <button key={img.id} type="button" onClick={() => setI(j)} aria-label={`Show photo ${j + 1}`}
            className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 ${j === i ? "border-accent" : "border-transparent opacity-70"}`}>
            <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

function Album({ images, onOpen }: P) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      {images.map((img, i) => (
        <figure key={img.id} className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
          <button type="button" onClick={() => onOpen(i)} className="block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={img.caption || `Photo ${i + 1}`}>
            <img src={img.url} alt={img.caption ?? ""} loading="lazy" className="w-full rounded-md" />
          </button>
          {img.caption && <figcaption className="font-display mt-3 text-center text-lg italic">{img.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

function Lightbox({ images, index, onIndex, onClose }: { images: GalleryImage[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const n = images.length;
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % n);
      if (e.key === "ArrowLeft") onIndex((index - 1 + n) % n);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [index, n, onClose, onIndex]);
  const img = images[index]!;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-foreground/95 p-4" onClick={onClose}>
      <img src={img.url} alt={img.caption ?? ""} className="max-h-[80vh] max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
      {img.caption && <p className="mt-3 text-center text-background">{img.caption}</p>}
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 h-11 w-11 rounded-full bg-background/80 text-xl">×</button>
      <button type="button" onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + n) % n); }} aria-label="Previous photo" className="absolute left-2 top-1/2 h-11 w-11 rounded-full bg-background/80 text-xl">‹</button>
      <button type="button" onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % n); }} aria-label="Next photo" className="absolute right-2 top-1/2 h-11 w-11 rounded-full bg-background/80 text-xl">›</button>
    </div>
  );
}
