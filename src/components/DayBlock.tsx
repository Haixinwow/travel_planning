import type { City, IsoDate, Item } from "../lib/types";

interface Props {
  city: City;
  date: IsoDate;
  items: Item[];
  onAddItem: (date: IsoDate) => void;
}

export default function DayBlock({ date, items, onAddItem }: Props) {
  const dayLabel = new Date(date + "T00:00:00Z").toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <section className="border-b border-dashed border-gray-200 px-1 py-3">
      <div className="mb-2 text-[10px] uppercase tracking-wide text-gray-500">{dayLabel}</div>
      <ul className="space-y-1">
        {items.length === 0 && (
          <li className="text-xs italic text-gray-400">Nothing planned yet.</li>
        )}
        {items.map((it) => (
          <li key={it.id} className="text-xs text-gray-700">
            {it.start_time ? <span className="mr-2 tabular-nums text-gray-500">{it.start_time.slice(0, 5)}</span> : null}
            {it.name}
          </li>
        ))}
      </ul>
      <button
        onClick={() => onAddItem(date)}
        className="mt-2 text-[11px] text-gray-500 hover:text-ink"
      >
        + Add item
      </button>
    </section>
  );
}
