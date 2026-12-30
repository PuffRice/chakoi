"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, Map as MapIcon, Plus, RotateCcw, Search, Sparkles } from "lucide-react";
import type { SpotWithDetails } from "@/lib/spots";
import { BD_DISTRICTS, DRINK_CATEGORIES, MILK_TYPES, SPOT_TYPES } from "@/lib/constants";
import { useLanguage } from "./LanguageProvider";
import { SpotCard } from "./SpotCard";
import { LeafletMap } from "./LeafletMap";

interface ExploreClientProps {
  initialSpots: SpotWithDetails[];
  dbConfigured: boolean;
}

export function ExploreClient({ initialSpots, dbConfigured }: ExploreClientProps) {
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("all");
  const [milk, setMilk] = useState("all");
  const [spotType, setSpotType] = useState("all");
  const [category, setCategory] = useState("all");
  const [view, setView] = useState<"list" | "map">("list");

  const filteredSpots = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialSpots.filter((spot) => {
      if (q) {
        const hay = [
          spot.name,
          spot.nameEn ?? "",
          spot.area,
          spot.district,
          spot.address ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (district !== "all" && spot.district !== district) return false;
      if (spotType !== "all" && spot.spotType !== spotType) return false;
      if (milk !== "all") {
        const hasMilk = spot.drinks.some((d) => d.milkType === milk && d.isAvailable);
        if (!hasMilk) return false;
      }
      if (category !== "all") {
        const hasCat = spot.drinks.some((d) => d.category === category && d.isAvailable);
        if (!hasCat) return false;
      }
      return true;
    });
  }, [initialSpots, query, district, milk, spotType, category]);

  const districtCount = useMemo(
    () => new Set(initialSpots.map((s) => s.district)).size,
    [initialSpots]
  );
  const cowMilkCount = useMemo(
    () =>
      initialSpots.filter((s) =>
        s.drinks.some((d) => d.category === "dudh_cha" && d.milkType === "cow")
      ).length,
    [initialSpots]
  );

  const hasFilters =
    query.trim() !== "" ||
    district !== "all" ||
    milk !== "all" ||
    spotType !== "all" ||
    category !== "all";

  const resetFilters = () => {
    setQuery("");
    setDistrict("all");
    setMilk("all");
    setSpotType("all");
    setCategory("all");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#e6dac8] bg-gradient-to-br from-[#14532d] via-[#176034] to-[#0f3d21] p-6 text-[#fbf7f0] shadow-lg sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-200 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            {t.hero.badge}
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
            {t.hero.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#e6f0e9] sm:text-base">
            {t.hero.subtitle}
          </p>

          {/* Search Bar */}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b635e]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.hero.searchPlaceholder}
                className="w-full rounded-xl border border-transparent bg-white py-3 pl-10 pr-4 text-sm text-[#1f2421] placeholder:text-[#7a827d] shadow-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
            <Link
              href="/add"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#d97706] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#b45309]"
            >
              <Plus className="h-4 w-4" />
              {t.hero.addBtn}
            </Link>
          </div>

          {/* Quick stats */}
          <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-[#d6e6db]">
            <span>
              <strong className="text-base font-bold text-white">{initialSpots.length}</strong>{" "}
              {t.hero.spotsCount}
            </span>
            <span>
              <strong className="text-base font-bold text-white">{districtCount}</strong>{" "}
              {t.hero.districtsCount}
            </span>
            <span>
              <strong className="text-base font-bold text-amber-300">{cowMilkCount}</strong>{" "}
              {t.hero.cowMilkSpots}
            </span>
          </div>
        </div>

        {/* Subtle decorative rings */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 right-16 h-64 w-64 rounded-full bg-emerald-300/10 blur-2xl" />
      </section>

      {/* DB not configured notice */}
      {!dbConfigured && (
        <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-bold">{t.dbNotice.title}</p>
          <p className="mt-1 text-xs leading-relaxed">{t.dbNotice.body}</p>
        </div>
      )}

      {/* Filter Bar */}
      <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#e6dac8] bg-white p-3.5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="rounded-xl border border-[#e6dac8] bg-[#fbf7f0] px-3 py-2 text-xs font-medium text-[#1f2421] focus:border-[#14532d] focus:outline-none"
          >
            <option value="all">{t.filters.allDistricts}</option>
            {BD_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={milk}
            onChange={(e) => setMilk(e.target.value)}
            className="rounded-xl border border-[#e6dac8] bg-[#fbf7f0] px-3 py-2 text-xs font-medium text-[#1f2421] focus:border-[#14532d] focus:outline-none"
          >
            <option value="all">{t.filters.allMilk}</option>
            {MILK_TYPES.map((m) => (
              <option key={m.value} value={m.value}>
                {locale === "bn" ? `${m.bn} (${m.en})` : m.en}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#e6dac8] bg-[#fbf7f0] px-3 py-2 text-xs font-medium text-[#1f2421] focus:border-[#14532d] focus:outline-none"
          >
            <option value="all">{t.filters.allDrinks}</option>
            {DRINK_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {locale === "bn" ? c.bn : c.en}
              </option>
            ))}
          </select>

          <select
            value={spotType}
            onChange={(e) => setSpotType(e.target.value)}
            className="rounded-xl border border-[#e6dac8] bg-[#fbf7f0] px-3 py-2 text-xs font-medium text-[#1f2421] focus:border-[#14532d] focus:outline-none"
          >
            <option value="all">{t.filters.allTypes}</option>
            {SPOT_TYPES.map((st) => (
              <option key={st.value} value={st.value}>
                {locale === "bn" ? st.bn : st.en}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 lg:justify-end">
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-[#b45309] hover:bg-amber-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.filters.reset}
            </button>
          )}
          <div className="inline-flex rounded-xl border border-[#e6dac8] bg-[#fbf7f0] p-0.5">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                view === "list" ? "bg-[#14532d] text-white" : "text-[#4a524d]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {t.filters.listView}
            </button>
            <button
              type="button"
              onClick={() => setView("map")}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                view === "map" ? "bg-[#14532d] text-white" : "text-[#4a524d]"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              {t.filters.mapView}
            </button>
          </div>
        </div>
      </section>

      {/* Results count */}
      <div className="mt-5 flex items-center justify-between text-xs font-medium text-[#5b635e]">
        <span>
          <strong className="text-[#1f2421]">{filteredSpots.length}</strong> {t.filters.results}
        </span>
      </div>

      {/* Results view */}
      {filteredSpots.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-[#d9cbb5] bg-white p-10 text-center">
          <p className="text-lg font-bold text-[#1f2421]">{t.filters.noResultsTitle}</p>
          <p className="mt-1 text-sm text-[#5b635e]">{t.filters.noResultsBody}</p>
          <Link
            href="/add"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#14532d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
          >
            <Plus className="h-4 w-4" />
            {t.hero.addBtn}
          </Link>
        </div>
      ) : view === "map" ? (
        <div className="mt-4">
          <LeafletMap spots={filteredSpots} heightClass="h-[540px]" />
        </div>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSpots.map((spot) => (
            <SpotCard key={spot.id} spot={spot} />
          ))}
        </div>
      )}
    </div>
  );
}
