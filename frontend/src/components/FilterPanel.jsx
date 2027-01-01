
import { Filter } from "lucide-react";

export default function FilterPanel({
  filters,
  states,
  statuses,
  onChange,
  onReset
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Filter size={17} />
        Filters
      </div>

      <select
        value={filters.state}
        onChange={(e) => onChange("state", e.target.value)}
        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
      >
        <option value="">All States</option>
        {states.map((state) => (
          <option key={state} value={state}>
            {state}
          </option>
        ))}
      </select>

      <select
        value={filters.status}
        onChange={(e) => onChange("status", e.target.value)}
        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
      >
        <option value="">All Statuses</option>
        {statuses.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <button
        onClick={onReset}
        className="text-sm font-medium text-blue-600 hover:text-blue-800"
      >
        Reset filters
      </button>
    </div>
  );
}