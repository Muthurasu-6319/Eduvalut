import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { useRequireAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import AttendanceChart from "@/components/charts/attendance-chart";
import MarksChart from "@/components/charts/marks-chart";
import { Calendar, TrendingUp, Award, FileDown, ExternalLink, Upload } from "lucide-react";

export default function Dashboard() {
  const isAuthenticated = useRequireAuth();
  const { student } = useAuth();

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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const certificates = (studentData as any)?.certificates || [];
  const marks = (studentData as any)?.marks || [];
  const attendance = (studentData as any)?.attendance || [];

  const approvedCertificates = certificates.filter((cert: any) => cert.status === "approved");
  const pendingCertificates = certificates.filter((cert: any) => cert.status === "pending");

  const starRating = parseFloat(student.starPoints || "0");
  const cgpa = parseFloat(student.cgpa || "0");
  const attendancePercentage = parseFloat(student.attendance || "0");

  const handleGenerateResume = async () => {
    try {
      const response = await fetch(`/api/students/${student.id}/resume`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${student.firstName}_${student.lastName}_Resume.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Failed to generate resume:", error);
    }
  };

  const handleViewPortfolio = () => {
    window.open(`/portfolio/${student.id}`, "_blank");
  };

  return (
    <div className="p-6" data-testid="dashboard">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {/* Star Rating Card */}
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-2" data-testid="text-star-rating">
              {starRating.toFixed(1)}
            </div>
            <StarRating rating={starRating} size="md" className="justify-center mb-2" />
            <p className="text-sm text-muted-foreground">Star Rating</p>
          </CardContent>
        </Card>

        {/* Attendance Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-muted-foreground">Attendance</h3>
              <Calendar className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl font-bold text-foreground mb-1" data-testid="text-attendance">
              {attendancePercentage.toFixed(0)}%
            </div>
            <p className="text-xs text-muted-foreground">This Semester</p>
          </CardContent>
        </Card>

        {/* CGPA Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-muted-foreground">CGPA</h3>
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl font-bold text-foreground mb-1" data-testid="text-cgpa">
              {cgpa.toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground">Out of 10</p>
          </CardContent>
        </Card>

        {/* Certificates Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-muted-foreground">Certificates</h3>
              <Award className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl font-bold text-foreground mb-1" data-testid="text-certificate-count">
              {approvedCertificates.length}
            </div>
            <p className="text-xs text-muted-foreground">Verified</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Attendance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <AttendanceChart className="h-64" />
          </CardContent>
        </Card>

        {/* Marks Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Subject-wise Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <MarksChart data={marks} className="h-64" />
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Certificates */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Certificates</CardTitle>
                <Button variant="ghost" size="sm" data-testid="button-view-all-certificates">
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {certificates.length === 0 ? (
                <div className="text-center py-8">
                  <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No certificates uploaded yet</p>
                  <Button variant="outline" size="sm" className="mt-2" data-testid="button-upload-first-certificate">
                    Upload Your First Certificate
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {certificates.slice(0, 3).map((cert: any) => (
                    <div key={cert.id} className="flex items-center space-x-4 p-3 bg-muted rounded-lg">
                      <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                        <Award className="h-5 w-5 text-primary-foreground" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{cert.title}</p>
                        <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                      </div>
                      <Badge 
                        variant={cert.status === "approved" ? "default" : cert.status === "pending" ? "secondary" : "destructive"}
                        data-testid={`badge-certificate-${cert.status}`}
                      >
                        {cert.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button 
                onClick={handleGenerateResume}
                className="w-full justify-start"
                data-testid="button-download-resume"
              >
                <FileDown className="h-4 w-4 mr-2" />
                Download Resume
              </Button>
              <Button 
                variant="secondary"
                className="w-full justify-start"
                data-testid="button-upload-certificate"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Certificate
              </Button>
              <Button 
                variant="outline"
                onClick={handleViewPortfolio}
                className="w-full justify-start"
                data-testid="button-view-portfolio"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View Portfolio
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
