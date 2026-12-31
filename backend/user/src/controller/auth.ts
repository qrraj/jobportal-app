import type { NextFunction, Response } from "express";
import { TryCatch } from "../config/tryCatch.js";
import type { authRequested } from "../middleware/auth.js";
import { sql } from "../config/db.js";
import ErrorHandler from "../config/errorHandler.js";
import getBuffer from "../config/buffer.js";
import axios from "axios";

export const myProfile = TryCatch(
  async (req: authRequested, res: Response, next: NextFunction) => {
    const user = req.user;
    return res.status(200).json(user);
  },
);

export const getUserProfile = TryCatch(async (req, res, next) => {
  const { userId } = req.params;
  const users = await sql`
      SELECT u.user_id,
             u.name,
             u.email,
             u.phone_number,
             u.role,
             u.bio,
             u.resume,
             u.resume_public_id,
             u.profile_pic,
             u.profile_pic_public_id,
             u.subscription,
             ARRAY_AGG(s.name) FILTER (WHERE s.name IS NOT NULL) AS skills
             FROM users u LEFT JOIN user_skills us ON u.user_id = us.user_id
             LEFT JOIN skills s ON s.skill_id= us.skill_id  
             WHERE u.user_id = ${userId}
             GROUP BY u.user_id
    `;
  if (users.length === 0 || !users[0]) {
    throw new ErrorHandler(401, "Authenticated required");
  }
  const user = users[0];
  user.skills = user.skills || [];
  res.status(200).json(user);
});

export const updateUserProfile = TryCatch(
  async (req: authRequested, res: Response, next) => {
    const user = req.user;
    if (!user) {
      throw new ErrorHandler(401, "Authenticated required");
    }
    const { name, phoneNumber, bio } = req.body;
    const newName = name || user.name;
    const newPhoneNumber = phoneNumber || user.phone_number;
    const newbio = bio || user.bio;

    const [updatedUser] = await sql`
      UPDATE users 
      SET name=${newName}, phone_number=${newPhoneNumber},bio=${newbio}
      WHERE user_id = ${user.user_id}
      RETURNING user_id, name, email , phone_number , bio
    `;
    res.status(200).json({
      message: "Profile updated Successfully",
      updatedUser,
    });
  },
);

export const updatedProfilePic = TryCatch(async (req: authRequested, res) => {
  const user = req.user;
  if (!user) {
    throw new ErrorHandler(401, "Authenticated required");
  }
  const file = req.file;
  if (!file) {
    throw new ErrorHandler(400, "No image file provided");
  }
  const oldPublicId = user.profile_pic_public_id;
  const fileBuffer = getBuffer(file);
  if (!fileBuffer || !fileBuffer.content) {
    throw new ErrorHandler(500, "Failed to generate buffer");
  }
  const { data: uploadResult } = await axios.post(
    `${process.env.UPLOAD_SERVICE}/api/utils/upload`,
    {
      buffer: fileBuffer.content,
      public_id: oldPublicId,
    },
  );
  const [updatedUser] = await sql`
    UPDATE users 
    SET profile_pic=${uploadResult.url} ,profile_pic_public_id=${uploadResult.public_id} 
    WHERE user_id=${user.user_id}
    RETURNING user_id,name,profile_pic;
  `;
  res.status(200).json({
    message: "Profile pic updated successfully",
    updatedUser,
  });
});

export const updatedResume = TryCatch(async (req: authRequested, res) => {
  const user = req.user;
  if (!user) {
    throw new ErrorHandler(401, "Authenticated required");
  }
  const file = req.file;
  if (!file) {
    throw new ErrorHandler(400, "No resume file provided");
  }
  const oldPublicId = user.resume_public_id;
  const fileBuffer = getBuffer(file);
  if (!fileBuffer || !fileBuffer.content) {
    throw new ErrorHandler(500, "Failed to generate buffer");
  }
  const { data: uploadResult } = await axios.post(
    `${process.env.UPLOAD_SERVICE}/api/utils/upload`,
    {
      buffer: fileBuffer.content,
      public_id: oldPublicId,
    },
  );
  const [updatedUser] = await sql`
    UPDATE users 
    SET resume=${uploadResult.url} ,resume_public_id=${uploadResult.public_id} 
    WHERE user_id=${user.user_id}
    RETURNING user_id,name,resume;
  `;
  res.status(200).json({
    message: "resume updated successfully",
    updatedUser,
  });
});

