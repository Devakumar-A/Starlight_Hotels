/* global process */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const dataDir = path.join(projectRoot, "src", "data");
const locationsFilePath = path.join(dataDir, "hotelLocations.json");
const overridesFilePath = path.join(dataDir, "hotelLocationOverrides.json");

const COLORS = [
  "#e4572e",
  "#1a73e8",
  "#17a589",
  "#8e44ad",
  "#f39c12",
  "#c0392b",
  "#16a085",
  "#d35400",
  "#2c3e50",
  "#27ae60",
  "#6c5ce7",
  "#e84393",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function getSupabaseConfig() {
  let url = process.env.VITE_SUPABASE_URL;
  let key =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  if (url && key) return { url, key };

  if (typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(path.join(projectRoot, ".env.local"));
    } catch {
      /* ignore */
    }
    try {
      process.loadEnvFile(path.join(projectRoot, ".env"));
    } catch {
      /* ignore */
    }
  }

  url = process.env.VITE_SUPABASE_URL;
  key =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  return {
    url: url || "https://useiefsdsvidgkvrtfsj.supabase.co",
    key: key || "sb_publishable_agKbbIR8oHP0ALZk8lkgJw_0f2e958-",
  };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function resolveCoordsFromGooglePlaceId(placeId) {
  if (!placeId || typeof placeId !== "string") return null;

  try {
    const placeUrl = `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(
      placeId.trim()
    )}`;
    const res = await fetchWithTimeout(
      placeUrl,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
      },
      15000
    );

    if (!res.ok) return null;
    const html = await res.text();
    const pbMatch = html.match(/pb=([^"&]+)/);
    if (!pbMatch) return null;

    const previewUrl = `https://www.google.com/maps/preview/place?authuser=0&hl=en&gl=in&pb=${pbMatch[1]}`;
    const previewRes = await fetchWithTimeout(
      previewUrl,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      },
      15000
    );

    if (!previewRes.ok) return null;
    const rawText = await previewRes.text();
    const cleaned = rawText.replace(/^\)\]\}'\s*/, "");
    const parsed = JSON.parse(cleaned);
    const placeInfo = parsed?.[6];
    const coordsArr = placeInfo?.[9];
    const lat = typeof coordsArr?.[2] === "number" ? coordsArr[2] : null;
    const lng = typeof coordsArr?.[3] === "number" ? coordsArr[3] : null;

    if (lat != null && lng != null && !Number.isNaN(lat) && !Number.isNaN(lng)) {
      const addr =
        typeof placeInfo?.[39] === "string"
          ? placeInfo[39]
          : Array.isArray(placeInfo?.[2])
            ? placeInfo[2].join(", ")
            : null;
      return {
        lat,
        lng,
        source: "google_place_id",
        placeId: placeInfo?.[78] || placeId.trim(),
        resolvedAddress: addr,
      };
    }
  } catch (err) {
    console.warn(
      `[sync-locations] Google Place ID lookup failed for ${placeId}: ${err.message}`
    );
  }

  return null;
}

async function geocodeAddress(hotel) {
  const queries = [
    `${hotel.hotel_name}, ${hotel.address}, ${hotel.city}, India`,
    `${hotel.address}, ${hotel.city}, India`,
    `${hotel.hotel_name}, ${hotel.city}, India`,
    `${hotel.city}, Tamil Nadu, India`,
  ].filter(Boolean);

  for (const q of queries) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        q
      )}`;
      const res = await fetchWithTimeout(url, {
        headers: {
          "User-Agent": "StarlightHotels/1.0 (starlighthotels.in)",
          Accept: "application/json",
        },
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0 && data[0].lat && data[0].lon) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          source: "nominatim",
        };
      }
    } catch {
      // try next query
    }
    await sleep(1100);
  }
  return null;
}

const overpassClusterCache = [];

async function queryOverpass(lat, lng) {
  for (const cached of overpassClusterCache) {
    if (haversineDistanceKm(lat, lng, cached.lat, cached.lng) <= 12) {
      return cached.elements;
    }
  }

  const overpassQuery = `
