import { useState } from "react";
import type { City, Trip, Uuid } from "../lib/types";
import { useCities } from "../hooks/useCities";
import CityRow from "./CityRow";
import AddCityForm from "./AddCityForm";

interface Props {
  trip: Trip;
  selectedCityId: Uuid | null;
  onSelect: (id: Uuid | null) => void;
}

export default function Sidebar({ trip, selectedCityId, onSelect }: Props) {
  const { data: cities = [] } = useCities(trip.id);
  const [adding, setAdding] = useState(false);

  return (
    <aside className="w-48 shrink-0 space-y-2 border-r border-gray-200 bg-gray-50 p-3">
      <div className="space-y-1">
        {cities.map((c: City) => (
          <CityRow key={c.id} city={c} selected={c.id === selectedCityId} onClick={() => onSelect(c.id)} />
        ))}
        {cities.length === 0 && !adding && (
          <p className="px-1 text-[11px] text-gray-500">No cities yet.</p>
        )}
      </div>
      {adding ? (
        <AddCityForm trip={trip} onClose={() => setAdding(false)} />
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="w-full rounded border border-dashed border-gray-300 px-2 py-1.5 text-xs text-gray-600 hover:bg-white"
        >
          + Add city
        </button>
      )}
    </aside>
  );
}
