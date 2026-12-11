"use client";

import { useLayoutEffect } from "react";
import { seedPipeline } from "@/lib/store";
import type { UserPipeline } from "@/lib/types";

/** Hands the student's server-side shortlist to the device stores (they keep any local edits). */
export function PipelineSeed({ pipeline }: { pipeline: UserPipeline }) {
  useLayoutEffect(() => seedPipeline(pipeline), [pipeline]);
  return null;
}
