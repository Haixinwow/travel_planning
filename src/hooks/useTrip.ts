import { useQuery } from "@tanstack/react-query";
import { getTripBySlug } from "../api/trips";

export function useTrip(slug: string | undefined) {
  return useQuery({
    queryKey: ["trip", slug],
    queryFn: () => getTripBySlug(slug!),
    enabled: !!slug,
  });
}
