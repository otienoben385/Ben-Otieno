export type PackageCategory = 'Bush & Safari' | 'Coast & Beach' | 'Combo & Seasonal';

export type DestinationCategory = 'Bush & Wildlife' | 'Coast & Marine';

export interface ItineraryDay {
  day: number;
  title: string;
  location: string;
  details: string;
}

export interface TourPackage {
  id: string;
  appsScriptKey: string;
  title: string;
  category: PackageCategory;
  regionLabel: string;
  durationLabel: string;
  days: number;
  priceUsd: number;
  pricePrefix: string;
  privateUpgradePerGuestUsd: number;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  dateWindowLabel?: string;
  summary: string;
  image: string;
  imageAlt: string;
  included: string[];
  itinerary: ItineraryDay[];
}

export interface DestinationHighlight {
  id: string;
  name: string;
  category: DestinationCategory;
  startingPriceUsd: number;
  startingPriceLabel: string;
  highlight: string;
  description: string;
  recommendedPackageId: string;
  image: string;
  imageAlt: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  location: string;
  image: string;
  alt: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export type RequirementScope = 'all' | 'kenya' | 'cross-border';
export type RequirementCategory = 'documents' | 'health' | 'park-luggage' | 'packing';

export interface EssentialRequirementItem {
  id: string;
  category: RequirementCategory;
  scope: RequirementScope;
  mandatory: boolean;
  timingLabel: string;
  title: string;
  summary: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_kenya_mara_1795268160994.jpg';
export const FOUNDER_IMAGE = '/assets/aistudio/IMG-20261113-WA0001_d8c0e699.jpg';

export const WHATSAPP_NUMBER = '254799558380';
export const CONTACT_PHONE_DISPLAY = '0799558380';
export const CONTACT_PHONE_E164 = `+${WHATSAPP_NUMBER}`;
export const CONTACT_PHONE_TEL = `tel:${CONTACT_PHONE_E164}`;
export const CONTACT_EMAIL = 'cradleandtrailstours@gmail.com';
export const SOCIAL_HANDLE = '@cradleandtrailstours';
export const INSTAGRAM_URL = 'https://instagram.com/cradleandtrailstours';
export const GOOGLE_REVIEW_URL =
  'https://www.google.com/maps/search/Cradle+and+Trails+Tours';

export interface SafariMapLocation {
  id: string;
  name: string;
  country: string;
  tagline: string;
  travelTimeNote: string;
  lat: number;
  lng: number;
  zoom: number;
  recommendedPackageId: string;
  googleMapsUrl: string;
}

export const SAFARI_MAP_LOCATIONS: SafariMapLocation[] = [
  {
    id: 'map-serengeti',
    name: 'Serengeti National Park',
    country: 'Northern Tanzania',
    tagline: 'Great Migration Corridors & Big Cats',
    travelTimeNote: 'Direct Arusha & Isebania cross-border safari connections',
    lat: -2.3333,
    lng: 34.8333,
    zoom: 8,
    recommendedPackageId: 'serengeti-tanzania',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Serengeti+National+Park',
  },
  {
    id: 'map-mara',
    name: 'Maasai Mara Reserve',
    country: 'Rift Valley, Kenya',
    tagline: 'River Crossings & Big Five Plains',
    travelTimeNote: '5.5 hrs road or 45-min Wilson flight from Nairobi',
    lat: -1.4931,
    lng: 35.1439,
    zoom: 9,
    recommendedPackageId: 'bush-beach-combo',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Maasai+Mara+National+Reserve',
  },
  {
    id: 'map-amboseli',
    name: 'Amboseli National Park',
    country: 'Southern Kenya',
    tagline: 'Elephant Herds & Mount Kilimanjaro',
    travelTimeNote: '4 hrs from Nairobi · Connects cleanly to Tsavo & Mombasa',
    lat: -2.6527,
    lng: 37.2606,
    zoom: 10,
    recommendedPackageId: 'bush-safari',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Amboseli+National+Park',
  },
  {
    id: 'map-diani',
    name: 'Diani Beach',
    country: 'South Coast, Kenya',
    tagline: 'White Coral Sand & Wasini Dhow Trips',
    travelTimeNote: 'Ukunda airstrip & Mombasa SGR transfers arranged daily',
    lat: -4.2798,
    lng: 39.5947,
    zoom: 11,
    recommendedPackageId: 'coastal-explorer',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Diani+Beach+Kenya',
  },
];

export const BOOKED_DATES_BY_MONTH: Record<string, string[]> = {
  '2026-12': ['2026-12-24', '2026-12-25', '2026-12-31'],
  '2027-01': ['2027-01-01', '2027-01-02'],
};

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'serengeti-tanzania',
    appsScriptKey: 'Serengeti Tanzania - $950',
    title: 'Serengeti, Tanzania',
    category: 'Bush & Safari',
    regionLabel: 'Northern Tanzania',
    durationLabel: '4–7 Days',
    days: 5,
    priceUsd: 950,
    pricePrefix: 'From ',
    privateUpgradePerGuestUsd: 240,
    isFeatured: true,
    summary:
      'Great Migration herds, dramatic wildebeest river crossings, big cats, and luxury camps. Includes transport, guide, park fees, accommodation, and meals.',
    image: '/src/assets/images/tour_serengeti_camp_1795267212152.jpg',
    imageAlt: 'Canvas safari camp tucked beneath Serengeti acacia trees overlooking golden plains at dusk',
    included: [
      '4x4 Land Cruiser safari transport with pop-up roof',
      'Experienced East African driver-guide',
      'All national park conservation and entry fees',
      'Full-board safari lodge or tented camp accommodation',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arusha Pickup & Central Serengeti Drive',
        location: 'Seronera Valley',
        details: 'Morning departure toward the Serengeti plains with an afternoon game drive tracking prides along the Seronera River.',
      },
      {
        day: 2,
        title: 'Great Migration Corridors',
        location: 'Central & Western Plains',
        details: 'Full-day wildlife viewing following wildebeest and zebra herds, leopard territories, and picnic lunch under fever trees.',
      },
      {
        day: 3,
        title: 'Sunrise Game Drive & Return',
        location: 'Serengeti to Arusha / Border',
        details: 'Early dawn game drive when big cats are active before returning comfortably in the afternoon.',
      },
    ],
  },
  {
    id: 'kenya-tanzania-combo',
    appsScriptKey: 'Kenya + Tanzania Combo - $1650',
    title: 'Kenya & Tanzania Combo',
    category: 'Combo & Seasonal',
    regionLabel: 'Maasai Mara + Serengeti',
    durationLabel: '8 Days',
    days: 8,
    priceUsd: 1650,
    pricePrefix: 'From ',
    privateUpgradePerGuestUsd: 320,
    summary:
      'Follow the Great Migration across both countries in one seamless cross-border expedition linking Maasai Mara and Serengeti.',
    image: '/src/assets/images/hero_kenya_mara_1795268160994.jpg',
    imageAlt: 'Safari Land Cruiser crossing golden Maasai Mara savanna at sunrise beneath acacia trees',
    included: [
      'Seamless Isebania border crossing coordination',
      '4x4 game drives in both Maasai Mara and Serengeti',
      'All park entry fees and conservation levies',
      '7 nights full-board lodges and tented camps',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Nairobi to Maasai Mara National Reserve',
        location: 'Maasai Mara, Kenya',
        details: 'Scenic Rift Valley descent into Maasai Mara for a sunset Big Five introductory drive.',
      },
      {
        day: 2,
        title: 'Mara River Crossings & Savanna Plains',
        location: 'Mara Triangle',
        details: 'Full day along the Mara River watching hippos, Nile crocodiles, and seasonal migration crossings.',
      },
      {
        day: 3,
        title: 'Cross-Border Transfer to Serengeti',
        location: 'Isebania to Northern Serengeti',
        details: 'Assisted border formalities with vehicle handoff and afternoon game drive into Tanzania.',
      },
    ],
  },
  {
    id: 'coastal-explorer',
    appsScriptKey: 'Coastal Explorer - $480',
    title: 'Coastal Explorer',
    category: 'Coast & Beach',
    regionLabel: 'Diani, Wasini, Watamu & Malindi',
    durationLabel: '4 Days',
    days: 4,
    priceUsd: 480,
    pricePrefix: '',
    privateUpgradePerGuestUsd: 140,
    summary:
      'White coral sands in Diani, dolphin dhow safaris at Wasini Island, and marine park snorkeling across Watamu and Malindi.',
    image: '/src/assets/images/pkg_diani_beach_1795268161649.jpg',
    imageAlt: 'White sand shoreline and traditional wooden dhow on turquoise Indian Ocean waters at Diani Beach',
    included: [
      'Beachfront resort stay with daily breakfast and dinner',
      'Full-day Wasini Island traditional dhow and reef excursion',
      'Marine park snorkeling gear and coastal transfers',
      'Mombasa SGR / Moi Airport meet-and-greet transfers',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival in Diani Beach',
        location: 'South Coast',
        details: 'Transfer to your beachfront resort in Diani with free afternoon swimming along the reef-protected lagoon.',
      },
      {
        day: 2,
        title: 'Wasini Island Dolphin & Dhow Safari',
        location: 'Kisite-Mpunguti Marine Park',
        details: 'Sail out by wooden dhow to spot spinner dolphins, snorkel coral gardens, and enjoy Swahili seafood on Wasini.',
      },
      {
        day: 3,
        title: 'Watamu & Malindi Coast Excursion',
        location: 'North Coast',
        details: 'Visit Mida Creek mangrove boardwalks, Watamu Marine Reserve, and coastal heritage sites.',
      },
    ],
  },
  {
    id: 'bush-safari',
    appsScriptKey: 'Bush Safari - $450',
    title: 'Bush Safari',
    category: 'Bush & Safari',
    regionLabel: 'Maasai Mara, Amboseli & Tsavo',
    durationLabel: '3–5 Days',
    days: 4,
    priceUsd: 450,
    pricePrefix: '',
    privateUpgradePerGuestUsd: 160,
    summary:
      'Classic Kenyan wildlife circuit pairing Maasai Mara Big Five drives with Amboseli elephant herds beneath Kilimanjaro and Tsavo red elephants.',
    image: '/src/assets/images/pkg_amboseli_kili_1795268163117.jpg',
    imageAlt: 'Elephant herd walking across Amboseli plains beneath snow-capped Mount Kilimanjaro',
    included: [
      'Pop-top safari van or 4x4 cruiser with local guide',
      'Park fees for selected Kenya National Reserves & Parks',
      'Full-board lodge or safari camp accommodation',
      'Bottled drinking water throughout game drives',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Amboseli Plains & Kilimanjaro Backdrop',
        location: 'Amboseli National Park',
        details: 'Enter Amboseli by midday for afternoon elephant herd sightings framed by Mount Kilimanjaro.',
      },
      {
        day: 2,
        title: 'Tsavo East & West Red Elephants',
        location: 'Tsavo Conservation Area',
        details: 'Track dust-bathed red elephants around Aruba Dam and visit Mzima Springs’ clear underwater observatory.',
      },
      {
        day: 3,
        title: 'Maasai Mara Finale or Return',
        location: 'Rift Valley / Nairobi / Mombasa',
        details: 'Morning sunrise game drive followed by highway or SGR return to Nairobi or Mombasa.',
      },
    ],
  },
  {
    id: 'bush-beach-combo',
    appsScriptKey: 'Bush + Beach Combo - $1200',
    title: 'Bush & Beach Combo',
    category: 'Combo & Seasonal',
    regionLabel: 'Maasai Mara + Diani Beach',
    durationLabel: '6 Days',
    days: 6,
    priceUsd: 1200,
    pricePrefix: '',
    privateUpgradePerGuestUsd: 250,
    isBestSeller: true,
    summary:
      'Our best-selling signature itinerary combining Big Five game drives in the Maasai Mara with sunlit Indian Ocean relaxation on Diani Beach.',
    image: '/src/assets/images/pkg_diani_beach_1795268161649.jpg',
    imageAlt: 'Turquoise water and white sand at Diani Beach following a Kenyan safari',
    included: [
      '3 nights Maasai Mara safari camp (full board)',
      '3 nights Diani Beach coastal resort (half board)',
      'All Maasai Mara game drives & park conservation fees',
      'Coordinated flight or SGR transfer from bush to coast',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Nairobi to Maasai Mara',
        location: 'Maasai Mara',
        details: 'Arrive at your Mara camp in time for lunch and an afternoon Big Five game drive.',
      },
      {
        day: 2,
        title: 'Full-Day Mara Reserve Exploration',
        location: 'Maasai Mara',
        details: 'Search for lions, cheetahs, elephants, and rhinos across rolling savanna ridges.',
      },
      {
        day: 3,
        title: 'Bush-to-Beach Connection to Diani',
        location: 'Diani Beach, Ukunda',
        details: 'Morning wildlife drive before connecting directly to white-sand palms in Diani for sunset.',
      },
    ],
  },
  {
    id: 'christmas-package',
    appsScriptKey: 'Christmas Package - $999',
    title: 'Christmas Package',
    category: 'Combo & Seasonal',
    regionLabel: 'Kenya Bush & Coast Holiday',
    durationLabel: '8 Days',
    days: 8,
    priceUsd: 999,
    pricePrefix: '',
    privateUpgradePerGuestUsd: 220,
    dateWindowLabel: 'Dec 20 – Dec 27, 2026',
    summary:
      'Festive family special departing Dec 20–27, 2026 with guided wildlife drives, Christmas Eve coastal dinner, and family-friendly lodge rooms.',
    image: '/src/assets/images/pkg_amboseli_kili_1795268163117.jpg',
    imageAlt: 'Family safari view of elephants walking across golden grasslands below Mount Kilimanjaro',
    included: [
      'Family-friendly safari lodges and coastal resort rooms',
      'Christmas Eve festive coastal dinner included',
      'Dedicated family safari vehicle and child-friendly pacing',
      'Park fees, SGR train or road transfers, and local guide',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Dec 20–22: Tsavo & Amboseli Wildlife Drives',
        location: 'Amboseli & Tsavo',
        details: 'Begin the festive week spotting elephants, giraffes, and plains wildlife beneath Kilimanjaro.',
      },
      {
        day: 2,
        title: 'Dec 23–25: Mombasa & Diani Festive Coast',
        location: 'Diani Beach',
        details: 'Arrive at the coast for ocean swims, glass-bottom reef boats, and Christmas Eve dinner.',
      },
      {
        day: 3,
        title: 'Dec 26–27: Boxing Day Leisure & Departure',
        location: 'Mombasa',
        details: 'Relaxed coastal mornings before transfer to SGR terminus or airport.',
      },
    ],
  },
  {
    id: 'new-year-package',
    appsScriptKey: 'New Year Package - $1099',
    title: 'New Year Package',
    category: 'Combo & Seasonal',
    regionLabel: 'Kenya Coast & Wildlife',
    durationLabel: '7 Days',
    days: 7,
    priceUsd: 1099,
    pricePrefix: '',
    privateUpgradePerGuestUsd: 220,
    dateWindowLabel: 'Dec 28, 2026 – Jan 3, 2027',
    summary:
      'Ring in 2027 from Dec 28, 2026 – Jan 3, 2027 across coastal heritage towns, sunset dhow cruises, and New Year savanna game drives.',
    image: '/src/assets/images/pkg_lamu_coast_1795268163545.jpg',
    imageAlt: 'Historic Swahili coral-stone veranda and moored dhows along the Kenyan coast',
    included: [
      'New Year’s Eve beachfront gala celebration & dhow cruise',
      'Guided safari game drives & Swahili Old Town heritage tour',
      '6 nights boutique coastal & bush lodges',
      'All transfers and dedicated Cradle & Trails host',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Dec 28–30: Swahili Coast & Dhow Sailing',
        location: 'Mombasa & Wasini',
        details: 'Explore Fort Jesus, Old Town spice markets, and sunset dhow sailing along the reef.',
      },
      {
        day: 2,
        title: 'Dec 31 – Jan 1: New Year’s Eve Celebration',
        location: 'Diani / North Coast',
        details: 'Beachfront New Year dinner under the palms followed by a serene New Year’s Day on the ocean.',
      },
      {
        day: 3,
        title: 'Jan 2–3: Tsavo East Safari & Return',
        location: 'Tsavo East National Park',
        details: 'Close the holiday with dawn wildlife drives in Tsavo East before returning home.',
      },
    ],
  },
];

