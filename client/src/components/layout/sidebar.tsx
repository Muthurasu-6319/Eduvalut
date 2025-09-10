import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  GraduationCap,
  Home,
  User,
  Award,
  Globe,
  Search,
  Shield,
  BarChart3,
  LogOut,
} from "lucide-react";

const navigationItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard", roles: ["student", "faculty", "admin"] },
  { href: "/profile", icon: User, label: "Profile", roles: ["student"] },
  { href: "/certificates", icon: Award, label: "Certificates", roles: ["student"] },
  { href: "/portfolio", icon: Globe, label: "Portfolio", roles: ["student"] },
  { href: "/search", icon: Search, label: "Student Search", roles: ["student", "faculty", "admin"] },
  { href: "/admin", icon: Shield, label: "Admin Panel", roles: ["admin", "faculty"] },
  { href: "/analytics", icon: BarChart3, label: "Analytics", roles: ["admin", "faculty"] },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, student, logout } = useAuth();

  if (!user) return null;

  const userInitials = student 
    ? `${student.firstName[0]}${student.lastName[0]}`.toUpperCase()
    : user.email[0].toUpperCase();

  const userName = student 
    ? `${student.firstName} ${student.lastName}`
    : user.email;

  const filteredItems = navigationItems.filter(item => 
    item.roles.includes(user.role)
  );

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col" data-testid="sidebar">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Smart Student Hub</h1>
            <p className="text-xs text-muted-foreground capitalize" data-testid="text-user-role">
              {user.role} Portal
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;

            return (
              <Link key={item.href} href={item.href}>
                <a
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-md text-sm transition-colors",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </a>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3 mb-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate" data-testid="text-user-name">
              {userName}
            </p>
            <p className="text-xs text-muted-foreground truncate" data-testid="text-user-email">
              {user.email}
            </p>
          </div>
        </div>
        <Button
          onClick={logout}
          variant="ghost"
          size="sm"
          className="w-full justify-start"
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
