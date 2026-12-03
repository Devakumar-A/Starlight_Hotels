import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { setSeo } from "../lib/seo";

const ROUTE_SEO_MAP = {
  // 1. Home
  "/": {
    title: "Starlight Hotels | Pondicherry, Chennai & Kodaikanal Stays",
    description:
      "Book hotels, stays, and hillside resorts across Chennai, Pondicherry, and Kodaikanal. Book direct with Starlight Hotels.",
    canonicalPath: "/",
  },

  // 2. Book Hotels & Aliases
  "/book-hotels": {
    title: "Book Hotels | Starlight Hotels",
    description:
      "Explore available hotels, stays, and hillside resorts across Chennai, Pondicherry, and Kodaikanal. Book directly with Starlight Hotels.",
    canonicalPath: "/book-hotels",
  },
  "/hotels": {
    title: "Book Hotels | Starlight Hotels",
    description:
      "Explore available hotels, stays, and hillside resorts across Chennai, Pondicherry, and Kodaikanal. Book directly with Starlight Hotels.",
    canonicalPath: "/book-hotels",
  },
  "/availability": {
    title: "Book Hotels | Starlight Hotels",
    description:
      "Explore available hotels, stays, and hillside resorts across Chennai, Pondicherry, and Kodaikanal. Book directly with Starlight Hotels.",
    canonicalPath: "/book-hotels",
  },

  // 3. About Us & Aliases
  "/about-us": {
    title: "About Us | Starlight Hotels",
    description:
      "Learn about Starlight Hotels, delivering warm hospitality across South India. Discover thoughtful stays crafted around comfort and memorable moments.",
    canonicalPath: "/about-us",
  },
  "/about": {
    title: "About Us | Starlight Hotels",
    description:
      "Learn about Starlight Hotels, delivering warm hospitality across South India. Discover thoughtful stays crafted around comfort and memorable moments.",
    canonicalPath: "/about-us",
  },

  // 4. FAQs & Aliases
  "/faqs": {
    title: "FAQs | Starlight Hotels",
    description:
      "Find answers to frequently asked questions about booking, check-in, guest policies, cancellations, and stays across Starlight Hotels properties.",
    canonicalPath: "/faqs",
  },
  "/faq": {
    title: "FAQs | Starlight Hotels",
    description:
      "Find answers to frequently asked questions about booking, check-in, guest policies, cancellations, and stays across Starlight Hotels properties.",
    canonicalPath: "/faqs",
  },

  // 5. Contact Us & Aliases
  "/contact": {
    title: "Contact Us | Starlight Hotels",
    description:
      "Contact Starlight Hotels for reservations, corporate inquiries, and concierge support across our Chennai, Pondicherry, and Kodaikanal properties.",
    canonicalPath: "/contact",
  },
  "/contact-us": {
    title: "Contact Us | Starlight Hotels",
    description:
      "Contact Starlight Hotels for reservations, corporate inquiries, and concierge support across our Chennai, Pondicherry, and Kodaikanal properties.",
    canonicalPath: "/contact",
  },
  "/support": {
    title: "Contact Us | Starlight Hotels",
    description:
      "Contact Starlight Hotels for reservations, corporate inquiries, and concierge support across our Chennai, Pondicherry, and Kodaikanal properties.",
    canonicalPath: "/contact",
  },
  "/customer-support": {
    title: "Contact Us | Starlight Hotels",
    description:
      "Contact Starlight Hotels for reservations, corporate inquiries, and concierge support across our Chennai, Pondicherry, and Kodaikanal properties.",
    canonicalPath: "/contact",
  },

  // 6. Partner With Us & Aliases
  "/partner-with-us": {
    title: "Partner With Us | Starlight Hotels",
    description:
      "Partner with Starlight Hotels. Join our hospitality network to maximize occupancy, revenue growth, and visibility for your property.",
    canonicalPath: "/partner-with-us",
  },
  "/partners": {
    title: "Partner With Us | Starlight Hotels",
    description:
      "Partner with Starlight Hotels. Join our hospitality network to maximize occupancy, revenue growth, and visibility for your property.",
    canonicalPath: "/partner-with-us",
  },

  // 7. Terms & Conditions & Aliases
  "/terms": {
    title: "Terms & Conditions | Starlight Hotels",
    description:
      "Review official Terms and Conditions, booking policies, guest guidelines, and cancellation rules for Starlight Hotels properties across South India.",
    canonicalPath: "/terms",
  },
  "/terms-conditions": {
    title: "Terms & Conditions | Starlight Hotels",
    description:
      "Review official Terms and Conditions, booking policies, guest guidelines, and cancellation rules for Starlight Hotels properties across South India.",
    canonicalPath: "/terms",
  },
  "/terms-and-conditions": {
    title: "Terms & Conditions | Starlight Hotels",
    description:
      "Review official Terms and Conditions, booking policies, guest guidelines, and cancellation rules for Starlight Hotels properties across South India.",
    canonicalPath: "/terms",
  },

  // 8. Privacy Policy & Aliases
  "/privacy": {
    title: "Privacy Policy | Starlight Hotels",
    description:
      "Read Starlight Hotels' Privacy Policy to learn how we protect guest data, secure reservation records, and adhere to Indian data protection laws.",
    canonicalPath: "/privacy",
  },
  "/privacy-policy": {
    title: "Privacy Policy | Starlight Hotels",
    description:
      "Read Starlight Hotels' Privacy Policy to learn how we protect guest data, secure reservation records, and adhere to Indian data protection laws.",
    canonicalPath: "/privacy",
  },

  // Private routes (noindex, nofollow)
  "/login": {
    title: "Login | Starlight Hotels",
    description:
      "Access your Starlight Hotels account to manage room reservations, exclusive bookings, and guest profile preferences.",
    noindex: true,
  },
  "/signup": {
    title: "Sign Up | Starlight Hotels",
    description:
      "Create a Starlight Hotels account to unlock member rates and enjoy personalized hospitality experiences.",
    noindex: true,
  },
  "/bookings": {
    title: "Bookings | Starlight Hotels",
    description:
      "View and manage your upcoming and completed hotel reservations with Starlight Hotels.",
    noindex: true,
  },
  // Hourly Availability
  "/hourly-availability": {
    title: "Hourly Stay Availability | Starlight Hotels",
    description:
      "Find available hotels for hourly stays with Starlight Hotels.",
    noindex: true,
  },
  "/booking": {
    title: "Booking | Starlight Hotels",
    description:
      "Complete your room reservation with Starlight Hotels for comfortable stays in South India.",
    noindex: true,
  },
  "/my-bookings": {
    title: "My Bookings | Starlight Hotels",
    description:
      "Review your active booking status, dates, and stay details for Starlight Hotels properties.",
    noindex: true,
  },
  "/profile": {
    title: "Profile | Starlight Hotels",
    description:
      "Manage your personal profile, contact information, and preferences for stays with Starlight Hotels.",
    noindex: true,
  },
  "/reset-password": {
    title: "Reset Password | Starlight Hotels",
    description:
      "Reset your Starlight Hotels account credentials securely to regain access to your member reservations.",
    noindex: true,
  },
};

