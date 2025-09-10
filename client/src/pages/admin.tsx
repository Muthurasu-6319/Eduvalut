import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { useRequireRole } from "@/lib/auth";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StarRating } from "@/components/ui/star-rating";
import { 
  Shield, 
  Users, 
  Clock, 
  CheckCircle, 
  FileText, 
  TrendingUp, 
  Eye, 
  Check, 
  X,
  Download,
  BarChart3
} from "lucide-react";

export default function Admin() {
  const hasAccess = useRequireRole(["admin", "faculty"]);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedCertificate, setSelectedCertificate] = useState<any>(null);

  const { data: pendingCertificates, isLoading: pendingLoading } = useQuery({
    queryKey: ["/api/certificates/pending"],
    enabled: !!hasAccess,
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/admin/analytics"],
    enabled: !!hasAccess,
  });

  const approveMutation = useMutation({
    mutationFn: async ({ certificateId, action, rejectionReason }: { 
      certificateId: string; 
      action: "approve" | "reject"; 
      rejectionReason?: string 
    }) => {
      const response = await apiRequest("POST", `/api/certificates/${certificateId}/approve`, {
        action,
        rejectionReason,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Certificate updated",
        description: "Certificate status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/certificates/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/analytics"] });
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const downloadReport = async (reportType: "naac" | "nirf") => {
    try {
      const endpoint = reportType === "naac" ? "/api/admin/reports/naac" : "/api/admin/reports/nirf";
      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${reportType.toUpperCase()}_Report.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Failed to download report.",
        variant: "destructive",
      });
    }
  };

  if (!hasAccess) {
    return null;
  }

  const pendingCerts = Array.isArray(pendingCertificates) ? pendingCertificates : [];
  const stats = (analytics as any) || { topStudents: [], totalStudents: 0 };

  const handleApprove = (certificateId: string) => {
    approveMutation.mutate({ certificateId, action: "approve" });
  };

  const handleReject = (certificateId: string, rejectionReason?: string) => {
    approveMutation.mutate({ 
      certificateId, 
      action: "reject", 
      rejectionReason: rejectionReason || "Certificate does not meet requirements" 
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDepartment = (dept: string) => {
    return dept.replace("_", " ").split(" ").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ");
  };

  return (
    <div className="p-6" data-testid="admin-page">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center space-x-3 mb-6">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage student certificates and view analytics</p>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-foreground mb-1" data-testid="text-total-students">
                {stats.totalStudents || 0}
              </div>
              <p className="text-sm text-muted-foreground flex items-center justify-center">
                <Users className="h-4 w-4 mr-1" />
                Total Students
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-yellow-600 mb-1" data-testid="text-pending-approvals">
                {pendingCerts.length}
              </div>
              <p className="text-sm text-muted-foreground flex items-center justify-center">
                <Clock className="h-4 w-4 mr-1" />
                Pending Approvals
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">
                892
              </div>
              <p className="text-sm text-muted-foreground flex items-center justify-center">
                <CheckCircle className="h-4 w-4 mr-1" />
                Approved Certificates
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                4.2
              </div>
              <p className="text-sm text-muted-foreground flex items-center justify-center">
                <TrendingUp className="h-4 w-4 mr-1" />
                Avg Star Rating
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="certificates" className="space-y-6">
          <TabsList>
            <TabsTrigger value="certificates" data-testid="tab-certificates">
              Certificate Approvals
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              Analytics
            </TabsTrigger>
            <TabsTrigger value="reports" data-testid="tab-reports">
              Reports
            </TabsTrigger>
          </TabsList>

          {/* Certificate Approvals Tab */}
          <TabsContent value="certificates">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Pending Certificate Approvals
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pendingLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="p-4 border border-border rounded-lg animate-pulse">
                        <div className="flex space-x-4">
                          <div className="w-12 h-12 bg-muted rounded-lg"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-muted rounded w-1/2"></div>
                            <div className="h-3 bg-muted rounded w-3/4"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !Array.isArray(pendingCerts) || pendingCerts.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">All Caught Up!</h3>
                    <p className="text-muted-foreground">
                      No pending certificate approvals at this time.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Array.isArray(pendingCerts) && pendingCerts.map((cert: any) => (
                      <div 
                        key={cert.id} 
                        className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                        data-testid={`certificate-approval-${cert.id}`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileText className="h-6 w-6 text-primary-foreground" />
                          </div>
                          <div>
                            <h4 className="font-medium text-foreground">{cert.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              Submitted by: {cert.student.firstName} {cert.student.lastName} • {formatDepartment(cert.student.department)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Uploaded {formatDate(cert.createdAt)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedCertificate(cert)}
                            data-testid={`button-view-certificate-${cert.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleApprove(cert.id)}
                            disabled={approveMutation.isPending}
                            className="text-green-700 border-green-200 hover:bg-green-50"
                            data-testid={`button-approve-certificate-${cert.id}`}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReject(cert.id)}
                            disabled={approveMutation.isPending}
                            className="text-red-700 border-red-200 hover:bg-red-50"
                            data-testid={`button-reject-certificate-${cert.id}`}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Performers */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Top Performers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? (
                    <div className="space-y-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center space-x-3 animate-pulse">
                          <div className="w-8 h-8 bg-muted rounded-full"></div>
                          <div className="flex-1 space-y-1">
                            <div className="h-4 bg-muted rounded w-2/3"></div>
                            <div className="h-3 bg-muted rounded w-1/2"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : !Array.isArray(stats.topStudents) || stats.topStudents.length === 0 ? (
                    <div className="text-center py-8">
                      <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No performance data available</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {Array.isArray(stats.topStudents) && stats.topStudents.slice(0, 10).map((student: any, index: number) => {
                        const initials = `${student.firstName[0]}${student.lastName[0]}`.toUpperCase();
                        const starRating = parseFloat(student.starPoints || "0");
                        
                        return (
                          <div key={student.id} className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-medium">
                              {index + 1}
                            </div>
                            <Avatar className="h-8 w-8">
                              <AvatarFallback>{initials}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <p className="font-medium text-foreground">
                                {student.firstName} {student.lastName}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {formatDepartment(student.department)} • {student.year.replace("_", " ")}
                              </p>
                            </div>
                            <div className="flex items-center space-x-1">
                              <StarRating rating={starRating} size="sm" />
                              <span className="font-medium text-sm">{starRating.toFixed(1)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Department Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Department Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {["computer_science", "electronics", "mechanical", "civil"].map((dept) => (
                      <div key={dept} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{formatDepartment(dept)}</span>
                          <span className="text-muted-foreground">25%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: "25%" }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Report Generation */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Generate Reports
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button 
                      className="w-full justify-start"
                      onClick={() => downloadReport("naac")}
                      data-testid="button-generate-naac-report"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      NAAC Report (PDF)
                    </Button>
                    <Button 
                      variant="secondary"
                      className="w-full justify-start"
                      onClick={() => downloadReport("nirf")}
                      data-testid="button-generate-nirf-report"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      NIRF Report (Excel)
                    </Button>
                    <Button 
                      variant="outline"
                      className="w-full justify-start"
                      data-testid="button-generate-custom-report"
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Custom Analytics
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Report Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Report Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 text-sm">
                    <div>
                      <h4 className="font-medium text-foreground mb-1">NAAC Report</h4>
                      <p className="text-muted-foreground">
                        National Assessment and Accreditation Council report containing comprehensive 
                        academic performance metrics and institutional quality indicators.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground mb-1">NIRF Report</h4>
                      <p className="text-muted-foreground">
                        National Institutional Ranking Framework report with detailed analytics 
                        for university ranking and assessment purposes.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground mb-1">Custom Analytics</h4>
                      <p className="text-muted-foreground">
                        Generate custom reports with specific metrics and timeframes based on 
                        your requirements.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