export const DESTINATIONS: DestinationHighlight[] = [
  {
    id: 'dest-serengeti',
    name: 'Serengeti, Tanzania',
    category: 'Bush & Wildlife',
    startingPriceUsd: 950,
    startingPriceLabel: 'From $950',
    highlight: 'Great Migration · Big Five',
    description: 'Endless plains hosting annual wildebeest crossings and dense predator prides.',
    recommendedPackageId: 'serengeti-tanzania',
    image: '/src/assets/images/tour_serengeti_camp_1795267212152.jpg',
    imageAlt: 'Tented camp overlooking the Serengeti savanna plains',
  },
  {
    id: 'dest-mara',
    name: 'Maasai Mara',
    category: 'Bush & Wildlife',
    startingPriceUsd: 270,
    startingPriceLabel: 'From KES 35,000',
    highlight: 'Great Migration · Big Five',
    description: 'Kenya’s premier wildlife reserve famous for river crossings, lions, and savannah horizons.',
    recommendedPackageId: 'bush-beach-combo',
    image: '/src/assets/images/hero_kenya_mara_1795268160994.jpg',
    imageAlt: 'Safari Land Cruiser on the Maasai Mara plains at sunrise',
  },
  {
    id: 'dest-amboseli',
    name: 'Amboseli',
    category: 'Bush & Wildlife',
    startingPriceUsd: 215,
    startingPriceLabel: 'From KES 28,000',
    highlight: 'Kilimanjaro Views',
    description: 'Iconic free-ranging elephant herds framed against the snow-capped summit of Mount Kilimanjaro.',
    recommendedPackageId: 'bush-safari',
    image: '/src/assets/images/pkg_amboseli_kili_1795268163117.jpg',
    imageAlt: 'Elephants walking in Amboseli beneath Mount Kilimanjaro',
  },
  {
    id: 'dest-tsavo',
    name: 'Tsavo West & East',
    category: 'Bush & Wildlife',
    startingPriceUsd: 200,
    startingPriceLabel: 'From KES 26,000',
    highlight: 'Red Elephants',
    description: 'Volcanic lava flows, Mzima Springs, and Kenya’s iconic iron-rich red-dusted elephants.',
    recommendedPackageId: 'bush-safari',
    image: '/src/assets/images/hero_kenya_mara_1795268160994.jpg',
    imageAlt: 'Open East African bushland plains in Tsavo',
  },
  {
    id: 'dest-diani',
    name: 'Diani Beach',
    category: 'Coast & Marine',
    startingPriceUsd: 140,
    startingPriceLabel: 'From KES 18,000',
    highlight: 'White Sand',
    description: 'Palm-fringed coral beaches and calm turquoise waters on Kenya’s vibrant South Coast.',
    recommendedPackageId: 'coastal-explorer',
    image: '/src/assets/images/pkg_diani_beach_1795268161649.jpg',
    imageAlt: 'White sand shoreline at Diani Beach Kenya',
  },
  {
    id: 'dest-wasini',
    name: 'Wasini Island',
    category: 'Coast & Marine',
    startingPriceUsd: 110,
    startingPriceLabel: 'From KES 14,000',
    highlight: 'Dolphin Dhow',
    description: 'Traditional wooden dhow sailing to Kisite Marine Park for reef snorkeling and dolphin encounters.',
    recommendedPackageId: 'coastal-explorer',
    image: '/src/assets/images/pkg_diani_beach_1795268161649.jpg',
    imageAlt: 'Traditional wooden dhow sailing across turquoise waters near Wasini Island',
  },
  {
    id: 'dest-watamu',
    name: 'Watamu / Malindi',
    category: 'Coast & Marine',
    startingPriceUsd: 115,
    startingPriceLabel: 'From KES 15,000',
    highlight: 'Marine Park',
    description: 'Protected coral gardens, sea turtle conservation coves, and tranquil Mida Creek tidal channels.',
    recommendedPackageId: 'coastal-explorer',
    image: '/src/assets/images/pkg_lamu_coast_1795268163545.jpg',
    imageAlt: 'Coastal Swahili architecture and calm turquoise waters in Kenya',
  },
  {
    id: 'dest-lamu',
    name: 'Lamu + Mombasa',
    category: 'Coast & Marine',
    startingPriceUsd: 155,
    startingPriceLabel: 'From KES 20,000',
    highlight: 'Fort Jesus & Old Town',
    description: 'Centuries-old coral stone architecture, carved Swahili doors, and car-free island alleyways.',
    recommendedPackageId: 'new-year-package',
    image: '/src/assets/images/pkg_lamu_coast_1795268163545.jpg',
    imageAlt: 'Historic carved wooden Swahili veranda overlooking moored dhows in Lamu',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-mara',
    title: 'Maasai Mara Dawn Drive',
    location: 'Maasai Mara National Reserve',
    image: '/src/assets/images/hero_kenya_mara_1795268160994.jpg',
    alt: 'Open-top 4x4 safari Land Cruiser crossing Maasai Mara grasslands at sunrise',
  },
  {
    id: 'gal-amboseli',
    title: 'Kilimanjaro Elephant Crossing',
    location: 'Amboseli National Park',
    image: '/src/assets/images/pkg_amboseli_kili_1795268163117.jpg',
    alt: 'Elephant family marching across Amboseli beneath Mount Kilimanjaro',
  },
  {
    id: 'gal-diani',
    title: 'Diani & Wasini Dhow Sailing',
    location: 'South Coast, Kenya',
    image: '/src/assets/images/pkg_diani_beach_1795268161649.jpg',
    alt: 'Traditional Swahili dhow gliding over clear turquoise Indian Ocean waters off Diani Beach',
  },
  {
    id: 'gal-serengeti',
    title: 'Serengeti Canvas Camp',
    location: 'Serengeti National Park, Tanzania',
    image: '/src/assets/images/tour_serengeti_camp_1795267212152.jpg',
    alt: 'Lantern-lit canvas safari tent overlooking acacia savanna in the Serengeti',
  },
  {
    id: 'gal-lamu',
    title: 'Swahili Old Town & Fort Jesus',
    location: 'Lamu & Mombasa Coast',
    image: '/src/assets/images/pkg_lamu_coast_1795268163545.jpg',
    alt: 'Carved Swahili coral-stone veranda overlooking dhow boats in Lamu channel',
  },
  {
    id: 'gal-founder',
    title: 'Hosted From Mombasa to the Mara',
    location: 'Cradle and Trails Field Team',
    image: '/assets/aistudio/IMG-20261113-WA0001_d8c0e699.jpg',
    alt: 'Cradle and Trails Tours safari operations and field host in Mombasa, Kenya',
  },
];

