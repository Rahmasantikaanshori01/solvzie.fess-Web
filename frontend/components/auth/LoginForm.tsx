"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AdminIcon } from "@/components/admin/Icons";
import {
  CornerStickyNote,
  OrangeFishSticker,
  PurpleStarSticker,
} from "@/components/admin/Decorations";
import { getCurrentAdmin, loginAdmin } from "@/lib/services/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateIdentifier(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Email atau username wajib diisi.";
  }
  if (trimmed.includes("@") && !EMAIL_PATTERN.test(trimmed)) {
    return "Format email tidak sesuai.";
  }
  return null;
}

function validatePassword(value: string): string | null {
  if (!value) {
    return "Password wajib diisi.";
  }
  return null;
}

export function LoginForm() {
  const router = useRouter();
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({
    identifier: false,
    password: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);

  // Redirect to dashboard if admin already has a valid authenticated session
  useEffect(() => {
    const controller = new AbortController();
    const checkSession = async () => {
      try {
        const admin = await getCurrentAdmin(controller.signal);
        if (admin && !controller.signal.aborted) {
          router.replace("/dashboard");
        }
      } catch {
        // Stay on login page when unauthenticated or API is unavailable
      }
    };
    void checkSession();
    return () => controller.abort();
  }, [router]);

  const identifierError = touched.identifier
    ? validateIdentifier(identifier)
    : null;
  const passwordError = touched.password ? validatePassword(password) : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setTouched({ identifier: true, password: true });
    setAuthError(null);

    const idErr = validateIdentifier(identifier);
    const pwErr = validatePassword(password);
    if (idErr || pwErr) {
      return;
    }

    setIsSubmitting(true);
    try {
      await loginAdmin({ identifier, password });
      setPassword("");
      setShowPassword(false);
      router.replace("/dashboard");
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Gagal melakukan login admin.",
      );
      setPassword("");
      setShowPassword(false);
      setShaking(true);
      passwordInputRef.current?.focus();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="bg-admin-grid relative flex min-h-dvh w-full items-center justify-center overflow-hidden px-6 py-12 sm:py-14">
      <div className="relative w-full max-w-[440px]">
        {/* Brand Logo */}
        <div
          aria-label="solvzie.fess"
          className="mb-9 text-center font-sans text-[34px] font-bold leading-tight tracking-tight text-[var(--color-white)] drop-shadow-[0_3px_0_rgba(15,63,82,0.25)] sm:text-[37px]"
        >
          solvzie<span className="text-[var(--color-pink)]">.</span>fess
        </div>

        {/* Login Card */}
        <section
          aria-labelledby="login-title"
          onAnimationEnd={() => setShaking(false)}
          className={[
            "relative rounded-[24px] border-[3px] border-[var(--color-magenta)] bg-[var(--color-white)] px-5 pb-8 pt-11",
            "shadow-[0_8px_0_var(--color-magenta-dark),0_18px_50px_rgba(15,63,82,0.22)] sm:px-8",
            shaking ? "animate-login-shake" : "",
          ].join(" ")}
        >
          <div className="admin-pill-title absolute -top-[18px] left-5 -rotate-4 bg-gradient-to-r from-[var(--color-magenta)] to-[var(--color-purple)] px-5 py-1.5 text-base tracking-wider sm:left-7 sm:text-[17px]">
            ADMIN PANEL
          </div>

          {/* Decorative Stickers */}
          <PurpleStarSticker className="absolute -right-3 -top-6 h-12 w-12 rotate-12 sm:-right-6 sm:-top-7 sm:h-[60px] sm:w-[60px]" />
          <CornerStickyNote className="absolute -left-4 bottom-[70px] h-8 w-8 -rotate-[14deg] sm:-left-5 sm:bottom-[66px] sm:h-11 sm:w-11" />
          <OrangeFishSticker className="absolute -right-3 -bottom-4 h-9 w-[60px] -rotate-12 sm:-right-5 sm:-bottom-5 sm:h-11 sm:w-[76px]" />

          <header className="mb-7">
            <h1
              id="login-title"
              className="font-sans text-[25px] font-bold leading-tight tracking-tight text-[var(--color-teal-dark)] sm:text-[28px]"
            >
              Selamat datang, Admin!
            </h1>
            <p className="mt-2 font-mono text-xs text-[var(--color-muted)]">
              Masuk untuk mengelola solvzie.fess
            </p>
          </header>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            noValidate
            aria-busy={isSubmitting}
            className="flex flex-col gap-5"
          >
            {/* Email / Username */}
            <div>
              <label
                htmlFor="login-identifier"
                className="mb-2 block font-mono text-xs font-bold text-[var(--color-ink)]"
              >
                Email atau Username
              </label>
              <div
                className={[
                  "flex h-[52px] items-center gap-2.5 rounded-xl border-[1.5px] bg-[#F8FBFC] px-3.5 text-[#7993A0] transition-colors focus-within:bg-[var(--color-white)]",
                  identifierError || authError
                    ? "border-[#F0568C] focus-within:border-[#F0568C]"
                    : "border-[#CFDFE8] focus-within:border-[var(--color-purple)]",
                ].join(" ")}
              >
                <AdminIcon name="messages" size={19} className="shrink-0" />
                <input
                  id="login-identifier"
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Masukkan email atau username"
                  value={identifier}
                  disabled={isSubmitting}
                  required
                  aria-invalid={Boolean(identifierError || authError)}
                  aria-describedby={
                    identifierError
                      ? "identifier-error"
                      : authError
                        ? "login-auth-error"
                        : undefined
                  }
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, identifier: true }))
                  }
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setAuthError(null);
                  }}
                  className="h-full min-w-0 flex-1 bg-transparent font-mono text-xs text-[var(--color-ink)] placeholder:text-[#949BAA] focus:outline-none sm:text-sm"
                />
              </div>
              {identifierError && (
                <p
                  id="identifier-error"
                  role="alert"
                  className="mt-1.5 font-mono text-xs text-[#D83870]"
                >
                  {identifierError}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block font-mono text-xs font-bold text-[var(--color-ink)]"
              >
                Password
              </label>
              <div
                className={[
                  "flex h-[52px] items-center gap-2.5 rounded-xl border-[1.5px] bg-[#F8FBFC] px-3.5 text-[#7993A0] transition-colors focus-within:bg-[var(--color-white)]",
                  passwordError || authError
                    ? "border-[#F0568C] focus-within:border-[#F0568C]"
                    : "border-[#CFDFE8] focus-within:border-[var(--color-purple)]",
                ].join(" ")}
              >
                <AdminIcon name="lock" size={19} className="shrink-0" />
                <input
                  ref={passwordInputRef}
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  value={password}
                  disabled={isSubmitting}
                  required
                  aria-invalid={Boolean(passwordError || authError)}
                  aria-describedby={
                    passwordError
                      ? "password-error"
                      : authError
                        ? "login-auth-error"
                        : undefined
                  }
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, password: true }))
                  }
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setAuthError(null);
                  }}
                  className="h-full min-w-0 flex-1 bg-transparent font-mono text-xs text-[var(--color-ink)] placeholder:text-[#949BAA] focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  aria-pressed={showPassword}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#728796] transition-colors hover:bg-purple-50 hover:text-[var(--color-purple)] disabled:opacity-50"
                >
                  <AdminIcon name={showPassword ? "eyeOff" : "eye"} size={20} />
                </button>
              </div>
              {passwordError && (
                <p
                  id="password-error"
                  role="alert"
                  className="mt-1.5 font-mono text-xs text-[#D83870]"
                >
                  {passwordError}
                </p>
              )}
            </div>

            {/* Auth Error */}
            {authError && (
              <p
                id="login-auth-error"
                role="alert"
                className="rounded-lg border border-dashed border-[#F0568C] bg-[#F0568C]/10 px-3 py-2 font-mono text-xs leading-relaxed text-[#D83870]"
              >
                {authError}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="mt-1 flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full border border-[var(--color-white)] bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-6 font-sans text-lg font-bold text-[var(--color-white)] shadow-[0_4px_0_rgba(124,92,252,0.22),0_7px_14px_rgba(91,141,239,0.2)] transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-75"
            >
              {isSubmitting && (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
              )}
              <span>{isSubmitting ? "Memuat..." : "Masuk"}</span>
            </button>
          </form>
        </section>

        <p className="mt-7 text-center font-mono text-xs tracking-wide text-[var(--color-white)]/75">
          powered by solvzie.fess
        </p>
      </div>
    </main>
  );
}
