import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";

function translate(message: string): string {
  if (/invalid login credentials/i.test(message)) return "E-Mail oder Passwort ist falsch.";
  if (/email not confirmed/i.test(message)) return "Bitte bestätige zuerst deine E-Mail-Adresse.";
  if (/fetch|network/i.test(message)) return "Keine Verbindung. Bitte später erneut versuchen.";
  return message;
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    // Bei Erfolg leitet <App> automatisch weiter (onAuthStateChange).
    if (error) setError(translate(error.message));
  }

  return (
    <div
      className="flex min-h-dvh flex-col items-center justify-center px-6"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "calc(env(safe-area-inset-bottom) + 40px)",
      }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-10 flex flex-col items-center">
          <img
            src="/apple-touch-icon.png"
            alt=""
            width={88}
            height={88}
            className="h-[88px] w-[88px] rounded-[22px] shadow-[0_12px_40px_rgb(139_77_255/0.35)] ring-[0.5px] ring-white/10"
          />
          <h1 className="mt-5 font-display text-[28px] font-bold tracking-[0.36px]">MoveMate</h1>
          <p className="mt-1 text-[15px] text-label-2">Alles für die neue Wohnung.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="overflow-hidden rounded-[12px] bg-surface">
            <input
              type="email"
              name="email"
              autoComplete="username"
              inputMode="email"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="E-Mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="block h-[52px] w-full bg-transparent px-4 text-[17px] outline-none placeholder:text-label-3"
            />
            <div className="ml-4 h-[0.5px] bg-separator" />
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              enterKeyHint="go"
              placeholder="Passwort"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="block h-[52px] w-full bg-transparent px-4 text-[17px] outline-none placeholder:text-label-3"
            />
          </div>

          {error && (
            <p role="alert" className="px-1 text-center text-[15px] text-red">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="pressable flex h-[50px] w-full items-center justify-center rounded-[12px] bg-accent text-[17px] font-semibold text-white disabled:opacity-70"
          >
            {busy ? <Loader2 size={22} className="animate-spin" /> : "Anmelden"}
          </button>
        </form>
      </div>
    </div>
  );
}
