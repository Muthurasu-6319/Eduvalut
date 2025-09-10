import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, MessageCircle } from "lucide-react";

interface HeaderProps {
  title?: string;
}

export default function Header({ title }: HeaderProps) {
  const { user, student } = useAuth();
  const [showChatbot, setShowChatbot] = useState(false);

  const pageTitle = title || getPageTitle();
  
  function getPageTitle(): string {
    const path = window.location.pathname;
    switch (path) {
      case "/dashboard":
        return "Student Dashboard";
      case "/profile":
        return "Profile Management";
      case "/certificates":
        return "Certificates";
      case "/portfolio":
        return "Portfolio Preview";
      case "/search":
        return "Student Directory";
      case "/admin":
        return "Admin Panel";
      default:
        return "Smart Student Hub";
    }
  }

  return (
    <header className="bg-card border-b border-border px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-xl font-semibold text-foreground" data-testid="text-page-title">
            {pageTitle}
          </h2>
          {student && (
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span className="capitalize">{student.department.replace("_", " ")}</span>
              <span>•</span>
              <span className="capitalize">{student.year.replace("_", " ")}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <Button
            variant="ghost"
            size="sm"
            className="relative"
            data-testid="button-notifications"
          >
            <Bell className="h-5 w-5" />
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs flex items-center justify-center"
            >
              3
            </Badge>
          </Button>
          
          {/* Chatbot Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowChatbot(!showChatbot)}
            data-testid="button-chatbot-toggle"
          >
            <MessageCircle className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
