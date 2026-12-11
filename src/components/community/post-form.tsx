"use client";

import { useId, useState, useTransition } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { TextArea, TextField, fieldClasses } from "@/components/ui/text-field";
import {
  MAX_POST_PHOTOS,
  NOTE_MAX,
  POST_KINDS,
  PREFERENCES,
  validatePost,
  type NewPostErrors,
  type NewPostInput,
} from "@/lib/board";
import { cn } from "@/lib/cn";
import { publishBoardPost } from "@/lib/community-actions";
import { formatDate } from "@/lib/format";
import { addMyPost } from "@/lib/store";
import type { BoardPost, BoardPreference } from "@/lib/types";
import { FlowCard, FlowFooter, FlowLayout } from "./flow-layout";
import { PhotoPicker } from "./photo-picker";
import { PostCard } from "./post-card";

const GENDERS: readonly BoardPreference[] = ["Boys", "Girls"];

/** Today in IST, YYYY-MM-DD (the form's earliest "Available from"). */
function todayIST(): string {
  return new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10);
}

/** First of next month: when most handovers start. */
function firstOfNextMonth(today: string): string {
  const [y, m] = today.split("-").map(Number);
  return m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
}

/** Post to board (Figma 1:1252): step 1 is the form, step 2 confirms and previews the live post. */
export function PostToBoard({ asOf }: { asOf: string }) {
  const [posted, setPosted] = useState<BoardPost | null>(null);

  return (
    <FlowLayout
      title="Post to board"
      subtitle={posted ? "Step 2 of 2" : "Step 1 of 2"}
      backHref="/board"
      backLabel="Back to board"
      progress={posted ? 1 : 0.5}
    >
      {posted ? (
        <Posted post={posted} asOf={asOf} onAnother={() => setPosted(null)} />
      ) : (
        <PostForm
          today={asOf.slice(0, 10)}
          onPosted={(post) => {
            addMyPost(post);
            setPosted(post);
            window.scrollTo({ top: 0 });
          }}
        />
      )}
    </FlowLayout>
  );
}

