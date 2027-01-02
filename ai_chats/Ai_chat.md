**You:**

companies.csv

I have attached csv file having company data create sql query to create table and how to add csv file data into neon db table

* * *

**ChatGPT:**

I checked your uploaded **`companies.csv`** file. It contains **600 company records and 7 columns**.

You can import this data into Neon PostgreSQL using two steps:

1. Create a PostgreSQL table in Neon.
2. Import the CSV data into that table.

## 1. CSV file structure

Your CSV contains these columns:

| CSV column | PostgreSQL data type |
| --- | --- |
| company_number | VARCHAR(30) |
| name | TEXT |
| old_name | TEXT |
| state | VARCHAR(100) |
| incorporated | DATE |
| status | VARCHAR(50) |
| paid_up_capital_inr | BIGINT |

I recommend using `company_number` as the primary key because it identifies each company.

## 2. SQL query to create the table in Neon

Open your Neon project, go to **SQL Editor**, and execute this query:

```sql

CREATE TABLE companies (
    company_number VARCHAR(30) PRIMARY KEY,
    name TEXT NOT NULL,
    old_name TEXT,
    state VARCHAR(100),
    incorporated DATE,
    status VARCHAR(50),
    paid_up_capital_inr BIGINT
);

```

## 3. Import CSV data into Neon DB

There are two easy ways to import your file.

### Method 1: Using Neon SQL Editor / Import interface

