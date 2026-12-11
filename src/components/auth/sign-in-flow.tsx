"use client";

import { useActionState, useEffect, useId, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { TextField } from "@/components/ui/text-field";
import { signIn, type SignInState } from "@/lib/auth-actions";
import { cn } from "@/lib/cn";

const RESEND_AFTER_SECONDS = 30;

const noopSubscribe = () => () => {};

/** Where to land after signing in: the page the proxy bounced the student from. */
function useNextPath() {
  return useSyncExternalStore(
    noopSubscribe,
    () => new URLSearchParams(window.location.search).get("next") ?? "",
    () => "",
  );
}

/** Counts down from mount; remount (new `key`) to restart after each code is sent. */
function ResendButton({ disabled }: { disabled: boolean }) {
  const [left, setLeft] = useState(RESEND_AFTER_SECONDS);
  useEffect(() => {
    const timer = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <Button type="submit" name="intent" value="resend" variant="ghost" size="sm" disabled={disabled || left > 0}>
      {left > 0 ? `Resend in ${left}s` : "Resend code"}
    </Button>
  );
}

/**
 * Sign-in card. Mobile (Figma 1:1131): heading above a form card, privacy
 * note pinned to the bottom. Desktop (Figma "Desktop/Sign-in card" 78:1910):
 * one card holding heading, form and the privacy note.
 */
/** A demo deployment: codes appear on screen and the seeded accounts are suggested. */
const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "1";

export function SignInFlow({ className }: { className?: string }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, { step: "email", email: "" });
  const next = useNextPath();
  const codeStep = state.step === "code";
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex flex-1 flex-col gap-6 lg:flex-none lg:gap-4 lg:rounded-md lg:border lg:border-line lg:bg-surface lg:p-[33px] lg:shadow-[0_2px_4px_#1f2a2a0f]",
        className,
      )}
    >
      <div className="flex flex-col gap-2 lg:gap-1">
        <h1 id={titleId} className="text-display">
          {codeStep ? "Check your email" : "Sign in with college email"}
        </h1>
        <p className="text-body text-muted" aria-live="polite">
          {codeStep ? (
            <>
              We sent a 6-digit code to <span className="text-ink">{state.email}</span>.
            </>
          ) : (
            "Only verified students and seniors can post and review."
          )}
        </p>
      </div>

      <form
        action={action}
        noValidate
        className="flex flex-col gap-4 rounded-md border border-line bg-surface p-[17px] shadow-panel lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
      >
        <input type="hidden" name="next" value={next} />
        {codeStep ? (
          <CodeStep state={state} pending={pending} />
        ) : (
          <>
            <TextField
              key="email"
              label="College email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="yourname@college.edu"
              defaultValue={state.email}
              error={state.error}
              hint={DEMO ? "Demo: sign in as aarav.m@college.edu (student) or team@college.edu (verification team)." : undefined}
              required
            />
            <Button type="submit" name="intent" value="send" disabled={pending} className="w-full">
              <span className="lg:hidden">{pending ? "Sending code…" : "Sign in"}</span>
              <span className="hidden lg:inline">{pending ? "Sending code…" : "Send OTP"}</span>
            </Button>
          </>
        )}
      </form>

      <p className="mt-auto flex min-h-11 items-center justify-center gap-2 rounded-md border border-line bg-surface px-[17px] py-[13px] text-label text-muted lg:mt-0 lg:min-h-0 lg:justify-start lg:rounded-none lg:border-x-0 lg:border-b-0 lg:bg-transparent lg:px-0 lg:pt-[13px] lg:pb-0">
        <Icon src="/icons/m/lock.svg" size={18} />
        We never share your number with brokers.
      </p>
    </section>
  );
}

function CodeStep({ state, pending }: { state: SignInState; pending: boolean }) {
  return (
    <>
      <input type="hidden" name="email" value={state.email} />
      <TextField
        key="code"
        label="6-digit code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={6}
        placeholder="••••••"
        autoFocus
        error={state.error}
        hint={state.notice ?? (state.demoCode ? `${DEMO ? "Demo" : "Development server"}: email isn't set up, so your code is ${state.demoCode}.` : undefined)}
        className="[&_input]:tracking-[0.3em]"
      />
      <Button type="submit" name="intent" value="verify" disabled={pending} className="w-full">
        {pending ? "Checking…" : "Verify and continue"}
      </Button>
      <div className="flex items-center justify-between gap-3">
        <Button type="submit" name="intent" value="change" variant="ghost" size="sm" formNoValidate>
          Use a different email
        </Button>
        <ResendButton key={state.sentAt} disabled={pending} />
      </div>
    </>
  );
}
