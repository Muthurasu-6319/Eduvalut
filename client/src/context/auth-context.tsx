import React, { createContext, useContext, useReducer, useEffect } from "react";
import { User, Student, AuthState } from "@/types";
import { apiRequest } from "@/lib/queryClient";

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateStudent: (student: Student) => void;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  department: string;
  year: string;
  phone?: string;
}

type AuthAction =
  | { type: "LOGIN_SUCCESS"; payload: { user: User; student: Student | null; token: string } }
  | { type: "LOGOUT" }
  | { type: "UPDATE_STUDENT"; payload: Student };

const initialState: AuthState = {
  user: null,
  student: null,
  token: null,
  isAuthenticated: false,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload.user,
        student: action.payload.student,
        token: action.payload.token,
        isAuthenticated: true,
      };
    case "LOGOUT":
      return initialState;
    case "UPDATE_STUDENT":
      return {
        ...state,
        student: action.payload,
      };
    default:
      return state;
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    // Check for stored auth data on mount
    const token = localStorage.getItem("authToken");
    const userData = localStorage.getItem("userData");
    const studentData = localStorage.getItem("studentData");

    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        const student = studentData ? JSON.parse(studentData) : null;
        
        dispatch({
          type: "LOGIN_SUCCESS",
          payload: { user, student, token }
        });
      } catch (error) {
        console.error("Failed to parse stored auth data");
        localStorage.removeItem("authToken");
        localStorage.removeItem("userData");
        localStorage.removeItem("studentData");
      }
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await apiRequest("POST", "/api/auth/login", { email, password });
      const data = await response.json();
      
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("userData", JSON.stringify(data.user));
      if (data.student) {
        localStorage.setItem("studentData", JSON.stringify(data.student));
      }
      
      dispatch({
        type: "LOGIN_SUCCESS",
        payload: { user: data.user, student: data.student, token: data.token }
      });
    } catch (error: any) {
      throw new Error(error.message || "Login failed");
    }
  };

  const register = async (data: RegisterData) => {
    try {
      const response = await apiRequest("POST", "/api/auth/register", data);
      const result = await response.json();
      
      localStorage.setItem("authToken", result.token);
      localStorage.setItem("userData", JSON.stringify(result.user));
      localStorage.setItem("studentData", JSON.stringify(result.student));
      
      dispatch({
        type: "LOGIN_SUCCESS",
        payload: { user: result.user, student: result.student, token: result.token }
      });
    } catch (error: any) {
      throw new Error(error.message || "Registration failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userData");
    localStorage.removeItem("studentData");
    dispatch({ type: "LOGOUT" });
  };

  const updateStudent = (student: Student) => {
    localStorage.setItem("studentData", JSON.stringify(student));
    dispatch({ type: "UPDATE_STUDENT", payload: student });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        updateStudent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
