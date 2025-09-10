import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { useRequireAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Copy, ExternalLink, GraduationCap, Award, Code, BookOpen } from "lucide-react";

export default function Portfolio() {
  const isAuthenticated = useRequireAuth();
  const { student } = useAuth();
  const { toast } = useToast();

  const { data: studentData, isLoading } = useQuery({
    queryKey: ["/api/students", student?.id],
    enabled: !!student?.id && isAuthenticated,
  });

  if (!isAuthenticated || !student) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8">
              <div className="animate-pulse space-y-6">
                <div className="h-8 bg-muted rounded w-1/3"></div>
                <div className="h-32 bg-muted rounded"></div>
                <div className="space-y-4">
                  <div className="h-4 bg-muted rounded w-1/4"></div>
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

  const certificates = (studentData as any)?.certificates || [];
  const marks = (studentData as any)?.marks || [];
  const approvedCertificates = certificates.filter((cert: any) => cert.status === "approved");

  const portfolioUrl = `${window.location.origin}/portfolio/${student.id}`;
  const userInitials = `${student.firstName[0]}${student.lastName[0]}`.toUpperCase();

  const copyPortfolioLink = async () => {
    try {
      await navigator.clipboard.writeText(portfolioUrl);
      toast({
        title: "Link copied",
        description: "Portfolio link has been copied to clipboard.",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Failed to copy link to clipboard.",
        variant: "destructive",
      });
    }
  };

  const openPortfolioPublic = () => {
    window.open(portfolioUrl, "_blank");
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

  return (
    <div className="p-6" data-testid="portfolio-page">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-foreground">Portfolio Preview</h1>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={copyPortfolioLink}
              data-testid="button-copy-portfolio-link"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copy Link
            </Button>
            <Button
              onClick={openPortfolioPublic}
              data-testid="button-view-public-portfolio"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View Public
            </Button>
          </div>
        </div>

        {/* Portfolio Preview */}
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
                <h1 className="text-3xl font-bold" data-testid="text-portfolio-name">
                  {student.firstName} {student.lastName}
                </h1>
                <p className="text-xl opacity-90" data-testid="text-portfolio-department">
                  {formatDepartment(student.department)} Engineering
                </p>
                <p className="opacity-75">University of Technology • {formatYear(student.year)}</p>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-8">
            {/* About Section */}
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
                <BookOpen className="h-5 w-5 mr-2" />
                About
              </h2>
              <p className="text-muted-foreground leading-relaxed" data-testid="text-portfolio-bio">
                {student.bio || "No bio available yet. This student hasn't added a personal description."}
              </p>
            </section>

            {/* Education Section */}
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
                <GraduationCap className="h-5 w-5 mr-2" />
                Education
              </h2>
              <Card className="bg-muted">
                <CardContent className="p-4">
                  <h3 className="font-medium text-foreground">
                    Bachelor of Technology in {formatDepartment(student.department)}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    University of Technology • 2021 - 2025
                  </p>
                  <div className="flex space-x-6 mt-2 text-sm">
                    <span>
                      CGPA: <span className="font-medium" data-testid="text-portfolio-cgpa">
                        {student.cgpa ? `${parseFloat(student.cgpa).toFixed(2)}/10` : "N/A"}
                      </span>
                    </span>
                    <span>
                      Attendance: <span className="font-medium" data-testid="text-portfolio-attendance">
                        {student.attendance ? `${parseFloat(student.attendance).toFixed(1)}%` : "N/A"}
                      </span>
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
                  {student.skills.map((skill) => (
                    <Badge key={skill} variant="default" className="text-sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {/* Performance Section */}
            {marks.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold text-foreground mb-4">Academic Performance</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {marks.slice(0, 6).map((mark: any) => (
                    <Card key={mark.id} className="bg-muted">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium text-foreground">{mark.subject}</h3>
                          <span className="text-lg font-bold text-primary">
                            {mark.marks}/{mark.maxMarks}
                          </span>
                        </div>
                        <div className="w-full bg-background rounded-full h-2 mt-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${(mark.marks / mark.maxMarks) * 100}%` }}
                          ></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Certificates Section */}
            {approvedCertificates.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  Certificates
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="portfolio-certificates">
                  {approvedCertificates.map((cert: any) => (
                    <Card key={cert.id} className="bg-muted">
                      <CardContent className="p-4">
                        <h3 className="font-medium text-foreground">{cert.title}</h3>
                        <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Issued {new Date(cert.issueDate).getFullYear()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Star Rating Section */}
            <section className="text-center py-6 border-t">
              <div className="text-3xl font-bold text-primary mb-2" data-testid="text-portfolio-star-rating">
                ⭐ {parseFloat(student.starPoints || "0").toFixed(1)}/5.0
              </div>
              <p className="text-muted-foreground">Overall Performance Rating</p>
            </section>
          </div>
        </Card>

        {/* Share Information */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Portfolio Link</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <code className="flex-1 bg-muted px-3 py-2 rounded text-sm" data-testid="text-portfolio-url">
                {portfolioUrl}
              </code>
              <Button variant="outline" size="sm" onClick={copyPortfolioLink}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              This is your public portfolio URL that you can share with employers, colleagues, or add to your resume.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
