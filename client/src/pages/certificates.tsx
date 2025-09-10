import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { useRequireAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CertificateUploadModal from "@/components/modals/certificate-upload-modal";
import { Award, Plus, Search, Eye, Download, Calendar, Building } from "lucide-react";

export default function Certificates() {
  const isAuthenticated = useRequireAuth();
  const { student } = useAuth();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6 text-center">
                  <div className="animate-pulse">
                    <div className="h-8 bg-muted rounded w-1/2 mx-auto mb-2"></div>
                    <div className="h-4 bg-muted rounded w-1/3 mx-auto"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const certificates = (studentData as any)?.certificates || [];
  
  const approvedCertificates = certificates.filter((cert: any) => cert.status === "approved");
  const pendingCertificates = certificates.filter((cert: any) => cert.status === "pending");
  const rejectedCertificates = certificates.filter((cert: any) => cert.status === "rejected");

  const filteredCertificates = certificates.filter((cert: any) => {
    const matchesSearch = cert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         cert.issuer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || cert.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "default";
      case "pending":
        return "secondary";
      case "rejected":
        return "destructive";
      default:
        return "outline";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="p-6" data-testid="certificates-page">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-foreground">Certificates</h1>
          <Button 
            onClick={() => setIsUploadModalOpen(true)}
            data-testid="button-upload-certificate"
          >
            <Plus className="h-4 w-4 mr-2" />
            Upload Certificate
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-green-600 mb-1" data-testid="text-approved-count">
                {approvedCertificates.length}
              </div>
              <p className="text-sm text-muted-foreground">Approved</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-yellow-600 mb-1" data-testid="text-pending-count">
                {pendingCertificates.length}
              </div>
              <p className="text-sm text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-red-600 mb-1" data-testid="text-rejected-count">
                {rejectedCertificates.length}
              </div>
              <p className="text-sm text-muted-foreground">Rejected</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search certificates by title or issuer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-certificates"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Certificates List */}
        <Card>
          <CardContent className="p-6">
            {filteredCertificates.length === 0 ? (
              <div className="text-center py-12">
                <Award className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  {certificates.length === 0 ? "No certificates uploaded yet" : "No certificates match your search"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {certificates.length === 0 
                    ? "Upload your first certificate to get started with building your portfolio."
                    : "Try adjusting your search terms or filters."
                  }
                </p>
                {certificates.length === 0 && (
                  <Button onClick={() => setIsUploadModalOpen(true)} data-testid="button-upload-first-certificate">
                    <Plus className="h-4 w-4 mr-2" />
                    Upload Your First Certificate
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredCertificates.map((cert: any) => (
                  <div 
                    key={cert.id} 
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid={`certificate-item-${cert.id}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                        <Award className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-foreground" data-testid={`text-certificate-title-${cert.id}`}>
                          {cert.title}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                          <div className="flex items-center space-x-1">
                            <Building className="h-3 w-3" />
                            <span>{cert.issuer}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>Issued {formatDate(cert.issueDate)}</span>
                          </div>
                          <span>Uploaded {formatDate(cert.createdAt)}</span>
                        </div>
                        {cert.status === "rejected" && cert.rejectionReason && (
                          <div className="mt-2 p-2 bg-destructive/10 rounded text-sm text-destructive">
                            <strong>Rejection reason:</strong> {cert.rejectionReason}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <Badge 
                        variant={getStatusColor(cert.status)}
                        data-testid={`badge-certificate-status-${cert.id}`}
                      >
                        {cert.status}
                      </Badge>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`button-view-certificate-${cert.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`button-download-certificate-${cert.id}`}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <CertificateUploadModal
        open={isUploadModalOpen}
        onOpenChange={setIsUploadModalOpen}
      />
    </div>
  );
}
