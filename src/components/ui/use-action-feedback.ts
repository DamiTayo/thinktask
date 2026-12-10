"use client";

import { useEffect, useRef } from "react";
import type { ActionResult } from "@/lib/types";

/**
 * Calls the right callback exactly once for each new Server Action result
 * (results carry a unique nonce, so identical consecutive messages still fire).
 */
export function useActionFeedback(
  state: ActionResult,
  handlers: { onSuccess?: (s: Extract<ActionResult, { status: "success" }>) => void; onError?: (s: Extract<ActionResult, { status: "error" }>) => void },
) {
  const lastNonce = useRef<number | null>(null);
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  });
  useEffect(() => {
    if (state.status === "idle" || state.nonce === lastNonce.current) return;
    lastNonce.current = state.nonce;
    if (state.status === "success") ref.current.onSuccess?.(state);
    else ref.current.onError?.(state);
  }, [state]);
}
