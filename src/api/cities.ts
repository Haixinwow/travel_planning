import { supabase } from "../lib/supabase";
import type { City, NewCity, Uuid } from "../lib/types";

export async function listCities(tripId: Uuid): Promise<City[]> {
  const { data, error } = await supabase
    .from("cities")
    .select("*")
    .eq("trip_id", tripId)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as City[];
}

export async function createCity(input: NewCity): Promise<City> {
  // Place new city at end: max sort_order + 1.
  const existing = await listCities(input.trip_id);
  const sort_order = existing.length === 0 ? 0 : Math.max(...existing.map(c => c.sort_order)) + 1;
  const { data, error } = await supabase
    .from("cities")
    .insert({ ...input, sort_order })
    .select()
    .single();
  if (error) throw error;
  return data as City;
}

export async function updateCity(id: Uuid, patch: Partial<Omit<City, "id" | "trip_id" | "created_at" | "updated_at">>): Promise<City> {
  const { data, error } = await supabase
    .from("cities")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as City;
}

export async function deleteCity(id: Uuid): Promise<void> {
  const { error } = await supabase.from("cities").delete().eq("id", id);
  if (error) throw error;
}
