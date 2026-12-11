import { LinkButton } from "@/components/ui/button";

/** Placeholder for screens scheduled in later milestones. */
export function ComingSoon({
  title,
  description,
  backHref = "/",
  backLabel = "Back to Discover",
}: {
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <main className="mx-auto flex min-h-[60dvh] max-w-xl flex-col items-start justify-center gap-3 px-4 py-12">
      <p className="text-label text-brand">Coming next</p>
      <h1 className="text-display">{title}</h1>
      <p className="text-body text-muted">{description}</p>
      <LinkButton href={backHref} variant="secondary" className="mt-3">
        {backLabel}
      </LinkButton>
    </main>
  );
}
