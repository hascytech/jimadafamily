import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — JIMADA FAMILY" },
      {
        name: "description",
        content: "Share family stories and information to help grow the JIMADA family tree.",
      },
      { property: "og:title", content: "Contact — JIMADA FAMILY" },
      {
        property: "og:description",
        content: "Share family stories and information to help grow the JIMADA family tree.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const emailUs = () => {
    const email = ["hascytechnologies", "gmail.com"].join("@");
    window.location.href = `mailto:${email}`;
  };

  const messageUs = () => {
    const localNumber = ["0703", "966", "3215"].join("");
    const internationalNumber = `234${localNumber.slice(1)}`;
    const message = encodeURIComponent("Hello, I have information to share for the JIMADA family tree.");
    window.location.href = `https://wa.me/${internationalNumber}?text=${message}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link to="/" className="font-display text-2xl font-bold tracking-[0.2em]">JIMADA</Link>
          <nav aria-label="Main menu" className="flex items-center gap-1 text-sm">
            <Link to="/" className="flex min-h-11 items-center rounded-md px-3 text-muted-foreground hover:bg-muted hover:text-foreground">Home</Link>
            <Link to="/gallery" className="flex min-h-11 items-center rounded-md px-3 text-muted-foreground hover:bg-muted hover:text-foreground">Gallery</Link>
            <span aria-current="page" className="flex min-h-11 items-center rounded-md px-3 font-semibold">Contact</span>
            <Link to="/dashboard" className="flex min-h-11 items-center rounded-md px-3 text-muted-foreground hover:bg-muted hover:text-foreground">Dashboard</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
        <p className="text-xs uppercase tracking-[0.3em] text-accent-foreground/70">🌳 Help grow our story</p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-6xl">Contact JIMADA FAMILY</h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Have a family story, a name to add, a date to correct, or more information about our roots? We’d love to hear from you. Every detail can help us build a fuller family tree.
        </p>

        <section aria-label="Contact options" className="mt-10 grid gap-4 sm:grid-cols-2">
          <article className="flex flex-col items-start border border-border bg-card p-5 sm:p-6">
            <p className="text-2xl" aria-hidden="true">📧</p>
            <h2 className="mt-3 font-display text-2xl font-semibold">Send an email</h2>
            <p className="mt-2 text-sm text-muted-foreground">Share a story, family detail, or correction with us.</p>
            <p className="mt-4 text-sm font-medium">hascytechnologies [at] gmail [dot] com</p>
            <Button type="button" onClick={emailUs} className="mt-5 min-h-11 w-full sm:w-auto">
              Email us
            </Button>
          </article>

          <article className="flex flex-col items-start border border-border bg-card p-5 sm:p-6">
            <p className="text-2xl" aria-hidden="true">💬</p>
            <h2 className="mt-3 font-display text-2xl font-semibold">WhatsApp</h2>
            <p className="mt-2 text-sm text-muted-foreground">Message us directly with information to add to the family tree.</p>
            <p className="mt-4 text-sm font-medium">0703 · 966 · 3215</p>
            <Button type="button" variant="outline" onClick={messageUs} className="mt-5 min-h-11 w-full sm:w-auto">
              Message on WhatsApp
            </Button>
          </article>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}