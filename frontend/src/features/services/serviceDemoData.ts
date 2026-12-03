export type SecondaryServiceSlug =
  | "villas-homestays"
  | "holiday-packages"
  | "trains"
  | "buses"
  | "cabs"
  | "tours-attractions"
  | "visa"
  | "forex"
  | "travel-insurance";

export interface DemoCardItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  meta: { label: string; value: string }[];
  priceLabel?: string;
  imageUrl?: string;
  ctaLabel: string;
}

export interface ForexPairItem {
  pair: string;
  currency: string;
  illustrativeRate: string;
  trendNote: string;
}

export interface ServiceDemoConfig {
  slug: SecondaryServiceSlug;
  name: string;
  tagline: string;
  description: string;
  modalMessage: string;
  showHotelsLink: boolean;
  disclaimer: string;
  cards: DemoCardItem[];
  forexPairs?: ForexPairItem[];
  forexBenefits?: string[];
}

export const SERVICE_DEMO_DATA: Record<SecondaryServiceSlug, ServiceDemoConfig> = {
  "villas-homestays": {
    slug: "villas-homestays",
    name: "Villas & Homestays",
    tagline: "Curated private villas, heritage bungalows, and scenic homestays",
    description:
      "Explore handpicked coastal villas, hill-station homestays, and heritage residences across India's favorite holiday spots.",
    modalMessage:
      "Villas & Homestays is coming soon! We're preparing more stays and unique properties for your next journey. You can currently explore and book hotels and homestays through our Hotels section.",
    showHotelsLink: true,
    disclaimer: "Sample demonstration properties shown for preview only.",
    cards: [
      {
        id: "villa-goa",
        title: "Beach Villa in Goa",
        subtitle: "Candolim, North Goa · Private Pool Villa",
        badge: "Coastal Escape",
        description:
          "3-bedroom Portuguese-style villa with private plunge pool, courtyard dining, and 5-minute walk to Candolim Beach.",
        meta: [
          { label: "Property Type", value: "Private Villa" },
          { label: "Capacity", value: "Up to 6 Guests" },
        ],
        priceLabel: "₹14,500 / night",
        imageUrl:
          "https://images.unsplash.com/photo-1720070143795-52e5f5ed7eaf?auto=format&fit=crop&w=900",
        ctaLabel: "Preview Stay",
      },
      {
        id: "homestay-manali",
        title: "Mountain Homestay in Manali",
        subtitle: "Old Manali, Himachal · Wooden Chalet",
        badge: "Mountain Retreat",
        description:
          "Warm cedar-wood mountain homestay overlooking apple orchards and snow-dusted Himalayan ridges.",
        meta: [
          { label: "Property Type", value: "Homestay" },
          { label: "Capacity", value: "Up to 4 Guests" },
        ],
        priceLabel: "₹4,800 / night",
        imageUrl:
          "https://images.unsplash.com/photo-1770665567877-72ee8a7c9051?auto=format&fit=crop&w=900",
        ctaLabel: "Preview Stay",
      },
      {
        id: "homestay-jaipur",
        title: "Heritage Homestay in Jaipur",
        subtitle: "Civil Lines, Jaipur · Boutique Haveli",
        badge: "Heritage",
        description:
          "Restored sandstone haveli offering arched verandas, home-cooked Rajasthani breakfast, and quiet garden seating.",
        meta: [
          { label: "Property Type", value: "Heritage Homestay" },
          { label: "Capacity", value: "Up to 4 Guests" },
        ],
        priceLabel: "₹5,400 / night",
        imageUrl:
          "https://images.unsplash.com/photo-1791537633218-fe2b84ef66b9?auto=format&fit=crop&w=900",
        ctaLabel: "Preview Stay",
      },
      {
        id: "villa-kerala",
        title: "Backwater Villa in Kerala",
        subtitle: "Kumarakom, Kerala · Waterfront Villa",
        badge: "Backwaters",
        description:
          "Serene lakeside villa surrounded by coconut palms with private veranda views of Vembanad Lake.",
        meta: [
          { label: "Property Type", value: "Waterfront Villa" },
          { label: "Capacity", value: "Up to 5 Guests" },
        ],
        priceLabel: "₹9,200 / night",
        imageUrl:
          "https://images.unsplash.com/photo-1770807281269-13ba9264070a?auto=format&fit=crop&w=900",
        ctaLabel: "Preview Stay",
      },
    ],
  },
  "holiday-packages": {
    slug: "holiday-packages",
    name: "Holiday Packages",
    tagline: "All-in-one curated getaways with stays, transfers, and sightseeing",
    description:
      "Browse sample multi-day holiday itineraries designed for beaches, royal heritage, backwaters, hills, and island escapes.",
    modalMessage:
      "Holiday Packages booking is coming soon! Meanwhile, you can book flights and hotels individually with live dynamic pricing and instant confirmation.",
    showHotelsLink: true,
    disclaimer: "Sample demonstration itineraries and starting prices.",
    cards: [
      {
        id: "pkg-goa",
        title: "Goa Weekend Escape",
        subtitle: "Goa · 3 Nights / 4 Days",
        badge: "Bestseller",
        description:
          "Beachfront resort stay, airport transfers, North Goa fort circuit, and sunset Mandovi cruise.",
        meta: [
          { label: "Duration", value: "3N / 4D" },
          { label: "Inclusions", value: "Stay + Transfers" },
        ],
        priceLabel: "From ₹14,999 / person",
        imageUrl:
          "https://images.unsplash.com/photo-1695124568155-0643fa1e29b9?auto=format&fit=crop&w=900",
        ctaLabel: "View Itinerary",
      },
      {
        id: "pkg-raj",
        title: "Rajasthan Heritage Tour",
        subtitle: "Jaipur · Udaipur · 5 Nights / 6 Days",
        badge: "Cultural",
        description:
          "Amber Fort guided visit, City Palace tour, Lake Pichola boat ride, and heritage haveli stays.",
        meta: [
          { label: "Duration", value: "5N / 6D" },
          { label: "Inclusions", value: "Stays + Sightseeing" },
        ],
        priceLabel: "From ₹26,500 / person",
        imageUrl:
          "https://images.unsplash.com/photo-1679988555665-b1686f1b3eb7?auto=format&fit=crop&w=900",
        ctaLabel: "View Itinerary",
      },
      {
        id: "pkg-kerala",
        title: "Kerala Backwater Holiday",
        subtitle: "Kochi · Munnar · Alleppey · 4 Nights / 5 Days",
        badge: "Nature",
        description:
          "Tea plantation trails in Munnar, Alleppey houseboat cruise, and spice garden excursion.",
        meta: [
          { label: "Duration", value: "4N / 5D" },
          { label: "Inclusions", value: "Hotels + Houseboat" },
        ],
        priceLabel: "From ₹22,400 / person",
        imageUrl:
          "https://images.unsplash.com/photo-1770665567859-129bbd144038?auto=format&fit=crop&w=900",
        ctaLabel: "View Itinerary",
      },
      {
        id: "pkg-manali",
        title: "Manali Mountain Retreat",
        subtitle: "Manali · Solang Valley · 4 Nights / 5 Days",
        badge: "Hills",
        description:
          "Cozy hillside stay, Solang Valley excursion, Hadimba Temple visit, and riverside cafe walks.",
        meta: [
          { label: "Duration", value: "4N / 5D" },
          { label: "Inclusions", value: "Stay + Cab" },
        ],
        priceLabel: "From ₹16,800 / person",
        imageUrl:
          "https://images.unsplash.com/photo-1701421016474-09b19faa9f77?auto=format&fit=crop&w=900",
        ctaLabel: "View Itinerary",
      },
      {
        id: "pkg-bali",
        title: "Bali Island Holiday",
        subtitle: "Ubud & Seminyak, Bali · 5 Nights / 6 Days",
        badge: "International",
        description:
          "Ubud rice terrace tour, Tanah Lot sunset excursion, and boutique resort stay with breakfast.",
        meta: [
          { label: "Duration", value: "5N / 6D" },
          { label: "Inclusions", value: "Resort + Tours" },
        ],
        priceLabel: "From ₹48,900 / person",
        imageUrl:
          "https://images.unsplash.com/photo-1759387758419-29b22e9f5546?auto=format&fit=crop&w=900",
        ctaLabel: "View Itinerary",
      },
    ],
  },
  trains: {
    slug: "trains",
    name: "Trains",
    tagline: "Sample intercity rail schedules and travel classes across India",
    description:
      "Preview popular express and superfast rail corridors with illustrative timings and class options.",
    modalMessage:
      "Train ticket booking is coming soon! Live railway availability is not connected in this preview. You can search and book flights across India right now.",
    showHotelsLink: false,
    disclaimer:
      "Sample demonstration schedule only — live railway availability and IRCTC booking are not connected.",
    cards: [
      {
        id: "train-12952",
        title: "Mumbai Rajdhani Express",
        subtitle: "Train #12952 · New Delhi (NDLS) → Mumbai Central (MMCT)",
        badge: "1AC / 2AC / 3AC",
        description: "Overnight flagship superfast express with onboard catering.",
        meta: [
          { label: "Departure", value: "16:55" },
          { label: "Arrival", value: "08:35 (+1d)" },
          { label: "Duration", value: "15h 40m" },
          { label: "Class", value: "3AC / 2AC / 1AC" },
        ],
        priceLabel: "Sample from ₹2,250",
        ctaLabel: "Check Schedule",
      },
      {
        id: "train-22436",
        title: "Vande Bharat Express",
        subtitle: "Train #22436 · New Delhi (NDLS) → Varanasi (BSB)",
        badge: "CC / EC",
        description: "High-speed semi-bullet day train with reclining executive seating.",
        meta: [
          { label: "Departure", value: "06:00" },
          { label: "Arrival", value: "14:00" },
          { label: "Duration", value: "8h 00m" },
          { label: "Class", value: "Chair Car / Exec" },
        ],
        priceLabel: "Sample from ₹1,750",
        ctaLabel: "Check Schedule",
      },
      {
        id: "train-12002",
        title: "Bhopal Shatabdi Express",
        subtitle: "Train #12002 · New Delhi (NDLS) → Rani Kamalapati (RKMP)",
        badge: "CC / EC",
        description: "Daytime intercity express with meals included.",
        meta: [
          { label: "Departure", value: "06:00" },
          { label: "Arrival", value: "14:25" },
          { label: "Duration", value: "8h 25m" },
          { label: "Class", value: "AC Chair Car" },
        ],
        priceLabel: "Sample from ₹1,420",
        ctaLabel: "Check Schedule",
      },
      {
        id: "train-20111",
        title: "Konkan Kanya Express",
        subtitle: "Train #20111 · Mumbai CSMT → Madgaon (MAO)",
        badge: "SL / 3AC / 2AC",
        description: "Scenic overnight coastal route along the Konkan railway.",
        meta: [
          { label: "Departure", value: "23:05" },
          { label: "Arrival", value: "10:45 (+1d)" },
          { label: "Duration", value: "11h 40m" },
          { label: "Class", value: "Sleeper / 3AC / 2AC" },
        ],
        priceLabel: "Sample from ₹980",
        ctaLabel: "Check Schedule",
      },
    ],
  },
  buses: {
    slug: "buses",
    name: "Buses",
    tagline: "Comfortable intercity AC sleepers and Volvo coaches",
    description:
      "Explore sample intercity bus operators, coach categories, and overnight routes.",
    modalMessage:
      "Intercity Bus booking is coming soon! We are onboarding state and private operators. Meanwhile, check out our Flights and Hotels.",
    showHotelsLink: true,
    disclaimer: "Sample demonstration bus routes and fares only.",
    cards: [
      {
        id: "bus-1",
        title: "Zingbus Maxx Express",
        subtitle: "Delhi → Manali · Volvo 9600 Multi-Axle AC Sleeper",
        badge: "AC Sleeper",
        description: "Overnight mountain coach with reclining berths and charging ports.",
        meta: [
          { label: "Departure", value: "20:30" },
          { label: "Arrival", value: "08:15 (+1d)" },
          { label: "Coach", value: "2+1 AC Sleeper" },
        ],
        priceLabel: "Sample ₹1,299",
        ctaLabel: "View Coach",
      },
      {
        id: "bus-2",
        title: "IntrCity SmartBus",
        subtitle: "Mumbai → Goa · Scania AC Semi-Sleeper",
        badge: "AC Semi-Sleeper",
        description: "Comfortable overnight coastal highway service with onboard washroom.",
        meta: [
          { label: "Departure", value: "21:45" },
          { label: "Arrival", value: "09:00 (+1d)" },
          { label: "Coach", value: "2+2 AC Seater" },
        ],
        priceLabel: "Sample ₹1,099",
        ctaLabel: "View Coach",
      },
      {
        id: "bus-3",
        title: "VRL Travels",
        subtitle: "Bengaluru → Hyderabad · Mercedes Multi-Axle Sleeper",
        badge: "AC Sleeper",
        description: "Direct express highway service with live GPS tracking.",
        meta: [
          { label: "Departure", value: "22:15" },
          { label: "Arrival", value: "06:45 (+1d)" },
          { label: "Coach", value: "2+1 AC Sleeper" },
        ],
        priceLabel: "Sample ₹1,150",
        ctaLabel: "View Coach",
      },
      {
        id: "bus-4",
        title: "NueGo Electric Coach",
        subtitle: "Delhi → Jaipur · Electric AC Seater",
        badge: "EV Coach",
        description: "Quiet zero-emission express coach with curated rest stops.",
        meta: [
          { label: "Departure", value: "07:00" },
          { label: "Arrival", value: "12:15" },
          { label: "Coach", value: "2+2 Electric AC" },
        ],
        priceLabel: "Sample ₹699",
        ctaLabel: "View Coach",
      },
    ],
  },
  cabs: {
    slug: "cabs",
    name: "Cabs",
    tagline: "Airport transfers, outstation rides, and hourly city rentals",
    description:
      "Preview sample cab categories with passenger and luggage capacities for effortless transfers.",
    modalMessage:
      "Cab booking is coming soon! Airport transfers and outstation chauffeur rides are currently in demonstration mode.",
    showHotelsLink: false,
    disclaimer: "Sample vehicle categories and illustrative fares only.",
    cards: [
      {
        id: "cab-hatch",
        title: "Hatchback",
        subtitle: "Example: Maruti Swift / Hyundai i10 or similar",
        badge: "Budget",
        description: "Compact city & airport ride ideal for solo travellers or couples.",
        meta: [
          { label: "Passengers", value: "Up to 4" },
          { label: "Luggage", value: "2 Cabin Bags" },
        ],
        priceLabel: "From ₹12 / km",
        ctaLabel: "Preview Category",
      },
      {
        id: "cab-sedan",
        title: "Sedan",
        subtitle: "Example: Maruti Dzire / Honda Amaze or similar",
        badge: "Popular",
        description: "Comfortable AC sedan with extra boot space for airport pickups.",
        meta: [
          { label: "Passengers", value: "Up to 4" },
          { label: "Luggage", value: "3 Bags" },
        ],
        priceLabel: "From ₹14 / km",
        ctaLabel: "Preview Category",
      },
      {
        id: "cab-suv",
        title: "SUV",
        subtitle: "Example: Toyota Innova Crysta / Ertiga or similar",
        badge: "Family",
        description: "Spacious 6-7 seater ideal for family trips and hill-station drives.",
        meta: [
          { label: "Passengers", value: "Up to 6" },
          { label: "Luggage", value: "4 Bags" },
        ],
        priceLabel: "From ₹19 / km",
        ctaLabel: "Preview Category",
      },
      {
        id: "cab-prem",
        title: "Premium",
        subtitle: "Example: Toyota Camry / Luxury Sedan or similar",
        badge: "Executive",
        description: "Chauffeur-driven executive sedan for business travel.",
        meta: [
          { label: "Passengers", value: "Up to 4" },
          { label: "Luggage", value: "3 Large Bags" },
        ],
        priceLabel: "From ₹28 / km",
        ctaLabel: "Preview Category",
      },
    ],
  },
  "tours-attractions": {
    slug: "tours-attractions",
    name: "Tours & Attractions",
    tagline: "Skip-the-line tickets, guided walks, and local experiences",
    description:
      "Discover curated city tours, adventure activities, and cultural landmarks across top Indian destinations.",
    modalMessage:
      "Tours & Attractions booking is coming soon! We are partnering with verified local guides and activity providers.",
    showHotelsLink: true,
    disclaimer: "Sample demonstration activities and starting prices.",
    cards: [
      {
        id: "tour-jaipur",
        title: "Jaipur City Palace",
        subtitle: "Jaipur, Rajasthan · Guided Heritage Walk",
        badge: "Heritage",
        description: "Explore royal courtyards, museums, and Chandra Mahal architecture with a local historian.",
        meta: [
          { label: "Duration", value: "3 Hours" },
          { label: "Destination", value: "Jaipur" },
        ],
        priceLabel: "From ₹1,200",
        imageUrl:
          "https://images.unsplash.com/photo-1679988555665-b1686f1b3eb7?auto=format&fit=crop&w=900",
        ctaLabel: "Explore Activity",
      },
      {
        id: "tour-goa",
        title: "Goa Water Sports",
        subtitle: "Calangute & Baga, Goa · Adventure Combo",
        badge: "Adventure",
        description: "Parasailing, jet ski ride, and banana boat session with certified safety gear.",
        meta: [
          { label: "Duration", value: "2.5 Hours" },
          { label: "Destination", value: "Goa" },
        ],
        priceLabel: "From ₹1,850",
        imageUrl:
          "https://images.unsplash.com/photo-1695124568155-0643fa1e29b9?auto=format&fit=crop&w=900",
        ctaLabel: "Explore Activity",
      },
      {
        id: "tour-kerala",
        title: "Kerala Backwater Cruise",
        subtitle: "Alleppey, Kerala · Day Shikara Cruise",
        badge: "Nature",
        description: "Peaceful canal cruise past emerald paddy fields, village life, and lagoon shores.",
        meta: [
          { label: "Duration", value: "4 Hours" },
          { label: "Destination", value: "Kerala" },
        ],
        priceLabel: "From ₹2,400",
        imageUrl:
          "https://images.unsplash.com/photo-1770807281269-13ba9264070a?auto=format&fit=crop&w=900",
        ctaLabel: "Explore Activity",
      },
      {
        id: "tour-manali",
        title: "Manali Mountain Excursion",
        subtitle: "Solang & Atal Tunnel · Day Trip",
        badge: "Scenic",
        description: "Guided day excursion through alpine valleys, viewpoints, and local mountain cafes.",
        meta: [
          { label: "Duration", value: "6 Hours" },
          { label: "Destination", value: "Manali" },
        ],
        priceLabel: "From ₹1,950",
        imageUrl:
          "https://images.unsplash.com/photo-1770665567877-72ee8a7c9051?auto=format&fit=crop&w=900",
        ctaLabel: "Explore Activity",
      },
      {
        id: "tour-mumbai",
        title: "Mumbai City Tour",
        subtitle: "South Mumbai & Marine Drive · Half-Day Tour",
        badge: "City Tour",
        description: "Gateway of India, Kala Ghoda art district, and Victorian Gothic heritage trail.",
        meta: [
          { label: "Duration", value: "4 Hours" },
          { label: "Destination", value: "Mumbai" },
        ],
        priceLabel: "From ₹1,499",
        imageUrl:
          "https://images.unsplash.com/photo-1759387758817-1a1861261963?auto=format&fit=crop&w=900",
        ctaLabel: "Explore Activity",
      },
    ],
  },
  visa: {
    slug: "visa",
    name: "Visa",
    tagline: "Illustrative tourist & business visa guidance for popular destinations",
    description:
      "Review general visa categories and illustrative processing timelines for international trips.",
    modalMessage:
      "Online Visa assistance is coming soon! Information shown here is illustrative only and does not constitute live eligibility or application processing.",
    showHotelsLink: false,
    disclaimer:
      "Illustrative demonstration information only — does not guarantee visa eligibility or live processing timelines.",
    cards: [
      {
        id: "visa-uae",
        title: "United Arab Emirates (UAE)",
        subtitle: "30-Day / 60-Day Tourist e-Visa",
        badge: "e-Visa",
        description: "Single or multiple entry tourist visa categories for Dubai & Abu Dhabi.",
        meta: [
          { label: "Category", value: "Tourist e-Visa" },
          { label: "Illustrative Processing", value: "3–5 Working Days" },
        ],
        priceLabel: "Illustrative from ₹6,500",
        ctaLabel: "View Guidelines",
      },
      {
        id: "visa-thai",
        title: "Thailand",
        subtitle: "Tourist Visa / Entry Permit",
        badge: "Tourist",
        description: "Short-stay leisure entry options for Bangkok, Phuket, and Krabi.",
        meta: [
          { label: "Category", value: "Tourist Entry" },
          { label: "Illustrative Processing", value: "2–4 Working Days" },
        ],
        priceLabel: "Illustrative from ₹2,500",
        ctaLabel: "View Guidelines",
      },
      {
        id: "visa-sg",
        title: "Singapore",
        subtitle: "Short-Term Tourist e-Visa",
        badge: "e-Visa",
        description: "Authorized visa submission overview for leisure and family visits.",
        meta: [
          { label: "Category", value: "Tourist e-Visa" },
          { label: "Illustrative Processing", value: "4–6 Working Days" },
        ],
        priceLabel: "Illustrative from ₹3,200",
        ctaLabel: "View Guidelines",
      },
      {
        id: "visa-uk",
        title: "United Kingdom",
        subtitle: "Standard Visitor Visa (6 Months)",
        badge: "Sticker Visa",
        description: "Tourism, family visit, and short business travel visitor category overview.",
        meta: [
          { label: "Category", value: "Standard Visitor" },
          { label: "Illustrative Processing", value: "15+ Working Days" },
        ],
        priceLabel: "Illustrative from ₹13,900",
        ctaLabel: "View Guidelines",
      },
    ],
  },
  forex: {
    slug: "forex",
    name: "Forex Card & Currency",
    tagline: "Multi-currency travel card preview & illustrative exchange rates",
    description:
      "Explore supported global currencies and illustrative demonstration exchange rates for international travel.",
    modalMessage:
      "Forex Card & Currency ordering is coming soon! Exchange rates displayed on this page are illustrative demonstration values only.",
    showHotelsLink: false,
    disclaimer:
      "All exchange rates are illustrative demonstration values only (not live market rates). No financial transactions are enabled.",
    forexPairs: [
      { pair: "USD / INR", currency: "US Dollar", illustrativeRate: "₹84.25", trendNote: "Illustrative rate" },
      { pair: "EUR / INR", currency: "Euro", illustrativeRate: "₹91.10", trendNote: "Illustrative rate" },
      { pair: "GBP / INR", currency: "British Pound", illustrativeRate: "₹106.80", trendNote: "Illustrative rate" },
      { pair: "AED / INR", currency: "UAE Dirham", illustrativeRate: "₹22.95", trendNote: "Illustrative rate" },
      { pair: "SGD / INR", currency: "Singapore Dollar", illustrativeRate: "₹62.70", trendNote: "Illustrative rate" },
      { pair: "THB / INR", currency: "Thai Baht", illustrativeRate: "₹2.45", trendNote: "Illustrative rate" },
    ],
    forexBenefits: [
      "Zero cross-currency markup on loaded wallet currencies (illustrative feature)",
      "Instant card lock/unlock and multi-currency wallet support",
      "Accepted at global POS terminals, online merchants, and ATMs",
      "Supported currencies: USD, EUR, GBP, AED, SGD, AUD, CAD, THB",
    ],
    cards: [
      {
        id: "forex-multi",
        title: "MakeMyTour Multi-Currency Forex Card",
        subtitle: "Load up to 12 currencies on one travel card",
        badge: "Zero Markup Demo",
        description: "Lock illustrative exchange rates before departure and manage wallets digitally.",
        meta: [
          { label: "Supported", value: "USD, EUR, GBP, AED +8" },
          { label: "Issuance", value: "Coming Soon" },
        ],
        ctaLabel: "Preview Card Benefits",
      },
      {
        id: "forex-cash",
        title: "Foreign Currency Notes",
        subtitle: "Doorstep currency delivery preview",
        badge: "Cash Demo",
        description: "Convenient travel cash notes for immediate arrival expenses.",
        meta: [
          { label: "Popular Notes", value: "USD, EUR, THB, AED" },
          { label: "Status", value: "Coming Soon" },
        ],
        ctaLabel: "View Currency Info",
      },
    ],
  },
  "travel-insurance": {
    slug: "travel-insurance",
    name: "Travel Insurance",
    tagline: "Illustrative trip protection, baggage delay, and medical cover plans",
    description:
      "Preview sample domestic and international travel protection plans for peace of mind.",
    modalMessage:
      "Travel Insurance purchase is coming soon! Sample plans shown are for demonstration only and do not represent active insurance policies.",
    showHotelsLink: false,
    disclaimer:
      "Illustrative demonstration plans only — not an active insurance policy or solicitation.",
    cards: [
      {
        id: "ins-dom",
        title: "Domestic Travel Cover",
        subtitle: "Flight delay, baggage loss & trip cancellation preview",
        badge: "Domestic",
        description: "Sample protection for domestic air and hotel itineraries across India.",
        meta: [
          { label: "Example Duration", value: "1–15 Days" },
          { label: "Sample Cover", value: "Up to ₹2,00,000" },
        ],
        priceLabel: "Illustrative from ₹149",
        ctaLabel: "View Plan Summary",
      },
      {
        id: "ins-intl",
        title: "International Travel Cover",
        subtitle: "Medical emergencies, passport loss & trip delay preview",
        badge: "International",
        description: "Comprehensive international cover example for Schengen, Asia, UAE, and US trips.",
        meta: [
          { label: "Example Duration", value: "7–30 Days" },
          { label: "Sample Cover", value: "Up to \$100,000" },
        ],
        priceLabel: "Illustrative from ₹699",
        ctaLabel: "View Plan Summary",
      },
      {
        id: "ins-fam",
        title: "Family Travel Cover",
        subtitle: "Single-policy protection for up to 4 family members",
        badge: "Family",
        description: "Shared medical, baggage, and flight disruption protection for family vacations.",
        meta: [
          { label: "Example Duration", value: "5–21 Days" },
          { label: "Sample Cover", value: "Up to \$250,000" },
        ],
        priceLabel: "Illustrative from ₹1,299",
        ctaLabel: "View Plan Summary",
      },
      {
        id: "ins-stu",
        title: "Student Travel Cover",
        subtitle: "Extended-stay study abroad protection preview",
        badge: "Student",
        description: "Illustrative semester/annual protection for overseas university students.",
        meta: [
          { label: "Example Duration", value: "3–12 Months" },
          { label: "Sample Cover", value: "Up to \$100,000" },
        ],
        priceLabel: "Illustrative from ₹3,499",
        ctaLabel: "View Plan Summary",
      },
    ],
  },
};
