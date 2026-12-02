import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { getHotelById } from "../services/hotelService";
import HotelDetails from "./HotelDetails";
import NotFound from "./NotFound";

export default function HotelSlugPage() {
  const { city, slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [hotel, setHotel] = useState(null);
  const [seoData, setSeoData] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHotelBySlug() {
      if (!city || !slug) {
        if (!cancelled) {
          setNotFound(true);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setNotFound(false);

        // 1. Load row from hotel_seo where city_slug and slug match
        const { data: seoRow, error: seoErr } = await supabase
          .from("hotel_seo")
          .select("hotel_id, city_slug, slug, seo_title, seo_description, area, created_at")
          .eq("city_slug", city.toLowerCase())
          .eq("slug", slug.toLowerCase())
          .maybeSingle();

        if (seoErr || !seoRow || !seoRow.hotel_id) {
          if (!cancelled) {
            setNotFound(true);
            setLoading(false);
          }
          return;
        }

        // 2. Fetch hotel by hotel_id using existing query style
        const hotelData = await getHotelById(seoRow.hotel_id);

        if (!hotelData) {
          if (!cancelled) {
            setNotFound(true);
            setLoading(false);
          }
          return;
        }

        if (!cancelled) {
          setSeoData(seoRow);
          setHotel(hotelData);
          setLoading(false);
        }
      } catch (err) {
        console.error("Error loading hotel by slug:", err);
        if (!cancelled) {
          setNotFound(true);
          setLoading(false);
        }
      }
    }

    loadHotelBySlug();

    return () => {
      cancelled = true;
    };
  }, [city, slug]);

  if (loading) {
    return <div className="min-h-screen bg-[#FAF9F6]" />;
  }

  if (notFound || !hotel || !seoData) {
    return <NotFound />;
  }

  return (
    <HotelDetails
      initialHotel={hotel}
      hotelIdProp={hotel.id}
      seoDataProp={seoData}
    />
  );
}

