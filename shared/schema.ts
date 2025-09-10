import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, decimal, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const roleEnum = pgEnum("role", ["student", "faculty", "admin"]);
export const certificateStatusEnum = pgEnum("certificate_status", ["pending", "approved", "rejected"]);
export const departmentEnum = pgEnum("department", ["computer_science", "electronics", "mechanical", "civil"]);
export const yearEnum = pgEnum("year", ["1st_year", "2nd_year", "3rd_year", "4th_year"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: roleEnum("role").notNull().default("student"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  department: departmentEnum("department").notNull(),
  year: yearEnum("year").notNull(),
  phone: text("phone"),
  bio: text("bio"),
  skills: text("skills").array().default([]),
  profileImage: text("profile_image"),
  starPoints: decimal("star_points", { precision: 2, scale: 1 }).default("0.0"),
  cgpa: decimal("cgpa", { precision: 3, scale: 2 }),
  attendance: decimal("attendance", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const certificates = pgTable("certificates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  title: text("title").notNull(),
  issuer: text("issuer").notNull(),
  issueDate: timestamp("issue_date").notNull(),
  filePath: text("file_path").notNull(),
  status: certificateStatusEnum("status").notNull().default("pending"),
  rejectionReason: text("rejection_reason"),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const marks = pgTable("marks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  subject: text("subject").notNull(),
  marks: integer("marks").notNull(),
  maxMarks: integer("max_marks").notNull().default(100),
  semester: integer("semester").notNull(),
  year: integer("year").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const attendanceRecords = pgTable("attendance_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  subject: text("subject").notNull(),
  date: timestamp("date").notNull(),
  present: boolean("present").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  message: text("message").notNull(),
  response: text("response"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  student: one(students, { fields: [users.id], references: [students.userId] }),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, { fields: [students.userId], references: [users.id] }),
  certificates: many(certificates),
  marks: many(marks),
  attendanceRecords: many(attendanceRecords),
  chatMessages: many(chatMessages),
}));

export const certificatesRelations = relations(certificates, ({ one }) => ({
  student: one(students, { fields: [certificates.studentId], references: [students.id] }),
  approver: one(users, { fields: [certificates.approvedBy], references: [users.id] }),
}));

export const marksRelations = relations(marks, ({ one }) => ({
  student: one(students, { fields: [marks.studentId], references: [students.id] }),
}));

export const attendanceRelations = relations(attendanceRecords, ({ one }) => ({
  student: one(students, { fields: [attendanceRecords.studentId], references: [students.id] }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  student: one(students, { fields: [chatMessages.studentId], references: [students.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true, createdAt: true, starPoints: true });
export const insertCertificateSchema = createInsertSchema(certificates).omit({ id: true, createdAt: true, status: true, approvedBy: true, approvedAt: true });
export const insertMarkSchema = createInsertSchema(marks).omit({ id: true, createdAt: true });
export const insertAttendanceSchema = createInsertSchema(attendanceRecords).omit({ id: true, createdAt: true });
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ id: true, createdAt: true, response: true });

// Types
export type User = typeof users.$inferSelect;
export type Student = typeof students.$inferSelect;
export type Certificate = typeof certificates.$inferSelect;
export type Mark = typeof marks.$inferSelect;
export type AttendanceRecord = typeof attendanceRecords.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type InsertMark = z.infer<typeof insertMarkSchema>;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
