import { useMemo } from "react";
import { enumerateDays } from "../lib/dates";
import type { City, IsoDate, Item } from "../lib/types";
import DayBlock from "./DayBlock";

interface Props {
  city: City;
  items: Item[];
  onAddItem: (date: IsoDate) => void;
}

export default function DayList({ city, items, onAddItem }: Props) {
  const days = useMemo(() => enumerateDays(city.start_date, city.end_date), [city.start_date, city.end_date]);

  // Group items by date (ignore items without a date — those are wishlist, deferred to a later phase).
  const byDate = useMemo(() => {
    const map = new Map<IsoDate, Item[]>();
    for (const it of items) {
      if (!it.date) continue;
      if (it.city_id !== city.id) continue;
      const arr = map.get(it.date) ?? [];
      arr.push(it);
      map.set(it.date, arr);
    }
    // Sort within each day: timed first (by start_time), then untimed by sort_order.
    for (const [d, arr] of map.entries()) {
      arr.sort((a, b) => {
        if (a.start_time && b.start_time) return a.start_time.localeCompare(b.start_time);
        if (a.start_time) return -1;
        if (b.start_time) return 1;
        return a.sort_order - b.sort_order;
      });
      map.set(d, arr);
    }
    return map;
  }, [items, city.id]);

  return (
    <div className="space-y-1">
      <h2 className="mb-3 text-base font-semibold">{city.name} · {days.length} days</h2>
      {days.map((d) => (
        <DayBlock key={d} city={city} date={d} items={byDate.get(d) ?? []} onAddItem={onAddItem} />
      ))}
    </div>
  );
}
