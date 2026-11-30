import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t-4 border-accent bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 py-9 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:py-11">
          <div>
            <div aria-hidden="true" className="mb-5 flex items-center gap-3 text-accent">
              <span className="h-px flex-1 bg-primary-foreground/20 sm:max-w-20" />
              <span className="font-display text-2xl leading-none">❧</span>
              <span className="h-px w-12 bg-primary-foreground/20" />
            </div>
            <p className="font-display text-3xl font-semibold">JIMADA FAMILY</p>
            <p className="mt-1 text-sm text-primary-foreground/80">
              Rooted in memory. Growing through generations.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <Link to="/" className="flex min-h-11 items-center transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              Home
            </Link>
            <Link to="/gallery" className="flex min-h-11 items-center transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              Gallery
            </Link>
            <Link to="/contact" className="flex min-h-11 items-center transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              Contact
            </Link>
          </nav>
        </div>

        <div className="flex flex-col gap-1 border-t border-primary-foreground/20 py-4 text-xs text-primary-foreground/75 sm:flex-row sm:items-center sm:justify-between">
          <p>JIMADA FAMILY</p>
          <p>Concept and Design by Hascy Technologies</p>
        </div>
      </div>
    </footer>
  );
}