export const TRUST_CREDENTIALS = [
  '4.9/5 Rated · 500+ Happy Travelers',
  'Expert Local Guides',
  '30% Deposit via M-Pesa · Card · PayPal',
  'Licensed & Insured · Mombasa, Kenya',
];

export const TESTIMONIALS = [
  {
    quote:
      'Maasai Mara was amazing. Cradle and Trails Tours took care of everything from pickup to our final game drive!',
    name: 'Sarah M.',
    location: 'USA',
    trip: 'Kenya & Tanzania Combo',
  },
  {
    quote:
      'Diani was a perfect honeymoon. Best guides, fair transparent pricing, and effortless transfers from bush to beach.',
    name: 'James R.',
    location: 'UK',
    trip: 'Bush & Beach Combo',
  },
  {
    quote:
      'Our family Christmas trip was wonderful—child-friendly lodges, warm hosts, and punctual ground transport.',
    name: 'Amina K.',
    location: 'Kenya',
    trip: 'Christmas Package',
  },
  {
    quote:
      'Serengeti migration was life-changing. Seeing river crossings with a veteran local tracker was worth every shilling.',
    name: 'Daniel W.',
    location: 'Germany',
    trip: 'Serengeti, Tanzania',
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'How do I book and secure my safari dates?',
    answer:
      'Pick a package and pay a 30% deposit via M-Pesa, Card, or PayPal to lock in your departure date and lodge rooms. The remaining balance is due 7 days before travel.',
  },
  {
    question: 'What is included in the package rates?',
    answer:
      'Quoted rates include safari transport, experienced driver-guide, national park entry fees, accommodation, and meals as listed. International flights and visas are not included unless stated.',
  },
  {
    question: 'What is your cancellation and rescheduling policy?',
    answer:
      '30+ days before travel: full refund minus a 10% administrative fee. 14–29 days prior: 50% refund. Less than 14 days: non-refundable, though your travel date can be changed once free of charge.',
  },
  {
    question: 'Are your safaris safe for solo travelers and families?',
    answer:
      'Yes. All routes operate with licensed local guides, insured safari vehicles, vetted partner lodges, and 24/7 direct WhatsApp support from Cradle and Trails Tours.',
  },
  {
    question: 'Do I need a visa for Kenya or Tanzania?',
    answer:
      'Most nationalities require an electronic travel authorization (eTA) for Kenya and an e-visa or visa on arrival for Tanzania. We guide you step-by-step on border documentation when booking.',
  },
];

