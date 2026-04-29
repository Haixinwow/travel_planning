import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { createTrip } from "../api/trips";
import type { NewTrip } from "../lib/types";

export default function HomePage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (input: NewTrip) => createTrip(input),
    onSuccess: (trip) => navigate(`/t/${trip.slug}`),
    onError: (err: Error) => setError(err.message),
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !start || !end) {
      setError("Please fill in all fields.");
      return;
    }
    if (end < start) {
      setError("End date can't be before start date.");
      return;
    }
    mutation.mutate({ name: name.trim(), start_date: start, end_date: end });
  }

  return (
    <div className="min-h-full flex items-center justify-center p-8">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-5 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold">Start a new trip</h1>
          <p className="mt-1 text-sm text-gray-500">No accounts. You'll get a private link to share.</p>
        </div>
        <label className="block">
          <span className="text-sm font-medium">Trip name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-ink focus:outline-none"
            placeholder="China Trip 2026"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-medium">Start date</span>
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">End date</span>
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
          </label>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full rounded bg-ink py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {mutation.isPending ? "Creating…" : "Create trip"}
        </button>
      </form>
    </div>
  );
}
