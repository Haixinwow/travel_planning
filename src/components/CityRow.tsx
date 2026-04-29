import type { City } from "../lib/types";

interface Props {
  city: City;
  selected: boolean;
  onClick: () => void;
}

export default function CityRow({ city, selected, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded px-2 py-1.5 text-left text-sm ${
        selected ? "bg-ink text-white" : "hover:bg-white"
      }`}
    >
      <div className="font-medium">{city.name}</div>
      <div className={`text-[10px] ${selected ? "text-gray-300" : "text-gray-500"}`}>
        {city.start_date} – {city.end_date}
      </div>
    </button>
  );
}
