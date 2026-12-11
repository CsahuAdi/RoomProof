"use client";

import { useMemo } from "react";
import { useNotes, useSaved, useStages, useVisits } from "@/lib/store";
import type { ListingWithDetail, PipelineStage, Visit } from "@/lib/types";
import { isShortlisted, pipelineStage, splitVisits } from "@/lib/visits";

export interface SpaceEntry extends ListingWithDetail {
  stage: PipelineStage | null;
  visit?: Visit;
  note: string;
}

export interface VisitEntry extends ListingWithDetail {
  visit: Visit;
}

/** Joins the device's saved ids, stages, notes and visits with the listing records. */
export function useMySpace(items: ListingWithDetail[], asOf: string) {
  const saved = useSaved();
  const stages = useStages();
  const visits = useVisits();
  const [notes, setNote] = useNotes();

  return useMemo(() => {
    const byId = new Map(items.map((item) => [item.listing.id, item]));
    const entryFor = (item: ListingWithDetail): SpaceEntry => {
      const id = item.listing.id;
      const visit = visits[id];
      return { ...item, visit, note: notes[id] ?? "", stage: pipelineStage(stages[id], visit, asOf) };
    };
    const savedEntries = saved.ids.flatMap((id) => {
      const item = byId.get(id);
      return item ? [entryFor(item)] : [];
    });
    const { upcoming, past } = splitVisits(
      Object.values(visits).filter((v) => byId.has(v.listingId)),
      asOf,
    );
    const toVisitEntry = (visit: Visit): VisitEntry => ({ ...byId.get(visit.listingId)!, visit });
    return {
      saved: savedEntries,
      shortlisted: savedEntries.filter((e) => isShortlisted(e.stage)),
      upcoming: upcoming.map(toVisitEntry),
      past: past.map(toVisitEntry),
      entryFor,
      setNote,
    };
  }, [items, asOf, saved.ids, stages, visits, notes, setNote]);
}
