import type { GalleryPhoto, ListingDetail } from "@/lib/types";

/**
 * Detail records for the listing page and Compare, keyed by listing slug.
 * Invariants (checked in dev by `getListingDetail`):
 * - rent + sum(monthlyExtras) === Listing.trueMonthly
 * - upfront.brokerage === 0 exactly when Listing.noBrokerage
 */

const pending = (alt: string): GalleryPhoto => ({ alt });

export const listingDetails: Record<string, ListingDetail> = {
  "shanti-niketan-pg": {
    slug: "shanti-niketan-pg",
    shortName: "Shanti PG",
    address: "Irla Lane, Vile Parle East",
    gallery: [
      {
        src: "/images/listings/shanti-niketan.png",
        alt: "Twin-sharing room at Shanti Niketan PG showing two wooden beds and study desk",
      },
      pending("Study desk and storage"),
      pending("Common lounge and balcony"),
      pending("Bathroom"),
    ],
    monthlyExtras: [
      { label: "Food / mess", detail: "2 meals", amount: 1500 },
      { label: "Electricity (est.)", amount: 500 },
      { label: "Wi-Fi", detail: "100 Mbps", amount: 300 },
      { label: "Maintenance", amount: null },
    ],
    upfront: { deposit: 20000, brokerage: 0, agreementFee: 1500 },
    travel: { walkMeters: 650, via: "Irla Rd", station: "Vile Parle", stationMinutes: 6, bus: "BEST Bus 203" },
    rules: {
      curfewNote: "late pass OK",
      visitors: "Daytime in lounge",
      visitorsShort: "Daytime lounge",
      guests: "Parents with notice",
      cooking: "Kettle & induction",
    },
    building: { water: "24x7 BMC + RO", monsoon: "No leakage", monsoonLong: "No monsoon leakage", security: "24/7 watchman" },
    highlights: [
      { icon: "ventilation", text: "Cross-ventilated east window; no dampness in monsoon" },
      { icon: "water", text: "24x7 BMC + borewell water; RO purifier on each floor" },
      { icon: "street-light", text: "Well-lit main lane with 24/7 watchman at gate" },
    ],
    roommates: "2 sharing",
    rating: 4.6,
    safetyRating: 4.8,
    reviewCount: 14,
    reviews: [
      {
        id: "r_shanti_1",
        author: "Rohan K.",
        year: "3rd yr",
        status: { kind: "current" },
        text: "Owner doesn't hike rent mid-year. Electricity splits fairly by sub-meter, and the lane stays lively till 11 PM.",
      },
      {
        id: "r_shanti_2",
        author: "Siddharth M.",
        year: "4th yr",
        status: { kind: "former", leftIn: 2026 },
        text: "Got my full ₹20k deposit back within 3 days of handing over keys. No weird deductions.",
      },
    ],
  },

  "gulmohar-girls-hostel": {
    slug: "gulmohar-girls-hostel",
    shortName: "Gulmohar",
    address: "Gulmohar Road, Andheri West",
    gallery: [
      { src: "/images/listings/gulmohar.png", alt: "Bright hostel room with a single bed, wardrobe and a desk under barred windows" },
      pending("Dining hall"),
      pending("Reading room"),
    ],
    monthlyExtras: [
      { label: "Food / mess", detail: "3 meals", amount: 1500 },
      { label: "Electricity (est.)", amount: 450 },
      { label: "Wi-Fi", detail: "50 Mbps", amount: 250 },
      { label: "Housekeeping", amount: null },
    ],
    upfront: { deposit: 30000, brokerage: 6000, agreementFee: 1500 },
    travel: { walkMeters: 900, via: "Gulmohar Rd", station: "Andheri", stationMinutes: 9, bus: "BEST Bus 254" },
    rules: {
      curfewNote: "biometric gate",
      visitors: "Ground-floor lobby only",
      visitorsShort: "Lobby only",
      guests: "No overnight guests",
      cooking: "Not allowed",
    },
    building: { water: "24x7 BMC", monsoon: "Minor seepage", monsoonLong: "Minor monsoon seepage", security: "CCTV + lady warden" },
    highlights: [
      { icon: "street-light", text: "Lady warden on site; CCTV on every floor" },
      { icon: "water", text: "Geysers in every bathroom; RO water in the dining hall" },
      { icon: "ventilation", text: "Some seepage on the top floor in heavy rain" },
    ],
    roommates: "2 sharing",
    rating: 4.7,
    safetyRating: 4.9,
    reviewCount: 22,
    reviews: [
      {
        id: "r_gul_1",
        author: "Ananya S.",
        year: "2nd yr",
        status: { kind: "current" },
        text: "Feels very safe and the warden is fair. Food is decent, Sunday biryani is the highlight.",
      },
      {
        id: "r_gul_2",
        author: "Meera P.",
        year: "4th yr",
        status: { kind: "former", leftIn: 2026 },
        text: "Watch the brokerage: the broker charged a full month on top of the deposit.",
      },
    ],
  },

  "sea-breeze-2bhk": {
    slug: "sea-breeze-2bhk",
    shortName: "Sea Breeze",
    address: "Linking Road, Santacruz West",
    gallery: [
      {
        src: "/images/listings/sea-breeze.png",
        alt: "Shared flat living room with a sofa, coffee table and a large window with trees outside",
      },
      pending("Bedroom"),
      pending("Kitchen"),
    ],
    monthlyExtras: [
      { label: "Electricity (est.)", amount: 800 },
      { label: "Wi-Fi", detail: "200 Mbps", amount: 300 },
      { label: "Cooking gas", amount: 400 },
      { label: "Society maintenance", amount: 200 },
    ],
    upfront: { deposit: 20000, brokerage: 0, agreementFee: 2000 },
    travel: { walkMeters: 1100, via: "SV Rd", station: "Santacruz", stationMinutes: 7, bus: "BEST Bus 202" },
    rules: {
      visitors: "Anytime",
      visitorsShort: "Anytime",
      guests: "Overnight with flatmates' OK",
      cooking: "Full kitchen",
    },
    building: { water: "Society tank + RO", monsoon: "No leakage", monsoonLong: "No monsoon leakage", security: "Society guard" },
    highlights: [
      { icon: "ventilation", text: "Corner flat with sea breeze; dries clothes fast" },
      { icon: "water", text: "Society tank, two fills a day; RO in kitchen" },
      { icon: "street-light", text: "Busy main road, well lit till late" },
    ],
    roommates: "2 sharing",
    rating: 4.3,
    safetyRating: 4.4,
    reviewCount: 9,
    reviews: [
      {
        id: "r_sea_1",
        author: "Kabir D.",
        year: "3rd yr",
        status: { kind: "current" },
        text: "Freedom of a flat at PG prices. You do have to sort out cooking and cleaning yourselves.",
      },
    ],
  },

  "irla-nest-hostel": {
    slug: "irla-nest-hostel",
    shortName: "Irla Nest",
    address: "Irla Society Road, Irla",
    gallery: [
      { src: "/images/listings/shanti-niketan.png", alt: "Shared hostel room with beds and a study desk by the window" },
      pending("Mess hall"),
      pending("Terrace"),
    ],
    monthlyExtras: [
      { label: "Food / mess", detail: "2 meals", amount: 1400 },
      { label: "Electricity (est.)", amount: 300 },
      { label: "Wi-Fi", amount: 200 },
    ],
    upfront: { deposit: 15000, brokerage: 0, agreementFee: 1000 },
    travel: { walkMeters: 320, via: "Irla Society Rd", station: "Vile Parle", stationMinutes: 8, bus: "BEST Bus 203" },
    rules: { visitors: "Common room till 8 PM", visitorsShort: "Till 8 PM", guests: "Not allowed", cooking: "Not allowed" },
    building: { water: "24x7 BMC", monsoon: "No leakage", monsoonLong: "No monsoon leakage", security: "Night guard" },
    highlights: [
      { icon: "street-light", text: "Closest to the college gate; lane busy till late" },
      { icon: "water", text: "Overhead tank with BMC supply; filter on each floor" },
    ],
    roommates: "3 sharing",
    rating: 4.2,
    safetyRating: 4.5,
    reviewCount: 11,
    reviews: [
      {
        id: "r_irla_1",
        author: "Dev R.",
        year: "1st yr",
        status: { kind: "current" },
        text: "Four minutes to class is unbeatable. Rooms are tight with three people.",
      },
    ],
  },

  "juhu-scheme-residency": {
    slug: "juhu-scheme-residency",
    shortName: "Juhu Residency",
    address: "N.S. Road 4, Juhu Scheme",
    gallery: [
      { src: "/images/listings/gulmohar.png", alt: "Bright room with a single bed, wardrobe and a desk" },
      pending("Lounge"),
      pending("Laundry area"),
    ],
    monthlyExtras: [
      { label: "Food / mess", detail: "3 meals", amount: 1500 },
      { label: "Electricity (est.)", amount: 400 },
      { label: "Wi-Fi", amount: 200 },
      { label: "Laundry", amount: null },
    ],
    upfront: { deposit: 25000, brokerage: 8000, agreementFee: 1500 },
    travel: { walkMeters: 500, via: "N.S. Rd 4", station: "Vile Parle", stationMinutes: 10, bus: "BEST Bus 231" },
    rules: {
      curfewNote: "sign-in after 10",
      visitors: "Lounge till 9 PM",
      visitorsShort: "Till 9 PM",
      guests: "Parents with notice",
      cooking: "Pantry microwave",
    },
    building: { water: "24x7 BMC + RO", monsoon: "No leakage", monsoonLong: "No monsoon leakage", security: "CCTV + guard" },
    highlights: [
      { icon: "ventilation", text: "Air-conditioned rooms; separate floors for men and women" },
      { icon: "street-light", text: "Quiet residential lane near Juhu beach" },
    ],
    roommates: "1–2 sharing",
    rating: 4.4,
    safetyRating: 4.6,
    reviewCount: 17,
    reviews: [
      {
        id: "r_juhu_1",
        author: "Riya T.",
        year: "2nd yr",
        status: { kind: "current" },
        text: "Clean and calm. Pricier, and the broker fee stung, but the AC is worth it in May.",
      },
    ],
  },

  "dadabhai-road-flat": {
    slug: "dadabhai-road-flat",
    shortName: "Dadabhai Flat",
    address: "Dadabhai Road, Vile Parle West",
    gallery: [
      { src: "/images/listings/sea-breeze.png", alt: "Shared flat living room with a sofa and a large window" },
      pending("Bedroom"),
      pending("Kitchen"),
    ],
    monthlyExtras: [
      { label: "Electricity (est.)", amount: 700 },
      { label: "Wi-Fi", amount: 300 },
      { label: "Cooking gas", amount: 400 },
      { label: "Society maintenance", amount: 500 },
    ],
    upfront: { deposit: 18000, brokerage: 0, agreementFee: 1500 },
    travel: { walkMeters: 720, via: "Dadabhai Rd", station: "Vile Parle", stationMinutes: 5, bus: "BEST Bus 256" },
    rules: { visitors: "Anytime", visitorsShort: "Anytime", guests: "Women only, overnight OK", cooking: "Full kitchen" },
    building: { water: "Society tank", monsoon: "No leakage", monsoonLong: "No monsoon leakage", security: "Society guard" },
    highlights: [
      { icon: "water", text: "Society tank; water timings 6–9 AM and 6–9 PM" },
      { icon: "street-light", text: "Main road with shops open till 11 PM" },
    ],
    roommates: "2 sharing",
    rating: 4.5,
    safetyRating: 4.6,
    reviewCount: 6,
    reviews: [
      {
        id: "r_dada_1",
        author: "Sana K.",
        year: "3rd yr",
        status: { kind: "current" },
        text: "Owner lives in the building and fixes things quickly. Water timings take getting used to.",
      },
    ],
  },

  "nehru-nagar-pg": {
    slug: "nehru-nagar-pg",
    shortName: "Nehru Nagar",
    address: "Nehru Nagar, Vile Parle East",
    gallery: [
      { src: "/images/listings/shanti-niketan.png", alt: "Shared PG room with beds and a study desk" },
      pending("Dining area"),
      pending("Bathroom"),
    ],
    monthlyExtras: [
      { label: "Food / mess", detail: "2 meals", amount: 1400 },
      { label: "Electricity (est.)", amount: 500 },
    ],
    upfront: { deposit: 10000, brokerage: 4000, agreementFee: 1000 },
    travel: { walkMeters: 1350, via: "Nehru Rd", station: "Vile Parle", stationMinutes: 4, bus: "BEST Bus 313" },
    rules: { visitors: "Not allowed", visitorsShort: "Not allowed", guests: "Parents only", cooking: "Not allowed" },
    building: { water: "BMC, 2 hrs a day", monsoon: "Seepage reported", monsoonLong: "Monsoon seepage reported", security: "None" },
    highlights: [
      { icon: "water", text: "Water supply limited to mornings; buckets provided" },
      { icon: "ventilation", text: "Seepage reported in two rooms last monsoon" },
    ],
    roommates: "3 sharing",
    rating: 3.8,
    safetyRating: 4.0,
    reviewCount: 8,
    reviews: [
      {
        id: "r_nehru_1",
        author: "Pooja N.",
        year: "2nd yr",
        status: { kind: "former", leftIn: 2026 },
        text: "Cheap and close to the station, but water was a daily struggle.",
      },
    ],
  },

  "andheri-link-hostel": {
    slug: "andheri-link-hostel",
    shortName: "Andheri Link",
    address: "Link Road, Andheri West",
    gallery: [
      { src: "/images/listings/gulmohar.png", alt: "Single hostel room with a bed, wardrobe and desk" },
      pending("Gym"),
      pending("Co-working room"),
    ],
    monthlyExtras: [
      { label: "Food / mess", detail: "3 meals", amount: 1600 },
      { label: "Electricity (est.)", amount: 450 },
      { label: "Wi-Fi", detail: "150 Mbps", amount: 250 },
    ],
    upfront: { deposit: 27000, brokerage: 0, agreementFee: 2000 },
    travel: { walkMeters: 1600, via: "Link Rd", station: "Andheri", stationMinutes: 6, bus: "BEST Bus 249" },
    rules: {
      curfewNote: "app check-in",
      visitors: "Lounge till 10 PM",
      visitorsShort: "Till 10 PM",
      guests: "Paid guest room",
      cooking: "Shared pantry",
    },
    building: { water: "24x7 + RO", monsoon: "No leakage", monsoonLong: "No monsoon leakage", security: "Keycard + CCTV" },
    highlights: [
      { icon: "ventilation", text: "New building with lift, gym and co-working room" },
      { icon: "street-light", text: "On Link Road; busy and well lit all night" },
    ],
    roommates: "Single",
    rating: 4.4,
    safetyRating: 4.7,
    reviewCount: 25,
    reviews: [
      {
        id: "r_andheri_1",
        author: "Arjun V.",
        year: "4th yr",
        status: { kind: "current" },
        text: "Feels like a hotel. The walk is long, so most of us take the 249 bus.",
      },
    ],
  },
};
