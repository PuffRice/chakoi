"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { SpotWithDetails } from "@/lib/spots";
import { LeafletMap } from "./LeafletMap";
import { useLanguage } from "./LanguageProvider";

export function MapPageClient({ spots }: { spots: SpotWithDetails[] }) {
  const { locale, t } = useLanguage();
  const pinnedCount = spots.filter(
    (s) => typeof s.latitude === "number" && typeof s.longitude === "number"
  ).length;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#14532d]">
            {locale === "bn" ? "বাংলাদেশ লাইভ চা ম্যাপ" : "Bangladesh Live Cha Map"}
          </h1>
          <p className="mt-0.5 text-xs text-[#5b635e]">
            {pinnedCount}{" "}
            {locale === "bn"
              ? "টি স্পট ম্যাপে পিন করা আছে — পিনে ক্লিক করে দাম ও দুধ চায়ের ধরন দেখুন।"
              : "spots pinned on the map — click any pin to see prices & dudh cha milk types."}
          </p>
        </div>

        <Link
          href="/add"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#14532d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534]"
        >
          <Plus className="h-4 w-4" />
          {t.nav.addSpot}
        </Link>
      </div>

      <div className="mt-5">
        <LeafletMap spots={spots} heightClass="h-[70vh]" />
      </div>
    </div>
  );
}
