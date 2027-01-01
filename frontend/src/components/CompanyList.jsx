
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