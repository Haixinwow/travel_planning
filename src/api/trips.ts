import { supabase } from "../lib/supabase";
import { generateSlug } from "../lib/slug";
import type { Trip, NewTrip } from "../lib/types";

export async function createTrip(input: NewTrip): Promise<Trip> {
  const slug = generateSlug();
  const { data, error } = await supabase
    .from("trips")
    .insert({ ...input, slug })
    .select()
    .single();
  if (error) throw error;
  return data as Trip;
}

export async function getTripBySlug(slug: string): Promise<Trip | null> {
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as Trip | null) ?? null;
}