export const addSkillToUser = TryCatch(async (req: authRequested, res) => {
  const userId = req.user?.user_id;
  const { skillName } = req.body;
  if (!skillName || skillName.trim() === "") {
    throw new ErrorHandler(400, "Please provide a skill Name");
  }
  let skillAdded = false;
  try {
    await sql`BEGIN`;
    const users = await sql`SELECT user_id FROM users WHERE user_id=${userId}`;
    if (users.length === 0) {
      throw new ErrorHandler(404, "User not found");
    }
    const [skill] = await sql`INSERT INTO skills (name) 
        VALUES(${skillName.trim()}) 
        ON CONFLICT (name) 
        DO UPDATE SET name = EXCLUDED.name 
        RETURNING skill_id
        `;

    const skillId = skill?.skill_id;
    const insertionResult = await sql`
        INSERT INTO user_skills (user_id,skill_id) 
        VALUES(${userId},${skillId}) 
        ON CONFLICT (user_id,skill_id) 
        DO NOTHING 
        RETURNING user_id
        `;
    if (insertionResult.length > 0) {
      skillAdded = true;
    }
    await sql`COMMIT`;
  } catch (err) {
    await sql`ROLLBACK`;
    throw err;
  }

  if (!skillAdded) {
    return res
      .status(200)
      .json({ message: "User already possess this skills" });
  }
  res
    .status(200)
    .json({ message: `skill ${skillName.trim()} is added successfully` });
});

export const deleteSkills = TryCatch(async (req: authRequested, res) => {
  const user = req.user;
  if (!user) {
    throw new ErrorHandler(401, "NOT AUTHORIZED ");
  }
  const { skillName } = req.body;

  if (!skillName || skillName.trim() === "") {
    throw new ErrorHandler(400, "Please provide a skill name");
  }

  const result = await sql`
    DELETE FROM user_skills 
    WHERE user_id=${user?.user_id}
    AND skill_id =(SELECT skill_id FROM skills 
    WHERE name=${skillName.trim()})
    RETURNING user_id;
    `;

  if (result.length === 0) {
    throw new ErrorHandler(404, `Skills ${skillName} was not found`);
  }
  res.status(200).json({
    message: `skill ${skillName.trim()} was deleted successfully`,
  });
});

export const applyForJob = TryCatch(async (req: authRequested, res) => {
  const user = req.user;
  if (!user) {
    throw new ErrorHandler(400, "Authentication required");
  }
  if (user.role !== "jobseeker") {
    throw new ErrorHandler(401, "you are not allowed to apply for this job");
  }

  const applicant = user.user_id;
  const resume = user.resume;
  if (!resume) {
    throw new ErrorHandler(400, "resume is required to apply for this job");
  }

  const { job_id } = req.body;
  if (!job_id) {
    throw new ErrorHandler(400, "job id is required");
  }
  const [job] = await sql`
    SELECT is_active FROM jobs 
    WHERE job_id=${job_id}
  `;
  if (!job || !job?.is_active) {
    throw new ErrorHandler(
      400,
      "Either job does not exist or job is currently inactive",
    );
  }
  const now = Date.now();

  const subtime = req.user?.subscription
    ? new Date(req.user.subscription).getTime()
    : 0;

  const isSubscribed = subtime > now;
  let newApplication;
  try {
    [newApplication] = await sql`INSERT INTO applications
      (job_id , applicant_id , applicant_email , resume , subscribed)
      VALUES(${job_id} ,${applicant},${user.email},${user.resume},${isSubscribed})`;
  } catch (err: any) {
    if (err.code === "23505") {
      throw new ErrorHandler(409, "you have already applied to this job");
    }
    throw err;
  }
  res.status(200).json({
    message: "Applied for job successfully",
    application: newApplication,
  });
});

export const getAllapplications = TryCatch(async (req: authRequested, res) => {
  const application = await sql`
    SELECT a.*,
    j.title AS job_title,
    j.salary AS job_salary,
    j.location AS job_location
    FROM applications a 
    JOIN jobs j ON a.job_id = j.job_id 
    WHERE a.applicant_id = ${req.user?.user_id}
  `;

  res.json(application);
});
