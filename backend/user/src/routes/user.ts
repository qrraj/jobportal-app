import { Router } from "express";
import {
  addSkillToUser,
  applyForJob,
  deleteSkills,
  getAllapplications,
  getUserProfile,
  myProfile,
  updatedProfilePic,
  updatedResume,
  updateUserProfile,
} from "../controller/auth.js";
import { isAuth } from "../middleware/auth.js";
import uploadFile from "../middleware/multer.js";

const route = Router();
route.get("/me", isAuth, myProfile);
route.get("/:userId", isAuth, getUserProfile);
route.put("/updated/profile", isAuth, updateUserProfile);
route.put("/updated/pic", uploadFile, isAuth, updatedProfilePic);
route.put("/updated/resume", uploadFile, isAuth, updatedResume);
route.post("/skill/add", isAuth, addSkillToUser);
route.delete("/skill/delete", isAuth, deleteSkills);
route.get("/apply/job", isAuth, applyForJob);
route.get("/application/all", isAuth, getAllapplications);

export default route;
