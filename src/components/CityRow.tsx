import { useState } from "react";
import type { City } from "../lib/types";
import { useUpdateCity, useDeleteCity } from "../hooks/useCities";

interface Props {
  city: City;
  selected: boolean;
  onClick: () => void;
}

export default function CityRow({ city, selected, onClick }: Props) {
  const update = useUpdateCity(city.trip_id);
  const del = useDeleteCity(city.trip_id);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(city.name);
  const [start, setStart] = useState(city.start_date);
  const [end, setEnd] = useState(city.end_date);

  function save() {
    const next = name.trim();
    setEditing(false);
    if (!next || end < start) {
      setName(city.name);
      setStart(city.start_date);
      setEnd(city.end_date);
      return;
    }
    update.mutate({ id: city.id, patch: { name: next, start_date: start, end_date: end } });
  }

  if (editing) {
    return (
      <div className="space-y-1 rounded border border-gray-300 bg-white p-2">
        <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded border border-gray-300 px-1 py-0.5 text-xs" />
        <div className="grid grid-cols-2 gap-1">
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="rounded border border-gray-300 px-1 py-0.5 text-[10px]" />
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="rounded border border-gray-300 px-1 py-0.5 text-[10px]" />
        </div>
        <div className="flex gap-1">
          <button onClick={save} className="rounded bg-ink px-2 py-0.5 text-[10px] text-white">Save</button>
          <button onClick={() => { setEditing(false); setName(city.name); setStart(city.start_date); setEnd(city.end_date); }} className="rounded border border-gray-300 px-2 py-0.5 text-[10px]">
            Cancel
          </button>
          <button
            onClick={() => { if (confirm(`Delete ${city.name}?`)) del.mutate(city.id); }}
            className="ml-auto rounded border border-red-200 px-2 py-0.5 text-[10px] text-red-600"
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`group flex items-start justify-between rounded px-2 py-1.5 ${selected ? "bg-ink text-white" : "hover:bg-white"}`}
    >
      <button onClick={onClick} className="flex-1 text-left text-sm">
        <div className="font-medium">{city.name}</div>
        <div className={`text-[10px] ${selected ? "text-gray-300" : "text-gray-500"}`}>
          {city.start_date} – {city.end_date}
        </div>
      </button>
      <button
        onClick={() => setEditing(true)}
        className={`opacity-0 group-hover:opacity-100 ml-1 text-[10px] ${selected ? "text-gray-200" : "text-gray-400 hover:text-ink"}`}
        title="Edit city"
      >
        ✎
      </button>
    </div>
  );
}
