import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCity, deleteCity, listCities, updateCity } from "../api/cities";
import type { City, NewCity, Uuid } from "../lib/types";

export function useCities(tripId: Uuid | undefined) {
  return useQuery({
    queryKey: ["cities", tripId],
    queryFn: () => listCities(tripId!),
    enabled: !!tripId,
  });
}

export function useCreateCity(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NewCity) => createCity(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cities", tripId] }),
  });
}

export function useUpdateCity(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: Uuid; patch: Partial<City> }) => updateCity(id, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cities", tripId] }),
  });
}

export function useDeleteCity(tripId: Uuid | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: Uuid) => deleteCity(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cities", tripId] }),
  });
}
