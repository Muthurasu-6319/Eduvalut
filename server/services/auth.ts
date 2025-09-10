import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { User } from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword);
}

export function generateToken(user: User): string {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
}

export function verifyToken(token: string): JWTPayload {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
}

export function calculateStarRating(cgpa?: string, attendance?: string, certificateCount: number = 0): number {
  let rating = 0;
  
  // CGPA contribution (max 2.5 stars)
  if (cgpa) {
    const cgpaNum = parseFloat(cgpa);
    rating += (cgpaNum / 10) * 2.5;
  }
  
  // Attendance contribution (max 1.5 stars)
  if (attendance) {
    const attendanceNum = parseFloat(attendance);
    rating += (attendanceNum / 100) * 1.5;
  }
  
  // Certificate contribution (max 1 star)
  rating += Math.min(certificateCount / 10, 1);
  
  return Math.min(Math.round(rating * 10) / 10, 5);
}
