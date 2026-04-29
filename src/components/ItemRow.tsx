import { useState } from "react";
import type { Item } from "../lib/types";
import { useUpdateItem, useDeleteItem } from "../hooks/useItems";

export default function ItemRow({ item }: { item: Item }) {
  const update = useUpdateItem(item.trip_id);
  const del = useDeleteItem(item.trip_id);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);

  function save() {
    const next = name.trim();
    setEditing(false);
    if (next && next !== item.name) update.mutate({ id: item.id, patch: { name: next } });
    else setName(item.name);
  }

  return (
    <li className="flex items-center gap-2 text-xs text-gray-700">
      <span className="w-3 text-gray-400">{item.type === "lodging" ? "🏨" : "📍"}</span>
      {item.start_time && <span className="tabular-nums text-gray-500">{item.start_time.slice(0, 5)}</span>}
      {editing ? (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") {
              setName(item.name);
              setEditing(false);
            }
          }}
          className="flex-1 rounded border border-gray-300 px-1 py-0.5 text-xs"
        />
      ) : (
        <button onClick={() => setEditing(true)} className="flex-1 cursor-text text-left hover:underline">
          {item.name}
        </button>
      )}
      <button
        onClick={() => {
          if (confirm("Delete this item?")) del.mutate(item.id);
        }}
        className="text-gray-400 hover:text-red-600"
        title="Delete"
      >
        ✕
      </button>
    </li>
  );
}