[out:json][timeout:45];
(
  node["tourism"~"^(attraction|museum|viewpoint|theme_park)$"](around:28000,${lat},${lng});
  way["tourism"~"^(attraction|museum|viewpoint|theme_park)$"](around:28000,${lat},${lng});
  node["natural"="beach"](around:28000,${lat},${lng});
  way["natural"="beach"](around:28000,${lat},${lng});
  node["historic"](around:28000,${lat},${lng});
  way["historic"](around:28000,${lat},${lng});
  node["leisure"="park"](around:28000,${lat},${lng});
  way["leisure"="park"](around:28000,${lat},${lng});

  node["amenity"="place_of_worship"](around:18000,${lat},${lng});
  way["amenity"="place_of_worship"](around:18000,${lat},${lng});

  node["amenity"="hospital"](around:18000,${lat},${lng});
  way["amenity"="hospital"](around:18000,${lat},${lng});

  node["railway"="station"](around:50000,${lat},${lng});
  node["amenity"="bus_station"](around:50000,${lat},${lng});
  way["amenity"="bus_station"](around:50000,${lat},${lng});
  node["aeroway"="aerodrome"](around:50000,${lat},${lng});
  way["aeroway"="aerodrome"](around:50000,${lat},${lng});
);
out center tags;
`;

  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  ];

  for (const endpoint of endpoints) {
    try {
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "StarlightHotels/1.0 (starlighthotels.in)",
          },
          body: `data=${encodeURIComponent(overpassQuery)}`,
        },
        45000
      );

      if (!res.ok) continue;
      const json = await res.json();
      if (Array.isArray(json?.elements)) {
        overpassClusterCache.push({ lat, lng, elements: json.elements });
        return json.elements;
      }
    } catch {
      // try backup
    }
  }

  return [];
}

function isExcludedLandmark(tags, name, tab) {
  if (!name || typeof name !== "string") return true;
  const trimmed = name.trim();
  if (!trimmed) return true;

  // Exclude names without Latin letters (pure non-Latin scripts or pure numbers like "33")
  if (!/[A-Za-z]{2,}/.test(trimmed)) return true;

  // Exclude bus stops & schedule strings mistakenly tagged as attractions, and generic names
  if (
    /\b(bus\s*stop|temporary)\b/i.test(trimmed) ||
    /\b\d{1,2}\s*(am|pm)\b/i.test(trimmed) ||
    /^(bus\s*stand|mandir|mosque|temple|church|koil|hospital|park)$/i.test(trimmed)
  ) {
    return true;
  }

  if (tab === "transport") {
    return false;
  }

  // Exclude statues, memorials, wayside shrines, roads, junctions, shops, offices
  if (
    tags.tourism === "artwork" ||
    tags.artwork_type === "statue" ||
    Boolean(tags.memorial) ||
    Boolean(tags.shop) ||
    Boolean(tags.office) ||
    Boolean(tags.highway) ||
    Boolean(tags.junction) ||
    tags.amenity === "wayside_shrine"
  ) {
    return true;
  }

  const excludedHistoric = new Set([
    "memorial",
    "wayside_shrine",
    "wayside_cross",
    "milestone",
    "boundary_stone",
    "bust",
  ]);
  if (tags.historic && excludedHistoric.has(tags.historic)) {
    return true;
  }
  if (
    tags.historic === "monument" &&
    tags.tourism !== "attraction" &&
    tags.tourism !== "museum" &&
    tags.amenity !== "place_of_worship"
  ) {
    return true;
  }

  if (
    /\b(statue|memorial|bust|samadhi|pillar|roundabout|circle|junction|flyover|signal|cross\s*road|road|street|lane|avenue|bypass|highway|shop|store|mart|supermarket|showroom|bakery|pharmacy|office|bank|atm|post\s*office|shrine|sub\s*cent(re|er)|health\s*cent(re|er)|primary\s*health|phc|uphc|polyclinic|dispensary|clinic|maternity|nursing\s*home|papiers\s+faits|auto\s*stand|drums\s*class|tuition|coaching|salon)\b/i.test(
      trimmed
    ) ||
    /\bpark\s*[-#]?\s*\d+\b/i.test(trimmed)
  ) {
    return true;
  }

  return false;
}

function normalizeLandmarkName(tags, rawName, cat) {
  let name = rawName.trim();
  if (tags.natural === "beach" && !/\b(beach|point|bay|coast)\b/i.test(name)) {
    name = `${name} Beach`;
  }
  if (cat === "Railway" && !/\b(station|junction|central|egmore|halt|termin)/i.test(name)) {
    name = `${name} Railway Station`;
  }
  return name;
}

function getPriorityScore(tags, distKm, tab) {
  if (tab === "transport") return distKm;
  const hasWiki = Boolean(tags.wikipedia || tags.wikidata);
  const isAttractionOrBeach =
    tags.tourism === "attraction" ||
    tags.tourism === "museum" ||
    tags.natural === "beach";
  const bonus = (hasWiki ? 4 : 0) + (isAttractionOrBeach ? 3 : 0);
  return distKm - bonus;
}

function processLandmarks(elements, hotelLat, hotelLng) {
  const rawList = [];

  for (const el of elements) {
    const tags = el.tags || {};
    const rawName = tags["name:en"] || tags.name;
    if (!rawName || typeof rawName !== "string" || rawName.trim() === "") continue;

    const elLat = el.lat ?? el.center?.lat;
    const elLng = el.lon ?? el.center?.lon;
    if (elLat == null || elLng == null) continue;

    let tab;
    let cat;

    if (tags.railway === "station") {
      tab = "transport";
      cat = "Railway";
    } else if (tags.amenity === "bus_station") {
      tab = "transport";
      cat = "Bus";
    } else if (tags.aeroway === "aerodrome") {
      tab = "transport";
      cat = "Airport";
    } else if (tags.amenity === "hospital") {
      tab = "landmarks";
      cat = "Hospitals";
    } else if (tags.amenity === "place_of_worship") {
      tab = "landmarks";
      cat = "Places of Worship";
    } else {
      tab = "landmarks";
      cat = "Top Attractions";
    }

    const name = normalizeLandmarkName(tags, rawName, cat);
    if (isExcludedLandmark(tags, name, tab)) continue;

    const distKm = haversineDistanceKm(hotelLat, hotelLng, elLat, elLng);
    const maxRadius =
      tab === "transport"
        ? 40
        : cat === "Places of Worship" || cat === "Hospitals"
          ? 10
          : 20;
    if (distKm > maxRadius) continue;

    rawList.push({
      tab,
      cat,
      name,
      lat: elLat,
      lng: elLng,
      km: parseFloat(distKm.toFixed(1)),
      score: getPriorityScore(tags, distKm, tab),
    });
  }

  // Sort candidates by priority score (wiki / attraction / beach boost + proximity) so deduplication keeps highest-quality items
  rawList.sort((a, b) => a.score - b.score || a.km - b.km);

  // Deduplicate by name and proximity (within 350m)
  const dedupedByCategory = {};
  for (const item of rawList) {
    if (!dedupedByCategory[item.cat]) {
      dedupedByCategory[item.cat] = [];
    }
    const catItems = dedupedByCategory[item.cat];
    const isDup = catItems.some(
      (existing) =>
        existing.name.toLowerCase() === item.name.toLowerCase() ||
        haversineDistanceKm(existing.lat, existing.lng, item.lat, item.lng) < 0.35
    );
    if (!isDup) {
      catItems.push(item);
    }
  }

  // Keep max 5 per category, max 15 total on Key Landmarks tab + transport; display ordered nearest-first within each category
  const landmarksTabItems = [];
  const transportTabItems = [];

  for (const catName of ["Top Attractions", "Places of Worship", "Hospitals"]) {
    const items = (dedupedByCategory[catName] || []).slice(0, 5);
    items.sort((a, b) => a.km - b.km);
    landmarksTabItems.push(...items);
  }

  for (const catName of ["Railway", "Bus", "Airport"]) {
    const items = (dedupedByCategory[catName] || []).slice(0, 5);
    items.sort((a, b) => a.km - b.km);
    transportTabItems.push(...items);
  }

  return [...landmarksTabItems.slice(0, 15), ...transportTabItems];
}

let lastOsrmRequestAt = 0;
const osrmMemoryCache = new Map();

async function fetchOsrmDrivingRoute(hotelLat, hotelLng, destLat, destLng) {
  const key = `${Number(hotelLat).toFixed(5)},${Number(hotelLng).toFixed(5)}|${Number(
    destLat
  ).toFixed(5)},${Number(destLng).toFixed(5)}`;
  if (osrmMemoryCache.has(key)) {
    return osrmMemoryCache.get(key);
  }

  const now = Date.now();
  const waitMs = Math.max(0, 1050 - (now - lastOsrmRequestAt));
  if (waitMs > 0) {
    await sleep(waitMs);
  }
  lastOsrmRequestAt = Date.now();

  const coords = `${hotelLng},${hotelLat};${destLng},${destLat}?overview=false`;
  const servers = [
    "https://router.project-osrm.org/route/v1/driving/",
    "https://routing.openstreetmap.de/routed-car/route/v1/driving/",
  ];

  for (const server of servers) {
    try {
      const res = await fetchWithTimeout(
        server + coords,
        {
          headers: {
            "User-Agent": "StarlightHotels/1.0 (starlighthotels.in)",
            Accept: "application/json",
          },
        },
        10000
      );
      if (!res.ok) continue;
      const json = await res.json();
      const rt = json?.routes?.[0];
      if (rt && typeof rt.distance === "number" && typeof rt.duration === "number") {
        const result = {
          roadKm: parseFloat((rt.distance / 1000).toFixed(1)),
          driveMin: Math.max(1, Math.round(rt.duration / 60)),
        };
        osrmMemoryCache.set(key, result);
        return result;
      }
    } catch {
      // try backup OSRM endpoint
    }
  }

  return null;
}

function buildPostalAddress(hotel, resolvedAddress) {
  const dbAddr = typeof hotel?.address === "string" ? hotel.address.trim() : "";
  const city = typeof hotel?.city === "string" ? hotel.city.trim() : "";
  const resolved = typeof resolvedAddress === "string" ? resolvedAddress.trim() : "";

  const dbIsShort = !dbAddr || dbAddr.length < 28 || !/\b\d{6}\b/.test(dbAddr);
  let sourceText = dbIsShort && resolved ? resolved : dbAddr || resolved || city;

  if (!sourceText) {
    return {
      postalAddress: { "@type": "PostalAddress", addressCountry: "IN" },
      displayAddress: "",
    };
  }

  // Extract 6-digit Indian PIN code
  let postalCode = "";
  const pinMatch = sourceText.match(/\b(\d{6})\b/);
  if (pinMatch) {
    postalCode = pinMatch[1];
    sourceText = sourceText.replace(pinMatch[0], " ");
  }

  // Detect state/region
  let addressRegion = "";
  if (/\btamil\s+nadu\b/i.test(sourceText)) {
    addressRegion = "Tamil Nadu";
    sourceText = sourceText.replace(/\btamil\s+nadu\b/gi, " ");
  } else if (/\bpuducherry\b|\bpondicherry\b/i.test(sourceText)) {
    addressRegion = "Puducherry";
  }

  // Clean comma tokens and deduplicate case/punctuation variants
  const rawTokens = sourceText
    .split(",")
    .map((s) => s.replace(/\s+/g, " ").replace(/[.]+$/, "").trim())
    .filter((t) => {
      if (!t) return false;
      if (/^starlight\s+hotels?$/i.test(t)) return false;
      if (/^bus\s*stop$/i.test(t)) return false;
      if (/^india$/i.test(t)) return false;
      return true;
    });

  const tokens = [];
  for (const t of rawTokens) {
    const norm = t.toLowerCase().replace(/[^a-z0-9]/g, "");
    const exists = tokens.some(
      (prev) => prev.toLowerCase().replace(/[^a-z0-9]/g, "") === norm
    );
    if (!exists && norm.length > 0) {
      tokens.push(t);
    }
  }

  // Determine addressLocality
  let addressLocality = "";
  const knownLocalities = ["Kottakuppam", "Bommayapalayam", "Chennai", "Kodaikanal", "Puducherry"];
  for (const loc of knownLocalities) {
    const idx = tokens.findIndex((t) => t.toLowerCase() === loc.toLowerCase());
    if (idx !== -1) {
      addressLocality = tokens[idx];
      tokens.splice(idx, 1);
      break;
    }
  }
  if (!addressLocality) {
    addressLocality = city || tokens.pop() || "";
  }

  // Strip redundant metro tag "Puducherry" or hotel-adjacent "Kodaikanal"/"Vilpatti" duplicate ordering
  const cleanedStreetParts = tokens.filter((t) => {
    const low = t.toLowerCase();
    if (low === "puducherry" && addressRegion === "Tamil Nadu") return false;
    if (low === addressLocality.toLowerCase()) return false;
    if (/bus\s*stop$/i.test(t) && tokens.length > 2) return false;
    return true;
  });

  // Clean leading plot numbers slightly if formatting e.g. "1 221/1" -> "1-221/1" or keep intact; keep Kodaikanal Supabase locality detail if resolved missed it
  let streetAddress = cleanedStreetParts.join(", ");
  if (!streetAddress && dbAddr && dbAddr.toLowerCase() !== addressLocality.toLowerCase()) {
    streetAddress = dbAddr.replace(/[.]+$/, "").trim();
  }
  if (addressLocality === "Kodaikanal" && dbAddr && /naidupuram/i.test(dbAddr) && !/naidupuram/i.test(streetAddress)) {
    streetAddress = streetAddress ? `Naidupuram, ${streetAddress}` : "Naidupuram";
  }

  // Fallback region inference if still missing
  if (!addressRegion) {
    if (/chennai|kodaikanal|kottakuppam|bommayapalayam/i.test(addressLocality)) {
      addressRegion = "Tamil Nadu";
    } else if (/puducherry|pondicherry/i.test(addressLocality)) {
      addressRegion = "Puducherry";
    }
  }

  const postalAddress = {
    "@type": "PostalAddress",
    ...(streetAddress ? { streetAddress } : {}),
    ...(addressLocality ? { addressLocality } : {}),
    ...(addressRegion ? { addressRegion } : {}),
    ...(postalCode ? { postalCode } : {}),
    addressCountry: "IN",
  };

  const regionText =
    addressRegion && addressRegion.toLowerCase() !== addressLocality.toLowerCase()
      ? addressRegion
      : "";
  const regionPin = [regionText, postalCode].filter(Boolean).join(" ");
  const displayParts = [streetAddress, addressLocality];
  if (regionPin) {
    displayParts.push(regionPin);
  }
  const displayAddress = displayParts.filter(Boolean).join(", ");

  return { postalAddress, displayAddress };
}

function normalizeCandidate(item, hotelLat, hotelLng) {
  return {
    tab: item.tab,
    cat: item.cat,
    name: item.name,
    lat: item.lat,
    lng: item.lng,
    km: parseFloat(haversineDistanceKm(hotelLat, hotelLng, item.lat, item.lng).toFixed(1)),
    ...(item.roadKm != null ? { roadKm: item.roadKm } : {}),
    ...(item.driveMin != null ? { driveMin: item.driveMin } : {}),
    ...(item.preserve ? { preserve: true } : {}),
  };
}

async function hydrateRoadDistancesAndTrim(
  candidates,
  hotelLat,
  hotelLng,
  cachedLandmarks = [],
  prevCoords = null
) {
  const sameHotelCoords =
    prevCoords &&
    Math.abs(prevCoords.lat - hotelLat) < 1e-5 &&
    Math.abs(prevCoords.lng - hotelLng) < 1e-5;

  const enriched = [];
  for (const rawItem of candidates) {
    const item = normalizeCandidate(rawItem, hotelLat, hotelLng);

    // Check existing cache for identical hotel + landmark coords
    if ((item.roadKm == null || item.driveMin == null) && sameHotelCoords) {
      const match = cachedLandmarks.find(
        (c) =>
          Math.abs(c.lat - item.lat) < 1e-5 &&
          Math.abs(c.lng - item.lng) < 1e-5 &&
          c.roadKm != null &&
          c.driveMin != null
      );
      if (match) {
        item.roadKm = match.roadKm;
        item.driveMin = match.driveMin;
      }
    }

    if (item.roadKm == null || item.driveMin == null) {
      const road = await fetchOsrmDrivingRoute(hotelLat, hotelLng, item.lat, item.lng);
      if (road) {
        item.roadKm = road.roadKm;
        item.driveMin = road.driveMin;
      }
    }

    enriched.push(item);
  }

  // Group and sort each category by roadKm (falling back to straight-line km only if routing failed)
  const byCat = {};
  for (const item of enriched) {
    if (!byCat[item.cat]) byCat[item.cat] = [];
    byCat[item.cat].push(item);
  }

  const keyLandmarksFinal = [];
  for (const catName of ["Top Attractions", "Places of Worship", "Hospitals"]) {
    const list = byCat[catName] || [];
    list.sort((a, b) => (a.roadKm ?? a.km) - (b.roadKm ?? b.km));
    keyLandmarksFinal.push(...list.slice(0, 5));
  }

  const transportFinal = [];
  for (const catName of ["Railway", "Bus", "Airport"]) {
    const list = byCat[catName] || [];
    list.sort((a, b) => (a.roadKm ?? a.km) - (b.roadKm ?? b.km));
    const filtered = list.filter(
      (item, idx) => idx === 0 || item.preserve || (item.roadKm ?? item.km) <= 25
    );
    transportFinal.push(...filtered.slice(0, 2));
  }

  return [...keyLandmarksFinal.slice(0, 15), ...transportFinal].map((item, idx) => ({
    tab: item.tab,
    cat: item.cat,
    name: item.name,
    lat: item.lat,
    lng: item.lng,
    km: item.km,
    ...(item.roadKm != null ? { roadKm: item.roadKm } : {}),
    ...(item.driveMin != null ? { driveMin: item.driveMin } : {}),
    id: `p${idx}`,
    color: COLORS[idx % COLORS.length],
  }));
}

export async function syncHotelLocations() {
  const resolveNewOnly = process.argv.includes("--resolve-new");
  const forceLandmarks = process.argv.includes("--force-landmarks");
  const forceRoad = process.argv.includes("--force-road");
  console.log(
    `[sync-locations] Starting hotel location & landmark sync${resolveNewOnly ? " (--resolve-new mode)" : ""
    }${forceLandmarks ? " (--force-landmarks)" : ""}${forceRoad ? " (--force-road)" : ""}...`
  );

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  let existingData = {};
  if (fs.existsSync(locationsFilePath)) {
    try {
      existingData = JSON.parse(fs.readFileSync(locationsFilePath, "utf8"));
    } catch {
      existingData = {};
    }
  }

  let overrides = {};
  if (fs.existsSync(overridesFilePath)) {
    try {
      overrides = JSON.parse(fs.readFileSync(overridesFilePath, "utf8"));
    } catch {
      overrides = {};
    }
  } else {
    fs.writeFileSync(overridesFilePath, "{}\n", "utf8");
  }

  let activeHotels = [];
  try {
    const { url, key } = getSupabaseConfig();
    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from("hotels")
      .select("id, hotel_name, address, city, is_active, google_maps_place_id")
      .eq("is_active", true);

    if (error || !Array.isArray(data)) {
      console.warn(
        `[sync-locations] Warning: Could not fetch active hotels from Supabase (${error?.message || "empty"}). Using existing cache.`
      );
    } else {
      activeHotels = data;
    }
  } catch (err) {
    console.warn(
      `[sync-locations] Warning: Supabase client exception (${err.message}). Using existing cache.`
    );
  }

  const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  let updatedCount = 0;

  for (const hotel of activeHotels) {
    const existing = existingData[hotel.id];
    const override = overrides[hotel.id];
    const hasFrozenCoords = Boolean(override?.lat && override?.lng);

    const targetLat = hasFrozenCoords ? override.lat : existing?.lat;
    const targetLng = hasFrozenCoords ? override.lng : existing?.lng;
    const coordsUnchanged =
      existing?.lat != null &&
      existing?.lng != null &&
      targetLat != null &&
      targetLng != null &&
      Math.abs(existing.lat - targetLat) < 1e-5 &&
      Math.abs(existing.lng - targetLng) < 1e-5;

    const hasAllRoadData =
      Array.isArray(existing?.landmarks) &&
      existing.landmarks.length > 0 &&
      existing.landmarks.every((l) => l.roadKm != null && l.driveMin != null);

    const isRecent =
      !forceLandmarks &&
      !forceRoad &&
      coordsUnchanged &&
      existing?.updatedAt &&
      now - new Date(existing.updatedAt).getTime() < THIRTY_DAYS_MS &&
      Boolean(existing?.postalAddress?.postalCode) &&
      hasAllRoadData;

    if (isRecent) {
      continue;
    }

    let coords = null;
    if (hasFrozenCoords) {
      coords = {
        lat: override.lat,
        lng: override.lng,
        placeId: override.placeId || hotel.google_maps_place_id || null,
        resolvedAddress: override.resolvedAddress || existing?.resolvedAddress || null,
        source: "override",
      };
    } else if (existing?.lat && existing?.lng) {
      coords = {
        lat: existing.lat,
        lng: existing.lng,
        placeId: existing.placeId || hotel.google_maps_place_id || null,
        resolvedAddress: existing.resolvedAddress || null,
        source: existing.source || "cache",
      };
    } else if (resolveNewOnly && hotel.google_maps_place_id) {
      console.log(
        `[sync-locations] Resolving new Google Place ID for ${hotel.hotel_name} (${hotel.google_maps_place_id})...`
      );
      coords = await resolveCoordsFromGooglePlaceId(hotel.google_maps_place_id);
    }

    // Fallback to Nominatim only if hotel has no frozen/cached coords and wasn't resolved above
    if (!coords) {
      console.log(`[sync-locations] Geocoding hotel: ${hotel.hotel_name} (${hotel.city})...`);
      coords = await geocodeAddress(hotel);
    }

    if (!coords) {
      console.warn(`[sync-locations] Could not resolve coordinates for ${hotel.hotel_name}`);
      continue;
    }

    let candidates;
    if (Array.isArray(override?.landmarks) && override.landmarks.length > 0) {
      candidates = [...override.landmarks];
    } else if (!forceLandmarks && coordsUnchanged && existing?.landmarks?.length > 0) {
      candidates = [...existing.landmarks];
    } else {
      console.log(
        `[sync-locations] Fetching landmarks for ${hotel.hotel_name} [${coords.lat}, ${coords.lng}] (${coords.source})...`
      );
      const elements = await queryOverpass(coords.lat, coords.lng);
      candidates = processLandmarks(elements, coords.lat, coords.lng);
      if (candidates.length === 0 && existing?.landmarks?.length > 0) {
        candidates = existing.landmarks;
      }
    }

    // Merge extraLandmarks from overrides (e.g., Puducherry New Bus Stand / Chennai Airport)
    if (Array.isArray(override?.extraLandmarks) && override.extraLandmarks.length > 0) {
      for (const extra of override.extraLandmarks) {
        const already = candidates.some(
          (c) => c.name.toLowerCase() === extra.name.toLowerCase()
        );
        if (!already) {
          candidates.push(extra);
        }
      }
    }

    console.log(
      `[sync-locations] Enriching road distances via OSRM for ${hotel.hotel_name} (${candidates.length} candidates)...`
    );
    const prevCoords =
      existing?.lat != null && existing?.lng != null
        ? { lat: existing.lat, lng: existing.lng }
        : null;
    const finalLandmarks = await hydrateRoadDistancesAndTrim(
      candidates,
      coords.lat,
      coords.lng,
      existing?.landmarks || [],
      prevCoords
    );

    const { postalAddress, displayAddress } = buildPostalAddress(
      hotel,
      coords.resolvedAddress
    );

    existingData[hotel.id] = {
      lat: coords.lat,
      lng: coords.lng,
      placeId: coords.placeId || hotel.google_maps_place_id || null,
      resolvedAddress: coords.resolvedAddress || existing?.resolvedAddress || null,
      postalAddress,
      displayAddress,
      source: coords.source || "nominatim",
      updatedAt: new Date().toISOString(),
      landmarks: finalLandmarks,
    };

    updatedCount++;
  }

  // Merge override metadata cleanly while preserving OSRM-enriched landmarks & postalAddress
  const mergedData = { ...existingData };
  for (const [id, overrideData] of Object.entries(overrides)) {
    if (overrideData && typeof overrideData === "object") {
      const prior = mergedData[id] || {};
      const priorHasRoad = prior.landmarks?.some((l) => l.roadKm != null);
      mergedData[id] = {
        ...prior,
        lat: overrideData.lat ?? prior.lat,
        lng: overrideData.lng ?? prior.lng,
        placeId: overrideData.placeId ?? prior.placeId ?? null,
        resolvedAddress: overrideData.resolvedAddress ?? prior.resolvedAddress ?? null,
        postalAddress: prior.postalAddress,
        displayAddress: prior.displayAddress,
        landmarks: priorHasRoad
          ? prior.landmarks
          : Array.isArray(overrideData.landmarks) && overrideData.landmarks.length > 0
            ? overrideData.landmarks
            : prior.landmarks || [],
        source: "override",
      };
    }
  }

  fs.writeFileSync(locationsFilePath, JSON.stringify(mergedData, null, 2) + "\n", "utf8");
  console.log(
    `[sync-locations] Completed! Total hotels cached: ${Object.keys(mergedData).length} (${updatedCount} updated).`
  );
}

// Auto-run if executed as CLI script
if (process.argv[1] && process.argv[1].endsWith("sync-hotel-locations.js")) {
  syncHotelLocations().catch((err) => {
    console.warn(`[sync-locations] Error during sync: ${err.message}`);
    process.exit(0); // Never fail the build
  });
}