export const ESSENTIAL_REQUIREMENTS: EssentialRequirementItem[] = [
  {
    id: 'req-passport-eta',
    category: 'documents',
    scope: 'kenya',
    mandatory: true,
    timingLabel: 'Apply 72+ hrs before flight',
    title: '6-Month Valid Passport & Kenya eTA',
    summary:
      'Passport must remain valid for at least 6 months beyond travel with 2+ blank pages. International visitors must obtain an approved Kenya Electronic Travel Authorization (etakenya.go.ke) prior to boarding.',
  },
  {
    id: 'req-tanzania-visa',
    category: 'documents',
    scope: 'cross-border',
    mandatory: true,
    timingLabel: 'Apply 10+ days before Serengeti',
    title: 'Tanzania e-Visa & Border Permits',
    summary:
      'Required for Serengeti and Kenya + Tanzania Combo itineraries via visa.immigration.go.tz or eligible border points (Isebania / Namanga / JRO). Keep printed hotel & tour confirmation handy.',
  },
  {
    id: 'req-yellow-fever',
    category: 'health',
    scope: 'cross-border',
    mandatory: true,
    timingLabel: '10+ days before border crossing',
    title: 'Yellow Fever Vaccination Certificate',
    summary:
      'Mandatory when arriving from or transiting over 12 hours through a Yellow Fever endemic country, and strictly checked when crossing overland between Maasai Mara and Serengeti.',
  },
  {
    id: 'req-travel-insurance',
    category: 'health',
    scope: 'all',
    mandatory: true,
    timingLabel: 'Arrange upon 30% deposit',
    title: 'Comprehensive Medical & Evacuation Insurance',
    summary:
      'Valid international travel insurance covering emergency medical treatment, trip delays, and remote park air evacuation (such as AMREF Flying Doctors coverage) for bush and coast sectors.',
  },
  {
    id: 'req-luggage-plastic',
    category: 'park-luggage',
    scope: 'all',
    mandatory: true,
    timingLabel: '15 kg soft duffel · Plastic-free',
    title: '15 kg Soft-Sided Bag & Zero Single-Use Plastic',
    summary:
      'Light bush aircraft (Wilson to Mara, Serengeti, or Diani) strictly require soft-sided duffel bags (15 kg limit). Single-use plastic carrier bags are banned nationwide in both Kenya and Tanzania.',
  },
  {
    id: 'req-park-drones',
    category: 'park-luggage',
    scope: 'all',
    mandatory: true,
    timingLabel: 'Park & KCAA compliance',
    title: 'Park Regulations & Strict No-Drone Rule',
    summary:
      'Recreational drones are prohibited inside Kenyan and Tanzanian national parks without prior civil aviation clearance. Always stay inside safari vehicles unless guided at designated viewpoints.',
  },
  {
    id: 'req-currency-cards',
    category: 'packing',
    scope: 'all',
    mandatory: false,
    timingLabel: 'Clean USD notes (2013+)',
    title: 'Crisp USD Bills, M-Pesa & Backup Card',
    summary:
      'Carry undamaged USD bills printed 2013 or newer for Tanzania visas, park extras, and guide tips. Kenya accepts M-Pesa, KES, and Visa/Mastercard at most lodges and coastal resorts.',
  },
  {
    id: 'req-safari-beach-gear',
    category: 'packing',
    scope: 'all',
    mandatory: false,
    timingLabel: 'Bush layers & coastal wear',
    title: 'Neutral Bush Layers, Reef Gear & Type-G Adapter',
    summary:
      'Pack khaki/olive layers plus a warm fleece for 6:00 AM open-roof game drives, polarized sunglasses, reef-safe SPF 50+, swimwear/water shoes for Diani & Wasini, and a UK 3-pin (Type G) adapter.',
  },
];

