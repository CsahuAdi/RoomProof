import Link from "next/link";
import { ContextHeader, roundIconButton } from "@/components/shell/context-header";
import { Icon } from "@/components/ui/icon";

const block = "rounded-md bg-line/70";

/** Shown for the moment a listing streams in: same frame as the page (photo, title, cost card). */
export function ListingSkeleton() {
  return (
    <div role="status" aria-label="Loading listing" className="animate-pulse">
      <ContextHeader
        start={
          <Link href="/" aria-label="Back to Discover" className={roundIconButton}>
            <Icon src="/icons/m/back.svg" size={20} />
          </Link>
        }
        end={<span aria-hidden className="size-11 shrink-0" />}
      >
        <span className="h-5 w-40 rounded-sm bg-line/70" />
      </ContextHeader>

      {/* Mobile */}
      <div className="flex flex-col gap-3 px-4 pt-4 lg:hidden">
        <div className={`h-[220px] ${block}`} />
        <div className="h-6 w-40 rounded-full bg-line/70" />
        <div className="h-8 w-3/4 rounded-sm bg-line/70" />
        <div className="h-4 w-2/3 rounded-sm bg-line/70" />
        <div className="mt-3 h-48 rounded-md border border-line bg-surface" />
      </div>

      {/* Desktop */}
      <div className="mx-auto hidden max-w-[1280px] flex-col gap-6 px-6 py-6 lg:flex xl:px-8">
        <div className="grid grid-cols-12 gap-3">
          <div className={`col-span-7 h-[280px] xl:h-[360px] ${block}`} />
          <div className="col-span-5 flex flex-col gap-[14px]">
            <div className={`flex-1 ${block}`} />
            <div className={`flex-1 ${block}`} />
          </div>
        </div>
        <div className="grid grid-cols-12 gap-6 xl:gap-8">
          <div className="col-span-7 flex flex-col gap-3 xl:col-span-8">
            <div className="h-6 w-64 rounded-full bg-line/70" />
            <div className="h-10 w-2/3 rounded-sm bg-line/70" />
            <div className="h-4 w-1/2 rounded-sm bg-line/70" />
            <div className="mt-3 h-40 rounded-md border border-line bg-surface" />
          </div>
          <div className="col-span-5 h-80 rounded-md border border-line bg-surface xl:col-span-4" />
        </div>
      </div>
    </div>
  );
}
