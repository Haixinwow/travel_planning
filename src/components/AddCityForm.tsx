import { useState } from "react";
import { useCreateCity } from "../hooks/useCities";
import type { Trip } from "../lib/types";

export default function AddCityForm({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const [name, setName] = useState("");
  const [start, setStart] = useState(trip.start_date);
  const [end, setEnd] = useState(trip.end_date);
  const create = useCreateCity(trip.id);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !start || !end || end < start) return;
    create.mutate(
      { trip_id: trip.id, name: name.trim(), start_date: start, end_date: end },
      { onSuccess: onClose }
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded border border-gray-200 bg-white p-2">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Beijing"
        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
      />
      <div className="grid grid-cols-2 gap-1">
        <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="rounded border border-gray-300 px-1 py-1 text-xs" />
        <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="rounded border border-gray-300 px-1 py-1 text-xs" />
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={create.isPending} className="rounded bg-ink px-2 py-1 text-xs text-white disabled:opacity-50">
          {create.isPending ? "Adding…" : "Add"}
        </button>
        <button type="button" onClick={onClose} className="rounded border border-gray-300 px-2 py-1 text-xs">
          Cancel
        </button>
      </div>
    </form>
  );
}
