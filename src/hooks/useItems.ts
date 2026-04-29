import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createItem, deleteItem, listItems, updateItem } from "../api/items";
import type { Item, NewItem, Uuid } from "../lib/types";

export function useItems(tripId: Uuid | undefined) {
  return useQuery({
    queryKey: ["items", tripId],
    queryFn: () => listItems(tripId!),
    enabled: !!tripId,
  });
}

export function useCreateItem(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NewItem) => createItem(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["items", tripId] }),
  });
}

export function useUpdateItem(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: Uuid; patch: Partial<Item> }) => updateItem(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["items", tripId] }),
  });
}

export function useDeleteItem(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: Uuid) => deleteItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["items", tripId] }),
  });
}
