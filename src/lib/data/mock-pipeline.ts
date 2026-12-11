import type { UserPipeline } from "@/lib/types";

/**
 * Aarav's shortlist as the server would return it (Figma "Saved / Shortlist"
 * and "Visits"). The device starts from this and keeps its own edits locally
 * until there is a backend to sync them to.
 */
export const pipeline: UserPipeline = {
  savedIds: ["l_shanti", "l_gulmohar", "l_seabreeze"],
  stages: {
    l_gulmohar: "contacted",
    l_seabreeze: "rejected",
  },
  notes: {
    l_shanti: "Ask about inverter backup and night gate key",
    l_seabreeze: "Too far from station during monsoon",
  },
  visits: [
    {
      listingId: "l_shanti",
      date: "2026-12-12",
      time: "16:30",
      withFriend: true,
      friendName: "Rohan",
      checked: ["matches-photos", "ventilation"],
      photos: [],
    },
    {
      listingId: "l_gulmohar",
      date: "2026-12-10",
      time: "17:00",
      withFriend: false,
      checked: ["matches-photos", "ventilation", "damp", "washroom", "ask-tenant", "night-lighting", "cost-in-writing"],
      photos: [],
      photoCountExtra: 2,
    },
  ],
};
