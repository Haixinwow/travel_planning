import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTrip } from "../hooks/useTrip";
import { useCities } from "../hooks/useCities";
import TopBar from "../components/TopBar";
import Tabs from "../components/Tabs";
import Sidebar from "../components/Sidebar";
import type { Uuid } from "../lib/types";

export default function TripPage() {
  const { slug } = useParams();
  const { data: trip, isLoading, isError } = useTrip(slug);
  const { data: cities = [] } = useCities(trip?.id);
  const [selectedCityId, setSelectedCityId] = useState<Uuid | null>(null);

  if (isLoading) return <div className="p-8 text-sm text-gray-500">Loading trip…</div>;
  if (isError || !trip)
    return (
      <div className="p-8">
        <p className="text-sm text-gray-700">We can't find that trip. Double-check the link.</p>
      </div>
    );

  // Auto-select first city when cities arrive and nothing is selected.
  const effectiveCityId = selectedCityId ?? cities[0]?.id ?? null;

  return (
    <div className="flex h-full flex-col">
      <TopBar trip={trip} />
      <Tabs />
      <div className="flex flex-1 min-h-0">
        <Sidebar trip={trip} selectedCityId={effectiveCityId} onSelect={setSelectedCityId} />
        <main className="flex-1 overflow-auto p-5 text-sm text-gray-500">
          {effectiveCityId ? "Day list (next task)" : "Add a city in the sidebar to get started."}
        </main>
      </div>
    </div>
  );
}
