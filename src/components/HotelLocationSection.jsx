import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import hotelLocationsData from "../data/hotelLocations.json";
import hotelLocationOverrides from "../data/hotelLocationOverrides.json";
import hotelContacts from "../data/hotelContacts.json";

const FALLBACK_PHONE_E164 = "+918270660904";

function normalizePhoneE164(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return FALLBACK_PHONE_E164;
}

function formatIndianPhone(e164) {
  const norm = normalizePhoneE164(e164);
  const local = norm.slice(3);
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
}

function formatSchemaPhone(e164) {
  const norm = normalizePhoneE164(e164);
  return `+91-${norm.slice(3)}`;
}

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

const fmtMin = (m) => {
  const rounded = Math.round(m);
  return rounded < 60 ? `${rounded} min` : `${Math.floor(rounded / 60)} h ${rounded % 60} min`;
};

const withTimeout = (promise, ms, errorMsg) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(errorMsg)), ms)
    ),
  ]);

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function loadLeafletLibrary() {
  if (typeof window === "undefined") return Promise.reject();
  if (window.L) return Promise.resolve(window.L);

  return new Promise((resolve, reject) => {
    if (!document.getElementById("sg-leaflet-css")) {
      const link = document.createElement("link");
      link.id = "sg-leaflet-css";
      link.rel = "stylesheet";
      link.href =
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
      document.head.appendChild(link);
    }

    if (!document.getElementById("sg-leaflet-js")) {
      const script = document.createElement("script");
      script.id = "sg-leaflet-js";
      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
      script.async = true;
      script.onload = () => resolve(window.L);
      script.onerror = () => reject(new Error("Leaflet failed to load"));
      document.head.appendChild(script);
    } else {
      const existing = document.getElementById("sg-leaflet-js");
      existing.addEventListener("load", () => resolve(window.L));
      existing.addEventListener("error", () =>
        reject(new Error("Leaflet failed to load"))
      );
    }
  });
}

function parsePostalAddress(hotel, resolvedAddress) {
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

  let postalCode = "";
  const pinMatch = sourceText.match(/\b(\d{6})\b/);
  if (pinMatch) {
    postalCode = pinMatch[1];
    sourceText = sourceText.replace(pinMatch[0], " ");
  }

  let addressRegion = "";
  if (/\btamil\s+nadu\b/i.test(sourceText)) {
    addressRegion = "Tamil Nadu";
    sourceText = sourceText.replace(/\btamil\s+nadu\b/gi, " ");
  } else if (/\bpuducherry\b|\bpondicherry\b/i.test(sourceText)) {
    addressRegion = "Puducherry";
  }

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
    if (!exists && norm.length > 0) tokens.push(t);
  }

  let addressLocality = "";
  for (const loc of ["Kottakuppam", "Bommayapalayam", "Chennai", "Kodaikanal", "Puducherry"]) {
    const idx = tokens.findIndex((t) => t.toLowerCase() === loc.toLowerCase());
    if (idx !== -1) {
      addressLocality = tokens[idx];
      tokens.splice(idx, 1);
      break;
    }
  }
  if (!addressLocality) addressLocality = city || tokens.pop() || "";

  const cleanedStreetParts = tokens.filter((t) => {
    const low = t.toLowerCase();
    if (low === "puducherry" && addressRegion === "Tamil Nadu") return false;
    if (low === addressLocality.toLowerCase()) return false;
    if (/bus\s*stop$/i.test(t) && tokens.length > 2) return false;
    return true;
  });

  let streetAddress = cleanedStreetParts.join(", ");
  if (!streetAddress && dbAddr && dbAddr.toLowerCase() !== addressLocality.toLowerCase()) {
    streetAddress = dbAddr.replace(/[.]+$/, "").trim();
  }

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
  return { postalAddress, displayAddress: displayParts.filter(Boolean).join(", ") };
}

