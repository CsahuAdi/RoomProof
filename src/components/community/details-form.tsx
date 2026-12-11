"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { TextField } from "@/components/ui/text-field";
import { flash } from "@/lib/flash";
import { COURSE_MAX, NAME_MAX, YEARS, cleanProfile, validateProfile, type ProfileErrors, type ProfileInput } from "@/lib/profile";
import { saveProfile } from "@/lib/profile-actions";
import type { User } from "@/lib/types";
import { FlowCard, FlowFooter } from "./flow-layout";

/**
 * Name, year and course: shown to classmates on board posts and messages.
 * `setup` is the first-sign-in version, which continues to `next` when saved.
 */
export function DetailsForm({ user, setup, next }: { user: User; setup: boolean; next: string }) {
  const router = useRouter();
  const yearHeading = useId();
  const [input, setInput] = useState<ProfileInput>({
    firstName: user.firstName,
    lastName: user.lastName,
    year: user.year,
    course: user.course,
  });
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const update = (patch: Partial<ProfileInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
    const cleared = { ...errors };
    for (const key of Object.keys(patch)) delete cleared[key as keyof ProfileErrors];
    setErrors(cleared);
    setFormError(undefined);
  };

  return (
    <form
      className="flex flex-col gap-4 lg:gap-6"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const found = validateProfile(cleanProfile(input));
        if (Object.keys(found).length > 0) {
          setErrors(found);
          e.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
          return;
        }
        startTransition(async () => {
          const result = await saveProfile(input);
          if (!result.ok) {
            setErrors(result.errors);
            setFormError(result.message);
            return;
          }
          flash(setup ? `Welcome, ${cleanProfile(input).firstName}!` : "Details saved");
          router.push(next);
          router.refresh();
        });
      }}
    >
      {setup && (
        <p className="text-body text-muted">
          Classmates see your name, year and course on board posts and messages. Your email and phone number stay private.
        </p>
      )}

      <FlowCard>
        <div className="flex items-start gap-2">
          <TextField
            density="compact"
            label="First name"
            autoComplete="given-name"
            value={input.firstName}
            maxLength={NAME_MAX}
            onChange={(e) => update({ firstName: e.target.value })}
            error={errors.firstName}
            className="min-w-0 flex-1"
          />
          <TextField
            density="compact"
            label="Last name"
            autoComplete="family-name"
            value={input.lastName}
            maxLength={NAME_MAX}
            onChange={(e) => update({ lastName: e.target.value })}
            error={errors.lastName}
            className="min-w-0 flex-1"
          />
        </div>
        <TextField
          density="compact"
          label="Course"
          placeholder="e.g. Computer Engg, BMS, B.Com"
          value={input.course}
          maxLength={COURSE_MAX}
          onChange={(e) => update({ course: e.target.value })}
          error={errors.course}
        />
      </FlowCard>

      <section aria-labelledby={yearHeading} className="flex flex-col gap-2">
        <h2 id={yearHeading} className="text-card">
          Year of study
        </h2>
        <div role="group" aria-labelledby={yearHeading} className="flex flex-wrap gap-2">
          {YEARS.map((year) => (
            <Chip key={year} selected={input.year === year} onClick={() => update({ year })}>
              {year}
            </Chip>
          ))}
        </div>
        {errors.year && (
          <p role="alert" className="text-label text-danger">
            {errors.year}
          </p>
        )}
      </section>

      <FlowCard className="gap-1!">
        <p className="text-label text-muted">Verified college email</p>
        <p className="text-body break-all">{user.email}</p>
      </FlowCard>

      {formError && (
        <p role="alert" className="text-label text-danger">
          {formError}
        </p>
      )}

      <FlowFooter>
        <Button type="submit" disabled={pending} className="w-full lg:w-auto">
          {pending ? "Saving…" : setup ? "Save and continue" : "Save details"}
        </Button>
      </FlowFooter>
    </form>
  );
}
