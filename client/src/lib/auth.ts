import { useAuth } from "@/context/auth-context";
import { useLocation } from "wouter";
import { useEffect } from "react";

export function useRequireAuth() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  return isAuthenticated;
}

export function useRequireRole(allowedRoles: string[]) {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    } else if (user && !allowedRoles.includes(user.role)) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, allowedRoles, setLocation]);

  return isAuthenticated && user && allowedRoles.includes(user.role);
}

export function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
}
