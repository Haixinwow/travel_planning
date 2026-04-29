export default function Tabs() {
  return (
    <nav className="flex gap-5 border-b border-gray-200 bg-gray-50 px-5 text-xs">
      <span className="border-b-2 border-ink py-2 font-medium">Overview</span>
      <span className="py-2 text-gray-400" title="Coming in Phase 3">Map</span>
      <span className="py-2 text-gray-400" title="Coming in Phase 3">Checklist</span>
    </nav>
  );
}
