"use client";

import { useRouter } from "next/navigation";
import { Button, LinkButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { addToCompare, useSaved } from "@/lib/store";

type Props = { id: string; name: string; slug: string };

function useListingActions({ id }: Props) {
  const router = useRouter();
  const saved = useSaved();
  return {
    isSaved: saved.has(id),
    toggleSave: () => saved.toggle(id),
    compare: () => {
      addToCompare(id);
      router.push("/compare");
    },
  };
}

/** Mobile "Sticky action bar" (Figma 9:628): save, compare, plan a visit. */
export function MobileActionBar(props: Props) {
  const { isSaved, toggleSave, compare } = useListingActions(props);
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-surface px-4 pt-[13px] pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={isSaved ? `Remove ${props.name} from saved` : `Save ${props.name}`}
        onClick={toggleSave}
        className="flex size-12 shrink-0 items-center justify-center rounded-md border border-line bg-surface active:opacity-80"
      >
        <Icon src={isSaved ? "/icons/m/heart-saved.svg" : "/icons/m/heart-lg.svg"} size={22} />
      </button>
      <Button variant="secondary" className="px-[17px]!" onClick={compare}>
        Compare
      </Button>
      <LinkButton href={`/visits/${props.slug}`} className="flex-1 px-4!">
        Plan a visit
      </LinkButton>
    </div>
  );
}

/** Save and Compare under the desktop cost card. */
export function DesktopListingActions({ className, ...props }: Props & { className?: string }) {
  const { isSaved, toggleSave, compare } = useListingActions(props);
  return (
    <div className={cn("grid grid-cols-2 gap-2", className)}>
      <Button variant="secondary" aria-pressed={isSaved} onClick={toggleSave}>
        {isSaved ? "Saved" : "Save"}
      </Button>
      <Button variant="secondary" onClick={compare}>
        Compare
      </Button>
    </div>
  );
}
