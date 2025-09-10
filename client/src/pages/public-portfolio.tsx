import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StarRating } from "@/components/ui/star-rating";
import { 
  GraduationCap, 
  Award, 
  Code, 
  BookOpen, 
  Calendar,
  TrendingUp,
  User
} from "lucide-react";

interface PublicPortfolioProps {
  params: { studentId: string };
}

export default function PublicPortfolio({ params }: PublicPortfolioProps) {
  const { studentId } = params;

  const { data: portfolioData, isLoading, error } = useQuery({
    queryKey: ["/api/portfolio", studentId],
    queryFn: async () => {
      const response = await fetch(`/api/portfolio/${studentId}`);
      if (!response.ok) {
        throw new Error("Student not found");
      }
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-6">
          <Card>
            <CardContent className="p-8">
              <div className="animate-pulse space-y-6">
                <div className="h-32 bg-muted rounded"></div>
                <div className="space-y-4">
                  <div className="h-6 bg-muted rounded w-1/3"></div>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-foreground mb-2">Student Not Found</h1>
            <p className="text-muted-foreground">
              The student portfolio you're looking for doesn't exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { student, certificates, marks } = portfolioData;
  const userInitials = `${student.firstName[0]}${student.lastName[0]}`.toUpperCase();
  const starRating = parseFloat(student.starPoints || "0");
  const cgpa = parseFloat(student.cgpa || "0");
  const attendance = parseFloat(student.attendance || "0");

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).getFullYear();
  };

  return (
    <div className="min-h-screen bg-background" data-testid="public-portfolio">
      {/* SEO Meta Tags */}
      <title>{student.firstName} {student.lastName} - Student Portfolio | Smart Student Hub</title>
      <meta 
        name="description" 
        content={`View ${student.firstName} ${student.lastName}'s academic portfolio from ${formatDepartment(student.department)} department. CGPA: ${cgpa.toFixed(2)}, Star Rating: ${starRating.toFixed(1)}/5.0`}
      />

      <div className="max-w-4xl mx-auto p-6">
        <Card className="overflow-hidden">
          {/* Hero Section */}
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-8">
            <div className="flex items-center space-x-6">
              <Avatar className="h-24 w-24">
                <AvatarFallback className="bg-primary-foreground/20 text-primary-foreground text-2xl">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold mb-2" data-testid="text-student-name">
                  {student.firstName} {student.lastName}
                </h1>
                <p className="text-xl opacity-90 mb-1" data-testid="text-student-department">
                  {formatDepartment(student.department)} Engineering
                </p>
                <p className="opacity-75">
                  University of Technology • {formatYear(student.year)}
                </p>
                <div className="flex items-center space-x-4 mt-3">
                  <div className="flex items-center space-x-1">
                    <StarRating rating={starRating} size="md" />
                    <span className="font-medium text-lg ml-2" data-testid="text-star-rating">
                      {starRating.toFixed(1)}/5.0
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-primary mb-1" data-testid="text-portfolio-cgpa">
                  {cgpa > 0 ? cgpa.toFixed(2) : "N/A"}
                </div>
                <p className="text-sm text-muted-foreground flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  CGPA {cgpa > 0 && "/ 10.0"}
                </p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-primary mb-1" data-testid="text-portfolio-attendance">
                  {attendance > 0 ? `${attendance.toFixed(1)}%` : "N/A"}
                </div>
                <p className="text-sm text-muted-foreground flex items-center justify-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  Attendance
                </p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-primary mb-1" data-testid="text-portfolio-certificates">
                  {certificates.length}
                </div>
                <p className="text-sm text-muted-foreground flex items-center justify-center">
                  <Award className="h-4 w-4 mr-1" />
                  Certificates
                </p>
              </div>
            </div>

            {/* About Section */}
            {student.bio && (
              <section>
                <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
                  <BookOpen className="h-5 w-5 mr-2" />
                  About
                </h2>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-portfolio-bio">
                  {student.bio}
                </p>
              </section>
            )}

            {/* Education Section */}
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
                <GraduationCap className="h-5 w-5 mr-2" />
                Education
              </h2>
              <Card className="bg-muted">
                <CardContent className="p-6">
                  <h3 className="font-medium text-foreground text-lg mb-2">
                    Bachelor of Technology in {formatDepartment(student.department)}
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    University of Technology • 2021 - 2025
                  </p>
                  <div className="flex flex-wrap gap-4 text-sm">
                    {cgpa > 0 && (
                      <span>
                        <strong>CGPA:</strong> {cgpa.toFixed(2)}/10.0
                      </span>
                    )}
                    {attendance > 0 && (
                      <span>
                        <strong>Attendance:</strong> {attendance.toFixed(1)}%
                      </span>
                    )}
                    <span>
                      <strong>Year:</strong> {formatYear(student.year)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Skills Section */}
            {student.skills && student.skills.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
                  <Code className="h-5 w-5 mr-2" />
                  Skills
                </h2>
                <div className="flex flex-wrap gap-2" data-testid="portfolio-skills">
                  {student.skills.map((skill: string) => (
                    <Badge key={skill} variant="default" className="text-sm py-1 px-3">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {/* Academic Performance */}
            {marks.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Academic Performance
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {marks.slice(0, 8).map((mark: any) => (
                    <Card key={mark.id} className="bg-muted">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="font-medium text-foreground">{mark.subject}</h3>
                          <span className="text-lg font-bold text-primary">
                            {mark.marks}/{mark.maxMarks}
                          </span>
                        </div>
                        <div className="w-full bg-background rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${(mark.marks / mark.maxMarks) * 100}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>Semester {mark.semester}</span>
                          <span>{((mark.marks / mark.maxMarks) * 100).toFixed(1)}%</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Certificates Section */}
            {certificates.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  Verified Certificates
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="portfolio-certificates">
                  {certificates.map((cert: any) => (
                    <Card key={cert.id} className="bg-muted hover:bg-muted/80 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                            <Award className="h-5 w-5 text-primary-foreground" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium text-foreground">{cert.title}</h3>
                            <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Issued {formatDate(cert.issueDate)}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Footer */}
            <footer className="text-center pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground">
                This portfolio is powered by Smart Student Hub • Last updated {new Date().toLocaleDateString()}
              </p>
            </footer>
          </div>
        </Card>
      </div>
    </div>
  );
}
