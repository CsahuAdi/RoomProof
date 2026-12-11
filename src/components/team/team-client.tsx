"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { fieldClasses } from "@/components/ui/text-field";
import { pluralize } from "@/lib/format";
import { MAX_VACANCY } from "@/lib/listing";
import { recheckListing, resolveReportAction } from "@/lib/team-actions";

/** "Mark fixed" / "Dismiss" on an open report. */
export function ReportActions({ reportId, listingName }: { reportId: string; listingName: string }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const resolve = (resolution: "fixed" | "dismissed") =>
    startTransition(async () => {
      setError(undefined);
      const result = await resolveReportAction(reportId, resolution);
      if (!result.ok) setError(result.error);
      router.refresh();
    });

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <div className="flex gap-2">
        <Button size="md" variant="secondary" disabled={pending} onClick={() => resolve("dismissed")} aria-label={`Dismiss report on ${listingName}`}>
          Dismiss
        </Button>
        <Button size="md" disabled={pending} onClick={() => resolve("fixed")} aria-label={`Mark report on ${listingName} fixed`}>
          Mark fixed
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-label text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Inline re-check: beds or rooms free now, and whether the team visited today. */
export function ListingCheck({
  listingId,
  listingName,
  count,
  unit,
}: {
  listingId: string;
  listingName: string;
  count: number;
  unit: "bed" | "room";
}) {
  const router = useRouter();
  const inputId = useId();
  const [value, setValue] = useState(String(count));
  const [verifiedToday, setVerifiedToday] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string }>();
  const [pending, startTransition] = useTransition();

  return (
    <form
      noValidate
      aria-label={`Re-check ${listingName}`}
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const vacancyCount = Number(value);
        if (value.trim() === "" || !Number.isInteger(vacancyCount) || vacancyCount < 0 || vacancyCount > MAX_VACANCY) {
          setStatus({ tone: "error", text: `Enter a whole number from 0 to ${MAX_VACANCY}.` });
          return;
        }
        startTransition(async () => {
          const result = await recheckListing({ listingId, vacancyCount, verifiedToday });
          if (!result.ok) {
            setStatus({ tone: "error", text: result.error });
            return;
          }
          setVerifiedToday(false);
          setStatus({
            tone: "ok",
            text: result.alerted > 0 ? `Saved. ${pluralize(result.alerted, "student")} with alerts on ${result.alerted === 1 ? "was" : "were"} emailed.` : "Saved.",
          });
          router.refresh();
        });
      }}
    >
      <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
        <label htmlFor={inputId} className="flex flex-col gap-1 text-label text-muted">
          {unit === "room" ? "Rooms free" : "Beds free"}
          <input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={0}
            max={MAX_VACANCY}
            step={1}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setStatus(undefined);
            }}
            aria-invalid={status?.tone === "error"}
            className={fieldClasses(status?.tone === "error", "h-10 w-24")}
          />
        </label>
        <Checkbox checked={verifiedToday} onChange={setVerifiedToday} label="Verified on site today" />
        <Button type="submit" size="md" disabled={pending} className="ml-auto">
          {pending ? "Saving…" : "Save check"}
        </Button>
      </div>
      {status && (
        <p role={status.tone === "error" ? "alert" : "status"} className={status.tone === "error" ? "text-label text-danger" : "text-label text-success"}>
          {status.text}
        </p>
      )}
    </form>
  );
}
