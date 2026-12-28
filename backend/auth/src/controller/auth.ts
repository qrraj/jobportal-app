import axios from "axios";
import getBuffer from "../config/buffer.js";
import { sql } from "../config/db.js";
import ErrorHandler from "../config/errorHandler.js";
import { TryCatch } from "../config/tryCatch.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const registerUser = TryCatch(async (req, res, next) => {
  const { name, email, password, bio, role, phoneNumber } = req.body;

  if (!name || !email || !password || !phoneNumber || !role) {
    throw new ErrorHandler(404, "Enter all important details");
  }

  const existingUser = await sql`
    SELECT user_id FROM users WHERE email=${email};
  `;

  if (existingUser.length > 0) {
    throw new ErrorHandler(429, "User with this details already exists");
  }

  const hashPassword = await bcrypt.hash(password, 10);

  let registeredUser;

  if (role === "recruiter") {
    const [user] =
      await sql`INSERT INTO users(name , email, password, phone_number, role) 
          VALUES(${name} , ${email}, ${hashPassword}, ${phoneNumber},${role}) 
          RETURNING  user_id , name , email , phone_number , role , created_at`;
  } else {
    const file = req.file;
    if (!file) {
      throw new ErrorHandler(400, "Resume file is required");
    }
    const fileBuffer = getBuffer(file);
    if (!fileBuffer || !fileBuffer.content) {
      throw new ErrorHandler(500, "failed to generate file");
    }
    const { data } = await axios.post(
      `${process.env.UPLOAD_SERVICE}/api/utils/upload`,
      { buffer: fileBuffer.content },
    );
    const [user] =
      await sql`INSERT INTO users(name , email, password, phone_number, role , bio ,resume ,resume_public_id) 
          VALUES(${name} , ${email}, ${hashPassword}, ${phoneNumber},${role},${bio},${data.url},${data.public_id}) 
          RETURNING  user_id, name, email, phone_number, role, bio , resume, created_at`;

    registeredUser = user;
  }
  if (!registeredUser) {
    throw new ErrorHandler(404, "Error occur during registration");
  }
  const token = jwt.sign(
    { id: registeredUser?.user_id },
    process.env.SECRET as string,
    {
      expiresIn: "15d",
    },
  );

  res.status(200).json({
    message: "user has registered successfully",
    user: registeredUser,
    token,
  });
});

export const loginUser = TryCatch(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ErrorHandler(400, "email and password are required");
  }
  const user = await sql`
    SELECT u.user_id,
          u.name,
          u.email,
          u.password,
          u.phone_number,
          u.role,
          u.bio,
          u.resume,
          u.profile_pic,
          u.subscription ,
          ARRAY_AGG(s.name) FILTER (WHERE s.name IS NOT NULL) AS skills
          FROM users u LEFT JOIN user_skills us ON u.user_id = us.user_id
          LEFT JOIN skills s ON us.skill_id = s.skill_id 
          WHERE u.email = ${email} GROUP BY u.user_id;
  `;
  if (user.length === 0) {
    throw new ErrorHandler(400, "Invalid Credentials");
  }

  const userdata = user[0];
  if (!userdata) {
    throw new ErrorHandler(400, "problem while fetching details");
  }
  const ismatch = await bcrypt.compare(password, userdata?.password);
  if (!ismatch) {
    throw new ErrorHandler(400, "Invalid Credentials");
  }
  userdata.skills = userdata.skills || [];

  delete userdata.password;

  const token = jwt.sign(
    { id: userdata?.user_id },
    process.env.SECRET as string,
    {
      expiresIn: "15d",
    },
  );

  res.status(200).json({
    message: "user has registered successfully",
    user: userdata,
    token,
  });
});
