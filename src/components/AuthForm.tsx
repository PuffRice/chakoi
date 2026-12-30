"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Coffee } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignup = mode === "signup";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/login";
      const payload = isSignup ? { name, email, password } : { email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Authentication failed");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-[#e6dac8] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14532d] text-white">
          <Coffee className="h-6 w-6" />
        </div>

        <h1 className="mt-4 text-xl font-bold text-[#1f2421]">
          {isSignup ? t.auth.signupTitle : t.auth.loginTitle}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[#5b635e]">
          {isSignup ? t.auth.signupSubtitle : t.auth.loginSubtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isSignup && (
            <div>
              <label className="block text-xs font-semibold text-[#1f2421]">
                {t.auth.nameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.auth.namePlaceholder}
                className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#1f2421]">
              {t.auth.emailLabel}
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1f2421]">
              {t.auth.passwordLabel}
            </label>
            <input
              type="password"
              required
              minLength={isSignup ? 6 : 1}
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.auth.passwordPlaceholder}
              className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#14532d] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#166534] disabled:opacity-60"
          >
            {loading ? "..." : isSignup ? t.auth.signupBtn : t.auth.loginBtn}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-[#5b635e]">
          {isSignup ? (
            <>
              {t.auth.hasAccount}{" "}
              <Link href="/login" className="font-bold text-[#14532d] hover:underline">
                {t.nav.login}
              </Link>
            </>
          ) : (
            <>
              {t.auth.noAccount}{" "}
              <Link href="/signup" className="font-bold text-[#14532d] hover:underline">
                {t.nav.signup}
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
