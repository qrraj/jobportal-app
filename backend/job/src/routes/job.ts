import { Router } from "express";
import uploadFile from "../middleware/multer.js";
import { isAuth } from "../middleware/auth.js";
import {
  createCompany,
  createJob,
  deleteCompany,
  getAllActiveJobs,
  getAllCompany,
  getCompanyDetails,
  getsinglejobs,
  updateJob,
} from "../controller/job.js";

const router = Router();

router.post("/company/new", isAuth, uploadFile, createCompany);
router.delete("/company/:companyId", isAuth, deleteCompany);
router.post("/new", isAuth, createJob);
router.put("/:jobId", isAuth, updateJob);
router.get("/company/all", isAuth, getAllCompany);
router.get("/company/:id", isAuth, getCompanyDetails);
router.get("/all", isAuth, getAllActiveJobs);
router.get("/:id", isAuth, getsinglejobs);

export default router;
