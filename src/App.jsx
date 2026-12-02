import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";

import Navbar from "./components/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import RouteSeo from "./components/RouteSeo";
import Home from "./pages/Home";
import HotelDetailsHr from "./pages/hourly/HotelDetails-hr";
import HourlyAvailableHotels from "./pages/hourly/HourlyAvailableHotels";


// Lazy-loaded route pages to keep initial bundle ultra-light
const AboutUs = lazy(() => import("./pages/AboutUs"));
const Availability = lazy(() => import("./pages/Availability"));
const HotelDetails = lazy(() => import("./pages/HotelDetails"));
const HotelSlugPage = lazy(() => import("./pages/HotelSlugPage"));
const DestinationHubPage = lazy(() => import("./pages/DestinationHubPage"));
const Bookings = lazy(() => import("./pages/Bookings"));
const MyBookings = lazy(() => import("./pages/MyBookings"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Profile = lazy(() => import("./pages/Profile"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const TermsConditions = lazy(() => import("./pages/TermsConditions"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const FAQs = lazy(() => import("./pages/FAQs"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const PartnerWithUs = lazy(() => import("./pages/PartnerWithUs"));
const BookingsHr = lazy(() => import("./pages/hourly/Bookings-hr"));

// Lazy-loaded interactive floating and promo elements
const LoginOfferPromo = lazy(() => import("./components/LoginOfferPromo"));
const FloatingWhatsApp = lazy(() => import("./components/FloatingWhatsApp"));
const CookieConsent = lazy(() => import("./components/CookieConsent"));
const AnalyticsListener = lazy(() => import("./components/AnalyticsListener"));

function Login() {
  return <div className="p-10">Login Page</div>;
}

function Signup() {
  return <div className="p-10">Sign Up Page</div>;
}

function App() {
  const isResetPassword = window.location.pathname === "/reset-password";

  return (
    <BrowserRouter>
      <RouteSeo />
      <Suspense fallback={null}>
        <AnalyticsListener />
      </Suspense>
      {isResetPassword ? (
        <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
          <ResetPassword />
        </Suspense>
      ) : (
        <>
          <ScrollToTop />
          <Navbar />

          <Suspense fallback={null}>
            <LoginOfferPromo delayMs={4500} />
            <FloatingWhatsApp />
            <CookieConsent />
          </Suspense>

          <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
            <Routes>
              <Route path="/" element={<Home />} />

              <Route path="/book-hotels" element={<Availability />} />
              <Route path="/hotels" element={<Availability />} />
              <Route path="/availability" element={<Availability />} />

              <Route path="/about-us" element={<AboutUs />} />
              <Route path="/about" element={<AboutUs />} />

              <Route path="/login" element={<Login />} />

              <Route path="/signup" element={<Signup />} />

              <Route path="/hotel/:hotelId" element={<HotelDetails />} />
              <Route path="/hotels/:city/:slug" element={<HotelSlugPage />} />

              <Route
                path="/hotels-in-pondicherry"
                element={<DestinationHubPage hubKeyProp="hotels-in-pondicherry" />}
              />
              <Route
                path="/hotels-in-t-nagar"
                element={<DestinationHubPage hubKeyProp="hotels-in-t-nagar" />}
              />
              <Route
                path="/hotels-in-chennai"
                element={<DestinationHubPage hubKeyProp="hotels-in-chennai" />}
              />
              <Route
                path="/hotels-in-kodaikanal"
                element={<DestinationHubPage hubKeyProp="hotels-in-kodaikanal" />}
              />
              <Route
                path="/hotels-in-kottakuppam"
                element={<DestinationHubPage hubKeyProp="hotels-in-kottakuppam" />}
              />
              <Route
                path="/hotels-in-auroville"
                element={<DestinationHubPage hubKeyProp="hotels-in-auroville" />}
              />
              <Route
                path="/pondicherry-hotels-with-swimming-pool"
                element={<DestinationHubPage hubKeyProp="pondicherry-hotels-with-swimming-pool" />}
              />
              <Route
                path="/beach-hotels-in-pondicherry"
                element={<DestinationHubPage hubKeyProp="beach-hotels-in-pondicherry" />}
              />
              <Route
                path="/villas-in-pondicherry"
                element={<DestinationHubPage hubKeyProp="villas-in-pondicherry" />}
              />
              <Route
                path="/budget-hotels-in-pondicherry"
                element={<DestinationHubPage hubKeyProp="budget-hotels-in-pondicherry" />}
              />
              <Route
                path="/rooms-in-pondicherry"
                element={<DestinationHubPage hubKeyProp="rooms-in-pondicherry" />}
              />
              <Route
                path="/where-to-stay-in-pondicherry"
                element={<DestinationHubPage hubKeyProp="where-to-stay-in-pondicherry" />}
              />
              <Route path="/destinations/:hubSlug" element={<DestinationHubPage />} />

              <Route path="/bookings" element={<Bookings />} />
              <Route path="/booking" element={<Bookings />} />

              <Route path="/my-bookings" element={<MyBookings />} />

              <Route path="/profile" element={<Profile />} />

              <Route path="/terms" element={<TermsConditions />} />
              <Route path="/terms-conditions" element={<TermsConditions />} />
              <Route path="/terms-and-conditions" element={<TermsConditions />} />

              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />

              <Route path="/faqs" element={<FAQs />} />
              <Route path="/faq" element={<FAQs />} />

              <Route path="/contact" element={<ContactUs />} />
              <Route path="/contact-us" element={<ContactUs />} />
              <Route path="/support" element={<ContactUs />} />
              <Route path="/customer-support" element={<ContactUs />} />

              <Route path="/partner-with-us" element={<PartnerWithUs />} />
              <Route path="/partners" element={<PartnerWithUs />} />

              <Route
                path="/hourly-availability"
                element={<HourlyAvailableHotels />}
              />
              <Route path="/hourly/hotel/:hotelId" element={<HotelDetailsHr />} />
              <Route path="/hourly/booking" element={<BookingsHr />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </>
      )}
    </BrowserRouter>
  );
}

export default App;