
import { Building2, MapPin, CalendarDays, Hash } from "lucide-react";

export default function CompanyCard({ company }) {
  const capital = Number(company.paid_up_capital_inr || 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-md">

      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {company.name}
          </h3>

          {company.old_name && (
            <p className="mt-1 text-sm text-slate-500">
              Previously: {company.old_name}
            </p>
          )}
        </div>

        <span
          className={`h-fit w-fit rounded-full px-3 py-1 text-xs font-semibold ${
            company.status?.toLowerCase() === "active"
              ? "bg-green-100 text-green-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {company.status || "Unknown"}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">

        <div className="flex items-start gap-2 text-slate-600">
          <Hash size={17} className="shrink-0 text-slate-400" />
          <div>
            <p className="text-xs text-slate-400">Company Number</p>
            <p className="break-all font-medium text-slate-800">
              {company.company_number}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 text-slate-600">
          <MapPin size={17} className="shrink-0 text-slate-400" />
          <div>
            <p className="text-xs text-slate-400">State</p>
            <p className="font-medium text-slate-800">
              {company.state || "Not available"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 text-slate-600">
          <CalendarDays size={17} className="shrink-0 text-slate-400" />
          <div>
            <p className="text-xs text-slate-400">Incorporated</p>
            <p className="font-medium text-slate-800">
              {company.incorporated
                ? new Date(company.incorporated).toLocaleDateString("en-IN")
                : "Not available"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 text-slate-600">
          <Building2 size={17} className="shrink-0 text-slate-400" />
          <div>
            <p className="text-xs text-slate-400">Paid-up Capital</p>
            <p className="font-medium text-slate-800">
              ₹{capital.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}