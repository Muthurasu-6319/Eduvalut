import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { useRequireAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StarRating } from "@/components/ui/star-rating";
import { Search, Users, ExternalLink } from "lucide-react";

export default function StudentSearch() {
  const isAuthenticated = useRequireAuth();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [shouldSearch, setShouldSearch] = useState(false);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["/api/students/search", { q: searchQuery, department: departmentFilter }],
    enabled: shouldSearch && searchQuery.length > 0,
  });

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setShouldSearch(true);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const viewStudentProfile = (studentId: string) => {
    window.open(`/portfolio/${studentId}`, "_blank");
  };

  const formatDepartment = (dept: string) => {
    return dept.replace("_", " ").split(" ").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ");
  };

  const formatYear = (year: string) => {
    return year.replace("_", " ").split(" ").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ");
  };

  const results = searchResults || [];

  return (
    <div className="p-6" data-testid="search-page">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground mb-2">Student Directory</h1>
          <p className="text-muted-foreground">
            Search for students by name, department, or year to view their public profiles.
          </p>
        </div>

        {/* Search Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Search className="h-5 w-5 mr-2" />
              Search Students
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search students by name, department, or year..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                  data-testid="input-search-students"
                />
              </div>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-full sm:w-48" data-testid="select-department-filter">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Departments</SelectItem>
                  <SelectItem value="computer_science">Computer Science</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="mechanical">Mechanical</SelectItem>
                  <SelectItem value="civil">Civil</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                onClick={handleSearch}
                disabled={!searchQuery.trim()}
                data-testid="button-search"
              >
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Search Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Search Results
              {shouldSearch && Array.isArray(results) && results.length > 0 && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({results.length} {results.length === 1 ? "student" : "students"} found)
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!shouldSearch ? (
              <div className="text-center py-12">
                <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Start Your Search</h3>
                <p className="text-muted-foreground">
                  Enter a student's name, department, or other details to find their profile.
                </p>
              </div>
            ) : isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="p-4 border border-border rounded-lg">
                    <div className="animate-pulse">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-10 h-10 bg-muted rounded-full"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-muted rounded w-3/4 mb-1"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <div className="h-3 bg-muted rounded w-1/4"></div>
                        <div className="h-3 bg-muted rounded w-1/4"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : !Array.isArray(results) || results.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No Students Found</h3>
                <p className="text-muted-foreground mb-4">
                  No students match your search criteria. Try adjusting your search terms or filters.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery("");
                    setDepartmentFilter("");
                    setShouldSearch(false);
                  }}
                  data-testid="button-clear-search"
                >
                  Clear Search
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="search-results">
                {Array.isArray(results) && results.map((student: any) => {
                  const initials = `${student.firstName[0]}${student.lastName[0]}`.toUpperCase();
                  const starRating = parseFloat(student.starPoints || "0");
                  
                  return (
                    <div
                      key={student.id}
                      className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
                      onClick={() => viewStudentProfile(student.id)}
                      data-testid={`student-card-${student.id}`}
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
                            {student.firstName} {student.lastName}
                          </h3>
                          <p className="text-sm text-muted-foreground truncate">
                            {formatDepartment(student.department)}
                          </p>
                        </div>
                        <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100" />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          {formatYear(student.year)}
                        </span>
                        <div className="flex items-center space-x-1">
                          <StarRating rating={starRating} size="sm" />
                          <span className="font-medium text-foreground ml-1">
                            {starRating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Search Tips */}
        {!shouldSearch && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Search Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Use partial names to find students (e.g., "John" will find all Johns)</li>
                <li>• Filter by department to narrow down results</li>
                <li>• Search results show only basic information and star ratings</li>
                <li>• Click on any student card to view their public portfolio</li>
                <li>• Star ratings are calculated from academic performance and certifications</li>
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
