import { useQueryClient } from "@tanstack/react-query";
import type { Trip } from "../lib/types";

export default function TopBar({ trip }: { trip: Trip }) {
  const qc = useQueryClient();
  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-3">
      <div>
        <h1 className="text-base font-semibold">{trip.name}</h1>
        <p className="text-xs text-gray-500">
          {trip.start_date} – {trip.end_date}
        </p>
      </div>
      <button
        onClick={() => qc.invalidateQueries()}
        className="rounded border border-gray-300 px-3 py-1 text-xs text-gray-600 hover:bg-gray-50"
      >
        Refresh
      </button>
    </header>
  );
}