1. Open your [console.neon.tech](https://console.neon.tech/?utm_source=chatgpt.com).
2. Select your project and database.
3. Open the **Tables** section.
4. Select the `companies` table.
5. Look for the CSV import option, if available in your console interface.
6. Upload `companies.csv`.
7. Map the CSV columns to the corresponding table columns.
8. Start the import.

Make sure `company_number` maps to the primary key column.

### Method 2: Using PostgreSQL command line (recommended)

This method uses PostgreSQL's `psql` utility and is reliable for importing CSV files.

**Step 1: Get your Neon connection string**

In Neon:

1. Open your project.
2. Click **Connect**.
3. Select your database.
4. Copy the connection string.

It will look similar to:

```text
postgresql://username:password@ep-example.region.aws.neon.tech/neondb?sslmode=require
```

**Step 2: Install PostgreSQL client**

If you don't have `psql` installed, install PostgreSQL client tools.

**Step 3: Import the CSV**

Open your terminal and execute:

```bash
psql "YOUR_NEON_CONNECTION_STRING"
```

Once connected, execute:

```sql
\copy companies (
    company_number,
    name,
    old_name,
    state,
    incorporated,
    status,
    paid_up_capital_inr
)
FROM '/path/to/companies.csv'
WITH (
    FORMAT CSV,
    HEADER TRUE,
    NULL ''
);
```

Replace `/path/to/companies.csv` with the actual location of your CSV file.

For example, on Windows:

```sql
\copy companies FROM 'C:/Users/YourName/Downloads/companies.csv' WITH (FORMAT CSV, HEADER TRUE, NULL '');
```

Note: The shorter command assumes the CSV columns are in exactly the same order as the table columns.

## 4. Verify imported data

After importing, execute these queries in Neon SQL Editor.

**Check total records:**

```sql
SELECT COUNT(*) AS total_companies
FROM companies;
```

Expected result:

(600 records)

**View company records:**

```sql
SELECT *
FROM companies
LIMIT 10;
```

**Find active companies:**

```sql
SELECT *
FROM companies
WHERE status = 'Active';
```

**Find companies by state:**

```sql
SELECT *
FROM companies
WHERE state = 'Telangana';
```

**Find companies with highest paid-up capital:**

```sql
SELECT
    name,
    state,
    paid_up_capital_inr
FROM companies
ORDER BY paid_up_capital_inr DESC
LIMIT 10;
```

## 5. Important observations about your CSV

I checked the actual data:

| Validation | Result |
| --- | --- |
| Total records | 600 |
| Total columns | 7 |
| Unique company numbers | 600 |
| Empty old_name values | 510 |
| Duplicate company numbers | 0 |
| Missing incorporation dates | 0 |

The `old_name` column has 510 empty values. These can safely be imported as SQL `NULL` values.

**My recommendation:** Use Method 2 (`psql` with `\copy`). It is straightforward, handles all 600 records, and avoids manually entering company data.

You can also use the Neon SQL Editor for creating the table and checking the imported records.

* * *

**You:**

i successfully added csv data into neon db i have to Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

- Find companies by name, old name or company number, even with a spelling mistake
- Show enough to tell two similar companies apart
- Filter by state and status
- Make it clear when nothing matches, and what to try next so use  tech stack:react,express,tailwind css generate code and also give file structure

* * *

**ChatGPT:**

I'll build this as a complete **React + Express + Tailwind CSS + Neon PostgreSQL** company search application.

For your 600-company dataset, I'll use PostgreSQL's **`pg_trgm` fuzzy text search** extension. This allows users to find companies even when they misspell names, search using old names, or enter an incomplete company number.

### Features included

- Fuzzy search across company name, old name, and company number.
- Typo tolerance, such as `Tata Technolgies` matching `Tata Technologies`.
- Search by partial company number.
- State and company-status filters.
- Clear company details to distinguish similarly named companies.
- Search result count and pagination.
- Helpful empty states with suggestions when no companies match.
- Responsive UI using Tailwind CSS.

## 1. Project architecture

```text

company-search/
│
├── client/                       # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── FilterPanel.jsx
│   │   │   ├── CompanyCard.jsx
│   │   │   ├── CompanyList.jsx
│   │   │   ├── Pagination.jsx
│   │   │   └── EmptyState.jsx
│   │   ├── services/
│   │   │   └── companyService.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── .env
│
├── server/                       # Express backend
│   ├── config/
│   │   └── db.js
│   ├── routes/
│   │   └── companyRoutes.js
│   ├── controllers/
│   │   └── companyController.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── README.md

```

## 2. Database setup

Run this SQL in your Neon SQL Editor.

It enables fuzzy matching and creates indexes to speed up searches.

```sql

-- Enable fuzzy text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Index company names
CREATE INDEX IF NOT EXISTS idx_companies_name_trgm
ON companies USING GIN (LOWER(name) gin_trgm_ops);

-- Index old company names
CREATE INDEX IF NOT EXISTS idx_companies_old_name_trgm
ON companies USING GIN (LOWER(COALESCE(old_name, '')) gin_trgm_ops);

-- Index company numbers
CREATE INDEX IF NOT EXISTS idx_companies_number_trgm
ON companies USING GIN (LOWER(company_number) gin_trgm_ops);

-- Index filters
CREATE INDEX IF NOT EXISTS idx_companies_state
ON companies(state);

CREATE INDEX IF NOT EXISTS idx_companies_status
ON companies(status);

```

## 3. Backend – Express.js

### Step 1: Install dependencies

Inside the `server` directory:

```bash
npm init -y
npm install express pg dotenv cors
npm install --save-dev nodemon
```

Update `server/package.json`:

```json

{
  "name": "company-search-server",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "pg": "^8.13.1"
  },
  "devDependencies": {
    "nodemon": "^3.1.9"
  }
}

```

### Step 2: Configure Neon database connection

**File: `server/.env`**

```env
PORT=5000
DATABASE_URL=postgresql://username:password@your-neon-host/neondb?sslmode=require
```

Replace the connection string with your actual Neon connection string.

Never expose this connection string in your React frontend or commit `.env` to Git.

**File: `server/config/db.js`**

```javascript

import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

pool.on("error", (err) => {
  console.error("Unexpected database error:", err);
});

export default pool;

```

### Step 3: Create company search controller

This is the main search logic.

It searches all three fields and ranks the closest matches first.

**File: `server/controllers/companyController.js`**

```javascript

import pool from "../config/db.js";

export const searchCompanies = async (req, res) => {
  try {
    const {
      q = "",
      state = "",
      status = "",
      page = 1,
      limit = 10
    } = req.query;

    const searchTerm = String(q).trim().slice(0, 150);
    const selectedState = String(state).trim();
    const selectedStatus = String(status).trim();

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const offset = (currentPage - 1) * pageSize;

    const values = [];
    const conditions = [];

    if (selectedState) {
      values.push(selectedState);
      conditions.push(`state = $${values.length}`);
    }

    if (selectedStatus) {
      values.push(selectedStatus);
      conditions.push(`status = $${values.length}`);
    }

    let searchExpression = "0";

    if (searchTerm) {
      values.push(searchTerm.toLowerCase());
      const index = values.length;

      searchExpression = `
        GREATEST(
          similarity(LOWER(name), $${index}),
          similarity(LOWER(COALESCE(old_name, '')), $${index}),
          similarity(LOWER(company_number), $${index})
        )
      `;

      conditions.push(`
        (
          LOWER(name) LIKE '%' || $${index} || '%'
          OR LOWER(COALESCE(old_name, '')) LIKE '%' || $${index} || '%'
          OR LOWER(company_number) LIKE '%' || $${index} || '%'
          OR ${searchExpression} >= 0.18
        )
      `);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const countQuery = `
      SELECT COUNT(*)::int AS total
      FROM companies
      ${whereClause}
    `;

    const countResult = await pool.query(
      countQuery,
      values
    );

    const total = countResult.rows[0].total;

    const dataValues = [...values, pageSize, offset];

    const dataQuery = `
      SELECT
        company_number,
        name,
        old_name,
        state,
        incorporated,
        status,
        paid_up_capital_inr,
        ${searchExpression} AS match_score
      FROM companies
      ${whereClause}
      ORDER BY
        match_score DESC,
        name ASC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `;

    const result = await pool.query(
      dataQuery,
      dataValues
    );

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    });

  } catch (error) {
    console.error("Company search error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to search companies. Please try again."
    });
  }
};

// Get unique states and statuses for filters
export const getCompanyFilters = async (req, res) => {
  try {
    const [states, statuses] = await Promise.all([
      pool.query(`
        SELECT DISTINCT state
        FROM companies
        WHERE state IS NOT NULL AND state <> ''
        ORDER BY state
      `),
      pool.query(`
        SELECT DISTINCT status
        FROM companies
        WHERE status IS NOT NULL AND status <> ''
        ORDER BY status
      `)
    ]);

    res.json({
      states: states.rows.map(row => row.state),
      statuses: statuses.rows.map(row => row.status)
    });

  } catch (error) {
    console.error("Filter error:", error);

    res.status(500).json({
      message: "Unable to load filters"
    });
  }
};

```

**How fuzzy search works:**

| Search input | Expected behavior |
| --- | --- |
| Tata Technologies | Exact/partial match |
| Tata Technolgies | Finds Tata Technologies |
| Tata Tech | Finds matching names |
| Previous company name | Searches `old_name` |
| Partial company number | Finds matching number |

The `0.18` similarity threshold is a starting point. You can tune it after testing against your actual company names.

### Step 4: Create API routes

**File: `server/routes/companyRoutes.js`**

```javascript

import express from "express";
import {
  searchCompanies,
  getCompanyFilters
} from "../controllers/companyController.js";

const router = express.Router();

router.get("/", searchCompanies);
router.get("/filters", getCompanyFilters);

export default router;

```

### Step 5: Create Express server

**File: `server/server.js`**

```javascript

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import companyRoutes from "./routes/companyRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "Company search API is running" });
});

app.use("/api/companies", companyRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

```

Your API endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/companies?q=tata` | Search companies |
| GET | `/api/companies?state=Telangana` | Filter by state |
| GET | `/api/companies?status=Active` | Filter by status |
| GET | `/api/companies?q=tata&state=Telangana` | Combined search |
| GET | `/api/companies/filters` | Get filter options |

Example API response:

```json
{
  "success": true,
  "data": [
    {
      "company_number": "U12345TG2020PTC123456",
      "name": "Tata Technologies Limited",
      "old_name": null,
      "state": "Telangana",
      "incorporated": "2020-01-15",
      "status": "Active",
      "paid_up_capital_inr": "5000000",
      "match_score": 0.85
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

*The response above is illustrative, not a record verified from your database.*

---

## 4. Frontend – React + Tailwind CSS

### Step 1: Create React project

From the project root:

```bash
npm create vite@latest client -- --template react
cd client
npm install
npm install lucide-react
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

**File: `client/.env`**

```env
VITE_API_URL=http://localhost:5000/api
```

**File: `client/tailwind.config.js`**

```javascript

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {}
  },
  plugins: []
};

```

**File: `client/src/index.css`**

```css

@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
}

* {
  box-sizing: border-box;
}

button, input, select {
  font: inherit;
}

```

### Step 2: Create API service

**File: `client/src/services/companyService.js`**

```javascript

const API_URL = import.meta.env.VITE_API_URL;

export async function searchCompanies(params) {
  const query = new URLSearchParams(params);

  const response = await fetch(
    `${API_URL}/companies?${query.toString()}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch companies");
  }

  return response.json();
}

export async function getCompanyFilters() {
  const response = await fetch(
    `${API_URL}/companies/filters`
  );

  if (!response.ok) {
    throw new Error("Failed to load filters");
  }

  return response.json();
}

```

### Step 3: Search bar component

**File: `client/src/components/SearchBar.jsx`**

```jsx

import { Search, X } from "lucide-react";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative w-full">
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        size={20}
      />

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search company name, old name or company number..."
        className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
      />

      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          aria-label="Clear search"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}

```

### Step 4: Filter panel

**File: `client/src/components/FilterPanel.jsx`**

```jsx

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

```

### Step 5: Company card component

The card shows enough information to differentiate similar companies.

**File: `client/src/components/CompanyCard.jsx`**

```jsx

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

```

### Step 6: Company list component

**File: `client/src/components/CompanyList.jsx`**

```jsx

import CompanyCard from "./CompanyCard";

export default function CompanyList({ companies }) {
  return (
    <div className="space-y-4">
      {companies.map((company) => (
        <CompanyCard
          key={company.company_number}
          company={company}
        />
      ))}
    </div>
  );
}

```

### Step 7: Empty state component

This is important because users should know what to try next when they cannot find a company.

**File: `client/src/components/EmptyState.jsx`**

```jsx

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

```

### Step 8: Pagination component

**File: `client/src/components/Pagination.jsx`**

```jsx

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ pagination, onPageChange }) {
  const { page, totalPages, total } = pagination;

  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-slate-500">
        Page {page} of {totalPages} · {total} companies
      </p>

      <div className="flex items-center gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft size={18} />
        </button>

        <span className="px-3 text-sm font-medium">
          {page} / {totalPages}
        </span>

        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

```

### Step 9: Main application

This component connects the search bar, filters, API, company cards, and pagination.

**File: `client/src/App.jsx`**

```jsx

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
  }, [query, filters, page]);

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
                onClick={() => {
                  setPage((p) => p);
                  setError("");
                }}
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

```

### Step 10: React entry point

**File: `client/src/main.jsx`**

```jsx

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

```

---

## 5. Run the application

Your final project should look like this:

```text

company-search/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── FilterPanel.jsx
│   │   │   ├── CompanyCard.jsx
│   │   │   ├── CompanyList.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   └── Pagination.jsx
│   │   ├── services/
│   │   │   └── companyService.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env
│   └── package.json
│
└── server/
    ├── config/
    │   └── db.js
    ├── controllers/
    │   └── companyController.js
    ├── routes/
    │   └── companyRoutes.js
    ├── server.js
    ├── .env
    └── package.json

```

**Terminal 1 – Start backend**

```bash
cd company-search/server
npm run dev
```

Expected:

```text
Server running on port 5000
```

**Terminal 2 – Start frontend**

```bash
cd company-search/client
npm run dev
```

Open:

(

localhost

)

## 6. Test the search functionality

Once both servers are running, test these scenarios:

| Test | Input | Expected result |
| --- | --- | --- |
| Exact search | Tata Technologies | Matching company |
| Typo search | Tata Technolgies | Similar company |
| Partial search | Tata Tech | Matching companies |
| Old name | Previous company name | Matching company |
| Company number | Partial CIN | Matching company |
| State filter | Telangana | Telangana companies |
| Status filter | Active | Active companies |
| Combined filter | Tata + Telangana + Active | Matching filtered results |
| No match | XYZ123456789 | Helpful empty state |

## 7. One small improvement: Retry functionality

In `App.jsx`, add this state:

```jsx
const [refreshKey, setRefreshKey] = useState(0);
```

Update the search effect dependency:

```jsx
}, [query, filters, page, refreshKey]);
```

Replace the Retry button with:

```jsx
<button
  onClick={() => setRefreshKey((prev) => prev + 1)}
  className="ml-2 font-semibold underline"
>
  Retry
</button>
```

This ensures Retry actually makes another API request.

## 8. Important improvements before production

A few things worth considering:

1. **Search accuracy:** Test the `0.18` similarity threshold with different misspellings. Too low can produce irrelevant results; too high can miss valid matches.
2. **Search ranking:** Consider prioritizing exact company-number matches, followed by exact names, partial names, and fuzzy matches.
3. **Security:** Keep Neon credentials exclusively in the backend, validate filter values, and configure CORS for your deployed frontend domain.
4. **Performance:** Your dataset has only 600 records, so this architecture should be sufficient without introducing Elasticsearch or another search engine.
5. **Data accuracy:** Show company number, state, incorporation date, old name and capital together to help users distinguish similarly named companies.

**One technical note:** The current implementation uses a combined similarity score, so a strong match in any one field can surface a company. For production, field-specific ranking will make the results more predictable.

## 9. Final architecture

**React + Tailwind CSS**

Search · Filters · Company cards · Pagination

↓

(REST API)

**Express.js + Node.js**

Search controller · Filtering · Ranking · API responses

↓

(PostgreSQL queries)

**Neon PostgreSQL**

600 companies · pg_trgm · GIN indexes

**My recommendation:** Build and test this version first. The next valuable enhancement would be highlighting which part of the company record matched the search, such as *Matched previous name* or *Matched company number*. This will make it easier for users to trust the search results.

* * *

**You:**

i have build according to above code but in react showing error as  [vite] (client) Pre-transform error: Failed to resolve import "lucide-react" from "src/components/FilterPanel.jsx". Does the file exist?
  Plugin: vite:import-analysis
  File: C:/Users/mani krishna/Downloads/web_development/company_search/frontend/src/components/FilterPanel.jsx:2:23
  1  |  import { Filter } from "lucide-react";
     |                          ^
  2  |  var _jsxFileName = "C:/Users/mani krishna/Downloads/web_development/company_search/frontend/src/components/FilterPane...
  3  |  import { jsxDEV as _jsxDEV } from "react/jsx-dev-runtime"; (x105)

* * *

**ChatGPT:**

This error occurs because **`lucide-react` is not installed in your React frontend project**, or it was installed in a different folder.

Your components are importing icons like this:

```jsx
import { Filter } from "lucide-react";
```

Vite cannot find that package.

## Solution 1: Install lucide-react (recommended)

Open your terminal in your **frontend folder**:

```bash
cd "C:/Users/mani krishna/Downloads/web_development/company_search/frontend"
```

Run:

```bash
npm install lucide-react
```

After installation, restart your React development server:

```bash
npm run dev
```

This should resolve the error.

## Solution 2: Verify installation

Run:

```bash
npm list lucide-react
```

If installed correctly, you should see something similar to:

```text
frontend
└── lucide-react@0.x.x
```

Also verify that your `frontend/package.json` contains:

```json
"dependencies": {
  "lucide-react": "^0.x.x"
}
```

The exact version may differ.

## Solution 3: If the error still appears

Try reinstalling your dependencies:

```bash
rm -rf node_modules package-lock.json
npm install
npm install lucide-react
npm run dev
```

For Windows PowerShell, use these commands instead:

```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
npm install lucide-react
npm run dev
```

## My recommendation

Since your project has separate frontend and backend folders, make sure you install frontend dependencies inside `frontend`, not in the project root or backend folder.

**Expected project structure**

**company_search/**

**frontend/** · (Install here)

node_modules/lucide-react/

src/components/

package.json

**backend/**

**Try Solution 1 first.** It should fix your specific error without changing any React code.

* * *

**You:**

in csv file row 7 have old have as Harbourly Electricals Private Limited but in created table it is showing null why and how to solve it

* * *

**ChatGPT:**

I checked your original `companies.csv` file. The value is present, but there is a small row-number difference.

**The company is actually at CSV row 7 (counting the header), which is DataFrame index 5.**

Here is the record from your CSV:

| Column | Value |
| --- | --- |
| company_number | U16488TG1997PTC100685 |
| name | Manthan Logistics Private Limited |
| old_name | **Harbourly Electricals Private Limited** |
| state | Telangana |
| incorporated | 1997-10-23 |
| status | Active |

So the original CSV data is correct.

## 1. First, check the record in Neon

Run this query in Neon SQL Editor:

```sql
SELECT
    company_number,
    name,
    old_name
FROM companies
WHERE company_number = 'U16488TG1997PTC100685';
```

If `old_name` returns `NULL`, the value was not imported correctly.

## 2. Fix the existing record

You can directly update that record without importing the entire CSV again.

Run:

```sql
UPDATE companies
SET old_name = 'Harbourly Electricals Private Limited'
WHERE company_number = 'U16488TG1997PTC100685';
```

## 3. Verify the correction

```sql
SELECT *
FROM companies
WHERE company_number = 'U16488TG1997PTC100685';
```

You should now see:

(Corrected)

`Harbourly Electricals Private Limited`

## 4. Why did this happen?

Possible reasons include:

- CSV column mapping was incorrect during import.
- The `old_name` column was skipped during import.
- The CSV importer interpreted an empty or incorrectly mapped field as NULL.
- Column ordering did not match the database table.

## 5. Important: Check all old company names

Run this query to check how many old names were imported:

```sql
SELECT
    COUNT(*) AS total_companies,
    COUNT(old_name) AS companies_with_old_names,
    COUNT(*) FILTER (
        WHERE old_name IS NULL
    ) AS companies_without_old_names
FROM companies;
```

Your original CSV has **90 populated old-name records** and 510 empty old-name records.

Therefore, Neon should show:

- Companies with old names: 90
- Companies without old names: 510

If the count is less than 90, some additional records may have been imported incorrectly.

**My recommendation:** Run the count query first. If fewer than 90 old names are present, we should investigate the CSV import mapping rather than correcting only one company.

* * *

**You:**

![Image 1](https://chatgpt.com/backend-api/estuary/content?id=file_00000000c5dc91fa8a009310e9b69d59&ts=499691&p=fs&cid=1&sig=eed5eff5154299fe4a6378e93b1eb0788531098f8a5ad3197a9554c2bbd4d32e&v=0)

how to deploy frontend and backend .What we have to change for deploying and use vercel for frontend and  render for backend

* * *

**ChatGPT:**

You can deploy your company search application using:

- **Frontend:** 
  > Interactive content unavailable: Entity
- **Backend:** 
  > Interactive content unavailable: Entity
- **Database:** 
  > Interactive content unavailable: Entity

You do not need to move your existing 600 company records from Neon. Your deployed backend will connect to the same Neon database.

**Deployment architecture**

**Vercel – React frontend**

Your public website

↓

(HTTPS API requests)

**Render – Express backend**

Search API and business logic

↓

(PostgreSQL connection)

**Neon – PostgreSQL database**

Your existing 600 companies

I'll explain exactly what files to change and how to deploy each part.

# Step 1. Prepare your project structure

Your project should look like this:

```text
company_search/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env
│
└── backend/
    ├── config/
    │   └── db.js
    ├── controllers/
    │   └── companyController.js
    ├── routes/
    │   └── companyRoutes.js
    ├── server.js
    ├── package.json
    └── .env
```

Make sure both folders have their own `package.json`.

# Step 2. Push your project to GitHub

Both Vercel and Render can deploy directly from GitHub.

1. Create a GitHub repository named `company-search`.
2. Open your project folder in VS Code.
3. Create a `.gitignore` file in the root.

**File: `.gitignore`**

```gitignore
node_modules/
.env
.env.local
dist/
.DS_Store
```

Make sure your frontend and backend `.env` files are not uploaded.

Open the terminal in your root project directory:

```bash
git init

git add .

git commit -m "Initial company search application"

git branch -M main

git remote add origin YOUR_GITHUB_REPOSITORY_URL

git push -u origin main
```

Replace the repository URL with your actual GitHub repository URL.

# Step 3. Deploy backend on Render

Deploy the backend first because the frontend needs its public API URL.

Open [Render Dashboard](https://render.com/?utm_source=chatgpt.com).

### 3.1 Create a Web Service

1. Sign in using your GitHub account.
2. Click **New +**.
3. Select **Web Service**.
4. Connect your `company-search` GitHub repository.
5. Configure these settings:

**Render configuration**

| Setting | Value |
| --- | --- |
| Name | company-search-api |
| Language | Node |
| Branch | main |
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

(Important)

Set Root Directory to backend because your Express application is inside that folder.

These settings follow Render's Node/Express deployment process. 

[Render Docs](https://render.com/docs/deploy-node-express-app?utm_source=chatgpt.com) · [Render Docs](https://render.com/docs/web-services?utm_source=chatgpt.com)

### 3.2 Update backend server.js

Make one important change to your existing `backend/server.js`.

Replace it with:

**File: `backend/server.js`**

```javascript

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import companyRoutes from "./routes/companyRoutes.js";

dotenv.config();

const app = express();

const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .split(",")
  .map(origin => origin.trim().replace(/\/$/, ""));

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests without an Origin header, such as health checks.
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.replace(/\/$/, "");

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  }
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Company search API is running"
  });
});

app.use("/api/companies", companyRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

```

Why change this?

- Render provides the port through `process.env.PORT`.
- `0.0.0.0` makes the server accessible to Render's network.
- CORS allows requests from your deployed Vercel frontend.

Render requires web services to bind to the assigned port. 

[Render Docs](https://render.com/docs/web-services?utm_source=chatgpt.com) · [Render Docs](https://render.com/docs/multi-service-architecture?utm_source=chatgpt.com)

### 3.3 Configure Render environment variables

Go to:

**Render → Your Web Service → Environment → Add Environment Variable**

Add these:

| Key | Value |
| --- | --- |
| `DATABASE_URL` | Your Neon PostgreSQL connection string |
| `CLIENT_URL` | Your future Vercel frontend URL |

For now, you can temporarily set:

```env
CLIENT_URL=http://localhost:5173
```

Later, replace it with your actual Vercel domain.

For `DATABASE_URL`, copy the connection string from:

Neon → Project → Connect → Connection string.

Example format:

```env
DATABASE_URL=postgresql://username:password@your-neon-host/neondb?sslmode=require
```

Do not put the Neon connection string in your frontend.

### 3.4 Deploy backend

Click **Create Web Service**.

Wait for the deployment to finish.

Render will give you a URL similar to:

```text
https://company-search-api.onrender.com
```

(Backend deployed)

### 3.5 Test your backend

Open this URL in your browser:

```text
https://company-search-api.onrender.com/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "Company search API is running"
}
```

Now test your company search:

```text
https://company-search-api.onrender.com/api/companies?q=tata
```

You should receive JSON containing your company search results.

---

# Step 4. Prepare frontend for Vercel

Now we need to tell React to communicate with your deployed Render backend instead of localhost.

### 4.1 Update API service

Open:

`frontend/src/services/companyService.js`

Replace the first line with:

```javascript
const API_URL = import.meta.env.VITE_API_URL;
```

Your complete service should look like this:

```javascript

const API_URL = import.meta.env.VITE_API_URL;

export async function searchCompanies(params) {
  const query = new URLSearchParams(params);

  const response = await fetch(
    `${API_URL}/companies?${query.toString()}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch companies");
  }

  return response.json();
}

export async function getCompanyFilters() {
  const response = await fetch(
    `${API_URL}/companies/filters`
  );

  if (!response.ok) {
    throw new Error("Failed to load filters");
  }

  return response.json();
}

```

### 4.2 Understand the environment variable

Your local `frontend/.env` should contain:

```env
VITE_API_URL=http://localhost:5000/api
```

For production, we will configure:

```env
VITE_API_URL=https://company-search-api.onrender.com/api
```

Replace the URL with your actual Render backend URL.

**Important:** Do not hardcode the Render URL in your React components. Configure it through Vercel environment variables instead.

Vite exposes variables prefixed with `VITE_` to the browser, so only put public configuration such as your API URL there. Never put database credentials in frontend variables. 

[Vite](https://vite.dev/guide/env-and-mode?utm_source=chatgpt.com) · [Vercel Documentation](https://vercel.com/docs/frameworks/frontend/vite?utm_source=chatgpt.com)

# Step 5. Deploy frontend on Vercel

Open [Vercel Dashboard](https://vercel.com/?utm_source=chatgpt.com).

### 5.1 Import GitHub project

1. Sign in using GitHub.
2. Click **Add New → Project**.
3. Select your `company-search` repository.
4. Click Import.

### 5.2 Configure frontend deployment

Set these values:

**Vercel configuration**

| Setting | Value |
| --- | --- |
| Project Name | company-search |
| Framework Preset | Vite |
| Root Directory | `frontend` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

(Important)

Root Directory must be frontend, not your main project folder.

### 5.3 Add frontend environment variable

Before clicking Deploy, open **Environment Variables**.

Add:

| Name | Value |
| --- | --- |
| `VITE_API_URL` | `https://company-search-api.onrender.com/api` |

Replace the URL with your actual Render URL.

Select Production (and Preview if you want preview deployments to work).

Click **Deploy**.

Vercel will install dependencies, build your React application and publish it. 

[Vercel Documentation](https://vercel.com/docs/frameworks/frontend/vite?utm_source=chatgpt.com) · [Vite](https://vite.dev/guide/static-deploy.html?utm_source=chatgpt.com)

(Frontend deployed)

You will get a URL similar to:

```text
https://company-search.vercel.app
```

---

# Step 6. Update CORS in Render

This is a very important step.

Your frontend is now hosted on Vercel, but your backend currently allows localhost.

Go to:

**Render → company-search-api → Environment**

Update `CLIENT_URL`:

```env
CLIENT_URL=https://company-search.vercel.app
```

Use your actual Vercel URL.

Save the changes. Render will redeploy your backend.

If you want to support both local development and production, you can use:

```env
CLIENT_URL=http://localhost:5173,https://company-search.vercel.app
```

Your updated server code supports multiple origins.

# Step 7. Test your deployed application

Now open your Vercel website.

**Deployment checklist** · (Test these)

0 of 9 completed · 0%

- [ ] Frontend website opens successfully

- [ ] Backend health API returns success

- [ ] Company search returns database records

- [ ] Typo-based search works

- [ ] State filter works

- [ ] Status filter works

- [ ] Combined search and filters work

- [ ] Empty search results show helpful message

- [ ] Pagination works

## Step 8. Common deployment errors and solutions

| Error | Solution |
| --- | --- |
| Failed to fetch | Check Render URL and CORS |
| 404 API error | Check `/api/companies` route |
| 500 Internal Server Error | Check Render logs and Neon connection |
| Database connection failed | Verify `DATABASE_URL` |
| `process.env.PORT` error | Use Render's assigned port |
| Frontend still calls localhost | Check Vercel `VITE_API_URL` |
| Changes not reflecting | Redeploy after changing environment variables |

**Important:** When you change Vercel environment variables, you must redeploy for the new values to take effect. 

[Vercel Documentation](https://vercel.com/docs/environment-variables/managing-environment-variables?utm_source=chatgpt.com) · [Render Docs](https://render.com/docs/web-services?utm_source=chatgpt.com)

Also, Render's free web services can spin down after 15 minutes of inactivity, so the first request after a period of inactivity may take longer. 

[Render Docs](https://render.com/docs/your-first-deploy?utm_source=chatgpt.com)

---

# Step 9. Final deployment URLs

Your final setup will look like this:

| Component | Hosting | URL |
| --- | --- | --- |
| React frontend | Vercel | `https://company-search.vercel.app` |
| Express backend | Render | `https://company-search-api.onrender.com` |
| PostgreSQL | Neon | Existing database |

Useful deployment documentation:

- [Vercel – Deploy Vite application](https://vercel.com/docs/frameworks/frontend/vite?utm_source=chatgpt.com)
- [Render – Deploy Express application](https://render.com/docs/deploy-node-express-app?utm_source=chatgpt.com)
- [Render – Web Services configuration](https://render.com/docs/web-services?utm_source=chatgpt.com)
- [Vercel – Environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables?utm_source=chatgpt.com)

---

## One more observation about your company table screenshot

In the screenshot you shared, `Harbourly Electricals Private ...` is visible but truncated because the column is narrow. That is not a NULL value.

The other rows showing `NULL` are separate records with empty old-name values. Your frontend should display the previous name only when it exists.

For example:

```jsx
{company.old_name && (
  <p>
    Previously: {company.old_name}
  </p>
)}
```

This is already handled in the CompanyCard component.

**My recommended deployment order:**

1. Push updated code to GitHub.
2. Deploy backend on Render.
3. Test backend health and API.
4. Deploy frontend on Vercel.
5. Add Vercel URL to Render's `CLIENT_URL`.
6. Test the complete application.

One important thing: **Never upload your `.env` files or Neon database password to GitHub.**

* * *

**You:**

Create a README file for my project. Include the architecture, API endpoints (with explanations of what each endpoint does), the tech stack used, the database table schema, and an overview of what the application does

* * *

**ChatGPT:**

Here is a complete, GitHub-ready `README.md` for your **Company Search Application**. It covers the project overview, architecture, tech stack, API documentation, database schema, installation, and deployment.

Create a file named `README.md` in your project's root directory.

# Company Search Application

A full-stack company search application that helps users find companies from a database of 600 records using company name, previous company name, or company registration number.

The application supports fuzzy search to handle spelling mistakes, state and company-status filters, pagination, and detailed company information to help users identify the correct company.

## Features

- **Intelligent Company Search:** Search companies using their current name, previous name, or company number.
- **Fuzzy Search:** Find companies even when search terms contain spelling mistakes.
- **Partial Search:** Search using incomplete company names or company numbers.
- **State Filter:** Filter companies based on their registered state.
- **Status Filter:** Filter companies based on their current status.
- **Company Details:** Display company number, current name, previous name, state, incorporation date, status, and paid-up capital.
- **Pagination:** Display search results across multiple pages.
- **Search Result Count:** Show the total number of matching companies.
- **Empty State Handling:** Display helpful suggestions when no companies match the search.
- **Responsive Design:** Provide a user-friendly interface across different screen sizes.

## Tech Stack

### Frontend

- React.js – Building the user interface.
- Vite – Frontend development and build tool.
- Tailwind CSS – Styling and responsive layouts.
- Lucide React – Icons.
- JavaScript – Application logic.
- Fetch API – Communicating with the backend.

### Backend

- Node.js – JavaScript runtime.
- Express.js – Building REST APIs.
- PostgreSQL – Database query execution.
- node-postgres (`pg`) – Connecting Express to PostgreSQL.
- CORS – Managing cross-origin requests.
- dotenv – Managing environment variables.

### Database

- Neon PostgreSQL – Cloud-hosted PostgreSQL database.
- PostgreSQL `pg_trgm` extension – Fuzzy text matching.
- GIN Indexes – Improving text search performance.

### Deployment

- Vercel – Frontend hosting.
- Render – Backend hosting.
- Neon – Database hosting.
- GitHub – Source code management.

## System Architecture

The application follows a three-tier architecture.

```text
                 USER
                   |
                   v
       +-----------------------+
       |   React Frontend      |
       |   Vercel              |
       |                       |
       | - Search Bar          |
       | - State Filter        |
       | - Status Filter       |
       | - Company Cards       |
       | - Pagination          |
       +-----------------------+
                   |
                   | HTTP REST API
                   v
       +-----------------------+
       |   Express Backend     |
       |   Render              |
       |                       |
       | - API Routes          |
       | - Search Controller   |
       | - Fuzzy Search Logic  |
       | - Filtering           |
       | - Pagination          |
       +-----------------------+
                   |
                   | PostgreSQL Queries
                   v
       +-----------------------+
       |   Neon PostgreSQL     |
       |                       |
       | - Companies Table     |
       | - pg_trgm Extension   |
       | - GIN Indexes         |
       +-----------------------+
```

### Application Workflow

1. The user enters a company name, previous name, or company number in the search bar.
2. The React frontend sends a request to the Express backend.
3. Express receives the search query and selected filters.
4. The backend executes PostgreSQL queries against the Neon database.
5. PostgreSQL performs partial and fuzzy text matching using the `pg_trgm` extension.
6. Matching records are ranked and returned to the frontend.
7. React displays the results as company cards.
8. If no matching companies are found, the application displays suggestions to refine the search.

## Project Structure

```text
company_search/
│
├── frontend/
│   ├── public/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── FilterPanel.jsx
│   │   │   ├── CompanyCard.jsx
│   │   │   ├── CompanyList.jsx
│   │   │   ├── Pagination.jsx
│   │   │   └── EmptyState.jsx
│   │   │
│   │   ├── services/
│   │   │   └── companyService.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── .env
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   └── companyController.js
│   │
│   ├── routes/
│   │   └── companyRoutes.js
│   │
│   ├── server.js
│   ├── .env
│   └── package.json
│
├── .gitignore
└── README.md
```

## Database Schema

The application uses a PostgreSQL database hosted on Neon.

### Table Name: `companies`

The `companies` table stores information about the 600 companies.

| Column | Data Type | Description |
|---|---|---|
| company_number | VARCHAR(30) | Unique company registration number (Primary Key) |
| name | TEXT | Current company name |
| old_name | TEXT | Previous company name |
| state | VARCHAR(100) | Registered state |
| incorporated | DATE | Company incorporation date |
| status | VARCHAR(50) | Company status |
| paid_up_capital_inr | BIGINT | Paid-up capital in INR |

### SQL Table Creation

```sql
CREATE TABLE companies (
    company_number VARCHAR(30) PRIMARY KEY,
    name TEXT NOT NULL,
    old_name TEXT,
    state VARCHAR(100),
    incorporated DATE,
    status VARCHAR(50),
    paid_up_capital_inr BIGINT
);
```

### Search Optimization

The PostgreSQL `pg_trgm` extension is used to support fuzzy text matching.

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
```

GIN indexes are created to improve search performance.

```sql
CREATE INDEX IF NOT EXISTS idx_companies_name_trgm
ON companies USING GIN (LOWER(name) gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_companies_old_name_trgm
ON companies USING GIN (
    LOWER(COALESCE(old_name, '')) gin_trgm_ops
);

CREATE INDEX IF NOT EXISTS idx_companies_number_trgm
ON companies USING GIN (
    LOWER(company_number) gin_trgm_ops
);

CREATE INDEX IF NOT EXISTS idx_companies_state
ON companies(state);

CREATE INDEX IF NOT EXISTS idx_companies_status
ON companies(status);
```

## API Documentation

The backend exposes REST API endpoints through Express.js.

### Base URL

Local development:

```text
http://localhost:5000/api
```

Production:

```text
https://YOUR-RENDER-BACKEND-URL/api
```

### 1. Search Companies

**Endpoint:**

```http
GET /api/companies
```

**Description:**

Searches companies by current name, previous name, or company registration number.

Supports fuzzy matching, partial matching, state filtering, status filtering, and pagination.

**Query Parameters:**

| Parameter | Type | Required | Description |
|---|---|---|---|
| q | String | No | Company name, previous name, or company number |
| state | String | No | Filter by registered state |
| status | String | No | Filter by company status |
| page | Integer | No | Page number (default: 1) |
| limit | Integer | No | Number of results per page (default: 10, maximum: 50) |

**Example Requests:**

Search by company name:

```http
GET /api/companies?q=tata
```

Search with spelling mistakes:

```http
GET /api/companies?q=Tata%20Technolgies
```

Search by previous company name:

```http
GET /api/companies?q=Harbourly%20Electricals
```

Search by company registration number:

```http
GET /api/companies?q=U16488TG
```

Filter by state:

```http
GET /api/companies?state=Telangana
```

Filter by status:

```http
GET /api/companies?status=Active
```

Combined search and filters:

```http
GET /api/companies?q=tata&state=Telangana&status=Active&page=1&limit=10
```

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "company_number": "U12345TG2020PTC123456",
      "name": "Example Technologies Private Limited",
      "old_name": null,
      "state": "Telangana",
      "incorporated": "2020-01-15",
      "status": "Active",
      "paid_up_capital_inr": "5000000",
      "match_score": 0.85
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

*The response is illustrative and does not represent a verified database record.*

### 2. Get Company Filters

**Endpoint:**

```http
GET /api/companies/filters
```

**Description:**

Retrieves unique state and company-status values from the database.

The frontend uses this endpoint to dynamically populate the state and status dropdown filters.

**Example Response:**

```json
{
  "states": [
    "Gujarat",
    "Karnataka",
    "Tamil Nadu",
    "Telangana",
    "Uttar Pradesh"
  ],
  "statuses": [
    "Active",
    "Inactive"
  ]
}
```

*Values above are illustrative.*

### 3. Health Check

**Endpoint:**

```http
GET /api/health
```

**Description:**

Checks whether the Express backend is running.

Useful for monitoring the backend deployment and testing API availability.

**Example Response:**

```json
{
  "success": true,
  "message": "Company search API is running"
}
```

### API Endpoint Summary

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend availability |
| GET | `/api/companies` | Search and filter companies |
| GET | `/api/companies/filters` | Retrieve states and statuses |

## Fuzzy Search Implementation

The application uses PostgreSQL's `pg_trgm` extension to find similar company names even when users make spelling mistakes.

The similarity function compares text using trigrams (three-character sequences).

For example:

| User Search | Matching Company |
|---|---|
| Tata Technologies | Tata Technologies |
| Tata Technolgies | Tata Technologies |
| Tata Tech | Tata Technologies |
| Harbourly Electricals | Company with matching previous name |

The backend calculates the highest similarity score across:

- Current company name
- Previous company name
- Company registration number

The starting similarity threshold is `0.18`.

Results are sorted by similarity score, with the highest-scoring matches appearing first.

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git
- PostgreSQL-compatible Neon database account

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL

cd company_search
```

### 2. Setup Backend

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=5000

DATABASE_URL=your_neon_database_connection_string

CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Install Lucide React:

```bash
npm install lucide-react
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## Environment Variables

### Backend Environment Variables

| Variable | Description |
|---|---|
| PORT | Port on which Express runs |
| DATABASE_URL | Neon PostgreSQL connection string |
| CLIENT_URL | Allowed frontend origin(s) for CORS |

### Frontend Environment Variables

| Variable | Description |
|---|---|
| VITE_API_URL | Backend REST API base URL |

**Security Note:** Never expose your Neon database connection string or password in frontend code or commit `.env` files to GitHub.

## Deployment

The application is deployed using Vercel, Render, and Neon.

### Frontend Deployment – Vercel

1. Push the frontend and backend code to GitHub.
2. Import the GitHub repository into Vercel.
3. Set the root directory to `frontend`.
4. Select Vite as the framework preset.
5. Set the build command to `npm run build`.
6. Set the output directory to `dist`.
7. Configure the environment variable:

```env
VITE_API_URL=https://YOUR-RENDER-BACKEND-URL/api
```

8. Deploy the frontend.

### Backend Deployment – Render

1. Connect the GitHub repository to Render.
2. Create a new Web Service.
3. Set the root directory to `backend`.
4. Set the build command to `npm install`.
5. Set the start command to `npm start`.
6. Configure the environment variables:

```env
DATABASE_URL=your_neon_database_connection_string

CLIENT_URL=https://YOUR-VERCEL-FRONTEND-URL
```

7. Deploy the backend.

### Database – Neon

The application connects to the existing Neon PostgreSQL database containing the company records.

No database migration or data re-import is required when deploying the frontend and backend, provided the deployed backend uses the existing database connection string.

## Testing

The following scenarios can be used to test the application:

| Test Case | Expected Result |
|---|---|
| Search exact company name | Matching company displayed |
| Search with spelling mistake | Similar company displayed when above threshold |
| Search partial company name | Relevant matching companies displayed |
| Search previous company name | Company with matching old name displayed |
| Search company number | Matching registration number displayed |
| Filter by state | Companies from selected state displayed |
| Filter by status | Companies with selected status displayed |
| Apply multiple filters | Results satisfy all selected filters |
| Search unavailable company | Helpful empty state displayed |
| Navigate pagination | Next or previous result page displayed |

## Future Improvements

Potential enhancements include:

- Highlighting the matching text in search results.
- Showing why a company matched (current name, old name, or registration number).
- Improving fuzzy search ranking with field-specific priorities.
- Adding company detail pages.
- Adding sorting by incorporation date and paid-up capital.
- Adding automated backend and frontend tests.
- Adding rate limiting and stronger API validation.
- Supporting downloadable company search results.

## Project Information

**Project Name:** Company Search Application

**Application Type:** Full-Stack Web Application

**Database:** Neon PostgreSQL

**Frontend Hosting:** Vercel

**Backend Hosting:** Render

**Source Code:** GitHub

**Dataset:** 600 company records

---

## License

This project was developed as a company search application using React, Express.js, Tailwind CSS, and Neon PostgreSQL.

Add an appropriate open-source license if you intend to distribute or reuse the project publicly.

## Final project checklist

Before pushing the README to GitHub, update these placeholders:

- `YOUR_GITHUB_REPOSITORY_URL`
- `YOUR-RENDER-BACKEND-URL`
- `YOUR-VERCEL-FRONTEND-URL`

**To add it to GitHub:**

```bash
git add README.md
git commit -m "Add project documentation"
git push origin main
```

Your GitHub repository will automatically display the README on its homepage.