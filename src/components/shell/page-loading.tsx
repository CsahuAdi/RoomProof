/** Placeholder while a signed-in page streams in: a title bar and a few card shapes. */
export function PageLoading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="mx-auto flex max-w-[1280px] animate-pulse flex-col gap-4 px-4 py-6 lg:px-6 xl:px-8">
      <div className="h-8 w-48 rounded-sm bg-line" />
      <div className="h-11 w-full rounded-md bg-line/60" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-36 rounded-md border border-line bg-surface" />
      ))}
    </div>
  );
}
