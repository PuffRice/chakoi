"use client";

import React, { useEffect, useRef } from "react";
import type { Map as LeafletMapType, Marker as LeafletMarkerType } from "leaflet";
import { BANGLADESH_CENTER, formatPriceRange } from "@/lib/constants";

export interface MapSpotMarker {
  id: string;
  slug: string;
  name: string;
  area: string;
  district: string;
  latitude: number | null;
  longitude: number | null;
  avgRating: number;
  reviewCount: number;
  drinks: { priceBdt: number; milkType: string | null }[];
}

interface LeafletMapProps {
  spots?: MapSpotMarker[];
  center?: [number, number];
  zoom?: number;
  heightClass?: string;
  pickedCoords?: { lat: number; lng: number } | null;
  onPick?: (lat: number, lng: number) => void;
}

export function LeafletMap({
  spots = [],
  center = BANGLADESH_CENTER,
  zoom = 7,
  heightClass = "h-[420px]",
  pickedCoords = null,
  onPick,
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMapType | null>(null);
  const pickMarkerRef = useRef<LeafletMarkerType | null>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    let active = true;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (!active || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center,
        zoom,
        scrollWheelZoom: true,
      });

      // Free, clean CartoDB Positron / OSM tiles — zero API key required
      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      const createTeaIcon = () =>
        L.divIcon({
          className: "chakoi-pin",
          html: '<div class="chakoi-pin-dot" aria-hidden="true">☕</div>',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -14],
        });

      const validSpots = spots.filter(
        (s): s is MapSpotMarker & { latitude: number; longitude: number } =>
          typeof s.latitude === "number" &&
          typeof s.longitude === "number" &&
          Number.isFinite(s.latitude) &&
          Number.isFinite(s.longitude)
      );

      for (const spot of validSpots) {
        const marker = L.marker([spot.latitude, spot.longitude], {
          icon: createTeaIcon(),
        }).addTo(map);

        // Safe DOM popup (no raw HTML string interpolation -> XSS safe)
        const popupEl = document.createElement("div");
        popupEl.style.minWidth = "170px";

        const titleEl = document.createElement("div");
        titleEl.textContent = spot.name;
        titleEl.style.fontWeight = "700";
        titleEl.style.fontSize = "14px";
        titleEl.style.color = "#14532d";
        popupEl.appendChild(titleEl);

        const areaEl = document.createElement("div");
        areaEl.textContent = `${spot.area}, ${spot.district}`;
        areaEl.style.fontSize = "12px";
        areaEl.style.color = "#5b635e";
        areaEl.style.marginTop = "2px";
        popupEl.appendChild(areaEl);

        const metaEl = document.createElement("div");
        metaEl.style.fontSize = "12px";
        metaEl.style.marginTop = "4px";
        metaEl.style.color = "#b45309";
        metaEl.style.fontWeight = "600";
        const ratingText =
          spot.reviewCount > 0 ? `★ ${spot.avgRating.toFixed(1)}` : "New";
        const priceText = spot.drinks.length > 0 ? ` • ${formatPriceRange(spot.drinks)}` : "";
        metaEl.textContent = `${ratingText}${priceText}`;
        popupEl.appendChild(metaEl);

        const linkEl = document.createElement("a");
        linkEl.href = `/spots/${encodeURIComponent(spot.slug)}`;
        linkEl.textContent = "বিস্তারিত / Details →";
        linkEl.style.display = "inline-block";
        linkEl.style.marginTop = "6px";
        linkEl.style.fontSize = "12px";
        linkEl.style.fontWeight = "600";
        linkEl.style.color = "#14532d";
        linkEl.style.textDecoration = "underline";
        popupEl.appendChild(linkEl);

        marker.bindPopup(popupEl);
      }

      if (validSpots.length > 1 && !onPickRef.current) {
        const bounds = L.latLngBounds(validSpots.map((s) => [s.latitude, s.longitude]));
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
      } else if (validSpots.length === 1 && !onPickRef.current) {
        map.setView([validSpots[0].latitude, validSpots[0].longitude], 15);
      }

      if (onPickRef.current) {
        map.on("click", (e) => {
          const { lat, lng } = e.latlng;
          if (pickMarkerRef.current) {
            pickMarkerRef.current.setLatLng([lat, lng]);
          } else {
            pickMarkerRef.current = L.marker([lat, lng], {
              icon: createTeaIcon(),
            }).addTo(map);
          }
          onPickRef.current?.(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
        });
      }

      if (pickedCoords) {
        pickMarkerRef.current = L.marker([pickedCoords.lat, pickedCoords.lng], {
          icon: createTeaIcon(),
        }).addTo(map);
        map.setView([pickedCoords.lat, pickedCoords.lng], 14);
      }

      mapRef.current = map;
    }

    initMap();

    return () => {
      active = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        pickMarkerRef.current = null;
      }
    };
    // Re-init map when the filtered spots list changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spots.map((s) => s.id).join(","), Boolean(onPick)]);

  // Update picked marker when GPS button updates coords
  useEffect(() => {
    async function syncMarker() {
      if (!mapRef.current || !onPick) return;
      const L = (await import("leaflet")).default;
      if (!pickedCoords) {
        if (pickMarkerRef.current) {
          pickMarkerRef.current.remove();
          pickMarkerRef.current = null;
        }
        return;
      }
      if (pickMarkerRef.current) {
        pickMarkerRef.current.setLatLng([pickedCoords.lat, pickedCoords.lng]);
      } else {
        pickMarkerRef.current = L.marker([pickedCoords.lat, pickedCoords.lng], {
          icon: L.divIcon({
            className: "chakoi-pin",
            html: '<div class="chakoi-pin-dot" aria-hidden="true">☕</div>',
            iconSize: [30, 30],
            iconAnchor: [15, 15],
          }),
        }).addTo(mapRef.current);
      }
      mapRef.current.setView([pickedCoords.lat, pickedCoords.lng], 15);
    }
    syncMarker();
  }, [pickedCoords?.lat, pickedCoords?.lng, onPick]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-2xl border border-[#e6dac8] bg-[#efe6d8] shadow-sm ${heightClass}`}
    />
  );
}
