"use client";

import { useUser } from "@clerk/nextjs";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Download, Trash2, Calendar, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface Submission {
  id: string;
  data: Record<string, any>;
  createdAt: string;
  ipAddress?: string;
  userAgent?: string;
}

interface FormField {
  id: string;
  label: string;
  type: string;
  required: boolean;
}

interface Form {
  id: string;
  title: string;
  description: string | null;
  published: boolean;
  fields: FormField[];
}

interface Analytics {
  form: Form;
  submissions: Submission[];
  totalSubmissions: number;
}

export default function FormAnalyticsPage() {
  const { isLoaded, isSignedIn } = useUser();
  const params = useParams();
  const formId = params.formId as string;
  const router = useRouter();
  const { toast } = useToast();

  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in");
    } else if (isSignedIn) {
      loadAnalytics();
    }
  }, [isLoaded, isSignedIn, formId]);

  const loadAnalytics = async () => {
    try {
      const response = await fetch(`/api/forms/${formId}/analytics`);
      
      if (!response.ok) {
        throw new Error("Failed to load analytics");
      }

      const data = await response.json();
      setAnalytics(data);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to load analytics",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSubmission = async (submissionId: string) => {
    if (!confirm("Are you sure you want to delete this submission?")) {
      return;
    }

    try {
      const response = await fetch(
        `/api/forms/${formId}/submissions/${submissionId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) throw new Error("Failed to delete submission");

      toast({
        title: "Success",
        description: "Submission deleted successfully",
      });

      loadAnalytics();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete submission",
      });
    }
  };

  const handleExportCSV = () => {
    if (!analytics) return;

    // Get all unique field IDs
    const fieldIds = analytics.form.fields
      .filter((f) => !["HEADING", "PARAGRAPH", "DIVIDER", "SPACER"].includes(f.type))
      .map((f) => f.id);

    // Create CSV header
    const headers = [
      "Submission ID",
      "Submitted At",
      ...analytics.form.fields
        .filter((f) => !["HEADING", "PARAGRAPH", "DIVIDER", "SPACER"].includes(f.type))
        .map((f) => f.label),
    ];

    // Create CSV rows
    const rows = analytics.submissions.map((submission) => {
      return [
        submission.id,
        new Date(submission.createdAt).toLocaleString(),
        ...fieldIds.map((fieldId) => {
          const value = submission.data[fieldId];
          if (Array.isArray(value)) {
            return value.join(", ");
          }
          return value || "";
        }),
      ];
    });

    // Combine into CSV
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    // Download
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${analytics.form.title}-submissions-${Date.now()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Success",
      description: "CSV file downloaded successfully",
    });
  };

  if (!isLoaded || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto py-8 px-4">
          <Card>
            <CardHeader>
              <CardTitle>Analytics Not Available</CardTitle>
              <CardDescription>
                Unable to load analytics for this form.
              </CardDescription>
            </CardHeader>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto py-8 px-4">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push("/dashboard")}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold">{analytics.form.title}</h1>
              {analytics.form.description && (
                <p className="text-muted-foreground mt-2">
                  {analytics.form.description}
                </p>
              )}
            </div>
            <Badge variant={analytics.form.published ? "default" : "secondary"}>
              {analytics.form.published ? "Published" : "Draft"}
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Submissions
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.totalSubmissions}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Form Fields</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics.form.fields.filter(
                  (f) => !["HEADING", "PARAGRAPH", "DIVIDER", "SPACER"].includes(f.type)
                ).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Latest Submission
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium">
                {analytics.submissions.length > 0
                  ? formatDistanceToNow(
                      new Date(analytics.submissions[0].createdAt),
                      { addSuffix: true }
                    )
                  : "No submissions yet"}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Submissions Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Submissions</CardTitle>
                <CardDescription>
                  View and manage form submissions
                </CardDescription>
              </div>
              {analytics.submissions.length > 0 && (
                <Button onClick={handleExportCSV} variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {analytics.submissions.length === 0 ? (
              <div className="text-center py-12">
                <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No submissions yet</h3>
                <p className="text-sm text-muted-foreground">
                  Submissions will appear here once users fill out your form.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {analytics.submissions.map((submission, index) => (
                  <div key={submission.id}>
                    {index > 0 && <Separator className="my-6" />}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          Submitted{" "}
                          {formatDistanceToNow(new Date(submission.createdAt), {
                            addSuffix: true,
                          })}
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSubmission(submission.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="grid gap-3">
                        {analytics.form.fields
                          .filter(
                            (field) =>
                              !["HEADING", "PARAGRAPH", "DIVIDER", "SPACER"].includes(
                                field.type
                              )
                          )
                          .map((field) => (
                            <div
                              key={field.id}
                              className="grid grid-cols-3 gap-4 text-sm"
                            >
                              <div className="font-medium text-muted-foreground">
                                {field.label}
                                {field.required && (
                                  <span className="text-destructive ml-1">*</span>
                                )}
                              </div>
                              <div className="col-span-2">
                                {Array.isArray(submission.data[field.id])
                                  ? submission.data[field.id].join(", ")
                                  : submission.data[field.id] || (
                                      <span className="text-muted-foreground italic">
                                        No answer
                                      </span>
                                    )}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}