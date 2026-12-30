"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, LocateFixed, Plus, Trash2, Upload } from "lucide-react";
import {
  BD_DISTRICTS,
  DISTRICT_CENTERS,
  DRINK_CATEGORIES,
  MILK_TYPES,
  SPOT_TYPES,
  type MilkTypeValue,
} from "@/lib/constants";
import { useLanguage } from "./LanguageProvider";
import { LeafletMap } from "./LeafletMap";

interface OtherDrinkRow {
  category: string;
  name: string;
  priceBdt: string;
}

export function AddSpotForm() {
  const { locale, t } = useLanguage();
  const router = useRouter();

  // Mandatory fields: name & area
  const [name, setName] = useState("");
  const [area, setArea] = useState("");

  // Optional fields
  const [nameEn, setNameEn] = useState("");
  const [district, setDistrict] = useState<string>("Dhaka");
  const [spotType, setSpotType] = useState<string>("tong");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");

  // Hours (optional)
  const [is24Hours, setIs24Hours] = useState(false);
  const [openTime, setOpenTime] = useState("");
  const [closeTime, setCloseTime] = useState("");

  // Dudh Cha Milk Types (optional, per-cup price for each)
  const [dudhMilk, setDudhMilk] = useState<
    Record<MilkTypeValue, { enabled: boolean; price: string }>
  >({
    condensed: { enabled: false, price: "" },
    powder: { enabled: false, price: "" },
    cow: { enabled: false, price: "" },
  });

  // Other Cha & Coffee rows (optional)
  const [otherDrinks, setOtherDrinks] = useState<OtherDrinkRow[]>([]);

  // Live map pin (optional)
  const [pickedCoords, setPickedCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [gpsLoading, setGpsLoading] = useState(false);

  // Photos (optional)
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [pasteUrl, setPasteUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMilk = (value: MilkTypeValue) => {
    setDudhMilk((prev) => ({
      ...prev,
      [value]: { ...prev[value], enabled: !prev[value].enabled },
    }));
  };

  const setMilkPrice = (value: MilkTypeValue, price: string) => {
    setDudhMilk((prev) => ({
      ...prev,
      [value]: { ...prev[value], price },
    }));
  };

  const addDrinkRow = () => {
    setOtherDrinks((prev) => [
      ...prev,
      { category: "rong_cha", name: "", priceBdt: "" },
    ]);
  };

  const updateDrinkRow = (idx: number, patch: Partial<OtherDrinkRow>) => {
    setOtherDrinks((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  };

  const removeDrinkRow = (idx: number) => {
    setOtherDrinks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPickedCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setGpsLoading(false);
      },
      () => {
        setError("Could not read your location. Click directly on the map instead.");
        setGpsLoading(false);
      }
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        return;
      }
      if (data.url) {
        setImageUrls((prev) => [...prev, data.url].slice(0, 6));
      }
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddPasteUrl = () => {
    const trimmed = pasteUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
      setError("Image URL must start with https:// or http://");
      return;
    }
    setImageUrls((prev) => [...prev, trimmed].slice(0, 6));
    setPasteUrl("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Spot name is required / দোকানের নাম লিখুন");
      return;
    }
    if (area.trim().length < 2) {
      setError("Area is mandatory / এলাকা অবশ্যই লিখুন");
      return;
    }

    const drinks: {
      category: string;
      name: string;
      milkType: string;
      priceBdt: number;
    }[] = [];

    for (const meta of MILK_TYPES) {
      const item = dudhMilk[meta.value];
      if (item.enabled && Number(item.price) > 0) {
        drinks.push({
          category: "dudh_cha",
          name: `Dudh Cha (${meta.en})`,
          milkType: meta.value,
          priceBdt: Math.round(Number(item.price)),
        });
      }
    }

    for (const row of otherDrinks) {
      const priceNum = Number(row.priceBdt);
      if (priceNum > 0) {
        const catMeta = DRINK_CATEGORIES.find((c) => c.value === row.category);
        drinks.push({
          category: row.category,
          name: row.name.trim() || catMeta?.en || row.category,
          milkType: "none",
          priceBdt: Math.round(priceNum),
        });
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/spots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          nameEn: nameEn.trim(),
          area: area.trim(),
          district,
          spotType,
          address: address.trim(),
          description: description.trim(),
          is24Hours,
          openTime: is24Hours ? "" : openTime,
          closeTime: is24Hours ? "" : closeTime,
          latitude: pickedCoords?.lat ?? null,
          longitude: pickedCoords?.lng ?? null,
          drinks,
          imageUrls,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to publish spot.");
        return;
      }
      router.push(`/spots/${encodeURIComponent(data.spot.slug)}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const mapCenter = DISTRICT_CENTERS[district] ?? [23.8103, 90.4125];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. Basic Info */}
      <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-[#14532d]">{t.addSpot.basicSection}</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#1f2421]">
              {t.addSpot.spotNameLabel}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.addSpot.spotNamePlaceholder}
              className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1f2421]">
              {t.addSpot.spotNameEnLabel}
            </label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder={t.addSpot.spotNameEnPlaceholder}
              className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#b45309]">
              {t.addSpot.areaLabel}
            </label>
            <input
              type="text"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder={t.addSpot.areaPlaceholder}
              className="mt-1 w-full rounded-xl border-2 border-amber-300 bg-amber-50/40 px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1f2421]">
              {t.addSpot.districtLabel}
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
            >
              {BD_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1f2421]">
              {t.addSpot.spotTypeLabel}
            </label>
            <select
              value={spotType}
              onChange={(e) => setSpotType(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
            >
              {SPOT_TYPES.map((st) => (
                <option key={st.value} value={st.value}>
                  {locale === "bn" ? `${st.bn} (${st.en})` : st.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1f2421]">
              {t.addSpot.addressLabel}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.addSpot.addressPlaceholder}
              className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-semibold text-[#1f2421]">
            {t.addSpot.descLabel}
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t.addSpot.descPlaceholder}
            className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* 2. Opening & Closing Hours */}
      <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-[#14532d]">{t.addSpot.hoursSection}</h2>

        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#1f2421]">
          <input
            type="checkbox"
            checked={is24Hours}
            onChange={(e) => setIs24Hours(e.target.checked)}
            className="h-4 w-4 accent-[#14532d]"
          />
          {t.addSpot.open24hLabel}
        </label>

        {!is24Hours && (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#1f2421]">
                {t.addSpot.openTimeLabel}
              </label>
              <input
                type="time"
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1f2421]">
                {t.addSpot.closeTimeLabel}
              </label>
              <input
                type="time"
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3.5 py-2.5 text-sm focus:border-[#14532d] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* 3. Dudh Cha Milk Types (Condensed / Powder / Real Cow Milk) */}
      <section className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/70 to-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-[#14532d]">{t.addSpot.dudhSection}</h2>
        <p className="mt-1 text-xs text-[#5b635e]">{t.addSpot.dudhHint}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {MILK_TYPES.map((meta) => {
            const state = dudhMilk[meta.value];
            return (
              <div
                key={meta.value}
                className={`rounded-xl border p-3.5 transition ${
                  state.enabled
                    ? "border-[#14532d] bg-white shadow-sm"
                    : "border-[#dfd1be] bg-[#fbf7f0]/70"
                }`}
              >
                <label className="flex cursor-pointer items-start gap-2">
                  <input
                    type="checkbox"
                    checked={state.enabled}
                    onChange={() => toggleMilk(meta.value)}
                    className="mt-1 h-4 w-4 accent-[#14532d]"
                  />
                  <div>
                    <div className="text-sm font-bold text-[#1f2421]">
                      {locale === "bn" ? meta.bn : meta.en}
                    </div>
                    <div className="text-[11px] text-[#7a827d]">
                      {locale === "bn" ? meta.en : meta.bn}
                    </div>
                  </div>
                </label>

                {state.enabled && (
                  <div className="mt-3">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#14532d]">
                        ৳
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={2000}
                        value={state.price}
                        onChange={(e) => setMilkPrice(meta.value, e.target.value)}
                        placeholder={t.addSpot.pricePlaceholder}
                        className="w-full rounded-lg border border-[#d9cbb5] bg-[#fbf7f0] py-2 pl-7 pr-3 text-sm font-semibold focus:border-[#14532d] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Other Cha & Coffee Menu */}
      <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#14532d]">
            {t.addSpot.otherDrinksSection}
          </h2>
          <button
            type="button"
            onClick={addDrinkRow}
            className="inline-flex items-center gap-1 rounded-full border border-[#14532d] px-3 py-1.5 text-xs font-semibold text-[#14532d] hover:bg-[#14532d]/5"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.addSpot.addDrinkBtn}
          </button>
        </div>

        {otherDrinks.length > 0 && (
          <div className="mt-4 space-y-2.5">
            {otherDrinks.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded-xl border border-[#eee3d2] bg-[#fbf7f0] p-3 sm:grid-cols-12 sm:items-center"
              >
                <select
                  value={row.category}
                  onChange={(e) => updateDrinkRow(idx, { category: e.target.value })}
                  className="rounded-lg border border-[#d9cbb5] bg-white px-2.5 py-2 text-xs font-medium sm:col-span-4"
                >
                  {DRINK_CATEGORIES.filter((c) => c.value !== "dudh_cha").map((c) => (
                    <option key={c.value} value={c.value}>
                      {locale === "bn" ? `${c.bn} (${c.en})` : c.en}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => updateDrinkRow(idx, { name: e.target.value })}
                  placeholder={t.addSpot.drinkNamePlaceholder}
                  className="rounded-lg border border-[#d9cbb5] bg-white px-2.5 py-2 text-xs sm:col-span-5"
                />
                <div className="flex items-center gap-2 sm:col-span-3">
                  <div className="relative flex-1">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#14532d]">
                      ৳
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={row.priceBdt}
                      onChange={(e) => updateDrinkRow(idx, { priceBdt: e.target.value })}
                      placeholder="Price"
                      className="w-full rounded-lg border border-[#d9cbb5] bg-white py-2 pl-6 pr-2 text-xs font-semibold"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDrinkRow(idx)}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    aria-label="Remove drink"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Live Map Location Picker */}
      <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#14532d]">{t.addSpot.mapSection}</h2>
            <p className="mt-0.5 text-xs text-[#5b635e]">{t.addSpot.mapHint}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUseGps}
              disabled={gpsLoading}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#14532d] px-3 py-1.5 text-xs font-semibold text-[#14532d] hover:bg-[#14532d]/5"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              {gpsLoading ? "Locating..." : t.addSpot.useGpsBtn}
            </button>
            {pickedCoords && (
              <button
                type="button"
                onClick={() => setPickedCoords(null)}
                className="text-xs font-medium text-red-700 hover:underline"
              >
                {t.addSpot.clearPinBtn}
              </button>
            )}
          </div>
        </div>

        <div className="mt-3">
          <LeafletMap
            center={pickedCoords ? [pickedCoords.lat, pickedCoords.lng] : mapCenter}
            zoom={12}
            heightClass="h-[320px]"
            pickedCoords={pickedCoords}
            onPick={(lat, lng) => setPickedCoords({ lat, lng })}
          />
          {pickedCoords && (
            <p className="mt-2 text-xs font-medium text-[#14532d]">
              Pinned: {pickedCoords.lat}, {pickedCoords.lng}
            </p>
          )}
        </div>
      </section>

      {/* 6. Photos (Optional) */}
      <section className="rounded-2xl border border-[#e6dac8] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-[#14532d]">{t.addSpot.photosSection}</h2>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#14532d] bg-[#14532d]/5 px-4 py-2.5 text-xs font-semibold text-[#14532d] hover:bg-[#14532d]/10">
            <Upload className="h-4 w-4" />
            {uploading ? t.addSpot.uploading : t.addSpot.uploadBtn}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <div className="flex flex-1 items-center gap-2">
            <input
              type="url"
              value={pasteUrl}
              onChange={(e) => setPasteUrl(e.target.value)}
              placeholder={t.addSpot.orPasteUrl}
              className="flex-1 rounded-xl border border-[#d9cbb5] bg-[#fbf7f0] px-3 py-2 text-xs focus:border-[#14532d] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddPasteUrl}
              className="inline-flex items-center gap-1 rounded-xl border border-[#d9cbb5] bg-white px-3 py-2 text-xs font-semibold text-[#1f2421] hover:bg-[#f3eadc]"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {t.addSpot.addUrlBtn}
            </button>
          </div>
        </div>

        {imageUrls.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {imageUrls.map((url, idx) => (
              <div
                key={idx}
                className="relative overflow-hidden rounded-xl border border-[#e6dac8]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Spot preview ${idx + 1}`} className="h-24 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute right-1.5 top-1.5 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-2xl bg-[#14532d] px-6 py-4 text-base font-bold text-white shadow-md transition hover:bg-[#166534] disabled:opacity-60"
      >
        {submitting ? t.addSpot.submitting : t.addSpot.submitBtn}
      </button>
    </form>
  );
}
