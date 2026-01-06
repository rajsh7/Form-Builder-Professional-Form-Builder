"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Card, CardContent } from "@/components/ui/card";
import { FormField, FieldType } from "@/lib/form-builder-types";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

interface FormPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formTitle: string;
  formDescription: string;
  fields: FormField[];
}

export function FormPreview({
  open,
  onOpenChange,
  formTitle,
  formDescription,
  fields,
}: FormPreviewProps) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleReset = () => {
    setFormData({});
    setErrors({});
    setIsSubmitted(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    fields.forEach((field) => {
      if (
        field.required &&
        ![
          FieldType.HEADING,
          FieldType.PARAGRAPH,
          FieldType.DIVIDER,
          FieldType.SPACER,
        ].includes(field.type)
      ) {
        const value = formData[field.id];
        if (!value || (Array.isArray(value) && value.length === 0)) {
          newErrors[field.id] = `${field.label} is required`;
        }
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setIsSubmitted(true);
      setTimeout(() => {
        handleReset();
        onOpenChange(false);
      }, 2000);
    }
  };

  const renderField = (field: FormField) => {
    const hasError = !!errors[field.id];

    switch (field.type) {
      case FieldType.TEXT:
      case FieldType.EMAIL:
      case FieldType.NUMBER:
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.id}>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Input
              id={field.id}
              type={field.type.toLowerCase()}
              placeholder={field.placeholder || ""}
              value={formData[field.id] || ""}
              onChange={(e) => {
                setFormData({ ...formData, [field.id]: e.target.value });
                if (errors[field.id]) {
                  setErrors({ ...errors, [field.id]: "" });
                }
              }}
              className={cn(hasError && "border-destructive")}
            />
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case FieldType.TEXTAREA:
        return (
          <div key={field.id} className="space-y-2">
            <Label htmlFor={field.id}>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            <Textarea
              id={field.id}
              placeholder={field.placeholder || ""}
              value={formData[field.id] || ""}
              onChange={(e) => {
                setFormData({ ...formData, [field.id]: e.target.value });
                if (errors[field.id]) {
                  setErrors({ ...errors, [field.id]: "" });
                }
              }}
              rows={4}
              className={cn(hasError && "border-destructive")}
            />
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case FieldType.SELECT:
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
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {field.options?.length ? (
                  field.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))
                ) : (
                  <div className="text-muted-foreground p-2 text-sm">
                    No options added
                  </div>
                )}
              </SelectContent>
            </Select>
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case FieldType.RADIO:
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
              {field.options?.length ? (
                field.options.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2">
                    <RadioGroupItem value={option.value} id={`${field.id}-${option.value}`} />
                    <Label htmlFor={`${field.id}-${option.value}`} className="font-normal">
                      {option.label}
                    </Label>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No options added</p>
              )}
            </RadioGroup>
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case FieldType.CHECKBOX:
        return (
          <div key={field.id} className="space-y-3">
            <Label>
              {field.label}
              {field.required && <span className="text-destructive ml-1">*</span>}
            </Label>
            {field.options?.length ? (
              field.options.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${field.id}-${option.value}`}
                    checked={formData[field.id]?.includes(option.value) || false}
                    onCheckedChange={(checked) => {
                      const current = formData[field.id] || [];
                      const updated = checked
                        ? [...current, option.value]
                        : current.filter((item: string) => item !== option.value);
                      setFormData({ ...formData, [field.id]: updated });
                      if (errors[field.id]) {
                        setErrors({ ...errors, [field.id]: "" });
                      }
                    }}
                  />
                  <Label htmlFor={`${field.id}-${option.value}`} className="font-normal">
                    {option.label}
                  </Label>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No options added</p>
            )}
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case FieldType.DATE:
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
              className={cn(hasError && "border-destructive")}
            />
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case FieldType.FILE:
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
              className={cn(hasError && "border-destructive")}
            />
            {hasError && (
              <p className="text-sm text-destructive">{errors[field.id]}</p>
            )}
          </div>
        );

      case FieldType.HEADING:
        const headingSize =
          field.size === "large" ? "text-3xl" : field.size === "small" ? "text-xl" : "text-2xl";
        return (
          <h2
            key={field.id}
            className={cn(
              "font-bold",
              headingSize,
              field.align === "center" && "text-center",
              field.align === "right" && "text-right"
            )}
          >
            {field.content || field.label}
          </h2>
        );

      case FieldType.PARAGRAPH:
        return (
          <p
            key={field.id}
            className={cn(
              "text-sm text-muted-foreground",
              field.align === "center" && "text-center",
              field.align === "right" && "text-right"
            )}
          >
            {field.content || field.label}
          </p>
        );

      case FieldType.DIVIDER:
        return <Separator key={field.id} />;

      case FieldType.SPACER:
        const spacerHeight =
          field.size === "large" ? "h-12" : field.size === "small" ? "h-4" : "h-8";
        return <div key={field.id} className={spacerHeight} />;

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Form Preview</DialogTitle>
          <DialogDescription>
            This is how your form will appear to respondents
          </DialogDescription>
        </DialogHeader>

        {isSubmitted ? (
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <CheckCircle2 className="h-16 w-16 text-green-500" />
                <h3 className="text-2xl font-bold">Thank you!</h3>
                <p className="text-muted-foreground">
                  Your response has been recorded (preview mode)
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">{formTitle}</h2>
              {formDescription && (
                <p className="text-muted-foreground">{formDescription}</p>
              )}
            </div>

            <Separator />

            {fields.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No fields added yet. Add fields to see the preview.
              </p>
            ) : (
              fields
                .sort((a, b) => a.order - b.order)
                .map((field) => renderField(field))
            )}

            {fields.length > 0 && (
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  Submit (Preview)
                </Button>
                <Button type="button" variant="outline" onClick={handleReset}>
                  Reset
                </Button>
              </div>
            )}
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