/** `today` comes from the server (the page's data date), so the first render is stable. */
function PostForm({ today, onPosted }: { today: string; onPosted: (post: BoardPost) => void }) {
  const typeHeading = useId();
  const prefHeading = useId();
  const [input, setInput] = useState<NewPostInput>(() => ({
    kind: "room",
    area: "",
    rent: NaN,
    availableFrom: firstOfNextMonth(today),
    note: "",
    preferences: [],
  }));
  const [rentText, setRentText] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [errors, setErrors] = useState<NewPostErrors>({});
  const [formError, setFormError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const update = (patch: Partial<NewPostInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
    const cleared = { ...errors };
    for (const key of Object.keys(patch)) delete cleared[key as keyof NewPostErrors];
    setErrors(cleared);
  };

  const togglePref = (pref: BoardPreference) => {
    const current = input.preferences;
    if (current.includes(pref)) return update({ preferences: current.filter((p) => p !== pref) });
    // Boys and Girls are one choice: picking one clears the other.
    const kept = GENDERS.includes(pref) ? current.filter((p) => !GENDERS.includes(p)) : current;
    update({ preferences: [...kept, pref] });
  };

  return (
    <form
      className="flex flex-col gap-4 lg:gap-6"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const found = validatePost(input, todayIST());
        if (Object.keys(found).length > 0) {
          setErrors(found);
          const first = e.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']");
          first?.focus();
          return;
        }
        startTransition(async () => {
          const result = await publishBoardPost(input);
          if (!result.ok) {
            setErrors(result.errors);
            setFormError(result.message);
            return;
          }
          onPosted({ ...result.post, photos: photos.length ? photos : undefined });
        });
      }}
    >
      <section aria-labelledby={typeHeading} className="flex flex-col gap-2">
        <h2 id={typeHeading} className="text-card">
          Type of post
        </h2>
        <div className="flex flex-wrap gap-2">
          {POST_KINDS.map((k) => (
            <Chip key={k.id} selected={input.kind === k.id} onClick={() => update({ kind: k.id })}>
              {k.label}
            </Chip>
          ))}
        </div>
      </section>

      <FlowCard>
        <TextField
          density="compact"
          label="Area near college"
          placeholder="e.g. Irla, Vile Parle East"
          autoComplete="off"
          value={input.area}
          maxLength={80}
          onChange={(e) => update({ area: e.target.value })}
          error={errors.area}
        />
        <div className="flex items-start gap-2">
          <TextField
            density="compact"
            label="Monthly rent (₹)"
            inputMode="numeric"
            placeholder="11,500"
            value={rentText}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
              setRentText(digits ? new Intl.NumberFormat("en-IN").format(Number(digits)) : "");
              update({ rent: digits ? Number(digits) : NaN });
            }}
            error={errors.rent}
            className="min-w-0 flex-1"
          />
          <DateField
            label="Available from"
            value={input.availableFrom}
            min={today}
            onChange={(availableFrom) => update({ availableFrom })}
            error={errors.availableFrom}
          />
        </div>
        <TextArea
          label="Short note"
          placeholder="What's the room like, who's the owner, what's included?"
          rows={3}
          value={input.note}
          maxLength={NOTE_MAX}
          onChange={(e) => update({ note: e.target.value })}
          error={errors.note}
          hint={errors.note ? undefined : "Your first sentence becomes the title."}
        />
      </FlowCard>

      <section aria-labelledby={prefHeading} className="flex flex-col gap-2">
        <h2 id={prefHeading} className="text-card">
          Preferences
        </h2>
        <div className="flex flex-wrap gap-2">
          {PREFERENCES.map((pref) => (
            <Chip key={pref} selected={input.preferences.includes(pref)} onClick={() => togglePref(pref)}>
              {pref}
            </Chip>
          ))}
        </div>
      </section>

      <PhotoPicker label="Add real room photos (optional)" photos={photos} onChange={setPhotos} max={MAX_POST_PHOTOS} size="lg" />

      {formError && (
        <p role="alert" className="text-label text-danger">
          {formError}
        </p>
      )}

      <FlowFooter>
        <Button type="submit" disabled={pending} className="w-full lg:w-auto">
          {pending ? "Posting…" : "Post"}
        </Button>
      </FlowFooter>
    </form>
  );
}

/** Native date picker under a formatted value ("1 Jan 2027"). */
function DateField({
  label,
  value,
  min,
  onChange,
  error,
}: {
  label: string;
  value: string;
  min: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <label htmlFor={id} className="text-label text-muted">
        {label}
      </label>
      <div className={cn(fieldClasses(!!error, "relative min-h-11 py-3"), "focus-within:border-brand")}>
        <span aria-hidden>{value ? formatDate(value) : "Pick a date"}</span>
        <input
          id={id}
          type="date"
          value={value}
          min={min}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          onClick={(e) => e.currentTarget.showPicker?.()}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="text-label text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function Posted({ post, asOf, onAnother }: { post: BoardPost; asOf: string; onAnother: () => void }) {
  return (
    <>
      <div role="status" className="flex flex-col gap-1">
        <h2 className="text-section">Your post is live</h2>
        <p className="text-body text-muted">
          Verified students from your college can see it and message you. Remove it from the board once the room is taken.
        </p>
      </div>
      <PostCard
        post={post}
        asOf={asOf > post.postedAt ? asOf : post.postedAt}
        variant="mobile"
        action={<span className="text-label text-muted">Your post</span>}
      />
      <FlowFooter>
        <div className="flex gap-2 lg:w-auto">
          <Button variant="secondary" onClick={onAnother} className="px-[17px]!">
            Post another
          </Button>
          <LinkButton href="/board" className="flex-1 lg:flex-none">
            View on board
          </LinkButton>
        </div>
      </FlowFooter>
    </>
  );
}
