export type AccommodationType = "PG" | "Hostel" | "Shared flat";
export type Gender = "Boys" | "Girls" | "Co-ed";
export type Sharing = "Single" | "Double" | "Triple";
/** "none" = no curfew; otherwise the gate-closing time in 24h "HH:MM". */
export type Curfew = "none" | "22:30" | "23:00" | "23:30";

export interface Campus {
  id: string;
  name: string;
  /** Short locality label shown in headers, e.g. "Vile Parle West". */
  locality: string;
}

export interface Listing {
  id: string;
  slug: string;
  name: string;
  type: AccommodationType;
  gender: Gender;
  sharing: Sharing[];
  locality: string;
  walkMinutes: number;
  /** Compass bearing from campus in degrees (0 = north, clockwise). Drives map pin placement. */
  bearing: number;
  /** Headline rent per bed / month in INR. */
  rent: number;
  /** Rent + food + utilities + maintenance, per month in INR. */
  trueMonthly: number;
  /** ISO date (YYYY-MM-DD) of the last on-site verification. */
  verifiedOn: string;
  vacancy: { count: number; unit: "bed" | "room" };
  /** ISO datetime when vacancy was last confirmed. */
  vacancyConfirmedAt: string;
  photo: { src: string; alt: string };
  foodIncluded: boolean;
  optionalMess: boolean;
  wifiIncluded: boolean;
  curfew: Curfew;
  noBrokerage: boolean;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  avatar: string;
  campusId: string;
}
