import type { Metadata } from "next";
import { AuthMain } from "@/components/auth/auth-split";
import { Onboarding } from "@/components/auth/onboarding";
import { getExampleListing } from "@/lib/data";

export const metadata: Metadata = { title: "Welcome" };

/** Phones get the onboarding slides; desktop goes straight to the split sign-in screen. */
export default async function WelcomePage() {
  const { asOf, ...item } = await getExampleListing();
  return (
    <>
      <Onboarding example={item} asOf={asOf} className="lg:hidden" />
      <AuthMain className="hidden! lg:grid!" />
    </>
  );
}
