import { cn } from "@/lib/cn";
import { SignInFlow } from "./sign-in-flow";
import { ValuePanel } from "./value-panel";

/**
 * Sign-in main area. Phones: just the sign-in flow (Figma 1:1131). From `lg`:
 * value panel (7 cols) beside the sign-in card (5 cols), Figma 77:1116.
 */
export function AuthMain({ className }: { className?: string }) {
  return (
    <main
      className={cn(
        "flex flex-1 flex-col px-4 pt-6 pb-[max(24px,env(safe-area-inset-bottom))]",
        "lg:mx-auto lg:grid lg:w-full lg:max-w-[1280px] lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-6 lg:py-8 xl:px-8",
        className,
      )}
    >
      <ValuePanel className="hidden! lg:col-span-7 lg:flex!" />
      <SignInFlow className="lg:col-span-5" />
    </main>
  );
}
