import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { authenticateToken, requireAdmin, requireStudent } from "./middleware/auth";
import { hashPassword, verifyPassword, generateToken, calculateStarRating } from "./services/auth";
import { sendCertificateApprovalEmail, sendCertificateStatusEmail } from "./services/email";
import { getChatResponse } from "./services/openai";
import { generateStudentResume, generateNAACReport } from "./services/pdf";
import { insertUserSchema, insertStudentSchema, insertCertificateSchema } from "@shared/schema";
import { z } from "zod";

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, "uploads/certificates/");
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only images and PDF files are allowed"));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const registerSchema = z.object({
        email: z.string().email(),
        password: z.string().min(6),
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        department: z.enum(["computer_science", "electronics", "mechanical", "civil"]),
        year: z.enum(["1st_year", "2nd_year", "3rd_year", "4th_year"]),
        phone: z.string().optional(),
      });

      const data = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Create user
      const hashedPassword = await hashPassword(data.password);
      const user = await storage.createUser({
        email: data.email,
        password: hashedPassword,
        role: "student",
      });

      // Create student profile
      const student = await storage.createStudent({
        userId: user.id,
        firstName: data.firstName,
        lastName: data.lastName,
        department: data.department,
        year: data.year,
        phone: data.phone,
        skills: [],
      });

      const token = generateToken(user);
      res.json({ user: { ...user, password: undefined }, student, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const loginSchema = z.object({
        email: z.string().email(),
        password: z.string(),
      });

      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const student = user.role === "student" ? await storage.getStudentByUserId(user.id) : null;
      const token = generateToken(user);
      
      res.json({ user: { ...user, password: undefined }, student, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Student routes
  app.get("/api/students/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const student = await storage.getStudent(id);
      
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      // Check if user can access full data
      const isOwner = req.user!.role === "student" && student.userId === req.user!.userId;
      const isAdmin = ["admin", "faculty"].includes(req.user!.role);
      
      if (isOwner || isAdmin) {
        // Return full data
        const certificates = await storage.getStudentCertificates(id);
        const marks = await storage.getStudentMarks(id);
        const attendance = await storage.getStudentAttendance(id);
        
        res.json({ student, certificates, marks, attendance });
      } else {
        // Return limited data for other students
        res.json({
          student: {
            id: student.id,
            firstName: student.firstName,
            lastName: student.lastName,
            department: student.department,
            year: student.year,
            starPoints: student.starPoints,
          }
        });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/students/search", authenticateToken, async (req, res) => {
    try {
      const { q, department } = req.query;
      const query = (q as string) || "";
      const dept = department as string;
      
      const students = await storage.searchStudents(query, dept);
      
      // Return limited info for search results
      const results = students.map(student => ({
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        department: student.department,
        year: student.year,
        starPoints: student.starPoints,
      }));
      
      res.json(results);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/students/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const student = await storage.getStudent(id);
      
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      // Check ownership
      const isOwner = req.user!.role === "student" && student.userId === req.user!.userId;
      const isAdmin = ["admin", "faculty"].includes(req.user!.role);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const updateSchema = z.object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        phone: z.string().optional(),
        bio: z.string().optional(),
        skills: z.array(z.string()).optional(),
      });

      const updates = updateSchema.parse(req.body);
      const updatedStudent = await storage.updateStudent(id, updates);
      
      res.json(updatedStudent);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Certificate routes
  app.post("/api/students/:id/certificates", authenticateToken, upload.single("certificate"), async (req, res) => {
    try {
      const { id } = req.params;
      const student = await storage.getStudent(id);
      
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      // Check ownership
      const isOwner = req.user!.role === "student" && student.userId === req.user!.userId;
      if (!isOwner) {
        return res.status(403).json({ message: "Not authorized" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "Certificate file is required" });
      }

      const certificateSchema = z.object({
        title: z.string().min(1),
        issuer: z.string().min(1),
        issueDate: z.string(),
      });

      const data = certificateSchema.parse(req.body);
      
      const certificate = await storage.createCertificate({
        studentId: id,
        title: data.title,
        issuer: data.issuer,
        issueDate: new Date(data.issueDate),
        filePath: req.file.path,
      });

      // Send email notification to admin
      const adminEmail = process.env.ADMIN_EMAIL || "admin@university.edu";
      await sendCertificateApprovalEmail(
        adminEmail,
        `${student.firstName} ${student.lastName}`,
        data.title,
        certificate.id
      );

      res.json(certificate);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/certificates/pending", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const pendingCertificates = await storage.getPendingCertificates();
      res.json(pendingCertificates);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/certificates/:id/approve", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { action, rejectionReason } = req.body;
      
      if (!["approve", "reject"].includes(action)) {
        return res.status(400).json({ message: "Invalid action" });
      }

      const certificate = await storage.getCertificate(id);
      if (!certificate) {
        return res.status(404).json({ message: "Certificate not found" });
      }

      const status = action === "approve" ? "approved" : "rejected";
      const updatedCertificate = await storage.updateCertificateStatus(
        id,
        status,
        action === "approve" ? req.user!.userId : undefined,
        rejectionReason || undefined
      );

      // Send notification email to student
      const student = await storage.getStudent(certificate.studentId);
      if (student) {
        const user = await storage.getUser(student.userId);
        if (user) {
          await sendCertificateStatusEmail(
            user.email,
            `${student.firstName} ${student.lastName}`,
            certificate.title,
            status,
            rejectionReason || undefined
          );
        }

        // Update star rating if approved
        if (status === "approved") {
          const certificates = await storage.getStudentCertificates(student.id);
          const approvedCount = certificates.filter(c => c.status === "approved").length;
          const newRating = calculateStarRating(student.cgpa, student.attendance, approvedCount);
          await storage.updateStudent(student.id, { starPoints: newRating.toString() as any });
        }
      }

      res.json(updatedCertificate);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Resume generation
  app.post("/api/students/:id/resume", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const student = await storage.getStudent(id);
      
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      // Check authorization
      const isOwner = req.user!.role === "student" && student.userId === req.user!.userId;
      const isAdmin = ["admin", "faculty"].includes(req.user!.role);
      
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const certificates = await storage.getStudentCertificates(id);
      const marks = await storage.getStudentMarks(id);
      
      const pdfBuffer = await generateStudentResume(student, certificates, marks);
      
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${student.firstName}_${student.lastName}_Resume.pdf"`);
      res.send(pdfBuffer);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Portfolio routes
  app.get("/api/portfolio/:studentId", async (req, res) => {
    try {
      const { studentId } = req.params;
      const student = await storage.getStudent(studentId);
      
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      const certificates = await storage.getStudentCertificates(studentId);
      const approvedCertificates = certificates.filter(cert => cert.status === "approved");
      const marks = await storage.getStudentMarks(studentId);
      
      res.json({
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          department: student.department,
          year: student.year,
          bio: student.bio,
          skills: student.skills,
          starPoints: student.starPoints,
          cgpa: student.cgpa,
          attendance: student.attendance,
        },
        certificates: approvedCertificates,
        marks: marks.slice(0, 10), // Limit to recent marks
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Chat routes
  app.post("/api/chat", authenticateToken, async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      // Get student context if user is a student
      let studentContext = null;
      if (req.user!.role === "student") {
        const student = await storage.getStudentByUserId(req.user!.userId);
        if (student) {
          studentContext = {
            name: `${student.firstName} ${student.lastName}`,
            department: student.department,
            year: student.year,
            starPoints: student.starPoints,
          };
        }
      }

      const response = await getChatResponse(message, studentContext);

      // Save chat message if user is a student
      if (req.user!.role === "student") {
        const student = await storage.getStudentByUserId(req.user!.userId);
        if (student) {
          const chatMessage = await storage.createChatMessage({
            studentId: student.id,
            message,
          });
          await storage.updateChatResponse(chatMessage.id, response);
        }
      }

      res.json({ response });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin reports
  app.get("/api/admin/reports/naac", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const pdfBuffer = await generateNAACReport();
      
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "attachment; filename=\"NAAC_Report.pdf\"");
      res.send(pdfBuffer);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/analytics", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const topStudents = await storage.getTopStudents(10);
      const departmentStats = await storage.getDepartmentStats();
      
      res.json({
        topStudents,
        departmentStats,
        totalStudents: topStudents.length, // This would be a proper count in real implementation
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
