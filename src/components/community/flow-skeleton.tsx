import { FlowLayout } from "./flow-layout";

/** A flow screen's frame with placeholder cards, while its listing streams in. */
export function FlowSkeleton({ title }: { title: string }) {
  return (
    <FlowLayout title={title} backHref="/" backLabel="Back to Discover">
      <div role="status" aria-label={`Loading ${title.toLowerCase()}`} className="flex animate-pulse flex-col gap-4">
        <div className="h-40 rounded-md border border-line bg-surface" />
        <div className="h-32 rounded-md border border-line bg-surface" />
      </div>
    </FlowLayout>
  );
}
