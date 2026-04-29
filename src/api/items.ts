import { supabase } from "../lib/supabase";
import type { Item, NewItem, Uuid } from "../lib/types";

export async function listItems(tripId: Uuid): Promise<Item[]> {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("trip_id", tripId)
    .order("date", { ascending: true, nullsFirst: false })
    .order("start_time", { ascending: true, nullsFirst: false })
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Item[];
}

export async function createItem(input: NewItem): Promise<Item> {
  const { data, error } = await supabase
    .from("items")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Item;
}

export async function updateItem(
  id: Uuid,
  patch: Partial<Omit<Item, "id" | "trip_id" | "created_at" | "updated_at">>
): Promise<Item> {
  const { data, error } = await supabase
    .from("items")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Item;
}

export async function deleteItem(id: Uuid): Promise<void> {
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) throw error;
}
