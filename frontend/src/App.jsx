
import { useEffect, useState } from "react";
import { Building2, Search, RefreshCw } from "lucide-react";

import SearchBar from "./components/SearchBar";
import FilterPanel from "./components/FilterPanel";
import CompanyList from "./components/CompanyList";
import EmptyState from "./components/EmptyState";
import Pagination from "./components/Pagination";

import {
  searchCompanies,
  getCompanyFilters
} from "./services/companyService";

const initialFilters = {
  state: "",
  status: ""
};

export default function App() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [refreshKey, setRefreshKey] = useState(0);
  const [states, setStates] = useState([]);
  const [statuses, setStatuses] = useState([]);

  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load filter options
  useEffect(() => {
    getCompanyFilters()
      .then((data) => {
        setStates(data.states || []);
        setStatuses(data.statuses || []);
      })
      .catch(() => {
        setError("Unable to load filter options.");
      });
  }, []);

  // Search companies with debounce
  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const result = await searchCompanies({
          q: query.trim(),
          state: filters.state,
          status: filters.status,
          page,
          limit: 10
        });

        if (!cancelled) {
          setCompanies(result.data || []);
          setPagination(result.pagination);
        }
      } catch (err) {
        if (!cancelled) {
          setError("Unable to load companies. Please try again.");
          setCompanies([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, filters, page,refreshKey]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
    setPage(1);
  };

  const clearSearch = () => {
    setQuery("");
    setFilters(initialFilters);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-5">
          <div className="rounded-xl bg-blue-600 p-2.5 text-white">
            <Building2 size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Company Finder
            </h1>
            <p className="text-xs text-slate-500">
              Company directory and intelligent search
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">

        {/* Intro */}
        <section className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Company Directory
          </p>

          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Find the right company.
          </h2>

          <p className="mt-2 text-slate-500">
            Search by company name, previous name or company number.
            Spelling mistakes are okay.
          </p>
        </section>

        {/* Search */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Search size={18} />
            Search companies
          </div>

          <SearchBar
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />

          <div className="mt-5">
            <FilterPanel
              filters={filters}
              states={states}
              statuses={statuses}
              onChange={handleFilterChange}
              onReset={clearSearch}
            />
          </div>

        </section>

        {/* Results */}
        <section className="mt-8">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Search Results
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {loading
                  ? "Searching companies..."
                  : `${pagination.total} matching companies`}
              </p>
            </div>

            {loading && (
              <RefreshCw
                className="animate-spin text-blue-600"
                size={20}
              />
            )}
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {error}
              <button
                onClick={() => setRefreshKey((prev) => prev + 1)}
                className="ml-2 font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-40 animate-pulse rounded-xl bg-slate-200"
                />
              ))}
            </div>
          ) : companies.length > 0 ? (
            <>
              <CompanyList companies={companies} />

              <Pagination
                pagination={pagination}
                onPageChange={setPage}
              />
            </>
          ) : (
            <EmptyState
              query={query}
              onClear={clearSearch}
            />
          )}

        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          Company Finder · Powered by PostgreSQL and Neon
        </footer>

      </main>
    </div>
  );
}