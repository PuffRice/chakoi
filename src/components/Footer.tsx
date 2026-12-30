"use client";

import React from "react";
import Link from "next/link";
import { Coffee } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-16 border-t border-[#e6dac8] bg-[#f4ece0]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left">
        <div>
          <div className="flex items-center justify-center gap-2 text-[#14532d] sm:justify-start">
            <Coffee className="h-4 w-4" />
            <span className="font-bold">চা কই?</span>
            <span className="text-xs font-medium text-[#b45309]">(Cha koi?)</span>
          </div>
          <p className="mt-1 text-xs text-[#5b635e]">{t.footer.line1}</p>
          <p className="mt-0.5 text-[11px] text-[#7a827d]">{t.footer.line2}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-[#3d4540]">
          <Link href="/" className="hover:text-[#14532d]">
            {t.nav.explore}
          </Link>
          <Link href="/map" className="hover:text-[#14532d]">
            {t.nav.map}
          </Link>
          <Link href="/add" className="hover:text-[#14532d]">
            {t.nav.addSpot}
          </Link>
        </div>
      </div>
    </footer>
  );
}
