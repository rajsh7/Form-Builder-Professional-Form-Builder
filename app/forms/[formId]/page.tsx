"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface FormField {
  id: string;
  type: string;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: any;
  order: number;
}

interface Form {
  id: string;
  title: string;
  description: string | null;
  published: boolean;
  fields: FormField[];
}

export default function PublicFormPage() {
  const params = useParams();
  const formId = params.formId as string;
  const { toast } = useToast();

  const [form, setForm] = useState<Form | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadForm();
  }, [formId]);

  const loadForm = async () => {
    try {
      const response = await fetch(`/api/forms/${formId}`);
      if (!response.ok) throw new Error("Form not found");

      const data = await response.json();
      
      if (!data.published) {
        throw new Error("This form is not published");
      }

      setForm(data);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to load form",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const newErrors: Record<string, string> = {};
    
    form?.fields.forEach((field) => {
      // Skip layout fields
      if (["HEADING", "PARAGRAPH", "DIVIDER", "SPACER"].includes(field.type)) {
        return;
      }

      const value = formData[field.id];

      // Required validation
      if (field.required && (!value || (Array.isArray(value) && value.length === 0))) {
        newErrors[field.id] = `${field.label} is required`;
        return;
      }

      if (!value) return;

      // Type-specific validation
      switch (field.type) {
        case "EMAIL":
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            newErrors[field.id] = "Invalid email address";
          }
          break;

        case "NUMBER":
          const numValue = Number(value);
          if (isNaN(numValue)) {
            newErrors[field.id] = "Must be a valid number";
          }
          break;
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please fix the errors before submitting",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/forms/${formId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: formData }),
      });

      if (!response.ok) throw new Error("Failed to submit form");

      setIsSubmitted(true);
      toast({
        title: "Success",
        description: "Form submitted successfully!",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit form. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: FormField) => {
    const hasError = !!errors[field.id];
    
    switch (field.type) {
      case "TEXT":
      case "EMAIL":
      case "NUMBER":
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.id}>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Input
              id={field.id}
              type={field.type.toLowerCase()}
              placeholder={field.placeholder}
              value={formData[field.id] || ""}
              onChange={(e) => {
                setFormData({ ...formData, [field.id]: e.target.value });
                if (errors[field.id]) {
                  setErrors({ ...errors, [field.id]: "" });
                }
              }}
              required={field.required}
              className={cn(hasError && "border-destructive")}
            />
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case "TEXTAREA":
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.id}>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Textarea
              id={field.id}
              placeholder={field.placeholder}
              value={formData[field.id] || ""}
              onChange={(e) => {
                setFormData({ ...formData, [field.id]: e.target.value });
                if (errors[field.id]) {
                  setErrors({ ...errors, [field.id]: "" });
                }
              }}
              required={field.required}
              rows={4}
              className={cn(hasError && "border-destructive")}
            />
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case "SELECT":
        return (
          <div key={field.id} className="space-y-2">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Select
              value={formData[field.id] || ""}
              onValueChange={(value) => {
                setFormData({ ...formData, [field.id]: value });
                if (errors[field.id]) {
                  setErrors({ ...errors, [field.id]: "" });
                }
              }}
            >
              <SelectTrigger className={cn(hasError && "border-destructive")}>
                <SelectValue placeholder={field.placeholder || "Select an option"} />
              </SelectTrigger>
              <SelectContent>
                {field.options?.choices?.map((option: string) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case "RADIO":
        return (
          <div key={field.id} className="space-y-3">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <RadioGroup
              value={formData[field.id] || ""}
              onValueChange={(value) => {
                setFormData({ ...formData, [field.id]: value });
                if (errors[field.id]) {
                  setErrors({ ...errors, [field.id]: "" });
                }
              }}
            >
              {field.options?.choices?.map((option: string) => (
                <div key={option} className="flex items-center space-x-2">
                  <RadioGroupItem value={option} id={`${field.id}-${option}`} />
                  <Label htmlFor={`${field.id}-${option}`} className="font-normal">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case "CHECKBOX":
        return (
          <div key={field.id} className="space-y-3">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <div className="space-y-2">
              {field.options?.choices?.map((option: string) => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${field.id}-${option}`}
                    checked={formData[field.id]?.includes(option) || false}
                    onCheckedChange={(checked) => {
                      const current = formData[field.id] || [];
                      const updated = checked
                        ? [...current, option]
                        : current.filter((item: string) => item !== option);
                      setFormData({ ...formData, [field.id]: updated });
                      if (errors[field.id]) {
                        setErrors({ ...errors, [field.id]: "" });
                      }
                    }}
                  />
                  <Label htmlFor={`${field.id}-${option}`} className="font-normal">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case "DATE":
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.id}>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Input
              id={field.id}
              type="date"
              value={formData[field.id] || ""}
              onChange={(e) => {
                setFormData({ ...formData, [field.id]: e.target.value });
                if (errors[field.id]) {
                  setErrors({ ...errors, [field.id]: "" });
                }
              }}
              required={field.required}
              className={cn(hasError && "border-destructive")}
            />
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case "FILE":
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.id}>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Input
              id={field.id}
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setFormData({ ...formData, [field.id]: file?.name });
                if (errors[field.id]) {
                  setErrors({ ...errors, [field.id]: "" });
                }
              }}
              required={field.required}
              className={cn(hasError && "border-destructive")}
            />
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case "HEADING":
        const headingSize =
          field.options?.size === "large"
            ? "text-3xl"
            : field.options?.size === "small"
            ? "text-xl"
            : "text-2xl";
        return (
          <h2
            key={field.id}
            className={cn(
              "font-bold",
              headingSize,
              field.options?.align === "center" && "text-center",
              field.options?.align === "right" && "text-right"
            )}
          >
            {field.label}
          </h2>
        );

      case "PARAGRAPH":
        return (
          <p
            key={field.id}
            className={cn(
              "text-sm text-muted-foreground",
              field.options?.align === "center" && "text-center",
              field.options?.align === "right" && "text-right"
            )}
          >
            {field.label}
          </p>
        );

      case "DIVIDER":
        return <Separator key={field.id} />;

      case "SPACER":
        const spacerHeight =
          field.options?.size === "large"
            ? "h-12"
            : field.options?.size === "small"
            ? "h-4"
            : "h-8";
        return <div key={field.id} className={spacerHeight} />;

      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading form...</p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Form Not Found</CardTitle>
            <CardDescription>
              This form does not exist or has been removed.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/20 p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
              <h2 className="text-2xl font-bold">Thank you!</h2>
              <p className="text-muted-foreground">
                Your response has been submitted successfully.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{form.title}</CardTitle>
            {form.description && (
              <CardDescription className="text-base">
                {form.description}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {form.fields
                .sort((a, b) => a.order - b.order)
                .map((field) => renderField(field))}

              <div className="pt-4">
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}