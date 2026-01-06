"use client";

import { useUser } from "@clerk/nextjs";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface Submission {
  id: string;
  data: Record<string, any>;
  createdAt: string;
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
  fields: FormField[];
}

interface SubmissionsData {
  form: Form;
  submissions: Submission[];
}

export default function FormSubmissionsPage() {
  const { isLoaded, isSignedIn } = useUser();
  const params = useParams();
  const formId = params.formId as string;
  const router = useRouter();
  const { toast } = useToast();

  const [data, setData] = useState<SubmissionsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in");
    } else if (isSignedIn) {
      loadSubmissions();
    }
  }, [isLoaded, isSignedIn, formId]);

  const loadSubmissions = async () => {
    try {
      const response = await fetch(`/api/forms/${formId}/analytics`);
      
      if (!response.ok) {
        throw new Error("Failed to load submissions");
      }

      const result = await response.json();
      setData(result);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to load submissions",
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

      loadSubmissions();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete submission",
      });
    }
  };

  if (!isLoaded || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto py-8 px-4">
          <Card>
            <CardHeader>
              <CardTitle>Submissions Not Available</CardTitle>
              <CardDescription>
                Unable to load submissions for this form.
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

          <div>
            <h1 className="text-3xl font-bold">{data.form.title}</h1>
            {data.form.description && (
              <p className="text-muted-foreground mt-2">
                {data.form.description}
              </p>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Submissions ({data.submissions.length})</CardTitle>
            <CardDescription>
              View all form submissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.submissions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No submissions yet</p>
              </div>
            ) : (
              <div className="space-y-6">
                {data.submissions.map((submission, index) => (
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
                        {data.form.fields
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