export default function HotelLocationSection({ hotel, locationData }) {
  const [activeTab, setActiveTab] = useState("landmarks");
  const [expandedTabs, setExpandedTabs] = useState({ landmarks: false, transport: false });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [routeErrors, setRouteErrors] = useState({});
  const [routeData, setRouteData] = useState({});
  const [runtimeLocation, setRuntimeLocation] = useState(null);
  const [engineVersion, setEngineVersion] = useState(0);

  const sectionRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapEngineRef = useRef(null);
  const drawnLayersRef = useRef({});
  const routeCacheRef = useRef({});

  const contactEntry = hotel?.id ? hotelContacts?.[hotel.id] : null;
  const phoneE164 = normalizePhoneE164(contactEntry?.phone);
  const formattedPhone = formatIndianPhone(phoneE164);
  const schemaPhone = formatSchemaPhone(phoneE164);

  // 1. Resolve Location & Landmark Data for current hotel
  const locationInfo = useMemo(() => {
    if (!hotel) return null;

    const buildData = hotelLocationsData?.[hotel.id];
    const override = hotelLocationOverrides?.[hotel.id];
    if (override && override.lat && override.lng) {
      const sameCoords =
        buildData &&
        Math.abs(buildData.lat - override.lat) < 1e-5 &&
        Math.abs(buildData.lng - override.lng) < 1e-5;
      const buildHasRoad =
        sameCoords &&
        Array.isArray(buildData?.landmarks) &&
        buildData.landmarks.some((l) => l.roadKm != null);
      return {
        ...(buildData || {}),
        ...override,
        postalAddress: buildData?.postalAddress || override.postalAddress,
        displayAddress: buildData?.displayAddress || override.displayAddress,
        landmarks: buildHasRoad
          ? buildData.landmarks
          : Array.isArray(override.landmarks) && override.landmarks.length > 0
          ? override.landmarks
          : buildData?.landmarks || [],
      };
    }

    if (buildData && buildData.lat && buildData.lng) {
      return buildData;
    }

    if (typeof window !== "undefined") {
      try {
        const local = localStorage.getItem(`sg_loc_${hotel.id}`);
        if (local) {
          const parsed = JSON.parse(local);
          const placeMatches = hotel.google_maps_place_id
            ? parsed?.placeId === hotel.google_maps_place_id
            : true;
          if (parsed && parsed.lat && parsed.lng && placeMatches) return parsed;
        }
      } catch {
        /* ignore storage error */
      }
    }

    if (locationData?.hasValidCoords) {
      return {
        lat: locationData.lat,
        lng: locationData.lng,
        landmarks: [],
      };
    }

    return null;
  }, [hotel, locationData]);

  // Client-side dynamic fallback geocoding if missing from prebuilt data
  useEffect(() => {
    if (locationInfo || !hotel || typeof window === "undefined") return;
    if (navigator.webdriver) return;

    let cancelled = false;

    async function attemptClientGeocode() {
      try {
        const query = [hotel.address, hotel.city, "India"].filter(Boolean).join(", ");
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
          query
        )}`;
        const res = await fetch(url, {
          headers: { "User-Agent": "StarlightHotels/1.0 (starlighthotels.in)" },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.[0]?.lat && data?.[0]?.lon) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          const entry = {
            lat,
            lng,
            source: "client_nominatim",
            landmarks: [],
          };
          if (!cancelled) {
            setRuntimeLocation(entry);
            try {
              localStorage.setItem(`sg_loc_${hotel.id}`, JSON.stringify(entry));
            } catch {
              /* ignore storage error */
            }
          }
        }
      } catch (err) {
        console.warn("Client fallback geocode failed:", err);
      }
    }

    attemptClientGeocode();
    return () => {
      cancelled = true;
    };
  }, [locationInfo, hotel]);

  const activeLocation = locationInfo || runtimeLocation;

  // Full structured PostalAddress + matching display string
  const { resolvedPostalAddress, visibleAddress } = useMemo(() => {
    if (!hotel) return { resolvedPostalAddress: null, visibleAddress: "" };
    if (activeLocation?.postalAddress && activeLocation?.displayAddress) {
      return {
        resolvedPostalAddress: activeLocation.postalAddress,
        visibleAddress: activeLocation.displayAddress,
      };
    }
    const parsed = parsePostalAddress(hotel, activeLocation?.resolvedAddress);
    return {
      resolvedPostalAddress: parsed.postalAddress,
      visibleAddress:
        parsed.displayAddress ||
        locationData?.displayAddress ||
        hotel.address ||
        hotel.city ||
        "",
    };
  }, [hotel, activeLocation, locationData]);

  // Process landmarks
  const places = useMemo(() => {
    const list = activeLocation?.landmarks || [];
    return list.map((item, idx) => ({
      ...item,
      id: item.id || `p${idx}`,
      color: item.color || COLORS[idx % COLORS.length],
    }));
  }, [activeLocation]);

  // Keep #page-jsonld enriched with full PostalAddress & roadKm ItemList descriptions
  useEffect(() => {
    if (typeof document === "undefined" || !hotel || !resolvedPostalAddress) return;

    const patchPageJsonLd = () => {
      const script = document.getElementById("page-jsonld");
      if (!script || !script.textContent) return;
      try {
        const doc = JSON.parse(script.textContent);
        const graph = Array.isArray(doc?.["@graph"]) ? [...doc["@graph"]] : null;
        if (!graph) return;

        let changed = false;

        // 1. Update Hotel node address + telephone + contactPoint
        const hotelIdx = graph.findIndex((node) => node?.["@type"] === "Hotel");
        if (hotelIdx !== -1) {
          const prevNode = graph[hotelIdx];
          const nextContactPoint = {
            "@type": "ContactPoint",
            telephone: schemaPhone,
            contactType: "reservations",
            areaServed: "IN",
            availableLanguage: ["en", "ta"],
          };
          const prevAddr = JSON.stringify(prevNode.address || {});
          const nextAddr = JSON.stringify(resolvedPostalAddress);
          const prevCp = JSON.stringify(prevNode.contactPoint || null);
          const nextCp = JSON.stringify(nextContactPoint);

          if (
            prevAddr !== nextAddr ||
            prevNode.telephone !== schemaPhone ||
            prevCp !== nextCp
          ) {
            graph[hotelIdx] = {
              ...prevNode,
              address: resolvedPostalAddress,
              telephone: schemaPhone,
              contactPoint: nextContactPoint,
            };
            changed = true;
          }
        }

        // 2. Build/update ItemList with roadKm + driveMin descriptions
        const keyLandmarks = places.filter((p) => p.tab === "landmarks").slice(0, 8);
        if (keyLandmarks.length > 0) {
          const nextItemList = {
            "@type": "ItemList",
            name: `Nearby Attractions around ${hotel.hotel_name}`,
            itemListElement: keyLandmarks.map((lm, idx) => {
              const distDesc =
                lm.roadKm != null && lm.driveMin != null
                  ? `${lm.roadKm} km (${fmtMin(lm.driveMin)} drive) from ${hotel.hotel_name}`
                  : lm.km != null
                  ? `~${lm.km} km from ${hotel.hotel_name}`
                  : hotel.hotel_name;
              return {
                "@type": "ListItem",
                position: idx + 1,
                item: {
                  "@type": "TouristAttraction",
                  name: lm.name,
                  description: distDesc,
                  ...(lm.lat != null && lm.lng != null
                    ? {
                        geo: {
                          "@type": "GeoCoordinates",
                          latitude: lm.lat,
                          longitude: lm.lng,
                        },
                      }
                    : {}),
                },
              };
            }),
          };

          const listIdx = graph.findIndex((node) => node?.["@type"] === "ItemList");
          if (listIdx !== -1) {
            if (JSON.stringify(graph[listIdx]) !== JSON.stringify(nextItemList)) {
              graph[listIdx] = nextItemList;
              changed = true;
            }
          } else {
            graph.push(nextItemList);
            changed = true;
          }
        }

        if (changed) {
          script.textContent = JSON.stringify({ ...doc, "@graph": graph });
        }
      } catch {
        /* ignore invalid JSON */
      }
    };

    patchPageJsonLd();
    const timer = setTimeout(patchPageJsonLd, 50);

    let headObserver = null;
    if ("MutationObserver" in window && document.head) {
      headObserver = new MutationObserver(() => {
        patchPageJsonLd();
      });
      headObserver.observe(document.head, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    return () => {
      clearTimeout(timer);
      if (headObserver) headObserver.disconnect();
    };
  }, [hotel, resolvedPostalAddress, places, schemaPhone]);

  // Destination Pin HTML
  const pinHTML = useCallback((p, r) => {
    const shortName = p.name.split(",")[0];
    const kmStr = r.km.toFixed(1);
    const minStr = fmtMin(r.mins);
    return `<div class="sg-dest-pin" style="--c:${p.color}">
      <div class="lbl">${shortName} · ${kmStr} km · ${minStr}</div>
      <div class="dot"></div>
    </div>`;
  }, []);

  // Directions URL generators
  const getGmapsDir = useCallback(
    (place) => {
      const hotelName = hotel?.hotel_name || "Starlight Hotels";
      const u = new URLSearchParams({
        api: "1",
        origin: hotel?.google_maps_place_id
          ? hotelName
          : activeLocation?.lat && activeLocation?.lng
          ? `${activeLocation.lat},${activeLocation.lng}`
          : hotelName,
        destination: `${place.lat},${place.lng}`,
        travelmode: "driving",
      });
      if (hotel?.google_maps_place_id) {
        u.set("origin_place_id", hotel.google_maps_place_id);
      }
      if (place?.placeId && place.placeId !== hotel?.google_maps_place_id) {
        u.set("destination_place_id", place.placeId);
      }
      return `https://www.google.com/maps/dir/?${u.toString()}`;
    },
    [hotel, activeLocation]
  );

  const hotelDirectionsUrl = useMemo(() => {
    if (locationData?.directionsUrl && locationData.directionsUrl !== "#") {
      return locationData.directionsUrl;
    }
    const hotelName = hotel?.hotel_name || "Starlight Hotels";
    const u = new URLSearchParams({
      api: "1",
      destination: hotelName,
    });
    if (hotel?.google_maps_place_id) {
      u.set("destination_place_id", hotel.google_maps_place_id);
    }
    return `https://www.google.com/maps/dir/?${u.toString()}`;
  }, [hotel, locationData]);

  const hotelMapsUrl = useMemo(() => {
    if (hotel?.google_maps_place_id) {
      return `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(
        hotel.google_maps_place_id
      )}`;
    }
    if (locationData?.mapsUrl && locationData.mapsUrl !== "#") {
      return locationData.mapsUrl;
    }
    if (activeLocation?.lat && activeLocation?.lng) {
      return `https://www.google.com/maps/search/?api=1&query=${activeLocation.lat},${activeLocation.lng}`;
    }
    return "#";
  }, [hotel, locationData, activeLocation]);

  // Keep latest refs for callbacks so the Leaflet engine effect does not re-run on URL/pin changes
  const pinHTMLRef = useRef(pinHTML);
  const getGmapsDirRef = useRef(getGmapsDir);
  const hotelMapsUrlRef = useRef(hotelMapsUrl);

  useEffect(() => {
    pinHTMLRef.current = pinHTML;
    getGmapsDirRef.current = getGmapsDir;
    hotelMapsUrlRef.current = hotelMapsUrl;
  });

  // Initialize Leaflet Engine when visible via IntersectionObserver
  useEffect(() => {
    if (!activeLocation?.lat || !activeLocation?.lng) return;
    if (typeof window === "undefined" || !sectionRef.current) return;
    if (navigator.webdriver) return;

    let cancelled = false;
    let observer = null;
    let resizeObserver = null;

    async function initLeaflet() {
      try {
        const L = await loadLeafletLibrary();
        if (cancelled || !mapContainerRef.current) return;

        const H = { lat: activeLocation.lat, lng: activeLocation.lng };

        if (mapEngineRef.current?.map) {
          mapEngineRef.current.map.remove();
          mapEngineRef.current = null;
        }
        drawnLayersRef.current = {};
        routeCacheRef.current = {};

        const map = L.map(mapContainerRef.current, {
          scrollWheelZoom: false,
        }).setView([H.lat, H.lng], 13);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
        }).addTo(map);

        map.on("click", () => map.scrollWheelZoom.enable());

        L.marker([H.lat, H.lng], {
          zIndexOffset: 1000,
          icon: L.divIcon({
            iconSize: [0, 0],
            iconAnchor: [0, 0],
            html: `<div style="position:absolute;transform:translate(-50%,-50%)"><div class="sg-hotel-pin">★ ${hotel?.hotel_name || "Hotel"}</div></div>`,
          }),
        })
          .on("click", () => {
            const url = hotelMapsUrlRef.current;
            if (url && url !== "#") window.open(url, "_blank", "noopener,noreferrer");
          })
          .addTo(map);

        const engine = {
          map,
          start: H,
          async route(p) {
            const coords = `${H.lng},${H.lat};${p.lng},${p.lat}?overview=full&geometries=geojson`;
            const servers = [
              "https://router.project-osrm.org/route/v1/driving/",
              "https://routing.openstreetmap.de/routed-car/route/v1/driving/",
            ];
            for (const s of servers) {
              try {
                const res = await withTimeout(
                  fetch(s + coords),
                  8000,
                  "timeout"
                );
                const j = await res.json();
                if (j?.routes?.[0]) {
                  const rt = j.routes[0];
                  return {
                    path: rt.geometry.coordinates.map((c) => ({
                      lat: c[1],
                      lng: c[0],
                    })),
                    km: rt.distance / 1000,
                    mins: rt.duration / 60,
                  };
                }
              } catch {
                /* try backup server */
              }
            }

            const direct = haversineKm(H.lat, H.lng, p.lat, p.lng);
            const km = direct * 1.3;
            return {
              path: [H, { lat: p.lat, lng: p.lng }],
              km,
              mins: km * 2.2,
            };
          },
          draw(p, r) {
            const ll = r.path.map((x) => [x.lat, x.lng]);
            const g = L.layerGroup([
              L.polyline(ll, { color: "#ffffff", weight: 9, opacity: 1 }),
              L.polyline(ll, { color: p.color, weight: 5, opacity: 1 }),
              L.marker(ll[ll.length - 1], {
                icon: L.divIcon({
                  iconSize: [0, 0],
                  iconAnchor: [0, 0],
                  html: `<div style="position:absolute;transform:translate(-50%,calc(-100% + 11px))">${pinHTMLRef.current(
                    p,
                    r
                  )}</div>`,
                }),
              }).on("click", () => window.open(getGmapsDirRef.current(p), "_blank", "noopener,noreferrer")),
            ]).addTo(map);

            return () => {
              if (map && g) map.removeLayer(g);
            };
          },
          fit(pts) {
            const isMobile =
              typeof window !== "undefined"
                ? window.innerWidth < 900
                : (mapContainerRef.current?.clientWidth || 600) < 520;
            if (pts.length < 2) {
              map.setView([H.lat, H.lng], 13);
              if (isMobile) {
                map.panBy([0, 50], { animate: false });
              }
              return;
            }
            map.fitBounds(
              L.latLngBounds(pts.map((x) => [x.lat, x.lng])),
              {
                paddingTopLeft: isMobile ? [70, 50] : [90, 65],
                paddingBottomRight: isMobile ? [95, 120] : [95, 50],
                maxZoom: 16,
              }
            );
          },
        };

        mapEngineRef.current = engine;
        setEngineVersion((v) => v + 1);

        if ("ResizeObserver" in window && mapContainerRef.current) {
          resizeObserver = new ResizeObserver(() => {
            if (mapEngineRef.current?.map) {
              mapEngineRef.current.map.invalidateSize({ animate: false });
            }
          });
          resizeObserver.observe(mapContainerRef.current);
        }
      } catch (err) {
        console.warn("Leaflet initialization failed:", err);
      }
    }

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            initLeaflet();
            if (observer) observer.disconnect();
          }
        },
        { rootMargin: "200px" }
      );
      observer.observe(sectionRef.current);
    } else {
      initLeaflet();
    }

    return () => {
      cancelled = true;
      if (observer) observer.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      if (mapEngineRef.current?.map) {
        mapEngineRef.current.map.remove();
        mapEngineRef.current = null;
      }
      drawnLayersRef.current = {};
    };
  }, [activeLocation?.lat, activeLocation?.lng, hotel?.id, hotel?.hotel_name]);

  // Synchronize selected landmarks to drawn routes cleanly in an effect
  useEffect(() => {
    const engine = mapEngineRef.current;
    let cancelled = false;

    // Remove unselected layers immediately if engine exists
    if (engine) {
      Object.keys(drawnLayersRef.current).forEach((id) => {
        if (!selectedIds.has(id)) {
          drawnLayersRef.current[id]();
          delete drawnLayersRef.current[id];
        }
      });
    }

    if (selectedIds.size === 0) {
      if (engine) {
        engine.fit([engine.start]);
      }
      return;
    }

    const missingIds = Array.from(selectedIds).filter(
      (id) => !drawnLayersRef.current[id]
    );

    if (!engine) {
      return;
    }

    const fitActiveRoutes = () => {
      const pts = [engine.start];
      selectedIds.forEach((id) => {
        const cached = routeCacheRef.current[id];
        if (cached?.path) pts.push(...cached.path);
      });
      engine.fit(pts);
    };

    if (missingIds.length === 0) {
      fitActiveRoutes();
      return;
    }

    async function drawMissingRoutes() {
      await Promise.all(
        missingIds.map(async (id) => {
          const place = places.find((p) => p.id === id);
          if (!place) return;

          let route = routeCacheRef.current[id];
          if (!route) {
            try {
              route = await engine.route(place);
              if (cancelled) return;
              routeCacheRef.current[id] = route;
              setRouteData((prev) => ({ ...prev, [id]: route }));
            } catch (err) {
              if (cancelled) return;
              console.error("Route calculation error:", err);
              setRouteErrors((prev) => ({ ...prev, [id]: true }));
              return;
            }
          }

          if (cancelled) return;
          if (!drawnLayersRef.current[id]) {
            drawnLayersRef.current[id] = engine.draw(place, route);
          }
        })
      );

      if (!cancelled) {
        fitActiveRoutes();
      }
    }

    drawMissingRoutes();

    return () => {
      cancelled = true;
    };
  }, [selectedIds, engineVersion, places]);

  // Checkbox toggle handler (pure state update)
  const handleToggle = (place) => {
    setRouteErrors((prev) => {
      if (!prev[place.id]) return prev;
      const nextErr = { ...prev };
      delete nextErr[place.id];
      return nextErr;
    });
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(place.id)) {
        next.delete(place.id);
      } else {
        next.add(place.id);
      }
      return next;
    });
  };

  // Clear all routes (pure state update)
  const handleClear = () => {
    setSelectedIds(new Set());
    setRouteErrors({});
  };

  // Switching tabs resets mobile expansion to collapsed (first 5 places)
  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setExpandedTabs({ landmarks: false, transport: false });
  };

  const toggleExpandTab = (tabName) => {
    setExpandedTabs((prev) => ({
      ...prev,
      [tabName]: !prev[tabName],
    }));
  };

  // Filtered and grouped landmark lists per tab (kept in DOM for SSR/prerender SEO)
  const groupedByTab = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const buildGroups = (tabName) => {
      const filtered = places.filter(
        (p) => p.tab === tabName && (!q || p.name.toLowerCase().includes(q))
      );
      const groups = [];
      let currentCat = null;
      let currentItems = [];

      filtered.forEach((item) => {
        if (item.cat !== currentCat) {
          if (currentItems.length > 0) {
            groups.push({ cat: currentCat, items: currentItems });
          }
          currentCat = item.cat;
          currentItems = [item];
        } else {
          currentItems.push(item);
        }
      });

      if (currentItems.length > 0) {
        groups.push({ cat: currentCat, items: currentItems });
      }

      let runningIdx = 0;
      const enrichedGroups = groups.map((group) => {
        const groupStartIdx = runningIdx;
        const items = group.items.map((place) => {
          const isMobileExtra = runningIdx >= 5;
          runningIdx += 1;
          return { place, isMobileExtra };
        });
        return {
          cat: group.cat,
          isGroupMobileExtra: groupStartIdx >= 5,
          items,
        };
      });

      return { groups: enrichedGroups, totalCount: runningIdx };
    };

    return {
      landmarks: buildGroups("landmarks"),
      transport: buildGroups("transport"),
    };
  }, [places, searchQuery]);

  // Fallback if no coordinates and no map possible
  if (!activeLocation?.lat || !activeLocation?.lng) {
    return (
      <section
        aria-labelledby="sg-title-heading"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
      >
        <div className="relative overflow-hidden rounded-[2rem] border border-[#EFE8DD] bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_4px_24px_rgba(180,140,75,0.04)]">
          <div className="flex items-center gap-2.5">
            <div className="h-[2px] w-6 bg-[#C59B27] rounded-full" />
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
              Location &amp; Vicinity
            </span>
          </div>
          <h2
            id="sg-title-heading"
            className="mt-2 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#0B1527] font-serif"
          >
            Find us easily
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-neutral-500 font-sans">
            Discover our location and explore the surroundings.
          </p>
          <div className="mt-6 p-6 rounded-2xl border border-[#EDE7DC] bg-white">
            <p className="text-sm sm:text-base font-semibold text-[#0B1527]">
              <b>{hotel?.hotel_name}</b> · {visibleAddress || hotel?.address}
            </p>
            <div className="mt-3 pt-3 border-t border-[#EFE8DD] flex flex-wrap items-center gap-2 sm:gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 text-[#71717A] font-medium">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C59B27"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Call the hotel
              </span>
              <a
                href={`tel:${phoneE164}`}
                className="font-bold text-[#0B1527] hover:text-[#8B651C] hover:underline"
              >
                {formattedPhone}
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`tel:${phoneE164}`}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1527] px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-black transition"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Call {formattedPhone}
              </a>
              <a
                href={hotelDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1527] px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-black transition"
              >
                Get Directions ↗
              </a>
              {locationData?.mapsUrl && (
                <a
                  href={locationData.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#EDE7DC] bg-[#FAF8F5] px-5 py-3 text-xs sm:text-sm font-semibold text-[#0B1527] hover:bg-[#F4EFE6] transition"
                >
                  View on Google Maps ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="sg-title-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 sg-loc-wrapper"
    >
      <style>{`
        .sg-loc-wrapper {
          position: relative;
          z-index: 1;
          isolation: isolate;
        }
        .sg-loc {
          background: #ffffff;
          border: 1px solid #EFE8DD;
          border-radius: 28px;
          padding: 36px 40px;
          box-shadow: 0 4px 24px rgba(180, 140, 75, 0.04);
          position: relative;
          z-index: 1;
          isolation: isolate;
          color: #0B1527;
        }
        .sg-eyebrow {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #C59B27;
          letter-spacing: 0.18em;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
        }
        .sg-eyebrow::before {
          content: "";
          width: 24px;
          height: 2px;
          background: #C59B27;
          border-radius: 2px;
        }
        .sg-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 34px;
          font-weight: 700;
          margin: 10px 0 6px;
          color: #0B1527;
          line-height: 1.15;
        }
        .sg-sub {
          color: #71717A;
          margin: 0 0 6px;
          font-size: 14px;
        }
        .sg-prop {
          margin: 0 0 20px;
          padding: 14px 16px;
          border: 1px solid #EFE8DD;
          border-radius: 14px;
          background: #FAF9F6;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .sg-addr {
          font-size: 13.5px;
          color: #52525B;
          margin: 0;
          line-height: 1.5;
        }
        .sg-addr b {
          color: #0B1527;
        }
        .sg-call-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px 12px;
          padding-top: 8px;
          border-top: 1px solid #EFE8DD;
          font-size: 13.5px;
        }
        .sg-call-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #71717A;
          font-weight: 500;
        }
        .sg-call-label svg {
          color: #C59B27;
          flex-shrink: 0;
        }
        .sg-call-link {
          color: #0B1527;
          font-weight: 700;
          text-decoration: none;
          letter-spacing: 0.01em;
        }
        .sg-call-link:hover {
          color: #8B651C;
          text-decoration: underline;
        }
        .sg-grid {
          display: grid;
          grid-template-columns: 400px 1fr;
          border: 1px solid #EFE8DD;
          border-radius: 20px;
          overflow: hidden;
          position: relative;
          z-index: 1;
          height: 620px;
          background: #ffffff;
        }
        .sg-panel {
          display: flex;
          flex-direction: column;
          border-right: 1px solid #EFE8DD;
          min-height: 0;
          background: #ffffff;
        }
        .sg-search {
          margin: 18px 18px 0;
          position: relative;
        }
        .sg-search input {
          width: 100%;
          padding: 11px 40px 11px 14px;
          border: 1px solid #EFE8DD;
          border-radius: 12px;
          font: inherit;
          font-size: 13.5px;
          outline: none;
          background: #FAF9F6;
          transition: border-color 0.2s, background-color 0.2s;
        }
        .sg-search input:focus {
          border-color: #C59B27;
          background: #ffffff;
        }
        .sg-search svg {
          position: absolute;
          right: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #C59B27;
          pointer-events: none;
        }
        .sg-tabs {
          display: flex;
          margin: 14px 18px 0;
          border-bottom: 1px solid #EFE8DD;
        }
        .sg-tab {
          flex: 1;
          padding: 11px 0;
          background: none;
          border: 0;
          font: inherit;
          font-size: 14px;
          color: #71717A;
          cursor: pointer;
          border-bottom: 3px solid transparent;
          transition: all 0.2s;
          text-align: center;
        }
        .sg-tab.active {
          color: #0B1527;
          font-weight: 700;
          border-bottom-color: #C59B27;
        }
        .sg-list {
          flex: 1;
          overflow-y: auto;
          padding: 6px 16px 16px;
        }
        .sg-list [hidden] {
          display: none;
        }
        .sg-cat {
          display: inline-block;
          margin: 16px 0 6px;
          padding: 4px 9px;
          border-radius: 6px;
          background: #FAF3E6;
          color: #8B651C;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .sg-item {
          border-radius: 12px;
          padding: 10px 8px;
          transition: background 0.15s;
        }
        .sg-item:hover,
        .sg-item.on {
          background: #FAF6EC;
        }
        .sg-row {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          user-select: none;
        }
        .sg-row input {
          display: none;
        }
        .sg-box {
          width: 20px;
          height: 20px;
          border: 2px solid #D5CBB9;
          border-radius: 6px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          transition: all 0.15s;
          background: #ffffff;
        }
        .sg-row input:checked + .sg-box {
          border-color: var(--c);
          background: var(--c);
        }
        .sg-row input:checked + .sg-box::after {
          content: "";
          width: 5px;
          height: 10px;
          border: solid #ffffff;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg) translate(-1px, -1px);
        }
        .sg-row input:focus-visible + .sg-box {
          outline: 2px solid #C59B27;
          outline-offset: 2px;
        }
        .sg-name {
          flex: 1;
          font-size: 14px;
          color: #0B1527;
          font-weight: 500;
          line-height: 1.35;
        }
        .sg-meta {
          text-align: right;
          font-size: 12.5px;
          font-weight: 600;
          color: #0B1527;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .sg-meta small {
          display: block;
          color: #71717A;
          font-size: 11.5px;
          font-weight: 400;
        }
        .sg-spin {
          width: 14px;
          height: 14px;
          border: 2px solid #EFE8DD;
          border-top-color: #C59B27;
          border-radius: 50%;
          animation: sgspin 0.7s linear infinite;
          display: inline-block;
        }
        @keyframes sgspin {
          to { transform: rotate(360deg); }
        }
        .sg-open {
          display: none;
          margin: 6px 0 2px 32px;
          font-size: 12px;
          font-weight: 600;
          color: #1a73e8;
          text-decoration: none;
        }
        .sg-open:hover {
          text-decoration: underline;
        }
        .sg-item.on .sg-open {
          display: inline-block;
        }
        .sg-err {
          display: none;
          margin: 6px 0 0 32px;
          font-size: 11.5px;
          color: #c0392b;
        }
        .sg-err.show {
          display: block;
        }
        .sg-empty {
          color: #71717A;
          font-size: 13.5px;
          padding: 24px 8px;
          text-align: center;
        }
        .sg-foot {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding: 12px 18px 16px;
          border-top: 1px solid #EFE8DD;
          background: #ffffff;
        }
        .sg-btn {
          flex: 1;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          white-space: nowrap;
          padding: 10px 12px;
          border: 1px solid #EFE8DD;
          background: #ffffff;
          border-radius: 10px;
          font: inherit;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          text-align: center;
          text-decoration: none;
          color: #0B1527;
          transition: all 0.2s;
        }
        .sg-btn.full {
          flex: 1 1 100%;
          width: 100%;
        }
        .sg-btn:hover {
          border-color: #C59B27;
          color: #8B651C;
        }
        .sg-btn.dark {
          background: #0B1527;
          color: #ffffff;
          border-color: #0B1527;
        }
        .sg-btn.dark:hover {
          background: #000000;
          border-color: #000000;
          color: #ffffff;
        }
        .sg-mapwrap {
          position: relative;
          z-index: 0;
          isolation: isolate;
          overflow: hidden;
          background: #FAF8F5;
          height: 100%;
        }
        .sg-map {
          position: relative;
          z-index: 0;
          width: 100%;
          height: 100%;
        }
        .sg-hotel-pin {
          background: #0B1527;
          color: #ffffff;
          border: 2px solid #C59B27;
          border-radius: 20px;
          padding: 5px 12px;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
          display: inline-block;
          font-family: inherit;
          cursor: pointer;
        }
        .sg-dest-pin {
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          font-family: inherit;
        }
        .sg-dest-pin .lbl {
          background: #ffffff;
          border-radius: 8px;
          padding: 4px 9px;
          font-size: 11.5px;
          font-weight: 600;
          color: #0B1527;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
          margin-bottom: 4px;
          white-space: nowrap;
          border-left: 4px solid var(--c);
        }
        .sg-dest-pin .dot {
          width: 15px;
          height: 15px;
          border-radius: 50%;
          background: var(--c);
          border: 3px solid #ffffff;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
        }
        .leaflet-div-icon {
          background: none !important;
          border: 0 !important;
        }
        .sg-show-toggle,
        .sg-mobile-actions {
          display: none;
        }
        @media (max-width: 900px) {
          .sg-loc {
            padding: 20px 14px;
            border-radius: 20px;
          }
          .sg-title {
            font-size: 26px;
          }
          .sg-prop {
            margin: 0 0 14px;
            padding: 12px 14px;
          }
          .sg-grid {
            grid-template-columns: 1fr;
            height: auto;
            overflow: visible;
          }
          .sg-panel {
            border-right: 0;
            border-bottom: 1px solid #EFE8DD;
            max-height: none;
          }
          .sg-search {
            margin: 12px 14px 0;
          }
          .sg-search input {
            height: 44px;
            padding: 0 38px 0 12px;
            box-sizing: border-box;
          }
          .sg-tabs {
            margin: 8px 14px 0;
          }
          .sg-tab {
            height: 44px;
            padding: 0 8px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }
          .sg-list {
            flex: none;
            max-height: 390px;
            overflow-y: auto;
            -webkit-overflow-scrolling: touch;
            overscroll-behavior: contain;
            padding: 4px 14px 10px;
          }
          .sg-cat {
            margin: 8px 0 4px;
            padding: 2px 7px;
            font-size: 10px;
            border-radius: 5px;
          }
          .sg-list ul.sg-group-list > li {
            margin-top: 0;
            margin-bottom: 0;
          }
          .sg-item {
            border-radius: 0;
            padding: 10px 4px;
            min-height: 44px;
          }
          .sg-item + .sg-item {
            border-top: 1px solid #EFE8DD;
          }
          .sg-row {
            display: grid;
            grid-template-columns: 20px minmax(0, 1fr);
            grid-template-rows: auto auto;
            column-gap: 12px;
            row-gap: 2px;
            align-items: center;
            min-height: 44px;
          }
          .sg-box {
            grid-column: 1;
            grid-row: 1;
            align-self: start;
            margin-top: 2px;
          }
          .sg-name {
            grid-column: 2;
            grid-row: 1;
            font-size: 15px;
            font-weight: 600;
            line-height: 1.3;
            white-space: normal;
            overflow: visible;
            overflow-wrap: break-word;
          }
          .sg-meta {
            grid-column: 2;
            grid-row: 2;
            text-align: left;
            font-size: 13px;
            font-weight: 400;
            color: #71717A;
            white-space: normal;
            line-height: 1.3;
          }
          .sg-mobile-collapsed .sg-mobile-extra {
            display: none;
          }
          .sg-show-toggle {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            min-height: 44px;
            margin-top: 4px;
            padding: 8px 4px;
            border: 0;
            border-top: 1px solid #EFE8DD;
            background: transparent;
            color: #8B651C;
            font: inherit;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
          }
          .sg-foot {
            display: none;
          }
          .sg-mapwrap {
            height: 360px;
            min-height: 360px;
          }
          .sg-mobile-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 12px;
          }
          .sg-mobile-actions .sg-btn {
            flex: 1 1 calc(50% - 5px);
            min-width: 0;
            height: 48px;
            min-height: 48px;
            font-size: 13.5px;
          }
          .sg-mobile-clear {
            flex: 1 1 100%;
            min-height: 44px;
            padding: 8px 12px;
            border: 1px solid #EFE8DD;
            border-radius: 10px;
            background: #ffffff;
            color: #0B1527;
            font: inherit;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
          }
          .sg-dest-pin .lbl {
            max-width: 195px;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      `}</style>

      <div className="sg-loc">
        <div className="sg-eyebrow">Location &amp; Vicinity</div>
        <h2 id="sg-title-heading" className="sg-title">
          Find us easily
        </h2>
        <p className="sg-sub">
          Tick any place to see the driving route from the hotel. Pick as many as you like.
        </p>
        <div className="sg-prop">
          <address className="sg-addr not-italic">
            <b>{hotel.hotel_name}</b> · {visibleAddress || hotel.address || hotel.city}
          </address>
          <div className="sg-call-row">
            <span className="sg-call-label">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              Call the hotel
            </span>
            <a href={`tel:${phoneE164}`} className="sg-call-link">
              {formattedPhone}
            </a>
          </div>
        </div>

        <div className="sg-grid">
          {/* Left List Column */}
          <div className="sg-panel">
            <div className="sg-search">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search a landmark…"
                aria-label="Search landmarks near hotel"
              />
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </div>

            <div className="sg-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "landmarks"}
                className={`sg-tab ${activeTab === "landmarks" ? "active" : ""}`}
                onClick={() => handleTabChange("landmarks")}
              >
                Key Landmarks
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "transport"}
                className={`sg-tab ${activeTab === "transport" ? "active" : ""}`}
                onClick={() => handleTabChange("transport")}
              >
                Transport
              </button>
            </div>

            <div className="sg-list" role="region" aria-label="Landmarks list">
              {["landmarks", "transport"].map((tabName) => {
                const { groups, totalCount } = groupedByTab[tabName];
                const isActive = activeTab === tabName;
                const isSearching = searchQuery.trim().length > 0;
                const isExpanded = Boolean(expandedTabs[tabName]);
                const isMobileCollapsed = !isSearching && !isExpanded;
                return (
                  <div
                    key={tabName}
                    role="tabpanel"
                    hidden={!isActive}
                    aria-hidden={!isActive}
                    className={isMobileCollapsed ? "sg-mobile-collapsed" : ""}
                  >
                    {groups.length === 0 ? (
                      <div className="sg-empty">
                        {places.length === 0 ? "Nearby places coming soon." : "No matching places found."}
                      </div>
                    ) : (
                      <>
                        {groups.map((group) => (
                          <div key={group.cat}>
                            <h3
                              className={`sg-cat ${
                                group.isGroupMobileExtra ? "sg-mobile-extra" : ""
                              }`}
                            >
                              {group.cat}
                            </h3>
                            <ul className="list-none p-0 m-0 space-y-1 sg-group-list">
                              {group.items.map(({ place, isMobileExtra }) => {
                                const isSelected = selectedIds.has(place.id);
                                const isError = routeErrors[place.id];
                                const calculated = routeData[place.id];
                                const isLoading = isSelected && !calculated && !isError;

                                return (
                                  <li
                                    key={place.id}
                                    className={`sg-item ${isSelected ? "on" : ""} ${
                                      isMobileExtra ? "sg-mobile-extra" : ""
                                    }`}
                                    style={{ "--c": place.color }}
                                  >
                                    <label className="sg-row">
                                      <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => handleToggle(place)}
                                        aria-label={`Show route to ${place.name}`}
                                      />
                                      <span className="sg-box" aria-hidden="true" />
                                      <span className="sg-name">{place.name}</span>
                                      <span className="sg-meta" aria-live="polite">
                                        {isLoading ? (
                                          <span className="sg-spin" title="Loading route" />
                                        ) : calculated ? (
                                          `${parseFloat(calculated.km.toFixed(1))} km · ${fmtMin(
                                            calculated.mins
                                          )} drive`
                                        ) : place.roadKm != null && place.driveMin != null ? (
                                          `${place.roadKm} km · ${fmtMin(place.driveMin)} drive`
                                        ) : (
                                          place.km != null && `~${place.km} km`
                                        )}
                                      </span>
                                    </label>

                                    {isSelected && (
                                      <a
                                        href={getGmapsDir(place)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="sg-open"
                                      >
                                        Open route in Google Maps ↗
                                      </a>
                                    )}

                                    {isError && (
                                      <div className="sg-err show" role="alert">
                                        Couldn&apos;t calculate driving route. Click link above for Google Maps.
                                      </div>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                        {!isSearching && totalCount > 5 && (
                          <button
                            type="button"
                            className="sg-show-toggle"
                            aria-expanded={isExpanded}
                            onClick={() => toggleExpandTab(tabName)}
                          >
                            {isExpanded ? "Show less ▴" : `Show all ${totalCount} places ▾`}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="sg-foot">
              {selectedIds.size > 0 && (
                <button type="button" className="sg-btn" onClick={handleClear}>
                  Clear routes
                </button>
              )}
              <a
                href={hotelDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sg-btn dark"
              >
                Directions to hotel ↗
              </a>
              <a href={`tel:${phoneE164}`} className="sg-btn dark full">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Call {formattedPhone}
              </a>
            </div>
          </div>

          {/* Right Map Column */}
          <div className="sg-mapwrap" aria-label={`Map of ${hotel.hotel_name} and nearby landmarks`}>
            <div ref={mapContainerRef} className="sg-map" id="sgMap" />
          </div>
        </div>

        {/* Mobile-only side-by-side CTA row below the map */}
        <div className="sg-mobile-actions">
          <a
            href={hotelDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sg-btn dark"
          >
            Directions ↗
          </a>
          <a href={`tel:${phoneE164}`} className="sg-btn dark">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            Call hotel
          </a>
          {selectedIds.size > 0 && (
            <button type="button" className="sg-mobile-clear" onClick={handleClear}>
              Clear routes
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
