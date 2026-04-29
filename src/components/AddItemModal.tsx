import { useState } from "react";
import { useCreateItem } from "../hooks/useItems";
import type { City, IsoDate, ItemType, Trip } from "../lib/types";

interface Props {
  trip: Trip;
  city: City;
  date: IsoDate;
  onClose: () => void;
}

export default function AddItemModal({ trip, city, date, onClose }: Props) {
  const [type, setType] = useState<ItemType>("activity");
  const [name, setName] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const create = useCreateItem(trip.id);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    create.mutate(
      {
        trip_id: trip.id,
        city_id: city.id,
        type,
        name: name.trim(),
        date,
        start_time: time || undefined,
        notes: notes.trim() || undefined,
      },
      { onSuccess: onClose }
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={submit} className="w-full max-w-md space-y-3 rounded-lg bg-white p-5 shadow-lg">
        <div>
          <h2 className="text-base font-semibold">Add to {city.name}</h2>
          <p className="text-xs text-gray-500">{date}</p>
        </div>
        <div className="flex gap-2">
          {(["activity", "lodging"] as ItemType[]).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setType(t)}
              className={`rounded border px-3 py-1 text-xs ${type === t ? "border-ink bg-ink text-white" : "border-gray-300"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={type === "lodging" ? "Hotel / lodging name" : "What are you doing?"}
          className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
        />
        <label className="block text-xs">
          <span className="text-gray-600">Time (optional)</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
          />
        </label>
        <label className="block text-xs">
          <span className="text-gray-600">Notes (optional)</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
          />
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded border border-gray-300 px-3 py-1 text-sm">
            Cancel
          </button>
          <button type="submit" disabled={create.isPending} className="rounded bg-ink px-3 py-1 text-sm text-white disabled:opacity-50">
            {create.isPending ? "Adding…" : "Add"}
          </button>
        </div>
      </form>
    </div>
  );
}
