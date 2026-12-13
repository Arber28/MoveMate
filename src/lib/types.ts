export type Country = "AT" | "XK";
export type Status = "offen" | "gekauft";
export type Priority = "P0" | "P1" | "P2" | "P3";

export type Item = {
  id: number;
  title: string;
  room: string;
  priority: string;
  link: string | null;
  price: number;
  paid_price: number | null;
  country: Country;
  status: Status;
  image_url: string | null;
  created_at: string;
};

/** Felder, die beim Anlegen/Bearbeiten geschrieben werden (gleich wie bisher). */
export type ItemInput = Pick<
  Item,
  | "title"
  | "link"
  | "price"
  | "paid_price"
  | "country"
  | "status"
  | "image_url"
  | "room"
  | "priority"
>;

export type Filters = {
  rooms: string[];
  priorities: string[];
  statuses: Status[];
  countries: Country[];
};

export const EMPTY_FILTERS: Filters = {
  rooms: [],
  priorities: [],
  statuses: [],
  countries: [],
};
