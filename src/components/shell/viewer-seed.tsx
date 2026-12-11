"use client";

import { useLayoutEffect } from "react";
import { seedViewer } from "@/lib/store";
import type { ViewerState } from "@/lib/types";

/** Hands the signed-in student's server-side state to the device stores. */
export function ViewerSeed({ state }: { state: ViewerState }) {
  useLayoutEffect(() => seedViewer(state), [state]);
  return null;
}
