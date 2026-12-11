import type { Metadata } from "next";
import Link from "next/link";
import { FlowCard, FlowLayout } from "@/components/community/flow-layout";
import { NoticeBanner } from "@/components/ui/badges";

export const metadata: Metadata = { title: "Help and safety tips" };

const TIPS = [
  {
    title: "Never pay before you visit",
    body: "No genuine owner needs a token amount, booking fee or deposit before you have seen the room. Advance-fee requests are the most common scam: report them on the listing.",
  },
  {
    title: "Check the room matches the photos",
    body: "Look for damp walls, working fans and lights, water pressure and a lock on the door. Our visit checklist walks you through it on the day.",
  },
  {
    title: "Get the true monthly cost in writing",
    body: "Ask for rent, food, electricity, Wi-Fi, maintenance, deposit and notice period on WhatsApp or paper before you agree. Compare it with the cost breakdown on RoomProof.",
  },
  {
    title: "Talk to a current resident",
    body: "Residents know whether the water cuts out in May or the deposit comes back. Use “Ask a current resident” on the reviews page.",
  },
  {
    title: "Meet board posters on campus first",
    body: "Everyone on the board is a verified student of your college. Still, meet in college before you visit a flat together.",
  },
  {
    title: "Visit with a friend, in daylight",
    body: "Tell someone where you are going and check how the lane looks after dark on a second visit.",
  },
] as const;

export default function Page() {
  return (
    <FlowLayout title="Help and safety tips" subtitle="How to spot fake listings and advance-fee scams" backHref="/profile" backLabel="Back to profile">
      <NoticeBanner>Never pay advance before visiting. Report any listing that asks you to.</NoticeBanner>
      <ol className="flex flex-col gap-4">
        {TIPS.map((tip, i) => (
          <li key={tip.title}>
            <FlowCard className="gap-1!">
              <h2 className="text-card">
                {i + 1}. {tip.title}
              </h2>
              <p className="text-body text-muted">{tip.body}</p>
            </FlowCard>
          </li>
        ))}
      </ol>
      <p className="text-body text-muted">
        Something wrong with a listing? Open it and tap the flag to report it, or{" "}
        <Link href="/visits" className="text-brand underline">
          plan your visits
        </Link>{" "}
        with the safety checklist.
      </p>
    </FlowLayout>
  );
}
