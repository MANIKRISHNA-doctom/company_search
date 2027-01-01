
import express from "express";
import {
  searchCompanies,
  getCompanyFilters
} from "../controllers/companyController.js";

const router = express.Router();

router.get("/", searchCompanies);
router.get("/filters", getCompanyFilters);

export default router;