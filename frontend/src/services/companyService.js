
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