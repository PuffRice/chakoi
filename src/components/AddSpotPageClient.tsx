"use client";

import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { useLanguage } from "./LanguageProvider";
import { AddSpotForm } from "./AddSpotForm";

export function AddSpotPageClient({ user }: { user: SessionUser | null }) {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#14532d] sm:text-3xl">
          {t.addSpot.title}
        </h1>
        <p className="mt-1 text-sm text-[#5b635e]">{t.addSpot.subtitle}</p>
      </div>

      {user ? (
        <AddSpotForm />
      ) : (
        <div className="rounded-3xl border border-[#e6dac8] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-[#b45309]">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#1f2421]">
            {t.addSpot.loginRequiredTitle}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#5b635e]">
            {t.addSpot.loginRequiredBody}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="rounded-full bg-[#14532d] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#166534]"
            >
              {t.nav.signup}
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-[#14532d] px-6 py-2.5 text-sm font-bold text-[#14532d] hover:bg-[#14532d]/5"
            >
              {t.nav.login}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
