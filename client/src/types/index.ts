export interface User {
  id: string;
  email: string;
  role: "student" | "faculty" | "admin";
  createdAt: string;
}

export interface Student {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  department: "computer_science" | "electronics" | "mechanical" | "civil";
  year: "1st_year" | "2nd_year" | "3rd_year" | "4th_year";
  phone?: string;
  bio?: string;
  skills: string[];
  profileImage?: string;
  starPoints: string;
  cgpa?: string;
  attendance?: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  studentId: string;
  title: string;
  issuer: string;
  issueDate: string;
  filePath: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface Mark {
  id: string;
  studentId: string;
  subject: string;
  marks: number;
  maxMarks: number;
  semester: number;
  year: number;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  subject: string;
  date: string;
  present: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  studentId: string;
  message: string;
  response?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  student: Student | null;
  token: string | null;
  isAuthenticated: boolean;
}
