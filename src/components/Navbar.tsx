"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Coffee, Languages, LogOut, Map, Menu, Plus, User as UserIcon, X } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { useLanguage } from "./LanguageProvider";

export function Navbar({ initialUser }: { initialUser: SessionUser | null }) {
  const { locale, toggleLocale, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.refresh();
      router.push("/");
    } finally {
      setLoggingOut(false);
      setMobileOpen(false);
    }
  };

  const navLinkClass = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${
      pathname === href
        ? "bg-[#14532d]/10 text-[#14532d]"
        : "text-[#3d4540] hover:bg-[#efe6d8] hover:text-[#14532d]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e6dac8] bg-[#fbf7f0]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#14532d] transition hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14532d] text-[#fbf7f0] shadow-sm">
            <Coffee className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-bold tracking-tight">চা কই?</span>
            <span className="block text-[11px] font-medium text-[#b45309]">
              Cha koi? • BD
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/" className={navLinkClass("/")}>
            {t.nav.explore}
          </Link>
          <Link href="/map" className={navLinkClass("/map")}>
            <Map className="h-4 w-4" />
            {t.nav.map}
          </Link>
          <Link
            href="/add"
            className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-[#14532d] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166534]"
          >
            <Plus className="h-4 w-4" />
            {t.nav.addSpot}
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d9cbb5] bg-white px-3 py-1.5 text-xs font-semibold text-[#14532d] transition hover:bg-[#f3eadc]"
            title="Switch language / ভাষা পরিবর্তন করুন"
          >
            <Languages className="h-3.5 w-3.5" />
            {locale === "bn" ? "English" : "বাংলা"}
          </button>

          {initialUser ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex max-w-[140px] items-center gap-1.5 truncate rounded-full bg-[#efe6d8] px-3 py-1.5 text-xs font-semibold text-[#1f2421]">
                <UserIcon className="h-3.5 w-3.5 shrink-0 text-[#14532d]" />
                <span className="truncate">{initialUser.name}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1 rounded-full border border-[#d9cbb5] px-3 py-1.5 text-xs font-medium text-[#5b635e] transition hover:border-red-300 hover:text-red-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="rounded-full px-3 py-1.5 text-sm font-medium text-[#3d4540] transition hover:bg-[#efe6d8]"
              >
                {t.nav.login}
              </Link>
              <Link
                href="/signup"
                className="rounded-full border border-[#14532d] px-3.5 py-1.5 text-sm font-semibold text-[#14532d] transition hover:bg-[#14532d] hover:text-white"
              >
                {t.nav.signup}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile buttons */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1 rounded-full border border-[#d9cbb5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#14532d]"
          >
            <Languages className="h-3.5 w-3.5" />
            {locale === "bn" ? "EN" : "বাং"}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-[#d9cbb5] bg-white p-2 text-[#14532d]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-[#e6dac8] bg-[#fbf7f0] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#1f2421] hover:bg-[#efe6d8]"
            >
              {t.nav.explore}
            </Link>
            <Link
              href="/map"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1f2421] hover:bg-[#efe6d8]"
            >
              <Map className="h-4 w-4 text-[#14532d]" />
              {t.nav.map}
            </Link>
            <Link
              href="/add"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#14532d] px-3 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              {t.nav.addSpot}
            </Link>

            <div className="my-2 border-t border-[#e6dac8]" />

            {initialUser ? (
              <div className="flex items-center justify-between px-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f2421]">
                  <UserIcon className="h-4 w-4 text-[#14532d]" />
                  {initialUser.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-medium text-red-700"
                >
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-[#d9cbb5] bg-white px-3 py-2 text-center text-sm font-medium text-[#1f2421]"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#b45309] px-3 py-2 text-center text-sm font-semibold text-white"
                >
                  {t.nav.signup}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
