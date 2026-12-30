"use client";

import React from "react";
import Link from "next/link";
import { Clock, Coffee, MapPin, Star } from "lucide-react";
import type { SpotWithDetails } from "@/lib/spots";
import {
  MILK_TYPES,
  formatPriceRange,
  formatTime12h,
  getSpotTypeLabel,
} from "@/lib/constants";
import { useLanguage } from "./LanguageProvider";

export function SpotCard({ spot }: { spot: SpotWithDetails }) {
  const { locale, t } = useLanguage();
  const coverUrl = spot.images[0]?.url;

  const dudhChaDrinks = spot.drinks.filter(
    (d) =>
      d.category === "dudh_cha" &&
      (d.milkType === "condensed" || d.milkType === "powder" || d.milkType === "cow")
  );

  const hasHours = spot.is24Hours || (spot.openTime && spot.closeTime);

  return (
    <Link
      href={`/spots/${spot.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#e6dac8] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#c9b79c] hover:shadow-md"
    >
      {/* Photo or warm fallback */}
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#14532d]/10 via-[#f3e8d6] to-[#d97706]/15">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverUrl}
            alt={spot.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-[#14532d]/50">
            <Coffee className="h-10 w-10" />
            <span className="text-xs font-medium">{getSpotTypeLabel(spot.spotType, locale)}</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#14532d] shadow-sm backdrop-blur">
            {getSpotTypeLabel(spot.spotType, locale)}
          </span>
        </div>

        <div className="absolute right-3 top-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#1f2421]/85 px-2.5 py-1 text-xs font-semibold text-amber-300 shadow-sm backdrop-blur">
            <Star className="h-3.5 w-3.5 fill-amber-300" />
            {spot.reviewCount > 0 ? spot.avgRating.toFixed(1) : t.card.noReviews}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#1f2421] group-hover:text-[#14532d]">
              {spot.name}
            </h3>
            {spot.nameEn && spot.nameEn !== spot.name && (
              <p className="text-xs font-medium text-[#7a827d]">{spot.nameEn}</p>
            )}
          </div>
          {spot.drinks.length > 0 && (
            <span className="shrink-0 rounded-lg bg-[#fbf7f0] px-2 py-1 text-xs font-bold text-[#b45309] border border-[#eadcc6]">
              {formatPriceRange(spot.drinks)}
            </span>
          )}
        </div>

        {/* Area & District */}
        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#4a524d]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#b45309]" />
          <span className="truncate">
            {spot.area} • {spot.district}
          </span>
        </div>

        {/* Dudh Cha Milk Types Badges */}
        {dudhChaDrinks.length > 0 && (
          <div className="mt-3 rounded-xl bg-[#fbf7f0] p-2.5 border border-[#eee3d2]">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#7a827d]">
              {t.card.dudhChaMilk}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {dudhChaDrinks.map((d) => {
                const meta = MILK_TYPES.find((m) => m.value === d.milkType);
                if (!meta) return null;
                return (
                  <span
                    key={d.id}
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                  >
                    {locale === "bn" ? meta.shortBn : meta.shortEn}
                    <span className="opacity-80">৳{d.priceBdt}</span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer metadata */}
        <div className="mt-auto flex items-center justify-between pt-3 text-xs text-[#5b635e]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {!hasHours
              ? "—"
              : spot.is24Hours
              ? t.card.open24h
              : `${formatTime12h(spot.openTime)} – ${formatTime12h(spot.closeTime)}`}
          </span>
          <span className="font-semibold text-[#14532d] group-hover:underline">
            {t.card.viewDetails}
          </span>
        </div>
      </div>
    </Link>
  );
}
