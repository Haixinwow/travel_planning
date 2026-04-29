export type Uuid = string;
export type IsoDate = string;
export type IsoTime = string; // "HH:MM"

export interface Trip {
  id: Uuid;
  slug: string;
  name: string;
  start_date: IsoDate;
  end_date: IsoDate;
  password_hash: string | null;
  created_at: string;
  updated_at: string;
}

export interface City {
  id: Uuid;
  trip_id: Uuid;
  name: string;
  start_date: IsoDate;
  end_date: IsoDate;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type ItemType = "activity" | "lodging" | "transit";

export interface Item {
  id: Uuid;
  trip_id: Uuid;
  city_id: Uuid | null;
  type: ItemType;
  name: string;
  date: IsoDate | null;
  start_time: IsoTime | null;
  end_time: IsoTime | null;
  lat: number | null;
  lng: number | null;
  address: string | null;
  cost: number | null;
  currency: string;
  booked: boolean;
  booking_ref: string | null;
  notes: string | null;
  transit_mode: string | null;
  from_city_id: Uuid | null;
  to_city_id: Uuid | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type NewTrip = Pick<Trip, "name" | "start_date" | "end_date">;
export type NewCity = Pick<City, "trip_id" | "name" | "start_date" | "end_date">;
export type NewItem = Pick<Item, "trip_id" | "city_id" | "type" | "name"> &
  Partial<Pick<Item, "date" | "start_time" | "end_time" | "address" | "notes">>;
