import { 
  users, students, certificates, marks, attendanceRecords, chatMessages,
  type User, type Student, type Certificate, type Mark, type AttendanceRecord, type ChatMessage,
  type InsertUser, type InsertStudent, type InsertCertificate, type InsertMark, type InsertAttendance, type InsertChatMessage
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, like, or } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Student management
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByUserId(userId: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, updates: Partial<Student>): Promise<Student>;
  searchStudents(query: string, department?: string): Promise<(Student & { user: User })[]>;
  
  // Certificate management
  getCertificate(id: string): Promise<Certificate | undefined>;
  getStudentCertificates(studentId: string): Promise<Certificate[]>;
  getPendingCertificates(): Promise<(Certificate & { student: Student })[]>;
  createCertificate(certificate: InsertCertificate): Promise<Certificate>;
  updateCertificateStatus(id: string, status: "approved" | "rejected", approvedBy?: string, rejectionReason?: string): Promise<Certificate>;
  
  // Marks management
  getStudentMarks(studentId: string): Promise<Mark[]>;
  createMark(mark: InsertMark): Promise<Mark>;
  
  // Attendance management
  getStudentAttendance(studentId: string): Promise<AttendanceRecord[]>;
  createAttendanceRecord(attendance: InsertAttendance): Promise<AttendanceRecord>;
  
  // Chat management
  getStudentChatHistory(studentId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  updateChatResponse(id: string, response: string): Promise<ChatMessage>;
  
  // Analytics
  getTopStudents(limit?: number): Promise<Student[]>;
  getDepartmentStats(): Promise<any[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getStudent(id: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student || undefined;
  }

  async getStudentByUserId(userId: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.userId, userId));
    return student || undefined;
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const [student] = await db.insert(students).values(insertStudent).returning();
    return student;
  }

  async updateStudent(id: string, updates: Partial<Student>): Promise<Student> {
    const [student] = await db.update(students).set(updates).where(eq(students.id, id)).returning();
    return student;
  }

  async searchStudents(query: string, department?: string): Promise<(Student & { user: User })[]> {
    let whereCondition = or(
      like(students.firstName, `%${query}%`),
      like(students.lastName, `%${query}%`)
    );

    if (department) {
      whereCondition = and(whereCondition, eq(students.department, department as any));
    }

    const results = await db
      .select()
      .from(students)
      .innerJoin(users, eq(students.userId, users.id))
      .where(whereCondition)
      .orderBy(desc(students.starPoints));

    return results.map(result => ({
      ...result.students,
      user: result.users
    }));
  }

  async getCertificate(id: string): Promise<Certificate | undefined> {
    const [certificate] = await db.select().from(certificates).where(eq(certificates.id, id));
    return certificate || undefined;
  }

  async getStudentCertificates(studentId: string): Promise<Certificate[]> {
    return await db.select().from(certificates).where(eq(certificates.studentId, studentId)).orderBy(desc(certificates.createdAt));
  }

  async getPendingCertificates(): Promise<(Certificate & { student: Student })[]> {
    const results = await db
      .select()
      .from(certificates)
      .innerJoin(students, eq(certificates.studentId, students.id))
      .where(eq(certificates.status, "pending"))
      .orderBy(desc(certificates.createdAt));

    return results.map(result => ({
      ...result.certificates,
      student: result.students
    }));
  }

  async createCertificate(insertCertificate: InsertCertificate): Promise<Certificate> {
    const [certificate] = await db.insert(certificates).values(insertCertificate).returning();
    return certificate;
  }

  async updateCertificateStatus(
    id: string, 
    status: "approved" | "rejected", 
    approvedBy?: string, 
    rejectionReason?: string
  ): Promise<Certificate> {
    const updates: any = { status };
    if (status === "approved" && approvedBy) {
      updates.approvedBy = approvedBy;
      updates.approvedAt = new Date();
    }
    if (status === "rejected" && rejectionReason) {
      updates.rejectionReason = rejectionReason;
    }

    const [certificate] = await db.update(certificates).set(updates).where(eq(certificates.id, id)).returning();
    return certificate;
  }

  async getStudentMarks(studentId: string): Promise<Mark[]> {
    return await db.select().from(marks).where(eq(marks.studentId, studentId)).orderBy(desc(marks.createdAt));
  }

  async createMark(insertMark: InsertMark): Promise<Mark> {
    const [mark] = await db.insert(marks).values(insertMark).returning();
    return mark;
  }

  async getStudentAttendance(studentId: string): Promise<AttendanceRecord[]> {
    return await db.select().from(attendanceRecords).where(eq(attendanceRecords.studentId, studentId)).orderBy(desc(attendanceRecords.date));
  }

  async createAttendanceRecord(insertAttendance: InsertAttendance): Promise<AttendanceRecord> {
    const [attendance] = await db.insert(attendanceRecords).values(insertAttendance).returning();
    return attendance;
  }

  async getStudentChatHistory(studentId: string): Promise<ChatMessage[]> {
    return await db.select().from(chatMessages).where(eq(chatMessages.studentId, studentId)).orderBy(asc(chatMessages.createdAt));
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db.insert(chatMessages).values(insertMessage).returning();
    return message;
  }

  async updateChatResponse(id: string, response: string): Promise<ChatMessage> {
    const [message] = await db.update(chatMessages).set({ response }).where(eq(chatMessages.id, id)).returning();
    return message;
  }

  async getTopStudents(limit: number = 10): Promise<Student[]> {
    return await db.select().from(students).orderBy(desc(students.starPoints)).limit(limit);
  }

  async getDepartmentStats(): Promise<any[]> {
    // This would typically use SQL aggregation functions
    // For now, returning a simple implementation
    return [];
  }
}

export const storage = new DatabaseStorage();
