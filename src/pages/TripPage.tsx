import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTrip } from "../hooks/useTrip";
import { useCities } from "../hooks/useCities";
import { useItems } from "../hooks/useItems";
import TopBar from "../components/TopBar";
import Tabs from "../components/Tabs";
import Sidebar from "../components/Sidebar";
import DayList from "../components/DayList";
import AddItemModal from "../components/AddItemModal";
import type { IsoDate, Uuid } from "../lib/types";

export default function TripPage() {
  const { slug } = useParams();
  const { data: trip, isLoading, isError } = useTrip(slug);
  const { data: cities = [] } = useCities(trip?.id);
  const { data: items = [] } = useItems(trip?.id);
  const [selectedCityId, setSelectedCityId] = useState<Uuid | null>(null);
  const [addingFor, setAddingFor] = useState<IsoDate | null>(null);

  if (isLoading) return <div className="p-8 text-sm text-gray-500">Loading trip…</div>;
  if (isError || !trip)
    return (
      <div className="p-8">
        <p className="text-sm text-gray-700">We can't find that trip. Double-check the link.</p>
      </div>
    );

  const effectiveCityId = selectedCityId ?? cities[0]?.id ?? null;
  const selectedCity = cities.find((c) => c.id === effectiveCityId) ?? null;

  return (
    <div className="flex h-full flex-col">
      <TopBar trip={trip} />
      <Tabs />
      <div className="flex flex-1 min-h-0">
        <Sidebar trip={trip} selectedCityId={effectiveCityId} onSelect={setSelectedCityId} />
        <main className="flex-1 overflow-auto p-5">
          {selectedCity ? (
            <DayList city={selectedCity} items={items} onAddItem={setAddingFor} />
          ) : (
            <p className="text-sm text-gray-500">Add a city in the sidebar to get started.</p>
          )}
        </main>
      </div>
      {addingFor && selectedCity && (
        <AddItemModal trip={trip} city={selectedCity} date={addingFor} onClose={() => setAddingFor(null)} />
      )}
    </div>
  );
}
