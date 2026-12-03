import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  ArrowRight,
  BedDouble,
  ChevronRight,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Waves,
} from "lucide-react";

import { DESTINATION_HUBS } from "../data/destinationHubs";
import {
  getHotels,
  getHotelsMedia,
  getHotelSeoMap,
  getHotelPath,
  getHotelsMinPriceMap,
} from "../services/hotelService";
import Footer from "../components/Footer";
import NotFound from "./NotFound";

export default function DestinationHubPage({ hubKeyProp = null }) {
  const { hubSlug: routeHubSlug } = useParams();
  const hubKey = hubKeyProp || routeHubSlug;
  const hub = DESTINATION_HUBS[hubKey];

  // Scroll to top on hub mount or switch
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [hubKey]);

  const [hotels, setHotels] = useState([]);
  const [mediaMap, setMediaMap] = useState({});
  const [seoMap, setSeoMap] = useState(null);
  const [minPriceMap, setMinPriceMap] = useState(new Map());
  const [loading, setLoading] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const toggleFaq = (idx) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx));
  };

  useEffect(() => {
    let cancelled = false;

    async function loadHubHotels() {
      if (!hub) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [allHotels, sMap, prices] = await Promise.all([
          getHotels(),
          getHotelSeoMap().catch(() => new Map()),
          getHotelsMinPriceMap().catch(() => new Map()),
        ]);

        if (cancelled) return;
        setSeoMap(sMap);
        setMinPriceMap(prices);

        // Filter hotels strictly based on the hub configuration
        let matched = [];
        if (hub.filterType === "hotelIds" && Array.isArray(hub.hotelIds)) {
          matched = (allHotels || []).filter((h) => hub.hotelIds.includes(h.id));
        } else if (hub.filterType === "budgetPondicherry") {
          matched = (allHotels || []).filter((h) => {
            const city = (h.city || "").toLowerCase();
            const isPondy = city.includes("pondicherry") || city.includes("puducherry");
            const price = prices.get(h.id);
            return isPondy && price !== undefined && price <= (hub.budgetMaxPrice || 1500);
          });
        } else {
          const normCity = (hub.targetCity || "").trim().toLowerCase();
          matched = (allHotels || []).filter((h) => {
            const hCity = (h.city || "").trim().toLowerCase();
            return hCity.includes(normCity) || normCity.includes(hCity);
          });
        }

        // Sort alphabetically by hotel_name
        matched.sort((a, b) => (a.hotel_name || "").localeCompare(b.hotel_name || ""));
        setHotels(matched);

        // Fetch media for matched hotels
        if (matched.length > 0) {
          try {
            const m = await getHotelsMedia(matched.map((h) => h.id));
            if (!cancelled) setMediaMap(m || {});
          } catch (mErr) {
            console.error("Hub media fetch error:", mErr);
          }
        }
      } catch (err) {
        console.error("Hub hotels load error:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHubHotels();

    return () => {
      cancelled = true;
    };
  }, [hubKey, hub]);

  if (!hub) {
    return <NotFound />;
  }

  // Structured Data (JSON-LD)
  // FAQPage schema is kept strictly for the visible FAQs on the page
  const jsonLdData = [
    // 1. Breadcrumbs
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: (hub.breadcrumbs || []).map((crumb, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: crumb.name,
        item: `https://starlighthotels.in${crumb.path}`,
      })),
    },
    // 2. FAQ Page (strictly visible on page)
    ...(Array.isArray(hub.faqs) && hub.faqs.length > 0
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: hub.faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer,
              },
            })),
          },
        ]
      : []),
    // 3. ItemList of Hotels
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: hub.hero?.h1 || hub.seo?.title,
      description: hub.seo?.description,
      numberOfItems: hotels.length,
      itemListElement: hotels.map((h, idx) => {
        const seoRow = seoMap?.get(h.id);
        const hotelUrl =
          seoRow?.city_slug && seoRow?.slug
            ? `https://starlighthotels.in/hotels/${seoRow.city_slug}/${seoRow.slug}`
            : `https://starlighthotels.in/hotel/${h.id}`;
        return {
          "@type": "ListItem",
          position: idx + 1,
          name: h.hotel_name,
          url: hotelUrl,
          description: h.description,
        };
      }),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-neutral-900 flex flex-col font-sans selection:bg-[#D7A441]/25 selection:text-neutral-900">
      {/* ============================================================
          HEAD METADATA (react-helmet-async)
      ============================================================ */}
      <Helmet>
        <title>{hub.seo.title}</title>
        <meta name="description" content={hub.seo.description} />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href={hub.seo.canonical} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={hub.seo.title} />
        <meta property="og:description" content={hub.seo.description} />
        <meta property="og:url" content={hub.seo.canonical} />
        <meta property="og:site_name" content="Starlight Hotels" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={hub.seo.title} />
        <meta name="twitter:description" content={hub.seo.description} />

        <script type="application/ld+json">
          {JSON.stringify(jsonLdData)}
        </script>
      </Helmet>

      {/* ============================================================
          HERO & BREADCRUMBS
      ============================================================ */}
      <section className="relative overflow-hidden bg-white pt-10 pb-10 sm:pt-14 sm:pb-12 border-b border-neutral-200/80">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute right-0 top-0 h-[360px] w-[480px] -translate-y-1/4 rounded-full bg-[#D7A441]/6 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
            {hub.breadcrumbs.map((crumb, idx) => (
              <span key={idx} className="flex items-center gap-2">
                {idx > 0 && <ChevronRight size={12} className="text-neutral-400" />}
                {idx === hub.breadcrumbs.length - 1 ? (
                  <span className="text-[#8A5C14] font-semibold">{crumb.name}</span>
                ) : (
                  <Link
                    to={crumb.path}
                    className="hover:text-neutral-900 transition-colors"
                  >
                    {crumb.name}
                  </Link>
                )}
              </span>
            ))}
          </nav>

          {/* H1 & Confirmed Factual Subtitle */}
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 font-sans leading-[1.12]">
              {hub.hero.h1}
            </h1>

            <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-neutral-600 font-normal">
              {hub.hero.subtitle}
            </p>
          </div>

          {/* Factual Information Bar */}
          <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-5 pt-6 border-t border-neutral-200/80 text-xs sm:text-sm">
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-[#FAF9F6] px-3.5 py-1.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-[#D7A441]">
                <BedDouble size={13} />
              </span>
              <span className="font-semibold text-neutral-900">
                {hotels.length} {hotels.length === 1 ? "Property Available" : "Properties Available"}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#D7A441]/30 bg-[#D7A441]/10 px-3.5 py-1.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D7A441] text-neutral-950">
                <ShieldCheck size={13} />
              </span>
              <span className="font-semibold text-neutral-900">Book Direct</span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          MAIN CONTENT CONTAINER
      ============================================================ */}
      <main className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12 sm:space-y-14 flex-1 w-full">
        {/* ============================================================
            HOTELS GRID
        ============================================================ */}
        <section aria-label="Properties List">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 rounded-2xl bg-white border border-neutral-200/80" />
              ))}
            </div>
          ) : hotels.length === 0 ? (
            <div className="text-center py-16 bg-white border border-neutral-200/90 rounded-2xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <p className="text-neutral-600 text-sm">No properties available under this category.</p>
              <Link
                to="/book-hotels"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
              >
                Browse all properties
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {hotels.map((hotel) => {
                const hotelMedia = mediaMap[hotel.id] || [];
                const firstImg =
                  hotelMedia.find((m) => m.media_type === "image")?.cloudinary_url ||
                  hotelMedia[0]?.cloudinary_url ||
                  null;

                const seoRow = seoMap?.get(hotel.id);
                const hotelRoute = getHotelPath(hotel, seoMap);
                const areaLabel = seoRow?.area || hotel.address || hotel.city;
                const minPrice = minPriceMap.get(hotel.id);
                const isPrerender = typeof window !== "undefined" && Boolean(window.__PRERENDER__);
                const isVilla = (hotel.hotel_name || "").toLowerCase().includes("villa");

                // Confirmed fact: SS Grand and Signature Grande have swimming pools
                const hasPool =
                  hotel.id === "1e86a6df-a2c7-42ea-a187-3b56d97e75ac" ||
                  hotel.id === "f9a3b244-de2a-43bd-bd4a-55a08de6f216";

                return (
                  <article
                    key={hotel.id}
                    className="group relative flex flex-col justify-between rounded-2xl border border-neutral-200/90 bg-white overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#D7A441]/60 hover:shadow-[0_20px_45px_rgba(0,0,0,0.08),0_0_24px_rgba(215,164,65,0.12)]"
                  >
                    {/* Top Gold Hairline */}
                    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-[#D7A441]/0 to-transparent transition-all duration-500 group-hover:via-[#D7A441]" />

                    {/* Property Card Image */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-neutral-100 bg-neutral-100">
                      {firstImg ? (
                        <img
                          src={firstImg}
                          alt={hotel.hotel_name}
                          width={640}
                          height={400}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-neutral-100 text-neutral-400 text-xs font-medium">
                          Starlight Property
                        </div>
                      )}

                      {/* Top Overlay Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                        {hasPool && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/95 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-900 shadow-sm">
                            <Waves size={11} className="text-[#D7A441]" />
                            Swimming Pool
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Property Details */}
                    <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-lg font-semibold text-neutral-900 group-hover:text-[#8A5C14] transition-colors leading-snug">
                            <Link to={hotelRoute}>{hotel.hotel_name}</Link>
                          </h2>
                        </div>

                        <div className="mt-2 flex items-center gap-1.5 text-xs text-neutral-600 font-medium">
                          <MapPin size={13} className="text-[#D7A441] shrink-0" />
                          <span className="line-clamp-1">{areaLabel}</span>
                        </div>

                        {hotel.description && (
                          <p className="mt-3 text-xs sm:text-sm leading-relaxed text-neutral-600 line-clamp-2">
                            {hotel.description}
                          </p>
                        )}
                      </div>

                      {/* Pricing from cheapest active room_categories.default_price (hidden if none or in prerender mode) */}
                      <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                        {!isPrerender && minPrice !== undefined && minPrice > 0 ? (
                          <div>
                            <span className="text-xs sm:text-sm font-bold text-neutral-900">
                              From ₹{minPrice.toLocaleString("en-IN")}{" "}
                              <span className="block text-[11px] font-normal text-neutral-500">
                                {isVilla
                                  ? "per villa per night (taxes extra)"
                                  : "per night (taxes extra)"}
                              </span>
                            </span>
                          </div>
                        ) : (
                          <div />
                        )}

                        {/* Card Action Buttons */}
                        <div className="flex items-center gap-2">
                          <Link
                            to={hotelRoute}
                            className="cursor-pointer rounded-xl border border-neutral-300 bg-neutral-50/60 px-3.5 py-2 text-center text-xs font-semibold text-neutral-800 transition-all hover:border-neutral-900 hover:bg-white active:scale-95"
                          >
                            View
                          </Link>
                          <Link
                            to={`/book-hotels?hotel=${hotel.id}`}
                            className="cursor-pointer rounded-xl bg-gradient-to-r from-[#D7A441] via-[#E2B755] to-[#C5922C] px-4 py-2 text-center text-xs font-bold text-neutral-950 shadow-[0_4px_14px_rgba(215,164,65,0.28)] transition-all hover:brightness-105 active:scale-95 flex items-center justify-center gap-1"
                          >
                            <span>Book</span>
                            <ArrowRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ============================================================
            AREA COMPARISON GUIDE (FOR WHERE-TO-STAY HUBS)
        ============================================================ */}
        {hub.areaGuide && hub.areaGuide.length > 0 && (
          <section className="rounded-2xl border border-neutral-200/90 bg-white p-6 sm:p-8 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={14} className="text-[#D7A441]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C14]">
                  Area Comparison Guide
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 font-sans">
                Comparing Pondicherry's Areas
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-neutral-600">
                Choose the location in Pondy that best fits your stay preferences.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {hub.areaGuide.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-neutral-200/90 bg-[#FAF9F6] p-5 sm:p-6 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-neutral-900 mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mb-3">
                      {item.summary}
                    </p>
                    {item.highlights && (
                      <p className="text-xs text-[#8A5C14] font-semibold mb-4">
                        Key features: {item.highlights}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-neutral-200/80 space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                      Starlight Properties:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {item.hotels.map((h, hIdx) => (
                        <Link
                          key={hIdx}
                          to={h.path}
                          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-800 hover:text-neutral-950 hover:border-[#D7A441] transition-colors"
                        >
                          <span>{h.name}</span>
                          <ArrowRight size={11} className="text-[#D7A441]" />
                        </Link>
                      ))}
                    </div>
                    {item.hubPath && (
                      <div className="pt-1.5">
                        <Link
                          to={item.hubPath}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8A5C14] hover:underline"
                        >
                          <span>{item.hubLabel || "Explore area"}</span>
                          <ChevronRight size={13} />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ============================================================
            ROOMS GROUPED BY AREA (FOR ROOMS-IN-PONDICHERRY HUB)
        ============================================================ */}
        {hub.areaGroups && hub.areaGroups.length > 0 && (
          <section className="rounded-2xl border border-neutral-200/90 bg-white p-6 sm:p-8 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-2">
                <BedDouble size={14} className="text-[#D7A441]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C14]">
                  Pondicherry Rooms by Locality
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 font-sans">
                Browse Rooms Grouped by Area
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-neutral-600">
                Explore available room categories across each area in Pondicherry and Puducherry.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {hub.areaGroups.map((group, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-neutral-200/90 bg-[#FAF9F6] p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <h3 className="text-base font-semibold text-neutral-900">
                        {group.area}
                      </h3>
                      {group.hubPath && (
                        <Link
                          to={group.hubPath}
                          className="text-[11px] font-semibold text-[#8A5C14] hover:underline shrink-0"
                        >
                          Area Guide →
                        </Link>
                      )}
                    </div>
                    {group.description && (
                      <p className="text-xs text-neutral-600 mb-3.5 leading-relaxed">
                        {group.description}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pt-3 border-t border-neutral-200/80">
                    {group.hotels.map((h, hIdx) => (
                      <Link
                        key={hIdx}
                        to={h.path}
                        className="group/item flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white p-2.5 transition hover:border-[#D7A441] hover:shadow-xs"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-neutral-900 group-hover/item:text-[#8A5C14] transition-colors truncate">
                            {h.name}
                          </p>
                          {h.type && (
                            <p className="text-[11px] text-neutral-500">
                              {h.type}
                            </p>
                          )}
                        </div>
                        <ArrowRight size={12} className="text-neutral-400 group-hover/item:text-[#D7A441] shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ============================================================
            AREAS SECTION (ON CITY HUBS)
        ============================================================ */}
        {hub.areas && hub.areas.length > 0 && (
          <section className="rounded-2xl border border-neutral-200/90 bg-white p-6 sm:p-8 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={14} className="text-[#D7A441]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C14]">
                  Localities & Areas
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 font-sans">
                Areas & Neighborhoods in {hub.targetCity || "the City"}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-neutral-600">
                Explore our properties across key business, transit, and coastal areas.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {hub.areas.map((area, idx) => (
                <Link
                  key={idx}
                  to={area.path}
                  className="group block rounded-xl border border-neutral-200/90 bg-[#FAF9F6] p-4 sm:p-5 transition hover:border-[#D7A441] hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-sm sm:text-base font-semibold text-neutral-900 group-hover:text-[#8A5C14] transition-colors">
                      {area.name}
                    </h3>
                    <ChevronRight size={14} className="text-neutral-400 group-hover:text-[#D7A441] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  {area.hotelName && (
                    <p className="text-xs font-semibold text-[#8A5C14] mb-1.5">
                      {area.hotelName}
                    </p>
                  )}
                  {area.description && (
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      {area.description}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ============================================================
            FREQUENTLY ASKED QUESTIONS (VISIBLE ACCORDION + FAQPAGE SCHEMA)
        ============================================================ */}
        {hub.faqs && hub.faqs.length > 0 && (
          <section className="rounded-2xl border border-neutral-200/90 bg-white p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="max-w-2xl mb-6">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 font-sans">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {hub.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-neutral-200 bg-[#FAF9F6]/70 overflow-hidden transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      className="w-full flex items-center justify-between p-4 sm:p-5 text-left transition-colors hover:bg-white cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <span className="text-xs sm:text-sm font-semibold text-neutral-900 pr-4">
                        {faq.question}
                      </span>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isOpen
                            ? "border-neutral-900 bg-neutral-900 text-[#D7A441]"
                            : "border-neutral-300 bg-white text-neutral-700"
                        }`}
                      >
                        {isOpen ? <Minus size={13} /> : <Plus size={13} />}
                      </span>
                    </button>

                    <div
                      className={`grid transition-all duration-300 ease-in-out ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100 border-t border-neutral-200"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="p-4 sm:p-5 text-xs sm:text-sm leading-relaxed text-neutral-600 bg-white">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ============================================================
            RELATED DESTINATIONS & BOTTOM NAVIGATION
        ============================================================ */}
        {hub.relatedHubs && hub.relatedHubs.length > 0 && (
          <section className="pt-6 border-t border-neutral-200">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#8A5C14] mb-4">
              Explore More Destinations
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {hub.relatedHubs.map((rel, idx) => (
                <Link
                  key={idx}
                  to={rel.path}
                  className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 transition hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
                >
                  {rel.name} →
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ============================================================
          GLOBAL FOOTER
      ============================================================ */}
      <Footer />
    </div>
  );
}
