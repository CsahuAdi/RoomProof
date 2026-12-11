import Image from "next/image";
import { BrandPill } from "@/components/ui/badges";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

const VALUES = [
  { icon: "/icons/d/monthly-cost.svg", title: "Real monthly cost", body: "Rent, food, electricity, and Wi-Fi totalled upfront." },
  { icon: "/icons/d/verified-fresh.svg", title: "Verified & fresh", body: "Date-stamped vacancy checks and real tenant photos." },
  { icon: "/icons/d/seniors.svg", title: "Trusted by seniors", body: "Candid reviews from current and past residents." },
];

/** Desktop auth "Left Value Panel" (Figma 77:1126). */
export function ValuePanel({ className }: { className?: string }) {
  return (
    <section aria-labelledby="value-title" className={cn("flex flex-col gap-6", className)}>
      <div className="flex flex-col items-start gap-3">
        <BrandPill>Vile Parle · Andheri · Santacruz</BrandPill>
        <h2 id="value-title" className="text-hero">
          Find places near your <br className="hidden xl:inline" />
          college, not random listings.
        </h2>
        <p className="max-w-[659px] text-body text-muted">
          Built for Mumbai college students without an on-campus hostel. Compare PGs, private hostels, and shared flats
          with zero broker spam.
        </p>
      </div>
      <ul className="flex gap-3">
        {VALUES.map((v) => (
          <li key={v.title} className="flex min-w-0 flex-1 flex-col gap-1 rounded-md border border-line bg-surface p-[17px]">
            <Icon src={v.icon} size={22} />
            <h3 className="text-card">{v.title}</h3>
            <p className="text-label text-muted">{v.body}</p>
          </li>
        ))}
      </ul>
      <div className="relative h-[220px] w-[540px] max-w-full overflow-hidden rounded-md border border-line bg-surface">
        <Image
          src="/images/onboarding/student-walking.png"
          alt="Illustration of a student with a backpack walking past leafy Mumbai buildings towards a map pin"
          fill
          sizes="540px"
          className="object-cover"
          priority
        />
      </div>
    </section>
  );
}
