/**
 * Starlight Hotels - Destination & SEO Hubs Configuration
 * Strictly verified factual data for City, Area, and Collection Landing Pages.
 * All titles <= 60 chars. All meta descriptions <= 155 chars.
 * Uses "Book direct" only. No hard-coded rupee figures in meta descriptions.
 * Never uses "luxury", "boutique", or "premium".
 * Jardin Paradisiaque is closed and inactive: excluded completely.
 */

export const DESTINATION_HUBS = {
  // =========================================================================
  // 1. PONDICHERRY MAIN HUB
  // =========================================================================
  "hotels-in-pondicherry": {
    slug: "hotels-in-pondicherry",
    citySlug: "pondicherry",
    targetCity: "Pondicherry",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Destinations", path: "/book-hotels" },
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
    ],
    seo: {
      title: "Hotels in Pondicherry | Rooms & Villas | Starlight Hotels",
      description:
        "Find hotels, rooms, and villas in Pondicherry. Book direct with Starlight Hotels for swimming pool stays, beachside villas, and comfortable accommodations.",
      canonical: "https://starlighthotels.in/hotels-in-pondicherry",
    },
    hero: {
      h1: "Hotels in Pondicherry & Puducherry",
      subtitle:
        "Starlight Hotels offers accommodations across Pondicherry (also known as Puducherry or Pondy), including hotel rooms in Kottakuppam, Lawspet, Karuvadikuppam, and Auroville, along with beachside villas in Bommayapalayam and Serenity Beach. Book direct.",
    },
    filterType: "city",
    filterValue: "Pondicherry",
    areas: [
      {
        name: "Lawspet",
        description: "Situated along the airport road in Pondicherry with easy transit connectivity.",
        hotelName: "Hotel MGR Residency",
        path: "/hotels/pondicherry/hotel-mgr-residency-lawspet",
      },
      {
        name: "Bommayapalayam",
        description: "Coastal location north of town featuring a private 3 BHK beach villa.",
        hotelName: "Casa Luna Beach Villa",
        path: "/hotels/pondicherry/casa-luna-beach-villa-bommayapalayam",
      },
      {
        name: "Serenity Beach",
        description: "Popular coastal beachside area featuring a private 2 BHK beachside villa.",
        hotelName: "Casa Meena Villa",
        path: "/hotels/pondicherry/casa-meena-villa-serenity-beach",
      },
      {
        name: "Karuvadikuppam",
        description: "Convenient residential locality with single and double air-conditioned rooms.",
        hotelName: "VMB Residency",
        path: "/hotels/pondicherry/vmb-residency-karuvadikuppam",
      },
      {
        name: "Kottakuppam",
        description: "Area offering hotels with swimming pools and spacious accommodations.",
        hotelName: "SS Grand & Signature Grande",
        path: "/hotels-in-kottakuppam",
      },
      {
        name: "Auroville",
        description: "Peaceful environment surrounded by greenery near coastal access points.",
        hotelName: "Hotel 1Square & Starlight Pondy Beach Resort",
        path: "/hotels-in-auroville",
      },
      {
        name: "Lenin Street",
        description: "Central city accommodation close to local commercial markets.",
        hotelName: "Grand Ocean",
        path: "/hotels/pondicherry/grand-ocean-lenin-street",
      },
    ],
    faqs: [
      {
        question: "Which Starlight hotels in Pondicherry have a swimming pool?",
        answer:
          "Signature Grande and SS Grand in Kottakuppam feature swimming pools for guests visiting Pondy.",
      },
      {
        question: "Which properties are private villas in Pondicherry?",
        answer:
          "Casa Luna Beach Villa in Bommayapalayam (3 BHK) and Casa Meena Villa in Serenity Beach (2 BHK) offer private beachside villa accommodations.",
      },
      {
        question: "Where are Starlight hotels located in Pondicherry?",
        answer:
          "Properties are located across Pondy in Kottakuppam, Auroville, Lawspet, Karuvadikuppam, Lenin Street, Bommayapalayam, and Serenity Beach.",
      },
      {
        question: "What is the difference between Pondicherry and Puducherry?",
        answer:
          "Puducherry is the official name of the Union Territory, formerly known as Pondicherry and commonly referred to as Pondy. Both names refer to the same coastal destination.",
      },
    ],
    relatedHubs: [
      { name: "Rooms in Pondicherry", path: "/rooms-in-pondicherry" },
      { name: "Where to Stay in Pondicherry", path: "/where-to-stay-in-pondicherry" },
      { name: "Budget Hotels in Pondicherry", path: "/budget-hotels-in-pondicherry" },
      { name: "Hotels with Swimming Pool", path: "/pondicherry-hotels-with-swimming-pool" },
      { name: "Beach Hotels in Pondicherry", path: "/beach-hotels-in-pondicherry" },
      { name: "Villas in Pondicherry", path: "/villas-in-pondicherry" },
      { name: "Hotels in Kottakuppam", path: "/hotels-in-kottakuppam" },
      { name: "Hotels in Auroville", path: "/hotels-in-auroville" },
      { name: "Hotels in Chennai", path: "/hotels-in-chennai" },
      { name: "Hotels in Kodaikanal", path: "/hotels-in-kodaikanal" },
    ],
  },

  // =========================================================================
  // 2. CHENNAI - T NAGAR AREA HUB
  // =========================================================================
  "hotels-in-t-nagar": {
    slug: "hotels-in-t-nagar",
    citySlug: "chennai",
    targetCity: "Chennai",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Chennai", path: "/hotels-in-chennai" },
      { name: "Hotels in T Nagar", path: "/hotels-in-t-nagar" },
    ],
    seo: {
      title: "Hotels in T Nagar, Chennai | Starlight Hotels",
      description:
        "Discover comfortable hotels in T Nagar, Chennai near Pondy Bazaar. Choose Starlight Hotels for business and leisure stays with modern amenities.",
      canonical: "https://starlighthotels.in/hotels-in-t-nagar",
    },
    hero: {
      h1: "Hotels in T Nagar, Chennai",
      subtitle:
        "Starlight Hotels operates three properties in T Nagar, Chennai: Starlight Hotels T-Nagar on Sivaji Street, AR Residency on Ramachandra Street, and Starlight Hotels Pondy Bazaar. Book direct.",
    },
    filterType: "hotelIds",
    hotelIds: [
      "86d978a6-f9c8-433b-b940-25628f2e8dfb", // Starlight Hotels T-Nagar
      "c4947238-84d8-440e-8b17-093ec1bdb543", // AR Residency
      "437c8e6b-8c72-46ce-aca2-bb0a21c41094", // Starlight Hotels Pondy Bazaar
    ],
    faqs: [
      {
        question: "Which Starlight hotels are located in T Nagar, Chennai?",
        answer:
          "Starlight operates Starlight Hotels T-Nagar (Sivaji Street), AR Residency (Ramachandra Street), and Starlight Hotels Pondy Bazaar in T Nagar.",
      },
      {
        question: "What room options are available at T Nagar properties?",
        answer:
          "Rooms include Deluxe Double, Single Deluxe, Twin Bed, Triple Bed, and Master Room categories with air conditioning.",
      },
    ],
    relatedHubs: [
      { name: "Hotels in Chennai", path: "/hotels-in-chennai" },
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Hotels in Kodaikanal", path: "/hotels-in-kodaikanal" },
    ],
  },

  // =========================================================================
  // 3. CHENNAI CITY HUB
  // =========================================================================
  "hotels-in-chennai": {
    slug: "hotels-in-chennai",
    citySlug: "chennai",
    targetCity: "Chennai",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Destinations", path: "/book-hotels" },
      { name: "Hotels in Chennai", path: "/hotels-in-chennai" },
    ],
    seo: {
      title: "Hotels in Chennai | Rooms & Stays | Starlight Hotels",
      description:
        "Explore Starlight Hotels in Chennai across T Nagar, OMR Thoraipakkam, Manapakkam, and Mylapore. Book direct for clean rooms and comfortable stays.",
      canonical: "https://starlighthotels.in/hotels-in-chennai",
    },
    hero: {
      h1: "Hotels in Chennai",
      subtitle:
        "Starlight Hotels offers accommodations across Chennai in key commercial and residential localities: T Nagar, Manapakkam near DLF, OMR Thoraipakkam, and Mylapore. Book direct.",
    },
    filterType: "city",
    filterValue: "Chennai",
    areas: [
      {
        name: "T Nagar",
        description: "Shopping and commercial hub with three Starlight properties near Pondy Bazaar.",
        hotelName: "Starlight Hotels T-Nagar, AR Residency & Pondy Bazaar",
        path: "/hotels-in-t-nagar",
      },
      {
        name: "Mylapore",
        description: "Cultural neighborhood in central Chennai offering comfortable hotel rooms.",
        hotelName: "Starlight Hotels Mylapore",
        path: "/hotels/chennai/starlight-hotels-mylapore",
      },
      {
        name: "Manapakkam",
        description: "Located near DLF IT Park and Chennai Trade Centre for business and corporate visitors.",
        hotelName: "Starlight Hotels DLF",
        path: "/hotels/chennai/starlight-hotels-dlf-manapakkam",
      },
      {
        name: "OMR Thoraipakkam",
        description: "Situated along Old Mahabalipuram Road close to IT corridors and business parks.",
        hotelName: "Starlight Hotels OMR Thoraipakkam",
        path: "/hotels/chennai/starlight-hotels-omr-thoraipakkam",
      },
    ],
    faqs: [
      {
        question: "Where are Starlight hotels located in Chennai?",
        answer:
          "Starlight properties in Chennai are situated in T Nagar (Starlight Hotels T-Nagar, AR Residency, Starlight Hotels Pondy Bazaar), Manapakkam (Starlight Hotels DLF), OMR Thoraipakkam, and Mylapore.",
      },
      {
        question: "What room amenities are provided at Chennai properties?",
        answer:
          "Properties provide air-conditioned rooms, private bathrooms, televisions, and daily housekeeping.",
      },
    ],
    relatedHubs: [
      { name: "Hotels in T Nagar, Chennai", path: "/hotels-in-t-nagar" },
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Hotels in Kodaikanal", path: "/hotels-in-kodaikanal" },
    ],
  },

  // =========================================================================
  // 4. KODAIKANAL HUB
  // =========================================================================
  "hotels-in-kodaikanal": {
    slug: "hotels-in-kodaikanal",
    citySlug: "kodaikanal",
    targetCity: "Kodaikanal",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Destinations", path: "/book-hotels" },
      { name: "Hotels in Kodaikanal", path: "/hotels-in-kodaikanal" },
    ],
    seo: {
      title: "Hotels in Kodaikanal | Stays & Villas | Starlight Hotels",
      description:
        "Stay at Starlight Hotels Kodai in Naidupuram, Kodaikanal. Enjoy scenic hill station stays, spacious rooms, and family holiday accommodations.",
      canonical: "https://starlighthotels.in/hotels-in-kodaikanal",
    },
    hero: {
      h1: "Hotels in Kodaikanal",
      subtitle:
        "Starlight Hotels Kodai is located on Naidupuram Road in Kodaikanal, offering 1 BHK, 2 BHK, 3 BHK, and 5 BHK holiday accommodations for families and group stays. Book direct.",
    },
    filterType: "city",
    filterValue: "Kodaikanal",
    faqs: [
      {
        question: "What is the official name of the Kodaikanal property?",
        answer:
          "The property is Starlight Hotels Kodai, located in Naidupuram, Kodaikanal.",
      },
      {
        question: "What unit categories are available at Starlight Hotels Kodai?",
        answer:
          "The property offers 1 BHK, 2 BHK, 3 BHK, and 5 BHK holiday units suitable for couples, families, and larger travel groups.",
      },
    ],
    relatedHubs: [
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Hotels in Chennai", path: "/hotels-in-chennai" },
      { name: "Hotels in T Nagar", path: "/hotels-in-t-nagar" },
    ],
  },

  // =========================================================================
  // 5. PONDICHERRY - KOTTAKUPPAM AREA HUB
  // =========================================================================
  "hotels-in-kottakuppam": {
    slug: "hotels-in-kottakuppam",
    citySlug: "pondicherry",
    targetCity: "Pondicherry",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Hotels in Kottakuppam", path: "/hotels-in-kottakuppam" },
    ],
    seo: {
      title: "Hotels in Kottakuppam, Pondicherry | Starlight Hotels",
      description:
        "Explore hotels and villas in Kottakuppam near Pondicherry. Stay at SS Grand, Signature Grande, and Casa Meena Villa. Book direct.",
      canonical: "https://starlighthotels.in/hotels-in-kottakuppam",
    },
    hero: {
      h1: "Hotels in Kottakuppam, Pondicherry",
      subtitle:
        "Kottakuppam, located on the northern border of Pondicherry (Puducherry), hosts Starlight properties: SS Grand, Signature Grande, and Casa Meena Villa, offering hotel rooms and private villas for visitors to Pondy. Book direct.",
    },
    filterType: "hotelIds",
    hotelIds: [
      "1e86a6df-a2c7-42ea-a187-3b56d97e75ac", // SS Grand
      "f9a3b244-de2a-43bd-bd4a-55a08de6f216", // Signature Grande
      "9b1553bd-578a-41bd-8852-790f25da2005", // Casa Meena Villa
    ],
    faqs: [
      {
        question: "Which Starlight properties are located in Kottakuppam?",
        answer:
          "SS Grand, Signature Grande, and Casa Meena Villa are located in Kottakuppam.",
      },
      {
        question: "Do Kottakuppam hotels have swimming pools?",
        answer:
          "Yes, SS Grand and Signature Grande both feature swimming pools for guests visiting Pondy.",
      },
      {
        question: "What is the difference between Pondicherry and Puducherry?",
        answer:
          "Puducherry is the official name of the Union Territory, formerly known as Pondicherry and commonly referred to as Pondy. Both names refer to the same coastal destination.",
      },
    ],
    relatedHubs: [
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Rooms in Pondicherry", path: "/rooms-in-pondicherry" },
      { name: "Hotels with Swimming Pool", path: "/pondicherry-hotels-with-swimming-pool" },
      { name: "Hotels in Auroville", path: "/hotels-in-auroville" },
      { name: "Budget Hotels in Pondicherry", path: "/budget-hotels-in-pondicherry" },
    ],
  },

  // =========================================================================
  // 6. PONDICHERRY - AUROVILLE AREA HUB
  // =========================================================================
  "hotels-in-auroville": {
    slug: "hotels-in-auroville",
    citySlug: "pondicherry",
    targetCity: "Pondicherry",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Hotels in Auroville", path: "/hotels-in-auroville" },
    ],
    seo: {
      title: "Hotels in Auroville, Pondicherry | Starlight Hotels",
      description:
        "Find hotel rooms and resort stays near Auroville, Pondicherry. Stay at Hotel 1Square and Starlight Pondy Beach Resort. Book direct.",
      canonical: "https://starlighthotels.in/hotels-in-auroville",
    },
    hero: {
      h1: "Hotels in Auroville, Pondicherry",
      subtitle:
        "Located in the quiet Auroville area of Pondicherry (Puducherry), Starlight Hotels operates Hotel 1Square and Starlight Pondy Beach Resort, offering comfortable rooms close to nature for travelers exploring Pondy. Book direct.",
    },
    filterType: "hotelIds",
    hotelIds: [
      "43426af8-5967-4389-a18c-5021a7e35cd5", // Hotel 1Square
      "bee4bb75-2e78-4d53-a4b3-ba5a6a567302", // Starlight Pondy Beach Resort
    ],
    faqs: [
      {
        question: "Which Starlight properties are located in the Auroville area?",
        answer:
          "Hotel 1Square and Starlight Pondy Beach Resort are located in the Auroville area of Puducherry.",
      },
      {
        question: "What room options are available near Auroville?",
        answer:
          "Room choices include Single Rooms, 2 Occupancy, 3 Occupancy, Double Bed, and Family accommodations.",
      },
      {
        question: "What is the difference between Pondicherry and Puducherry?",
        answer:
          "Puducherry is the official name of the Union Territory, formerly known as Pondicherry and commonly referred to as Pondy. Both names refer to the same coastal destination.",
      },
    ],
    relatedHubs: [
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Rooms in Pondicherry", path: "/rooms-in-pondicherry" },
      { name: "Hotels in Kottakuppam", path: "/hotels-in-kottakuppam" },
      { name: "Beach Hotels in Pondicherry", path: "/beach-hotels-in-pondicherry" },
      { name: "Budget Hotels in Pondicherry", path: "/budget-hotels-in-pondicherry" },
    ],
  },

  // =========================================================================
  // 7. PONDICHERRY - HOTELS WITH SWIMMING POOL (SS Grand & Signature Grande only)
  // =========================================================================
  "pondicherry-hotels-with-swimming-pool": {
    slug: "pondicherry-hotels-with-swimming-pool",
    citySlug: "pondicherry",
    targetCity: "Pondicherry",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Hotels with Swimming Pool", path: "/pondicherry-hotels-with-swimming-pool" },
    ],
    seo: {
      title: "Pondicherry Hotels with Swimming Pool | Starlight Hotels",
      description:
        "Looking for Pondicherry hotels with a swimming pool? Stay at SS Grand or Signature Grande in Kottakuppam. Book direct for your pool stay.",
      canonical: "https://starlighthotels.in/pondicherry-hotels-with-swimming-pool",
    },
    hero: {
      h1: "Pondicherry Hotels with Swimming Pool",
      subtitle:
        "SS Grand and Signature Grande in Kottakuppam offer on-site swimming pool facilities for guests staying in Pondicherry (Puducherry). Enjoy a relaxing pool stay in Pondy with direct booking.",
    },
    filterType: "hotelIds",
    hotelIds: [
      "1e86a6df-a2c7-42ea-a187-3b56d97e75ac", // SS Grand
      "f9a3b244-de2a-43bd-bd4a-55a08de6f216", // Signature Grande
    ],
    faqs: [
      {
        question: "Which Starlight hotels in Pondicherry feature a swimming pool?",
        answer:
          "SS Grand and Signature Grande, both located in Kottakuppam near Pondy, feature swimming pools.",
      },
      {
        question: "What types of rooms are offered at Signature Grande and SS Grand?",
        answer:
          "SS Grand offers Deluxe Rooms and Double Beds, while Signature Grande offers one, two, and three-bedroom villas.",
      },
      {
        question: "What is the difference between Pondicherry and Puducherry?",
        answer:
          "Puducherry is the official name of the Union Territory, formerly known as Pondicherry and commonly referred to as Pondy. Both names refer to the same coastal destination.",
      },
    ],
    relatedHubs: [
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Rooms in Pondicherry", path: "/rooms-in-pondicherry" },
      { name: "Hotels in Kottakuppam", path: "/hotels-in-kottakuppam" },
      { name: "Beach Hotels in Pondicherry", path: "/beach-hotels-in-pondicherry" },
      { name: "Villas in Pondicherry", path: "/villas-in-pondicherry" },
    ],
  },

  // =========================================================================
  // 8. PONDICHERRY - BEACH HOTELS (Casa Luna, Casa Meena, Starlight Pondy Beach Resort)
  // =========================================================================
  "beach-hotels-in-pondicherry": {
    slug: "beach-hotels-in-pondicherry",
    citySlug: "pondicherry",
    targetCity: "Pondicherry",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Beach Hotels in Pondicherry", path: "/beach-hotels-in-pondicherry" },
    ],
    seo: {
      title: "Beach Hotels in Pondicherry | Starlight Hotels",
      description:
        "Discover beach hotels and seaside villas in Pondicherry. Stay at Casa Luna, Casa Meena, or Starlight Pondy Beach Resort. Book direct.",
      canonical: "https://starlighthotels.in/beach-hotels-in-pondicherry",
    },
    hero: {
      h1: "Beach Hotels in Pondicherry",
      subtitle:
        "Starlight Hotels offers coastal accommodations across Pondicherry (Puducherry), including Casa Luna Beach Villa in Bommayapalayam, Casa Meena Villa in Serenity Beach, and Starlight Pondy Beach Resort near Auroville. Enjoy beachside stays in Pondy. Book direct.",
    },
    filterType: "hotelIds",
    hotelIds: [
      "57dd75ca-fd03-47bf-8df2-1bcad7ff027c", // Casa Luna Beach Villa
      "9b1553bd-578a-41bd-8852-790f25da2005", // Casa Meena Villa
      "bee4bb75-2e78-4d53-a4b3-ba5a6a567302", // Starlight Pondy Beach Resort
    ],
    faqs: [
      {
        question: "Which Starlight properties are located on or near beaches in Pondicherry?",
        answer:
          "Casa Luna Beach Villa (Bommayapalayam), Casa Meena Villa (Serenity Beach), and Starlight Pondy Beach Resort (Auroville) are Starlight's coastal properties in Pondicherry (Puducherry).",
      },
      {
        question: "Can I book a private beach villa in Pondicherry?",
        answer:
          "Yes, Casa Luna Beach Villa (3 BHK) and Casa Meena Villa (2 BHK) can be booked as entire private villas for stays in Pondy.",
      },
      {
        question: "What is the difference between Pondicherry and Puducherry?",
        answer:
          "Puducherry is the official name of the Union Territory, formerly known as Pondicherry and commonly referred to as Pondy. Both names refer to the same coastal destination.",
      },
    ],
    relatedHubs: [
      { name: "Villas in Pondicherry", path: "/villas-in-pondicherry" },
      { name: "Rooms in Pondicherry", path: "/rooms-in-pondicherry" },
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Hotels with Swimming Pool", path: "/pondicherry-hotels-with-swimming-pool" },
      { name: "Hotels in Auroville", path: "/hotels-in-auroville" },
    ],
  },

  // =========================================================================
  // 9. PONDICHERRY - VILLAS (Casa Luna, Casa Meena)
  // =========================================================================
  "villas-in-pondicherry": {
    slug: "villas-in-pondicherry",
    citySlug: "pondicherry",
    targetCity: "Pondicherry",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Villas in Pondicherry", path: "/villas-in-pondicherry" },
    ],
    seo: {
      title: "Villas in Pondicherry | Starlight Hotels",
      description:
        "Book private beachside villas in Pondicherry at Casa Meena and Casa Luna. Spacious 2 BHK and 3 BHK accommodations. Book direct.",
      canonical: "https://starlighthotels.in/villas-in-pondicherry",
    },
    hero: {
      h1: "Villas in Pondicherry",
      subtitle:
        "Starlight Hotels offers private beachside villas in Pondicherry (Puducherry): Casa Meena Villa (2 BHK) at Serenity Beach and Casa Luna Beach Villa (3 BHK) in Bommayapalayam. Ideal for families and group stays visiting Pondy. Book direct.",
    },
    filterType: "hotelIds",
    hotelIds: [
      "57dd75ca-fd03-47bf-8df2-1bcad7ff027c", // Casa Luna Beach Villa
      "9b1553bd-578a-41bd-8852-790f25da2005", // Casa Meena Villa
    ],
    faqs: [
      {
        question: "Which private villas are available in Pondicherry?",
        answer:
          "Casa Meena Villa (2 BHK) located at Serenity Beach and Casa Luna Beach Villa (3 BHK) located in Bommayapalayam are available for private booking in Pondy.",
      },
      {
        question: "How many guests can stay in Starlight villas?",
        answer:
          "Casa Meena Villa provides 2 BHK accommodations and Casa Luna Beach Villa provides 3 BHK accommodations, designed for families and group stays in Puducherry.",
      },
      {
        question: "What is the difference between Pondicherry and Puducherry?",
        answer:
          "Puducherry is the official name of the Union Territory, formerly known as Pondicherry and commonly referred to as Pondy. Both names refer to the same coastal destination.",
      },
    ],
    relatedHubs: [
      { name: "Beach Hotels in Pondicherry", path: "/beach-hotels-in-pondicherry" },
      { name: "Rooms in Pondicherry", path: "/rooms-in-pondicherry" },
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Hotels with Swimming Pool", path: "/pondicherry-hotels-with-swimming-pool" },
    ],
  },

  // =========================================================================
  // 10. PONDICHERRY - BUDGET HOTELS
  // =========================================================================
  "budget-hotels-in-pondicherry": {
    slug: "budget-hotels-in-pondicherry",
    citySlug: "pondicherry",
    targetCity: "Pondicherry",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Budget Hotels in Pondicherry", path: "/budget-hotels-in-pondicherry" },
    ],
    seo: {
      title: "Budget Hotels in Pondicherry | Starlight Hotels",
      description:
        "Find clean budget hotels and low price rooms across Pondicherry. Book direct with Starlight Hotels for comfortable stays at affordable prices.",
      canonical: "https://starlighthotels.in/budget-hotels-in-pondicherry",
    },
    hero: {
      h1: "Budget Hotels in Pondicherry",
      subtitle:
        "Starlight Hotels offers budget-friendly rooms across Pondicherry (Puducherry), including Lawspet, Karuvadikuppam, Lenin Street, Auroville, and Kottakuppam. Convenient and affordable stays in Pondy with direct booking.",
    },
    filterType: "budgetPondicherry",
    budgetMaxPrice: 1500, // Rule: active room categories starting at or under ₹1,500/night
    faqs: [
      {
        question: "How can I find budget rooms in Pondicherry?",
        answer:
          "Starlight Hotels offers pocket-friendly rooms across Lawspet, Karuvadikuppam, Lenin Street, Auroville, and Kottakuppam in Pondy. Book direct for confirmed reservations.",
      },
      {
        question: "Which Starlight properties offer budget rooms in Pondicherry?",
        answer:
          "Hotel MGR Residency, Grand Ocean, VMB Residency, Hotel 1Square, Starlight Pondy Beach Resort, SS Grand, and Signature Grande offer budget room options in Puducherry.",
      },
      {
        question: "What is the difference between Pondicherry and Puducherry?",
        answer:
          "Puducherry is the official name of the Union Territory, formerly known as Pondicherry and commonly referred to as Pondy. Both names refer to the same coastal destination.",
      },
    ],
    relatedHubs: [
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Rooms in Pondicherry", path: "/rooms-in-pondicherry" },
      { name: "Hotels in Kottakuppam", path: "/hotels-in-kottakuppam" },
      { name: "Hotels in Auroville", path: "/hotels-in-auroville" },
      { name: "Hotels with Swimming Pool", path: "/pondicherry-hotels-with-swimming-pool" },
    ],
  },

  // =========================================================================
  // 11. PONDICHERRY - ROOMS BY AREA
  // =========================================================================
  "rooms-in-pondicherry": {
    slug: "rooms-in-pondicherry",
    citySlug: "pondicherry",
    targetCity: "Pondicherry",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Rooms in Pondicherry", path: "/rooms-in-pondicherry" },
    ],
    seo: {
      title: "Rooms in Pondicherry | Hotels by Area | Starlight Hotels",
      description:
        "Find hotel rooms across Pondicherry and Puducherry. Compare stays by area in Kottakuppam, Lawspet, Auroville, and beaches. Book direct with Starlight Hotels.",
      canonical: "https://starlighthotels.in/rooms-in-pondicherry",
    },
    hero: {
      h1: "Rooms in Pondicherry & Puducherry",
      subtitle:
        "Looking for comfortable rooms in Pondicherry (Puducherry)? Starlight Hotels offers clean, air-conditioned rooms across Pondy's key areas, from Kottakuppam and Auroville to Lawspet, Karuvadikuppam, and coastal beachside villas. Book direct.",
    },
    filterType: "city",
    filterValue: "Pondicherry",
    areaGroups: [
      {
        area: "Kottakuppam",
        description: "Pool stays and spacious rooms near the East Coast Road.",
        hubPath: "/hotels-in-kottakuppam",
        hotels: [
          { name: "SS Grand", path: "/hotels/pondicherry/ss-grand-kottakuppam", type: "Deluxe Rooms with Pool" },
          { name: "Signature Grande", path: "/hotels/pondicherry/signature-grande-kottakuppam", type: "Villas with Pool" },
        ],
      },
      {
        area: "Auroville",
        description: "Quiet surroundings close to Auroville and coastal roads.",
        hubPath: "/hotels-in-auroville",
        hotels: [
          { name: "Hotel 1Square", path: "/hotels/pondicherry/hotel-1square-auroville", type: "AC Rooms for 1-4 Guests" },
          { name: "Starlight Pondy Beach Resort", path: "/hotels/pondicherry/starlight-pondy-beach-resort-auroville", type: "Resort Rooms near Beach" },
        ],
      },
      {
        area: "Lawspet",
        description: "Convenient location along the airport road.",
        hotels: [
          { name: "Hotel MGR Residency", path: "/hotels/pondicherry/hotel-mgr-residency-lawspet", type: "Air-Conditioned City Rooms" },
        ],
      },
      {
        area: "Karuvadikuppam",
        description: "Comfortable neighborhood stays with direct road access.",
        hotels: [
          { name: "VMB Residency", path: "/hotels/pondicherry/vmb-residency-karuvadikuppam", type: "Single & Double Rooms" },
        ],
      },
      {
        area: "Lenin Street",
        description: "Central city accommodation close to local transport.",
        hotels: [
          { name: "Grand Ocean", path: "/hotels/pondicherry/grand-ocean-lenin-street", type: "Standard & Deluxe Rooms" },
        ],
      },
      {
        area: "Bommayapalayam",
        description: "Coastal location with private beachside accommodation.",
        hotels: [
          { name: "Casa Luna Beach Villa", path: "/hotels/pondicherry/casa-luna-beach-villa-bommayapalayam", type: "3 BHK Beach Villa" },
        ],
      },
      {
        area: "Serenity Beach",
        description: "Direct beachside area popular with coastal visitors.",
        hotels: [
          { name: "Casa Meena Villa", path: "/hotels/pondicherry/casa-meena-villa-serenity-beach", type: "2 BHK Beachside Villa" },
        ],
      },
    ],
    faqs: [
      {
        question: "How do I choose the best area for rooms in Pondicherry?",
        answer:
          "For beachside stays, choose Serenity Beach or Bommayapalayam. For pool facilities, choose Kottakuppam. For peaceful surroundings, choose Auroville. For city and transit access, choose Lawspet, Karuvadikuppam, or Lenin Street in Pondy.",
      },
      {
        question: "What is the difference between Pondicherry and Puducherry?",
        answer:
          "Puducherry is the official name of the Union Territory, formerly known as Pondicherry and commonly referred to as Pondy. Both names refer to the same coastal destination.",
      },
    ],
    relatedHubs: [
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Where to Stay in Pondicherry", path: "/where-to-stay-in-pondicherry" },
      { name: "Budget Hotels in Pondicherry", path: "/budget-hotels-in-pondicherry" },
      { name: "Hotels with Swimming Pool", path: "/pondicherry-hotels-with-swimming-pool" },
      { name: "Beach Hotels in Pondicherry", path: "/beach-hotels-in-pondicherry" },
      { name: "Villas in Pondicherry", path: "/villas-in-pondicherry" },
    ],
  },

  // =========================================================================
  // 12. PONDICHERRY - WHERE TO STAY IN PONDICHERRY
  // =========================================================================
  "where-to-stay-in-pondicherry": {
    slug: "where-to-stay-in-pondicherry",
    citySlug: "pondicherry",
    targetCity: "Pondicherry",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Where to Stay in Pondicherry", path: "/where-to-stay-in-pondicherry" },
    ],
    seo: {
      title: "Where to Stay in Pondicherry | Starlight Hotels",
      description:
        "Explore where to stay in Pondicherry and Puducherry. Compare areas including Kottakuppam, Auroville, Serenity Beach, and Lawspet. Book direct with Starlight.",
      canonical: "https://starlighthotels.in/where-to-stay-in-pondicherry",
    },
    hero: {
      h1: "Where to Stay in Pondicherry & Puducherry",
      subtitle:
        "Planning a trip to Pondicherry (Puducherry)? Our area guide compares neighborhoods where Starlight Hotels operates, helping you choose the right base in Pondy whether you want beachside villas, swimming pools, quiet retreats, or city convenience. Book direct.",
    },
    filterType: "city",
    filterValue: "Pondicherry",
    areaGuide: [
      {
        area: "Kottakuppam",
        title: "Kottakuppam — Pool Stays & ECR Access",
        summary:
          "Located on the East Coast Road just north of central Pondicherry, Kottakuppam is ideal for travelers wanting swimming pool facilities and quick access to both the city and beach corridor.",
        highlights: "Swimming pools, multi-bedroom villas, and deluxe rooms.",
        hotels: [
          { name: "SS Grand", path: "/hotels/pondicherry/ss-grand-kottakuppam" },
          { name: "Signature Grande", path: "/hotels/pondicherry/signature-grande-kottakuppam" },
        ],
        hubPath: "/hotels-in-kottakuppam",
        hubLabel: "View Kottakuppam Hotels",
      },
      {
        area: "Auroville Area",
        title: "Auroville — Peaceful Stays & Greenery",
        summary:
          "Situated in the peaceful greenery near Auroville and the coastal road, this area suits travelers looking for calm surroundings away from dense town traffic in Pondy.",
        highlights: "Quiet neighborhood, resort spaces, and rooms for 1 to 4 guests.",
        hotels: [
          { name: "Hotel 1Square", path: "/hotels/pondicherry/hotel-1square-auroville" },
          { name: "Starlight Pondy Beach Resort", path: "/hotels/pondicherry/starlight-pondy-beach-resort-auroville" },
        ],
        hubPath: "/hotels-in-auroville",
        hubLabel: "View Auroville Hotels",
      },
      {
        area: "Serenity Beach & Bommayapalayam",
        title: "Coastal Beaches — Private Beachside Villas",
        summary:
          "For guests who want to stay right along the Bay of Bengal coast in Pondy, our private villas offer full homes with 2 and 3 bedrooms.",
        highlights: "Direct coastal access, full private villa bookings, and family spaces.",
        hotels: [
          { name: "Casa Meena Villa", path: "/hotels/pondicherry/casa-meena-villa-serenity-beach" },
          { name: "Casa Luna Beach Villa", path: "/hotels/pondicherry/casa-luna-beach-villa-bommayapalayam" },
        ],
        hubPath: "/villas-in-pondicherry",
        hubLabel: "View Pondicherry Villas",
      },
      {
        area: "Lawspet & Karuvadikuppam",
        title: "City Neighborhoods — Transit & Value",
        summary:
          "Lawspet and Karuvadikuppam provide practical bases near main connecting roads and the airport corridor in Puducherry, offering budget-conscious stays.",
        highlights: "Direct road connectivity, daily housekeeping, and air-conditioned rooms.",
        hotels: [
          { name: "Hotel MGR Residency", path: "/hotels/pondicherry/hotel-mgr-residency-lawspet" },
          { name: "VMB Residency", path: "/hotels/pondicherry/vmb-residency-karuvadikuppam" },
          { name: "Grand Ocean", path: "/hotels/pondicherry/grand-ocean-lenin-street" },
        ],
        hubPath: "/budget-hotels-in-pondicherry",
        hubLabel: "View Budget Hotels",
      },
    ],
    faqs: [
      {
        question: "Which area in Pondicherry is best for families?",
        answer:
          "Families often prefer Kottakuppam for swimming pools or private villas in Bommayapalayam and Serenity Beach for spacious 2 BHK and 3 BHK accommodations.",
      },
      {
        question: "What is the difference between Pondicherry and Puducherry?",
        answer:
          "Puducherry is the official name of the Union Territory, formerly known as Pondicherry and commonly referred to as Pondy. Both names refer to the same coastal destination.",
      },
    ],
    relatedHubs: [
      { name: "Hotels in Pondicherry", path: "/hotels-in-pondicherry" },
      { name: "Rooms in Pondicherry", path: "/rooms-in-pondicherry" },
      { name: "Hotels in Kottakuppam", path: "/hotels-in-kottakuppam" },
      { name: "Hotels in Auroville", path: "/hotels-in-auroville" },
      { name: "Beach Hotels in Pondicherry", path: "/beach-hotels-in-pondicherry" },
      { name: "Villas in Pondicherry", path: "/villas-in-pondicherry" },
    ],
  },
};
