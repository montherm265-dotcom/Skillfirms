import { useState } from "react";
import Turnstile, { turnstileOn } from "@/components/Turnstile";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import AuthLayout from "@/components/AuthLayout";
import Seo from "@/components/seo/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Auth() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // ?next=/courses/x/lessons/2 (same-site paths only) or where RequireAuth sent you from.
  const nextParam = params.get("next");
  const from = (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : null)
    || (location.state?.from?.pathname ? `${location.state.from.pathname}${location.state.from.search || ""}` : null) || "/dashboard";

  // Bot check: a token works once, so a fresh check runs after each try.
  const [captchaToken, setCaptchaToken] = useState(null);
  const [captchaKey, setCaptchaKey] = useState(0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (turnstileOn && !captchaToken) { setError("One moment: we're checking you're not a bot."); return; }
    setSubmitting(true);
    try {
      if (mode === "signup") {
        const result = await signUp({ email, password, displayName, captchaToken });
        if (result.needsEmailConfirmation) {
          setMode("signin");
          setPassword("");
          setError("Account created — check your email to confirm it, then sign in.");
        } else {
          navigate(from, { replace: true });
        }
      } else {
        await signIn({ email, password, captchaToken });
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
      if (turnstileOn) { setCaptchaToken(null); setCaptchaKey((k) => k + 1); }
    }
  }

  return (
    <div className="section-pad">
      <Seo
        title={mode === "signup" ? "Create your account" : "Sign in"}
        description={mode === "signup" ? "Join Skillfirms to diagnose skill gaps, build a learning path, and earn verified credentials." : "Sign in to Skillfirms."}
        canonical="/auth"
      />
      <AuthLayout
        title={mode === "signup" ? "Build your career path" : "Sign in to Skillfirms"}
        subtitle={
          mode === "signup"
            ? "One account — this also works on Talfirms."
            : "Welcome back."
        }
        footer={
          <button type="button" className="text-muted-foreground hover:text-foreground" onClick={() => setMode((m) => (m === "signup" ? "signin" : "signup"))}>
            {mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
          </button>
        }
      >
        {!isSupabaseConfigured && (
          <p className="mb-4 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-warning">
            No live backend is connected yet.
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <Input placeholder="Your name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required maxLength={60} className="h-12 rounded-2xl text-base" />
          )}
          <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12 rounded-2xl text-base" />
          <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="h-12 rounded-2xl text-base" />
          <Turnstile key={captchaKey} onToken={setCaptchaToken} />
          {error && <p className="text-sm text-destructive">{error}</p>}
          {mode === "signup" && <p className="text-xs text-muted-foreground">By creating an account you confirm you're 16 or older and agree to the <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>}
          <Button type="submit" disabled={submitting} className="h-12 w-full rounded-2xl text-base">{submitting ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}</Button>
        </form>
      </AuthLayout>
    </div>
  );
}
