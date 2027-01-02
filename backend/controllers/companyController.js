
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
          OR ${searchExpression} >= 0.13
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
