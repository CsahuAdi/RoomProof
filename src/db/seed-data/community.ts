import type { BoardPost, RatingBreakdown, ReportReason, ResidentReview } from "@/lib/types";

/**
 * Community board posts, full resident reviews and category ratings.
 * Read only through `src/lib/data/index.ts`.
 */

export const boardPosts: BoardPost[] = [
  {
    id: "p_irla_2bhk",
    kind: "room",
    authorId: "u_kunal",
    authorName: "Kunal",
    authorTag: "Senior · 4th yr",
    title: "1 bedroom opening in our 2BHK near Irla",
    body: "My flatmate is graduating in Jan. Direct owner, zero brokerage, cook already comes in the morning.",
    rent: 11500,
    area: "Vile Parle East",
    walkMinutes: 7,
    availableFrom: "2027-01-01",
    preferences: ["Boys", "Veg / Non-veg OK"],
    postedAt: "2026-12-11T08:00:00+05:30",
  },
  {
    id: "p_silver_oak",
    kind: "handover",
    authorId: "u_neha",
    authorName: "Neha",
    authorTag: "Senior · 4th yr",
    title: "Handing over single room at Silver Oak PG",
    body: "Moving to Pune for my internship. Quiet 3rd floor room, good breeze, owner keeps same ₹10k rent if you take over now.",
    rent: 10000,
    area: "Andheri West",
    walkMinutes: 10,
    availableFrom: "2026-12-20",
    preferences: ["Girls"],
    postedAt: "2026-12-10T18:30:00+05:30",
  },
  {
    id: "p_juhu_roommate",
    kind: "roommate",
    authorId: "u_ishaan",
    authorName: "Ishaan",
    authorTag: "2nd yr",
    title: "Looking for a roommate for a twin room in Juhu Scheme",
    body: "Owner wants two students from the same college. Quiet floor, Wi-Fi included, mess optional. I study late but keep it quiet.",
    rent: 9000,
    area: "Juhu Scheme",
    walkMinutes: 12,
    availableFrom: "2027-01-05",
    preferences: ["Boys", "Veg / Non-veg OK"],
    postedAt: "2026-12-09T20:15:00+05:30",
  },
  {
    id: "p_nehru_roommate",
    kind: "roommate",
    authorId: "u_tanvi",
    authorName: "Tanvi",
    authorTag: "1st yr",
    title: "Need a flatmate to split a 1BHK near Nehru Nagar",
    body: "Found a clean 1BHK with a balcony, ₹18k total. Looking for a girl from our college to share from January.",
    rent: 9000,
    area: "Nehru Nagar",
    walkMinutes: 14,
    availableFrom: "2027-01-01",
    preferences: ["Girls"],
    postedAt: "2026-12-08T11:00:00+05:30",
  },
];

/** The four headline category scores per listing; "Overall" comes from the listing's own rating. */
export const ratings: Record<string, RatingBreakdown> = {
  "shanti-niketan-pg": { cleanliness: 4.6, food: 4.2, safety: 4.8, value: 4.7, owner: 4.7 },
  "gulmohar-girls-hostel": { cleanliness: 4.8, food: 4.5, safety: 4.9, value: 4.4, owner: 4.6 },
  "sea-breeze-2bhk": { cleanliness: 4.2, food: 3.9, safety: 4.4, value: 4.5, owner: 4.3 },
  "irla-nest-hostel": { cleanliness: 4.0, food: 4.1, safety: 4.5, value: 4.3, owner: 4.1 },
  "juhu-scheme-residency": { cleanliness: 4.5, food: 4.2, safety: 4.6, value: 4.2, owner: 4.4 },
  "dadabhai-road-flat": { cleanliness: 4.4, food: 4.3, safety: 4.6, value: 4.6, owner: 4.5 },
  "nehru-nagar-pg": { cleanliness: 3.6, food: 3.7, safety: 4.0, value: 4.1, owner: 3.7 },
  "andheri-link-hostel": { cleanliness: 4.4, food: 4.3, safety: 4.7, value: 4.2, owner: 4.4 },
};

/** Full reviews for the Reviews screen, newest first. Listings without an entry fall back to their preview reviews. */
export const residentReviews: Record<string, ResidentReview[]> = {
  "shanti-niketan-pg": [
    {
      id: "rr_shanti_1",
      author: "Rohan Kulkarni",
      year: "3rd yr",
      status: { kind: "current" },
      stayed: "14 months",
      date: "2026-12-04",
      text: "Water supply never cuts out even in May, and the east-facing room gets good morning sun. Wi-Fi handles evening Zoom labs fine.",
      helpful: 18,
      photo: {
        src: "/images/listings/shanti-niketan.png",
        alt: "Tenant uploaded photo of the twin room",
      },
    },
    {
      id: "rr_shanti_2",
      author: "Siddharth Menon",
      year: "4th yr",
      status: { kind: "former", leftIn: 2026 },
      stayed: "2 years",
      date: "2026-11-19",
      text: "Got my full ₹20,000 deposit back via UPI within 3 days of moving out. Mess dal-chawal is simple and hygienic.",
      helpful: 24,
    },
  ],
};

/** Stay length, date and helpful votes for the preview reviews of the other listings. */
export const previewReviewMeta: Record<string, Pick<ResidentReview, "stayed" | "date" | "helpful">> = {
  r_gul_1: { stayed: "8 months", date: "2026-12-02", helpful: 15 },
  r_gul_2: { stayed: "3 years", date: "2026-10-28", helpful: 31 },
  r_sea_1: { stayed: "11 months", date: "2026-11-25", helpful: 7 },
  r_irla_1: { stayed: "5 months", date: "2026-12-01", helpful: 4 },
  r_juhu_1: { stayed: "10 months", date: "2026-11-30", helpful: 12 },
  r_dada_1: { stayed: "1 year", date: "2026-11-14", helpful: 6 },
  r_nehru_1: { stayed: "1 year", date: "2026-09-30", helpful: 9 },
  r_andheri_1: { stayed: "2 years", date: "2026-12-05", helpful: 21 },
};

/** A demo conversation on Kunal's post: Aarav asked, Kunal's reply is still unread. */
export const seedMessages: {
  id: string;
  senderId: string;
  recipientId: string;
  postId: string;
  body: string;
  createdAt: string;
  read: boolean;
}[] = [
  {
    id: "msg_seed_1",
    senderId: "u_aarav",
    recipientId: "u_kunal",
    postId: "p_irla_2bhk",
    body: "Hi Kunal, is the room still available? I'm Aarav, 3rd yr Computer Engg. Could I see it this week?",
    createdAt: "2026-12-11T08:40:00+05:30",
    read: true,
  },
  {
    id: "msg_seed_2",
    senderId: "u_kunal",
    recipientId: "u_aarav",
    postId: "p_irla_2bhk",
    body: "Hey Aarav, yes it is! Thursday after 5 works. The owner lives downstairs, so you can meet him too.",
    createdAt: "2026-12-11T09:25:00+05:30",
    read: false,
  },
];

/** An open report for the verification team's queue. */
export const seedReports: { id: string; userId: string; listingId: string; reason: ReportReason; note: string; createdAt: string }[] = [
  {
    id: "rep_seed_1",
    userId: "u_ishaan",
    listingId: "l_nehru",
    reason: "not-vacant",
    note: "Went on Sunday, the warden said all beds are taken until March.",
    createdAt: "2026-12-10T18:30:00+05:30",
  },
];
