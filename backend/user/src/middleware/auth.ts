import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { sql } from "../config/db.js";

interface User {
  user_id: number;
  email: string;
  name: string;
  phone_number: string;
  role: "jobseeker" | "recruiter";
  bio: string | null;
  resume: string | null;
  resume_public_id: string | null;
  profile_pic: string | null;
  profile_pic_public_id: string | null;
  skills: string[];
  subscription: string | null;
}
export interface authRequested extends Request {
  user?: User;
}
export const isAuth = async (
  req: authRequested,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer")) {
      res
        .status(400)
        .json({ message: "token is required or token is invalid" });
      return;
    }
    const token = header.split(" ")[1] as string;
    const decoded = jwt.verify(
      token,
      process.env.SECRET as string,
    ) as JwtPayload;
    if (!decoded || !decoded.id) {
      res.status(400).json({ message: "Invalid token" });
      return;
    }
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
             WHERE u.user_id = ${decoded.id}
             GROUP BY u.user_id
    `;
    if (users.length === 0) {
      res
        .status(401)
        .json({ message: "User associated with this token no longer exists" });
      return;
    }
    const user = users[0] as User;
    user.skills = user.skills || [];
    req.user = user;
    next();
  } catch (err) {
    console.log(err);
    res.status(401).json({ message: "Internal server error" });
    return;
  }
};
