import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Lock } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/StateViews";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { adminApi } from "@/services/adminApi";

export function AdminLoginPage() {
  useDocumentMeta("Admin Sign In", "Commercial operations console login.");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useMutation({
    mutationFn: () => adminApi.login(email, password),
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-me"], data.user);
      navigate("/admin/dashboard", { replace: true });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    loginMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-stage text-stage-foreground flex items-center justify-center px-4 py-12 stage-glow">
      <div className="w-full max-w-md rounded-2xl border border-white/12 bg-stage-card p-8 space-y-6">
        <div className="space-y-2 text-center">
          <img
            src="/logo.png"
            alt="Frame The Fit logo"
            className="mx-auto h-14 w-auto rounded-xl border border-primary/45 bg-black/90 object-contain px-3 py-1.5"
          />
          <h1 className="font-display text-3xl text-white">Frame The Fit Admin</h1>
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-stage-muted">
            Hardware &amp; Event Operations
          </p>
        </div>

        {loginMutation.isError ? (
          <ErrorState
            message={
              loginMutation.error instanceof Error
                ? loginMutation.error.message
                : "Sign in failed."
            }
          />
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-email"
              className="block font-mono text-xs uppercase tracking-wider text-white/80"
            >
              Email
            </label>
            <Input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@framethefit.in"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block font-mono text-xs uppercase tracking-wider text-white/80"
            >
              Password
            </label>
            <Input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                <Lock className="size-4" />
                Sign In
              </>
            )}
          </Button>
        </form>

        <div className="border-t border-white/10 pt-4 text-center">
          <Link to="/" className="text-xs text-stage-muted hover:text-white">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
