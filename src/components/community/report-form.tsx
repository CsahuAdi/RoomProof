"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { RadioList } from "@/components/ui/radio-list";
import { TextArea } from "@/components/ui/text-field";
import { REPORT_NOTE_MAX, REPORT_REASONS } from "@/lib/board";
import { submitListingReport } from "@/lib/community-actions";
import { flash } from "@/lib/flash";
import type { ReportReason } from "@/lib/types";
import { FlowCard, FlowFooter } from "./flow-layout";
import { PhotoPicker } from "./photo-picker";

/** Report an issue (Figma 1:1327). Sends to the verification team, then returns to the listing. */
export function ReportForm({ slug }: { slug: string }) {
  const router = useRouter();
  const headingId = useId();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-4 lg:gap-6"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!reason) {
          setError("Choose what went wrong.");
          document.getElementById(headingId)?.scrollIntoView({ block: "center", behavior: "smooth" });
          return;
        }
        startTransition(async () => {
          const result = await submitListingReport({ slug, reason, note, photoCount: photos.length });
          if (!result.ok) {
            setError(result.error);
            return;
          }
          flash("Report sent. The verification team will re-check this place within 48 hours.");
          router.push(`/listings/${slug}`);
        });
      }}
    >
      <FlowCard className="gap-2!">
        <h2 id={headingId} className="pb-1 text-card">
          What went wrong?
        </h2>
        <RadioList
          name="reason"
          options={REPORT_REASONS}
          value={reason}
          onChange={(id) => {
            setReason(id);
            setError(undefined);
          }}
          labelledBy={headingId}
          invalid={!!error && !reason}
        />
        {error && (
          <p role="alert" className="text-label text-danger">
            {error}
          </p>
        )}
      </FlowCard>
      <FlowCard>
        <TextArea
          label="Optional note for other students"
          placeholder="Share what you saw during your visit..."
          rows={3}
          value={note}
          maxLength={REPORT_NOTE_MAX}
          onChange={(e) => setNote(e.target.value)}
        />
        <PhotoPicker label="Attach photo (optional)" photos={photos} onChange={setPhotos} max={1} size="md" />
      </FlowCard>
      <FlowFooter>
        <Button type="submit" disabled={pending} className="w-full lg:w-auto">
          {pending ? "Sending…" : "Submit report"}
        </Button>
      </FlowFooter>
    </form>
  );
}
