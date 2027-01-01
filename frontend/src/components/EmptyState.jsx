
import { SearchX } from "lucide-react";

export default function EmptyState({ query, onClear }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">

      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
        <SearchX size={27} className="text-slate-500" />
      </div>

      <h3 className="mt-5 text-lg font-semibold text-slate-900">
        No matching companies found
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        {query
          ? `We couldn't find a company matching "${query}" with the selected filters.`
          : "No companies match the selected filters."}
      </p>

      <div className="mt-5 text-sm text-slate-600">
        <p className="font-medium">Try these suggestions:</p>

        <ul className="mt-3 space-y-2">
          <li>• Check the spelling of the company name.</li>
          <li>• Search using only part of the name.</li>
          <li>• Try the previous company name.</li>
          <li>• Search using the company number.</li>
          <li>• Remove state or status filters.</li>
        </ul>
      </div>

      <button
        onClick={onClear}
        className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        Clear search and filters
      </button>

    </div>
  );
}