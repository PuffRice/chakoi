"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  Coffee,
  ExternalLink,
  MapPin,
  Star,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { SpotReviewItem, SpotWithDetails } from "@/lib/spots";
import {
  MILK_TYPES,
  formatTime12h,
  getDrinkCategoryLabel,
  getSpotTypeLabel,
} from "@/lib/constants";
import { useLanguage } from "./LanguageProvider";
import { LeafletMap } from "./LeafletMap";

interface SpotDetailClientProps {
  spot: SpotWithDetails;
  initialReviews: SpotReviewItem[];
  currentUser: SessionUser | null;
}

export function SpotDetailClient({
  spot,
  initialReviews,
  currentUser,
}: SpotDetailClientProps) {
  const { locale, t } = useLanguage();
  const router = useRouter();

  const [reviews, setReviews] = useState<SpotReviewItem[]>(initialReviews);
  const [avgRating, setAvgRating] = useState(spot.avgRating);
  const [reviewCount, setReviewCount] = useState(spot.reviewCount);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const dudhChaDrinks = spot.drinks.filter(
    (d) =>
      d.category === "dudh_cha" &&
      (d.milkType === "condensed" || d.milkType === "powder" || d.milkType === "cow")
  );
  const otherDrinks = spot.drinks.filter(
    (d) =>
      !(
        d.category === "dudh_cha" &&
        (d.milkType === "condensed" || d.milkType === "powder" || d.milkType === "cow")
      )
  );

  const hasCoords =
    typeof spot.latitude === "number" && typeof spot.longitude === "number";
  const canDelete =
    currentUser && (currentUser.id === spot.createdById || currentUser.role === "admin");

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/spots/${encodeURIComponent(spot.slug)}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit review");
        return;
      }

      const nextReview: SpotReviewItem = {
        id: data.review.id,
        rating: data.review.rating,
        comment: data.review.comment,
        createdAt: new Date(data.review.createdAt),
        userName: data.review.userName,
        userId: data.review.userId,
      };
      const updated = [nextReview, ...reviews];
      setReviews(updated);
      setReviewCount(updated.length);
      setAvgRating(updated.reduce((acc, r) => acc + r.rating, 0) / updated.length);
      setComment("");
      setRating(5);
      router.refresh();
    } catch {
      setError("Network error while posting review.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(t.detail.confirmDelete)) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/spots/${encodeURIComponent(spot.slug)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/");
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#14532d] border border-[#e6dac8] hover:bg-[#f3eadc]"
        >
          {t.detail.backToExplore}
        </Link>

        {canDelete && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.detail.deleteSpot}
          </button>
        )}
      </div>

      {/* Header card */}
      <div className="mt-4 overflow-hidden rounded-3xl border border-[#e6dac8] bg-white shadow-sm">
        {/* Photos gallery or hero banner */}
        {spot.images.length > 0 ? (
          <div className="grid gap-1 bg-[#f4ece0] sm:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={spot.images[0].url}
              alt={spot.name}
              className={`h-64 w-full object-cover sm:h-80 ${
                spot.images.length === 1 ? "sm:col-span-2" : ""
              }`}
            />
            {spot.images.length > 1 && (
              <div className="grid grid-cols-2 gap-1">
                {spot.images.slice(1, 5).map((img) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={img.id}
                    src={img.url}
                    alt={img.caption ?? spot.name}
                    className="h-32 w-full object-cover sm:h-[158px]"
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center bg-gradient-to-br from-[#14532d]/10 via-[#f3e8d6] to-[#d97706]/15 text-[#14532d]/50">
            <Coffee className="h-12 w-12" />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-[#14532d]/10 px-3 py-1 text-xs font-semibold text-[#14532d]">
                {getSpotTypeLabel(spot.spotType, locale)}
              </span>
              <h1 className="mt-2 text-2xl font-bold text-[#1f2421] sm:text-3xl">
                {spot.name}
              </h1>
              {spot.nameEn && spot.nameEn !== spot.name && (
                <p className="text-sm font-medium text-[#7a827d]">{spot.nameEn}</p>
              )}
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#b45309]">
                <MapPin className="h-4 w-4 shrink-0" />
                {spot.area} • {spot.district}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5">
              <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
              <div>
                <div className="text-lg font-bold leading-none text-amber-950">
                  {reviewCount > 0 ? avgRating.toFixed(1) : "—"}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-amber-800">
                  {reviewCount} {t.card.reviews}
                </div>
              </div>
            </div>
          </div>

          {spot.description && (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#3d4540]">
              {spot.description}
            </p>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Left column: Dudh Cha + Menu + Reviews */}
        <div className="space-y-6 lg:col-span-2">
          {/* Dudh Cha Milk Types Highlight */}
          {dudhChaDrinks.length > 0 && (
            <section className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/80 to-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-[#1f2421]">{t.detail.dudhChaTitle}</h2>
              <p className="mt-0.5 text-xs text-[#5b635e]">{t.detail.dudhChaSubtitle}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {MILK_TYPES.map((milkMeta) => {
                  const found = dudhChaDrinks.find((d) => d.milkType === milkMeta.value);
                  return (
                    <div
                      key={milkMeta.value}
                      className={`rounded-xl border p-3.5 transition ${
                        found
                          ? "border-[#14532d]/30 bg-white shadow-sm"
                          : "border-dashed border-[#e0d4c3] bg-[#fbf7f0]/60 opacity-55"
                      }`}
                    >
                      <div className="text-xs font-bold text-[#1f2421]">
                        {locale === "bn" ? milkMeta.bn : milkMeta.en}
                      </div>
                      <div className="text-[11px] text-[#7a827d]">
                        {locale === "bn" ? milkMeta.en : milkMeta.bn}
                      </div>
                      <div className="mt-2.5 text-sm font-bold text-[#14532d]">
                        {found ? (
                          <>
                            ৳{found.priceBdt}{" "}
                            <span className="text-[11px] font-medium text-[#7a827d]">
                              {t.detail.perCup}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-medium text-[#8a928d]">
                            Not listed
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Full Menu */}
          <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#1f2421]">{t.detail.fullMenuTitle}</h2>
            {otherDrinks.length === 0 && dudhChaDrinks.length === 0 ? (
              <p className="mt-2 text-sm text-[#7a827d]">{t.detail.noMenu}</p>
            ) : (
              <div className="mt-3 divide-y divide-[#f0e7da]">
                {spot.drinks.map((drink) => {
                  const milkMeta = MILK_TYPES.find((m) => m.value === drink.milkType);
                  return (
                    <div
                      key={drink.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#1f2421]">
                          {drink.name}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#7a827d]">
                          <span>{getDrinkCategoryLabel(drink.category, locale)}</span>
                          {milkMeta && (
                            <span
                              className={`rounded-full border px-2 py-0.5 font-semibold ${milkMeta.badgeClass}`}
                            >
                              {locale === "bn" ? milkMeta.shortBn : milkMeta.shortEn}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg bg-[#fbf7f0] px-2.5 py-1 text-sm font-bold text-[#14532d] border border-[#e6dac8]">
                        ৳{drink.priceBdt}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Reviews */}
          <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#1f2421]">
              {t.detail.reviewsTitle} ({reviewCount})
            </h2>

            {/* Review Form */}
            {currentUser ? (
              <form
                onSubmit={handleReviewSubmit}
                className="mt-4 rounded-xl border border-[#e6dac8] bg-[#fbf7f0] p-4"
              >
                <p className="text-sm font-bold text-[#1f2421]">
                  {t.detail.writeReviewTitle}
                </p>

                <div className="mt-2 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-0.5 transition hover:scale-110"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= rating
                            ? "fill-amber-400 text-amber-500"
                            : "text-[#cbbca6]"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-[#5b635e]">
                    {rating}/5
                  </span>
                </div>

                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder={t.detail.commentPlaceholder}
                  className="mt-3 w-full rounded-xl border border-[#dfd1be] bg-white px-3.5 py-2.5 text-sm text-[#1f2421] focus:border-[#14532d] focus:outline-none"
                />

                {error && <p className="mt-2 text-xs font-medium text-red-700">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-3 rounded-xl bg-[#14532d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#166534] disabled:opacity-60"
                >
                  {submitting ? t.detail.submitting : t.detail.submitReview}
                </button>
              </form>
            ) : (
              <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-[#d9cbb5] bg-[#fbf7f0] p-4 sm:flex-row sm:items-center">
                <p className="text-sm text-[#4a524d]">{t.detail.loginToReview}</p>
                <div className="flex shrink-0 gap-2">
                  <Link
                    href="/login"
                    className="rounded-lg border border-[#14532d] px-3 py-1.5 text-xs font-semibold text-[#14532d] hover:bg-[#14532d]/5"
                  >
                    {t.nav.login}
                  </Link>
                  <Link
                    href="/signup"
                    className="rounded-lg bg-[#14532d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#166534]"
                  >
                    {t.nav.signup}
                  </Link>
                </div>
              </div>
            )}

            {/* Reviews list */}
            <div className="mt-5 space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-[#7a827d]">
                  এখনো কোনো রিভিউ নেই। প্রথম রিভিউটি আপনিই দিন!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[#f0e7da] bg-[#fdfbf8] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1f2421]">
                        <UserIcon className="h-3.5 w-3.5 text-[#14532d]" />
                        {rev.userName}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        {rev.rating}.0
                      </span>
                    </div>
                    {rev.comment && (
                      <p className="mt-2 text-sm leading-relaxed text-[#3d4540]">
                        {rev.comment}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right column: Hours, Address, Live Map */}
        <div className="space-y-6">
          {/* Hours */}
          <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#1f2421]">
              <Clock className="h-4 w-4 text-[#14532d]" />
              {t.detail.hoursTitle}
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#14532d]">
              {spot.is24Hours
                ? t.detail.open24h
                : spot.openTime && spot.closeTime
                ? `${formatTime12h(spot.openTime)} – ${formatTime12h(spot.closeTime)}`
                : t.detail.hoursNotAdded}
            </p>
          </section>

          {/* Address */}
          <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#1f2421]">
              <MapPin className="h-4 w-4 text-[#b45309]" />
              {t.detail.addressTitle}
            </h2>
            <p className="mt-2 text-sm font-medium text-[#1f2421]">
              {spot.area}, {spot.district}
            </p>
            <p className="mt-1 text-xs text-[#5b635e]">
              {spot.address || t.detail.noAddress}
            </p>
          </section>

          {/* Live Map */}
          <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-[#1f2421]">{t.detail.liveMapTitle}</h2>
            <div className="mt-3">
              {hasCoords ? (
                <>
                  <LeafletMap
                    spots={[spot]}
                    center={[spot.latitude as number, spot.longitude as number]}
                    zoom={15}
                    heightClass="h-[260px]"
                  />
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${spot.latitude},${spot.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#14532d] px-3 py-2 text-xs font-semibold text-[#14532d] hover:bg-[#14532d]/5"
                  >
                    {t.detail.openInMaps}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </>
              ) : (
                <p className="rounded-xl bg-[#fbf7f0] p-4 text-xs text-[#7a827d]">
                  {t.detail.noCoords}
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
