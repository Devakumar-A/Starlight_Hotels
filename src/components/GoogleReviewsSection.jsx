import { useState, useRef, useEffect, useCallback } from "react";
import { Star, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";

// Google Multi-color G Icon
function GoogleIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

// Deterministic soft palette for user avatars based on name hash
const AVATAR_PALETTES = [
  { bg: "#E8F0FE", text: "#1967D2" }, // Soft Blue
  { bg: "#E6F4EA", text: "#137333" }, // Soft Green
  { bg: "#FEF7E0", text: "#B06000" }, // Soft Amber
  { bg: "#F3E8FD", text: "#8430CE" }, // Soft Purple
  { bg: "#FCE8E6", text: "#C5221F" }, // Soft Red
  { bg: "#E4F7FB", text: "#007B83" }, // Soft Teal
  { bg: "#FCE4EC", text: "#C2185B" }, // Soft Pink
  { bg: "#EDE7F6", text: "#512DA8" }, // Soft Indigo
  { bg: "#EFEBE9", text: "#5D4037" }, // Soft Brown
  { bg: "#ECEFF1", text: "#455A64" }, // Soft Slate
];

function getAvatarColors(name = "") {
  let hash = 0;
  const str = String(name || "").trim().toLowerCase();
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[index];
}

function formatReviewDate(dateVal) {
  if (!dateVal) return "";
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

// Individual Carousel Review Card (equal height)
function CarouselReviewCard({ review, onReadMore }) {
  const [canClamp, setCanClamp] = useState(false);
  const textRef = useRef(null);

  const reviewerName = review.reviewer_name || "Google User";
  const avatarStyle = getAvatarColors(reviewerName);
  const firstInitial = reviewerName.trim().charAt(0).toUpperCase() || "G";

  const ratingVal = Math.max(1, Math.min(5, Math.round(Number(review.rating) || 5)));
  const formattedDate = formatReviewDate(review.review_date);
  const reviewText = review.review_text || "";

  useEffect(() => {
    const el = textRef.current;
    if (el) {
      if (
        el.scrollHeight > el.clientHeight + 4 ||
        reviewText.length > 220 ||
        (reviewText.match(/\n/g) || []).length >= 4
      ) {
        setCanClamp(true);
      }
    }
  }, [reviewText]);

  return (
    <article
      data-review-card
      className="snap-start snap-always w-full sm:w-[350px] md:w-[calc(50%-12px)] lg:w-[calc(33.333%-14px)] shrink-0 flex flex-col justify-between h-[310px] sm:h-[320px] rounded-2xl border border-[#EDE7DC] bg-white p-5 sm:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#D7A441]/40 motion-reduce:hover:translate-y-0 motion-reduce:transition-none"
    >
      <div className="flex flex-col min-h-0">
        {/* Top Header: Avatar + Name + Google G mark */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold select-none"
              style={{ backgroundColor: avatarStyle.bg, color: avatarStyle.text }}
              aria-hidden="true"
            >
              {firstInitial}
            </div>

            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-semibold text-[#0B1527] truncate">
                {reviewerName}
              </h3>
              {formattedDate && (
                <time
                  dateTime={review.review_date}
                  className="text-xs text-neutral-500 font-normal block"
                >
                  {formattedDate}
                </time>
              )}
            </div>
          </div>

          <GoogleIcon className="w-4 h-4 shrink-0 mt-0.5" />
        </div>

        {/* Rating Stars */}
        <div
          className="mt-3 flex items-center gap-1 shrink-0"
          aria-label={`${ratingVal} out of 5 stars`}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={15}
              aria-hidden="true"
              className={
                i < ratingVal
                  ? "fill-[#FBBC04] text-[#FBBC04]"
                  : "fill-[#DADCE0] text-[#DADCE0]"
              }
            />
          ))}
        </div>

        {/* Clamped Review Text */}
        {reviewText && (
          <div className="mt-3 overflow-hidden">
            <p
              ref={textRef}
              className="text-xs sm:text-sm text-[#3C4043] leading-relaxed whitespace-pre-line line-clamp-5"
            >
              {reviewText}
            </p>

            {canClamp && (
              <button
                type="button"
                onClick={(e) => onReadMore(review, e.currentTarget)}
                className="mt-2 text-xs font-semibold text-[#C59B27] hover:text-[#966A1E] hover:underline cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#C59B27] rounded-xs"
              >
                Read more
              </button>
            )}
          </div>
        )}
      </div>

      {/* Card Footer: Always same position for equal-height cards */}
      <div className="pt-3 mt-3 border-t border-[#F2ECE1] flex items-center justify-between shrink-0">
        <span className="text-[11px] sm:text-xs text-neutral-400 font-medium">
          Posted on Google
        </span>
      </div>
    </article>
  );
}

export default function GoogleReviewsSection({
  googleRating,
  googleReviews,
  placeId,
}) {
  // Rule: render nothing unless a valid positive rating and at least one visible review exist
  const rawRating =
    googleRating?.rating != null && googleRating.rating !== ""
      ? Number(googleRating.rating)
      : NaN;
  const shouldRender =
    Number.isFinite(rawRating) &&
    rawRating > 0 &&
    Array.isArray(googleReviews) &&
    googleReviews.length > 0;

  // Show all reviews up to 20
  const reviews = Array.isArray(googleReviews) ? googleReviews.slice(0, 20) : [];

  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  // Accessible Modal State & Refs
  const [activeModalReview, setActiveModalReview] = useState(null);
  const triggerBtnRef = useRef(null);
  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);

  // Mouse Drag Tracking
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftStart = useRef(0);
  const dragDistance = useRef(0);

  const ratingNum = Number.isFinite(rawRating) ? rawRating.toFixed(1) : "0.0";
  const roundedRating = Number.isFinite(rawRating) ? Math.round(rawRating) : 0;

  const rawReviewCount =
    googleRating?.review_count != null && googleRating.review_count !== ""
      ? Number(googleRating.review_count)
      : null;
  const reviewCount =
    rawReviewCount !== null && Number.isFinite(rawReviewCount) && rawReviewCount > 0
      ? rawReviewCount
      : reviews.length;
  const googleMapsUrl =
    typeof googleRating?.google_maps_url === "string" &&
    googleRating.google_maps_url.trim()
      ? googleRating.google_maps_url.trim()
      : null;

  // Update Scroll Positions & Active Card Index
  const checkScrollState = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;

    setCanScrollLeft(container.scrollLeft > 4);
    setCanScrollRight(
      container.scrollLeft + container.clientWidth < container.scrollWidth - 6
    );

    const card = container.querySelector("[data-review-card]");
    if (card) {
      const cardWidth = card.offsetWidth;
      const gap = typeof window !== "undefined" && window.innerWidth >= 640 ? 20 : 16;
      const index = Math.round(container.scrollLeft / (cardWidth + gap));
      setActiveIndex(Math.max(0, Math.min(reviews.length - 1, index)));
    }
  }, [reviews.length]);

  useEffect(() => {
    checkScrollState();
    const container = scrollRef.current;
    if (!container) return;

    const handleResize = () => checkScrollState();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [checkScrollState]);

  // Scroll by 1 card
  const scrollByCard = (direction) => {
    const container = scrollRef.current;
    if (!container) return;

    const card = container.querySelector("[data-review-card]");
    const cardWidth = card ? card.offsetWidth : 340;
    const gap = typeof window !== "undefined" && window.innerWidth >= 640 ? 20 : 16;
    const scrollAmount = (cardWidth + gap) * direction;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    container.scrollBy({
      left: scrollAmount,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  // Scroll directly to a specific card index (for mobile dot navigation)
  const scrollToIndex = (index) => {
    const container = scrollRef.current;
    if (!container) return;

    const card = container.querySelector("[data-review-card]");
    const cardWidth = card ? card.offsetWidth : 340;
    const gap = typeof window !== "undefined" && window.innerWidth >= 640 ? 20 : 16;
    const targetLeft = index * (cardWidth + gap);

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    container.scrollTo({
      left: targetLeft,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  // Mouse Drag Handlers
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    isDragging.current = true;
    startX.current = e.pageX - (scrollRef.current?.offsetLeft || 0);
    scrollLeftStart.current = scrollRef.current?.scrollLeft || 0;
    dragDistance.current = 0;
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current || !scrollRef.current) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.2;
    scrollRef.current.scrollLeft = scrollLeftStart.current - walk;
    dragDistance.current = Math.abs(walk);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Modal Open / Close Handlers
  const openModal = (review, triggerEl) => {
    if (dragDistance.current > 6) return;
    triggerBtnRef.current = triggerEl;
    setActiveModalReview(review);
  };

  const closeModal = useCallback(() => {
    setActiveModalReview(null);
    if (triggerBtnRef.current) {
      triggerBtnRef.current.focus();
    }
  }, []);

  // Modal Focus Trap & Keyboard Navigation
  useEffect(() => {
    if (!activeModalReview) return;

    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      } else if (e.key === "Tab") {
        const modal = modalRef.current;
        if (!modal) return;
        const focusable = modal.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeModalReview, closeModal]);

  if (!shouldRender) {
    return null;
  }

  return (
    <section
      role="region"
      aria-label="Guest reviews"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
    >
      <div className="rounded-3xl border border-[#EDE7DC] bg-[#FFFDF9] p-5 sm:p-7 md:p-9 shadow-[0_4px_24px_rgba(180,140,75,0.04)]">
        {/* Summary Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#EDE7DC]">
          <div>
            {/* Verified label */}
            <div className="flex items-center gap-2 mb-2">
              <div className="h-[2px] w-6 bg-[#C59B27] rounded-full" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
                Guest Feedback
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 sm:gap-4">
              {/* Large Rating Number */}
              <span className="text-4xl sm:text-5xl font-bold tracking-tight text-[#202124]">
                {ratingNum}
              </span>

              {/* Star Row & Review Count */}
              <div>
                <div
                  className="flex items-center gap-1"
                  aria-label={`${ratingNum} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      aria-hidden="true"
                      className={
                        i < roundedRating
                          ? "fill-[#FBBC04] text-[#FBBC04]"
                          : "fill-[#DADCE0] text-[#DADCE0]"
                      }
                    />
                  ))}
                </div>

                <div className="mt-1 flex items-center gap-2 flex-wrap">
                  <span className="text-xs sm:text-sm font-medium text-neutral-600">
                    {reviewCount} Google reviews
                  </span>

                  {/* Small Google Label */}
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#F1F3F4] text-[#3C4043] text-[11px] font-medium border border-[#E8EAED]">
                    <GoogleIcon className="w-3 h-3" />
                    <span>Google</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* View All Reviews on Google Link */}
          {googleMapsUrl && (
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#EDE7DC] bg-white hover:bg-[#FAF8F5] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B1527] transition shadow-2xs hover:border-[#D7A441]/50 cursor-pointer w-fit"
            >
              <span>View all reviews on Google</span>
              <ExternalLink size={14} className="text-[#8E8E93]" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Carousel Container */}
        <div className="relative mt-6 sm:mt-8">
          {/* Previous Button (Desktop) */}
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={!canScrollLeft}
            aria-label="Previous review"
            className="hidden md:flex absolute -left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-white border border-[#EDE7DC] shadow-[0_2px_12px_rgba(0,0,0,0.08)] items-center justify-center text-[#0B1527] hover:bg-[#FAF8F5] hover:border-[#C59B27] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C59B27] motion-reduce:transition-none"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>

          {/* Horizontal Scroll Track */}
          <div
            ref={scrollRef}
            onScroll={checkScrollState}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-2 px-1 cursor-grab active:cursor-grabbing select-none"
            tabIndex={0}
            role="region"
            aria-label="Reviews list"
          >
            {reviews.map((rev) => (
              <CarouselReviewCard
                key={rev.id || `${rev.reviewer_name}-${rev.sort_order}`}
                review={rev}
                onReadMore={openModal}
              />
            ))}
          </div>

          {/* Next Button (Desktop) */}
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={!canScrollRight}
            aria-label="Next review"
            className="hidden md:flex absolute -right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-white border border-[#EDE7DC] shadow-[0_2px_12px_rgba(0,0,0,0.08)] items-center justify-center text-[#0B1527] hover:bg-[#FAF8F5] hover:border-[#C59B27] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C59B27] motion-reduce:transition-none"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Dot Indicators */}
        {reviews.length > 1 && (
          <div
            className="flex md:hidden justify-center items-center gap-1.5 mt-5"
            role="tablist"
            aria-label="Reviews pagination"
          >
            {reviews.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Go to review ${idx + 1}`}
                onClick={() => scrollToIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  idx === activeIndex
                    ? "w-6 bg-[#C59B27]"
                    : "w-1.5 bg-[#E0D7C6] hover:bg-[#C59B27]/60"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Accessible Full Review Dialog (Focus Trapped, Escape Closes) */}
      {activeModalReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 motion-reduce:animate-none"
          onClick={closeModal}
          role="presentation"
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-reviewer-name"
            className="w-full max-w-lg rounded-2xl border border-[#EDE7DC] bg-[#FFFDF9] p-6 sm:p-7 shadow-2xl relative max-h-[85vh] flex flex-col motion-reduce:transition-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#EDE7DC]">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold select-none"
                  style={{
                    backgroundColor: getAvatarColors(activeModalReview.reviewer_name).bg,
                    color: getAvatarColors(activeModalReview.reviewer_name).text,
                  }}
                  aria-hidden="true"
                >
                  {(activeModalReview.reviewer_name || "G").trim().charAt(0).toUpperCase() || "G"}
                </div>

                <div className="min-w-0">
                  <h3 id="modal-reviewer-name" className="text-base font-semibold text-[#0B1527] truncate">
                    {activeModalReview.reviewer_name || "Google User"}
                  </h3>
                  {activeModalReview.review_date && (
                    <time
                      dateTime={activeModalReview.review_date}
                      className="text-xs text-neutral-500 font-normal block"
                    >
                      {formatReviewDate(activeModalReview.review_date)}
                    </time>
                  )}
                </div>
              </div>

              <GoogleIcon className="w-5 h-5 shrink-0" />
            </div>

            {/* Rating Stars */}
            <div
              className="mt-4 flex items-center gap-1 shrink-0"
              aria-label={`${Math.max(1, Math.min(5, Math.round(Number(activeModalReview.rating) || 5)))} out of 5 stars`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  aria-hidden="true"
                  className={
                    i < Math.max(1, Math.min(5, Math.round(Number(activeModalReview.rating) || 5)))
                      ? "fill-[#FBBC04] text-[#FBBC04]"
                      : "fill-[#DADCE0] text-[#DADCE0]"
                  }
                />
              ))}
            </div>

            {/* Full Review Text (Preserving Line Breaks) */}
            <div className="mt-4 overflow-y-auto pr-1 flex-1">
              <p className="text-sm text-[#3C4043] leading-relaxed whitespace-pre-line">
                {activeModalReview.review_text}
              </p>
            </div>

            {/* Modal Footer with Single Close Option */}
            <div className="pt-4 mt-4 border-t border-[#EDE7DC] flex items-center justify-between shrink-0">
              <span className="text-xs text-neutral-400 font-medium">
                Posted on Google
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeModal}
                aria-label="Close review dialog"
                className="rounded-xl border border-[#EDE7DC] bg-white hover:bg-[#FAF8F5] px-5 py-2 text-xs sm:text-sm font-semibold text-[#0B1527] transition shadow-2xs hover:border-[#D7A441]/50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C59B27]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
