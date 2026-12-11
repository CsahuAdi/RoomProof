import Image from "next/image";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import type { GalleryPhoto } from "@/lib/types";

const CREDIT = "Real photos · uploaded by tenants";

function Photo({ photo, sizes, priority, className }: { photo: GalleryPhoto; sizes: string; priority?: boolean; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-md border border-line bg-surface", className)}>
      {photo.src ? (
        <Image src={photo.src} alt={photo.alt} fill priority={priority} sizes={sizes} className="object-cover" />
      ) : (
        // Slot reserved for a tenant photo that hasn't been uploaded yet.
        <p className="flex size-full items-end p-3 text-label text-muted">{photo.alt}</p>
      )}
    </div>
  );
}

/** Mobile hero photo with the tenant credit and a position counter (Figma 1:368). */
export function MobilePhoto({ gallery }: { gallery: GalleryPhoto[] }) {
  const [first] = gallery;
  return (
    <div className="relative">
      <Photo photo={first} sizes="100vw" priority className="h-[220px]" />
      <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full border border-line bg-surface px-[9px] py-[5px] text-label">
        <Icon src="/icons/m/camera.svg" size={14} />
        {CREDIT}
      </span>
      {gallery.length > 1 && (
        <span className="absolute right-3 bottom-3 rounded-full bg-ink px-2 py-1 text-label text-white">
          1 / {gallery.length}
        </span>
      )}
    </div>
  );
}

/** "Desktop/Tenant photo gallery" (Figma 78:1730): one large photo, two stacked beside it. */
export function DesktopGallery({ gallery }: { gallery: GalleryPhoto[] }) {
  const [first, ...rest] = gallery;
  const side = rest.slice(0, 2);
  return (
    <div className="grid grid-cols-12 gap-3">
      <div className="relative col-span-7">
        <Photo photo={first} sizes="(min-width: 1280px) 720px, 56vw" priority className="h-[280px] xl:h-[360px]" />
        <span className="absolute top-4 left-4 flex items-center gap-1 rounded-full border border-line bg-surface px-[13px] py-[5px] text-label">
          <Icon src="/icons/d/camera.svg" size={14} />
          {CREDIT}
        </span>
      </div>
      <div className="col-span-5 flex flex-col gap-[14px]">
        {side.map((photo) => (
          <Photo key={photo.alt} photo={photo} sizes="(min-width: 1280px) 510px, 40vw" className="h-[132px] xl:h-[172px]" />
        ))}
      </div>
    </div>
  );
}
