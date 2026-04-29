import { useParams } from "react-router-dom";
import { useTrip } from "../hooks/useTrip";
import TopBar from "../components/TopBar";
import Tabs from "../components/Tabs";

export default function TripPage() {
  const { slug } = useParams();
  const { data: trip, isLoading, isError } = useTrip(slug);

  if (isLoading) return <div className="p-8 text-sm text-gray-500">Loading trip…</div>;
  if (isError || !trip)
    return (
      <div className="p-8">
        <p className="text-sm text-gray-700">We can't find that trip. Double-check the link.</p>
      </div>
    );

  return (
    <div className="flex h-full flex-col">
      <TopBar trip={trip} />
      <Tabs />
      <div className="flex flex-1 min-h-0">
        <aside className="w-44 border-r border-gray-200 bg-gray-50 p-3 text-sm text-gray-500">Sidebar (next task)</aside>
        <main className="flex-1 p-5 text-sm text-gray-500">Day list (next task)</main>
      </div>
    </div>
  );
}
