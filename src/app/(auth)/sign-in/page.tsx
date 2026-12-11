import type { Metadata } from "next";
import Link from "next/link";
import { AuthMain } from "@/components/auth/auth-split";
import { roundIconButton } from "@/components/shell/context-header";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <>
      <header className="grid grid-cols-[44px_1fr_44px] items-center px-4 py-3 lg:hidden">
        <Link href="/welcome" aria-label="Back to welcome" className={roundIconButton}>
          <Icon src="/icons/m/back.svg" size={20} />
        </Link>
        <p className="text-center text-section text-brand">RoomProof</p>
      </header>
      <AuthMain />
    </>
  );
}