export default function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = (pathname || "/").split("?")[0].split("#")[0];
    const normalizedPath =
      cleanPath.length > 1 ? cleanPath.replace(/\/+$/, "").toLowerCase() : "/";

    // Public dynamic hotel and destination hub routes manage their own title/canonical/JSON-LD,
    // but must never inherit a stale noindex from an earlier 404 or private route.
    if (
      normalizedPath.startsWith("/hotel/") ||
      normalizedPath.startsWith("/hotels/") ||
      normalizedPath.startsWith("/hotels-in-") ||
      normalizedPath.startsWith("/pondicherry-hotels-") ||
      normalizedPath.startsWith("/beach-hotels-") ||
      normalizedPath.startsWith("/villas-in-") ||
      normalizedPath.startsWith("/budget-hotels-") ||
      normalizedPath.startsWith("/rooms-in-") ||
      normalizedPath.startsWith("/where-to-stay-in-") ||
      normalizedPath.startsWith("/destinations/")
    ) {
      if (typeof document !== "undefined") {
        let robotsEl = document.querySelector('meta[name="robots"]');
        if (!robotsEl) {
          robotsEl = document.createElement("meta");
          robotsEl.setAttribute("name", "robots");
          document.head.appendChild(robotsEl);
        }
        robotsEl.setAttribute("content", "index, follow, max-image-preview:large");
      }
      return;
    }

    if (normalizedPath.startsWith("/hourly")) {
      setSeo({
        title: "Hourly Stay Availability | Starlight Hotels",
        description: "Find available hotels for hourly stays with Starlight Hotels.",
        noindex: true,
        canonicalPath: null,
        jsonLd: null,
      });
      return;
    }

    const matchedConfig = ROUTE_SEO_MAP[normalizedPath];

    if (matchedConfig) {
      setSeo({
        title: matchedConfig.title,
        description: matchedConfig.description,
        canonicalPath: matchedConfig.canonicalPath,
        noindex: matchedConfig.noindex || false,
        jsonLd: null,
      });
    }
    // Unmatched paths render <NotFound />, which owns 404 title and noindex.
  }, [pathname]);

  return null;
}
