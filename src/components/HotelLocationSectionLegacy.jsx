import { MapPin, Navigation, ExternalLink } from "lucide-react";

/**
 * HotelLocationSectionLegacy
 * 
 * Preserved original location section component from HotelDetails.jsx (L2465–L2609)
 * for seamless one-line rollback if needed.
 */
export default function HotelLocationSectionLegacy({ hotel, locationData }) {
  if (!hotel) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-[#EFE8DD] bg-[#FFFDF9] p-5 sm:p-7 md:p-8 shadow-[0_4px_24px_rgba(180,140,75,0.04)]">
        {/* Elegant Botanical Palm Illustration Watermark in Upper Right */}
        <div className="absolute -top-6 -right-6 w-48 sm:w-64 h-48 sm:h-64 pointer-events-none opacity-20 select-none overflow-hidden">
          <svg viewBox="0 0 200 200" fill="none" className="w-full h-full text-[#C59B27] stroke-current" strokeWidth="1.2">
            <path d="M180 20 C140 60 80 120 20 180" strokeLinecap="round" />
            <path d="M165 35 C150 20 135 15 120 25 C135 40 148 52 165 35" fill="currentColor" fillOpacity="0.15" />
            <path d="M145 55 C125 35 110 32 95 45 C112 60 128 72 145 55" fill="currentColor" fillOpacity="0.15" />
            <path d="M125 75 C102 55 88 52 75 68 C92 82 108 92 125 75" fill="currentColor" fillOpacity="0.15" />
            <path d="M105 95 C82 75 68 75 55 90 C72 102 88 112 105 95" fill="currentColor" fillOpacity="0.15" />
            <path d="M85 115 C65 98 52 100 40 115 C55 125 70 132 85 115" fill="currentColor" fillOpacity="0.15" />
            <path d="M175 45 C185 62 188 78 175 90 C162 75 152 60 175 45" fill="currentColor" fillOpacity="0.15" />
            <path d="M155 65 C168 82 170 98 158 110 C145 95 135 80 155 65" fill="currentColor" fillOpacity="0.15" />
            <path d="M135 85 C148 102 150 118 138 130 C125 115 115 100 135 85" fill="currentColor" fillOpacity="0.15" />
            <path d="M115 105 C128 122 130 138 118 150 C105 135 95 120 115 105" fill="currentColor" fillOpacity="0.15" />
          </svg>
        </div>

        {/* Header: Accent Bar + LOCATION & VICINITY */}
        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="h-[2px] w-6 bg-[#C59B27] rounded-full" />
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
              Location &amp; Vicinity
            </span>
          </div>

          {/* Title */}
          <h2 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#0B1527] font-serif leading-tight">
            Find us easily
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-neutral-500 font-sans">
            Discover our location and explore the beautiful surroundings.
          </p>
        </div>

        {/* Top Grid: Two-Column Desktop (Property Details + Map) / Stacked Mobile */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch relative z-10">
          {/* Left Column: Property Details Card (Desktop: Col 1-5; Mobile: 1st) */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#EDE7DC] bg-white p-5 sm:p-6 md:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] h-full">
            <div>
              {/* Gold Map Pin Badge & Hotel Name */}
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-2xl bg-[#FAF3E6] border border-[#F2E8D5] text-[#B88428] shadow-xs">
                  <MapPin size={24} className="text-[#B88428] stroke-[2.2]" />
                </div>
                <div>
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#8E8E93]">
                    Property Location
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-[#0B1527] font-serif leading-snug">
                    {hotel.hotel_name}
                  </h3>
                </div>
              </div>

              {/* Subtle Divider */}
              <div className="my-5 border-t border-[#EDE7DC]/80" />

              {/* Address Details */}
              <div>
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#8E8E93] mb-1.5">
                  Address
                </p>
                <p className="text-sm sm:text-base text-[#0B1527] font-medium leading-relaxed">
                  {locationData?.displayAddress || (
                    <span className="italic text-neutral-400">
                      Address information available upon reservation confirmation.
                    </span>
                  )}
                </p>

                {/* Destination Badge */}
                {hotel.city && (
                  <div className="mt-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF3E6] border border-[#F2E8D5] px-3.5 py-1 text-xs font-semibold text-[#8B651C]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#B88428]" />
                      {hotel.city}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Call-To-Action Buttons (Pinned to bottom of left card) */}
            <div className="mt-8 flex flex-col gap-2.5">
              <a
                href={locationData?.directionsUrl || "#"}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0B1527] hover:bg-black px-5 py-3.5 text-xs sm:text-sm font-bold text-white transition shadow-sm active:scale-[0.99] cursor-pointer"
              >
                <Navigation size={15} className="text-[#D7A441]" />
                <span>Get Directions</span>
                <ExternalLink size={13} className="text-white/60 ml-0.5" />
              </a>

              <a
                href={locationData?.mapsUrl || "#"}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-[#EDE7DC] bg-[#FAF8F5] hover:bg-[#F4EFE6] px-5 py-3.5 text-xs sm:text-sm font-semibold text-[#0B1527] transition active:scale-[0.99] cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#4285F4"/>
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V9c0-2.21 1.79-4 4-4s4 1.79 4 4v5.74c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7z" fill="#EA4335"/>
                  <path d="M9 14.74V9c0-1.66 1.34-3 3-3s3 1.34 3 3v5.74c-.9.63-1.91 1-3 1s-2.1-.37-3-1z" fill="#FBBC04"/>
                  <path d="M12 11.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" fill="#34A853"/>
                </svg>
                <span>View on Google Maps</span>
                <ExternalLink size={13} className="text-[#8E8E93] ml-0.5" />
              </a>
            </div>
          </div>

          {/* Right Column: Google Map (Desktop: Col 6-12; Mobile: 2nd) */}
          <div className="lg:col-span-7 h-[280px] sm:h-[320px] lg:h-full min-h-[300px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-[#EDE7DC] bg-[#FAF8F5] relative shadow-xs">
            {locationData?.embedMapUrl ? (
              <iframe
                src={locationData.embedMapUrl}
                title={`${hotel.hotel_name} Location Map`}
                className="w-full h-full border-0 block"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-neutral-400">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 mb-3">
                  <MapPin size={24} className="text-neutral-400" />
                </div>
                <p className="text-sm font-medium text-neutral-600">
                  Map preview unavailable
                </p>
                <p className="text-xs text-neutral-400 mt-1">
                  Please use the Get Directions link to view location
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
