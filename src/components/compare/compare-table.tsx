import Link from "next/link";
import { cn } from "@/lib/cn";
import { compareRows, optionLetter } from "@/lib/compare";
import type { ListingWithDetail } from "@/lib/types";

/**
 * "Comparison table" (Figma 9:1134 mobile, 78:2218 desktop). A real <table> so
 * screen readers announce the metric and the place for every cell.
 */
export function CompareTable({ items, asOf }: { items: ListingWithDetail[]; asOf: string }) {
  const rows = compareRows(items, asOf);
  return (
    <div className="overflow-clip rounded-md border border-line bg-surface shadow-card lg:shadow-card-desktop">
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">Shortlisted places compared. Best value in each row is highlighted.</caption>
        <colgroup>
          <col className="w-[92px] lg:w-auto" />
          {items.map(({ listing }) => (
            <col key={listing.id} />
          ))}
        </colgroup>
        <thead className="border-b border-line bg-canvas">
          <tr>
            <th scope="col" className="px-2 pt-[27px] pb-2 align-bottom text-label text-muted lg:px-4 lg:pt-[15.5px] lg:pb-[20.5px] lg:align-top lg:text-card">
              Metric
            </th>
            {items.map(({ listing, detail }, i) => (
              <th key={listing.id} scope="col" className="border-l border-line py-2 pr-2 pl-[9px] align-top lg:p-4 lg:pl-[17px]">
                <Link href={`/listings/${listing.slug}`} prefetch className="group flex flex-col gap-1 lg:gap-0">
                  <span className="text-label text-brand lg:hidden">Option {optionLetter(i)}</span>
                  <span className="text-label leading-[15px] text-ink group-hover:underline lg:hidden">{detail.shortName}</span>
                  <span className="hidden text-section text-ink group-hover:underline lg:block">{listing.name}</span>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-t border-line first:border-t-0">
              <th scope="row" className="p-2 text-label whitespace-nowrap text-muted lg:p-4 lg:text-body">
                {row.labelShort ? (
                  <>
                    <span className="lg:hidden">{row.labelShort}</span>
                    <span className="hidden lg:inline">{row.label}</span>
                  </>
                ) : (
                  row.label
                )}
              </th>
              {row.cells.map((cell, i) => (
                <td
                  key={items[i].listing.id}
                  className={cn(
                    "border-l border-line py-2 pr-2 pl-[9px] text-label lg:p-4 lg:pl-[17px] lg:text-body",
                    cell.best ? "bg-success-bg text-success" : cell.warning ? "text-warning" : "text-ink",
                  )}
                >
                  {cell.best && <span className="sr-only">Best: </span>}
                  {cell.textWide ? (
                    <>
                      <span className="lg:hidden">{cell.text}</span>
                      <span className="hidden lg:inline">{cell.textWide}</span>
                    </>
                  ) : (
                    cell.text
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
