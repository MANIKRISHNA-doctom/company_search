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

| Column              | Data Type    | Description                                      |
| ------------------- | ------------ | ------------------------------------------------ |
| company_number      | VARCHAR(30)  | Unique company registration number (Primary Key) |
| name                | TEXT         | Current company name                             |
| old_name            | TEXT         | Previous company name                            |
| state               | VARCHAR(100) | Registered state                                 |
| incorporated        | DATE         | Company incorporation date                       |
| status              | VARCHAR(50)  | Company status                                   |
| paid_up_capital_inr | BIGINT       | Paid-up capital in INR                           |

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

| Parameter | Type    | Required | Description                                           |
| --------- | ------- | -------- | ----------------------------------------------------- |
| q         | String  | No       | Company name, previous name, or company number        |
| state     | String  | No       | Filter by registered state                            |
| status    | String  | No       | Filter by company status                              |
| page      | Integer | No       | Page number (default: 1)                              |
| limit     | Integer | No       | Number of results per page (default: 10, maximum: 50) |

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

| Method | Endpoint                 | Purpose                      |
| ------ | ------------------------ | ---------------------------- |
| GET    | `/api/health`            | Check backend availability   |
| GET    | `/api/companies`         | Search and filter companies  |
| GET    | `/api/companies/filters` | Retrieve states and statuses |

## Fuzzy Search Implementation

The application uses PostgreSQL's `pg_trgm` extension to find similar company names even when users make spelling mistakes.

The similarity function compares text using trigrams (three-character sequences).

For example:

| User Search           | Matching Company                    |
| --------------------- | ----------------------------------- |
| Tata Technologies     | Tata Technologies                   |
| Tata Technolgies      | Tata Technologies                   |
| Tata Tech             | Tata Technologies                   |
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

| Variable     | Description                         |
| ------------ | ----------------------------------- |
| PORT         | Port on which Express runs          |
| DATABASE_URL | Neon PostgreSQL connection string   |
| CLIENT_URL   | Allowed frontend origin(s) for CORS |

### Frontend Environment Variables

| Variable     | Description               |
| ------------ | ------------------------- |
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

| Test Case                    | Expected Result                                |
| ---------------------------- | ---------------------------------------------- |
| Search exact company name    | Matching company displayed                     |
| Search with spelling mistake | Similar company displayed when above threshold |
| Search partial company name  | Relevant matching companies displayed          |
| Search previous company name | Company with matching old name displayed       |
| Search company number        | Matching registration number displayed         |
| Filter by state              | Companies from selected state displayed        |
| Filter by status             | Companies with selected status displayed       |
| Apply multiple filters       | Results satisfy all selected filters           |
| Search unavailable company   | Helpful empty state displayed                  |
| Navigate pagination          | Next or previous result page displayed         |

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
