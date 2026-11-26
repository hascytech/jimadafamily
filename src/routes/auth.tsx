import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { hasAdminAccess } from "@/lib/admin-access";
import { isApprovedAdminEmail } from "@/lib/admin-access-policy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — JIMADA FAMILY" },
      { name: "description", content: "Sign in to manage the JIMADA family tree." },
      { property: "og:title", content: "Sign in — JIMADA FAMILY" },
      { property: "og:description", content: "Sign in to manage the JIMADA family tree." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!isApprovedAdminEmail(normalizedEmail)) {
      toast.error("Only the approved administrator can sign in.");
      return;
    }

    setBusy(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
    if (error) {
      setBusy(false);
      toast.error(error.message);
      return;
    }

    if (!data.user || !(await hasAdminAccess(data.user))) {
      await supabase.auth.signOut();
      setBusy(false);
      toast.error("This account is not authorized to manage the family tree.");
      return;
    }

    setBusy(false);
    nav({ to: "/dashboard" });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg border bg-card p-8">
        <h1 className="font-display text-3xl font-bold">Administrator sign in</h1>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw">Password</Label>
          <Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <p className="text-sm text-muted-foreground">Only the approved administrator can sign in.</p>
        <Button className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
      </form>
    </div>
  );
}
