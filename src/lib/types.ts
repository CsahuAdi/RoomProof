export type AccommodationType = "PG" | "Hostel" | "Shared flat";
export type Gender = "Boys" | "Girls" | "Co-ed";
export type Sharing = "Single" | "Double" | "Triple";
/** "none" = no curfew; otherwise the gate-closing time in 24h "HH:MM". */
export type Curfew = "none" | "22:30" | "23:00" | "23:30";

export interface Campus {
  id: string;
  name: string;
  /** Short locality label shown in headers, e.g. "Vile Parle West". */
  locality: string;
}

export interface Listing {
  id: string;
  slug: string;
  name: string;
  type: AccommodationType;
  gender: Gender;
  sharing: Sharing[];
  locality: string;
  walkMinutes: number;
  /** Compass bearing from campus in degrees (0 = north, clockwise). Drives map pin placement. */
  bearing: number;
  /** Headline rent per bed / month in INR. */
  rent: number;
  /** Rent + food + utilities + maintenance, per month in INR. */
  trueMonthly: number;
  /** ISO date (YYYY-MM-DD) of the last on-site verification. */
  verifiedOn: string;
  vacancy: { count: number; unit: "bed" | "room" };
  /** ISO datetime when vacancy was last confirmed. */
  vacancyConfirmedAt: string;
  photo: { src: string; alt: string };
  foodIncluded: boolean;
  optionalMess: boolean;
  wifiIncluded: boolean;
  curfew: Curfew;
  noBrokerage: boolean;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  /** Photo URL; initials are shown without one. */
  avatar?: string;
  campusId: string;
  /** "3rd yr" */
  year: string;
  /** "Computer Engg" */
  course: string;
  /** Verified college address. */
  email: string;
  /** "team": the RoomProof verification team. */
  role: "student" | "team";
}

/** A line in the monthly cost breakdown. `amount: null` means it is included in rent. */
export interface CostItem {
  label: string;
  /** Extra detail shown on mobile, e.g. "2 meals" → "Food / mess (2 meals)". */
  detail?: string;
  amount: number | null;
}

export interface GalleryPhoto {
  /** Missing until a tenant uploads it; the slot then shows its caption. */
  src?: string;
  alt: string;
}

export type HighlightIcon = "ventilation" | "water" | "street-light";

export interface Review {
  id: string;
  author: string;
  /** "3rd yr" */
  year: string;
  status: { kind: "current" } | { kind: "former"; leftIn: number };
  text: string;
}

/** Everything the listing page and Compare need beyond the Discover card. */
export interface ListingDetail {
  slug: string;
  /** Short name for tight table headers, e.g. "Shanti PG". */
  shortName: string;
  address: string;
  gallery: GalleryPhoto[];
  /** Extra monthly costs on top of rent. Rent + these must equal `Listing.trueMonthly`. */
  monthlyExtras: CostItem[];
  upfront: { deposit: number; brokerage: number; agreementFee: number };
  travel: { walkMeters: number; via: string; station: string; stationMinutes: number; bus: string };
  rules: { curfewNote?: string; visitors: string; visitorsShort: string; guests: string; cooking: string };
  building: { water: string; monsoon: string; monsoonLong: string; security: string };
  highlights: { icon: HighlightIcon; text: string }[];
  /** "2 sharing" */
  roommates: string;
  rating: number;
  safetyRating: number;
  reviewCount: number;
  reviews: Review[];
}

export interface ListingWithDetail {
  listing: Listing;
  detail: ListingDetail;
}

/** Where a saved place stands. "visit-planned" / "visited" come from the visit itself. */
export type PipelineStage = "contacted" | "visit-planned" | "visited" | "rejected";

/** Stages the student sets by hand; the others follow from their visit. */
export type ManualStage = "contacted" | "rejected";

export type ChecklistItemId =
  | "matches-photos"
  | "ventilation"
  | "damp"
  | "washroom"
  | "ask-tenant"
  | "night-lighting"
  | "cost-in-writing";

export interface Visit {
  listingId: string;
  /** Local (IST) date, YYYY-MM-DD. */
  date: string;
  /** Local (IST) time, 24h HH:MM. */
  time: string;
  withFriend: boolean;
  /** Who is coming along, when known ("Rohan"). */
  friendName?: string;
  checked: ChecklistItemId[];
  /** Small JPEG data URLs taken on site, kept with the visit. */
  photos: string[];
  /** Photos stored elsewhere (seeded history) that only count towards the total. */
  photoCountExtra?: number;
}

/** The signed-in student's own shortlist state: what the server knows before this device changes it. */
export interface UserPipeline {
  savedIds: string[];
  stages: Record<string, ManualStage>;
  notes: Record<string, string>;
  visits: Visit[];
}

/** Everything the device mirrors for the signed-in student. */
export interface ViewerState {
  userId: string;
  /** Server time (ms) the state was read; device changes confirmed after it win over it. */
  asOf: number;
  pipeline: UserPipeline;
  /** Reviews this student marked helpful. */
  helpfulIds: string[];
  preferences: { vacancyAlerts: boolean };
  /** Unread messages about board posts. */
  unreadMessages: number;
}

/* ------------------------------------------------------------------ */
/* Community board, reviews, reports                                    */
/* ------------------------------------------------------------------ */

/** What a board post offers: a room, a roommate search, or a senior handing over their room. */
export type BoardPostKind = "room" | "roommate" | "handover";

export type BoardPreference = "Boys" | "Girls" | "Veg / Non-veg OK";

export interface BoardPost {
  id: string;
  kind: BoardPostKind;
  authorId: string;
  /** First name only: shown in the message sheet. */
  authorName: string;
  /** "Senior · 4th yr" */
  authorTag: string;
  title: string;
  body: string;
  /** Monthly rent in INR. */
  rent: number;
  area: string;
  walkMinutes?: number;
  /** ISO date (YYYY-MM-DD) the room frees up. */
  availableFrom?: string;
  preferences: BoardPreference[];
  /** ISO datetime the post went up. */
  postedAt: string;
  /** Small JPEG data URLs attached when posting from this device. */
  photos?: string[];
}

/** A full resident review as shown on the Reviews screen. */
export interface ResidentReview {
  id: string;
  /** "Rohan Kulkarni" */
  author: string;
  year: string;
  status: Review["status"];
  /** "14 months", "2 years" */
  stayed: string;
  /** ISO date the review was written. */
  date: string;
  text: string;
  helpful: number;
  photo?: { src: string; alt: string };
}

export interface RatingBreakdown {
  cleanliness: number;
  food: number;
  safety: number;
  value: number;
  owner: number;
}

export interface ListingReviews {
  ratings: RatingBreakdown;
  reviews: ResidentReview[];
}

export type ReportReason = "photos-mismatch" | "price-changed" | "advance-payment" | "not-vacant" | "safety";
