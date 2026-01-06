"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Trash2,
  GripVertical,
  Save,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FormField {
  id: string;
  type: string;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: {
    choices?: string[];
    size?: string;
    align?: string;
  };
  order: number;
}

interface FormData {
  title: string;
  description: string;
  published: boolean;
  fields: FormField[];
}

const FIELD_TYPES = [
  { value: "TEXT", label: "Short Text" },
  { value: "TEXTAREA", label: "Long Text" },
  { value: "EMAIL", label: "Email" },
  { value: "NUMBER", label: "Number" },
  { value: "SELECT", label: "Dropdown" },
  { value: "RADIO", label: "Radio Buttons" },
  { value: "CHECKBOX", label: "Checkboxes" },
  { value: "DATE", label: "Date" },
  { value: "FILE", label: "File Upload" },
  { value: "HEADING", label: "Heading" },
  { value: "PARAGRAPH", label: "Paragraph" },
  { value: "DIVIDER", label: "Divider" },
  { value: "SPACER", label: "Spacer" },
];

export default function FormBuilderPage() {
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const formId = searchParams.get("id");
  const { toast } = useToast();

  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    published: false,
    fields: [],
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingField, setEditingField] = useState<FormField | null>(null);
  const [isFieldDialogOpen, setIsFieldDialogOpen] = useState(false);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in");
    } else if (isSignedIn && formId) {
      loadForm(formId);
    }
  }, [isLoaded, isSignedIn, formId]);

  const loadForm = async (id: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/forms/${id}`);
      if (!response.ok) throw new Error("Failed to load form");

      const data = await response.json();
      
      setFormData({
        title: data.title,
        description: data.description || "",
        published: data.published,
        fields: data.fields.map((field: any) => ({
          id: field.id,
          type: field.type,
          label: field.label,
          placeholder: field.placeholder || "",
          required: field.required,
          options: field.options || {},
          order: field.order,
        })),
      });

      toast({
        title: "Form loaded",
        description: "You can now edit your form",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to load form",
      });
      router.push("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddField = (type: string) => {
    const newField: FormField = {
      id: `field-${Date.now()}`,
      type,
      label: `New ${FIELD_TYPES.find((t) => t.value === type)?.label || "Field"}`,
      placeholder: "",
      required: false,
      options: {},
      order: formData.fields.length,
    };

    setEditingField(newField);
    setIsFieldDialogOpen(true);
  };

  const handleEditField = (field: FormField) => {
    setEditingField({ ...field });
    setIsFieldDialogOpen(true);
  };

  const handleSaveField = () => {
    if (!editingField) return;

    if (!editingField.label.trim() && !["DIVIDER", "SPACER"].includes(editingField.type)) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Field label is required",
      });
      return;
    }

    const needsOptions = ["SELECT", "RADIO", "CHECKBOX"].includes(editingField.type);
    if (needsOptions && (!editingField.options?.choices || editingField.options.choices.length === 0)) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please add at least one option",
      });
      return;
    }

    const existingIndex = formData.fields.findIndex((f) => f.id === editingField.id);

    if (existingIndex >= 0) {
      const updatedFields = [...formData.fields];
      updatedFields[existingIndex] = editingField;
      setFormData({ ...formData, fields: updatedFields });
    } else {
      setFormData({
        ...formData,
        fields: [...formData.fields, editingField],
      });
    }

    toast({
      title: "Success",
      description: "Field saved successfully",
    });

    setIsFieldDialogOpen(false);
    setEditingField(null);
  };

  const handleDeleteField = (fieldId: string) => {
    if (!confirm("Are you sure you want to delete this field?")) return;

    setFormData({
      ...formData,
      fields: formData.fields.filter((f) => f.id !== fieldId),
    });
  };

  const handleMoveField = (index: number, direction: "up" | "down") => {
    const newFields = [...formData.fields];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newFields.length) return;

    [newFields[index], newFields[targetIndex]] = [newFields[targetIndex], newFields[index]];

    newFields.forEach((field, idx) => {
      field.order = idx;
    });

    setFormData({ ...formData, fields: newFields });
  };

  const handleSaveForm = async () => {
    if (!formData.title.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Form title is required",
      });
      return;
    }

    if (formData.fields.length === 0) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Add at least one field to your form",
      });
      return;
    }

    setIsSaving(true);

    try {
      const url = formId ? `/api/forms/${formId}` : "/api/forms";
      const method = formId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to save form");

      toast({
        title: "Success",
        description: formId ? "Form updated successfully" : "Form created successfully",
      });

      router.push("/dashboard");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to save form",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderFieldPreview = (field: FormField) => {
    const needsOptions = ["SELECT", "RADIO", "CHECKBOX"].includes(field.type);
    const hasOptions = field.options?.choices && field.options.choices.length > 0;

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>
            {field.label}
            {field.required && <span className="text-destructive ml-1">*</span>}
          </Label>
          <Badge variant="outline">{field.type}</Badge>
        </div>

        {needsOptions && !hasOptions && (
          <p className="text-sm text-orange-600">⚠️ No options configured</p>
        )}

        {field.type === "TEXT" && (
          <Input placeholder={field.placeholder || "Short text input"} disabled />
        )}
        {field.type === "TEXTAREA" && (
          <Textarea placeholder={field.placeholder || "Long text input"} disabled rows={3} />
        )}
        {field.type === "EMAIL" && (
          <Input type="email" placeholder={field.placeholder || "email@example.com"} disabled />
        )}
        {field.type === "NUMBER" && (
          <Input type="number" placeholder={field.placeholder || "0"} disabled />
        )}
        {field.type === "SELECT" && hasOptions && (
          <Select disabled>
            <SelectTrigger>
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
          </Select>
        )}
        {field.type === "RADIO" && hasOptions && (
          <div className="space-y-2">
            {field.options!.choices!.slice(0, 3).map((choice, i) => (
              <div key={i} className="flex items-center space-x-2">
                <div className="h-4 w-4 rounded-full border" />
                <span className="text-sm">{choice}</span>
              </div>
            ))}
          </div>
        )}
        {field.type === "CHECKBOX" && hasOptions && (
          <div className="space-y-2">
            {field.options!.choices!.slice(0, 3).map((choice, i) => (
              <div key={i} className="flex items-center space-x-2">
                <div className="h-4 w-4 rounded border" />
                <span className="text-sm">{choice}</span>
              </div>
            ))}
          </div>
        )}
        {field.type === "DATE" && <Input type="date" disabled />}
        {field.type === "FILE" && <Input type="file" disabled />}
        {field.type === "HEADING" && (
          <h2 className="text-2xl font-bold">{field.label}</h2>
        )}
        {field.type === "PARAGRAPH" && (
          <p className="text-sm text-muted-foreground">{field.label}</p>
        )}
        {field.type === "DIVIDER" && <Separator />}
        {field.type === "SPACER" && <div className="h-8" />}
      </div>
    );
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                {formId ? "Edit Form" : "Create New Form"}
              </h1>
              <p className="text-muted-foreground mt-2">
                {formId ? "Update your form" : "Build your form by adding fields"}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => router.push("/dashboard")}>
                Cancel
              </Button>
              <Button onClick={handleSaveForm} disabled={isSaving}>
                <Save className="mr-2 h-4 w-4" />
                {isSaving ? "Saving..." : "Save Form"}
              </Button>
            </div>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Form Settings</CardTitle>
              <CardDescription>Configure your form details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Form Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Enter form title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Enter form description (optional)"
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="published"
                  checked={formData.published}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, published: checked })
                  }
                />
                <Label htmlFor="published">Publish form</Label>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Form Fields</CardTitle>
              <CardDescription>
                Add and arrange fields for your form
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {formData.fields.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No fields added yet. Click "Add Field" to get started.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.fields.map((field, index) => (
                    <Card key={field.id} className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex flex-col gap-1 mt-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleMoveField(index, "up")}
                            disabled={index === 0}
                          >
                            <GripVertical className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="flex-1">
                          {renderFieldPreview(field)}
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleEditField(field)}
                          >
                            <Settings className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDeleteField(field.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Add Field</CardTitle>
              <CardDescription>Choose a field type to add</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {FIELD_TYPES.map((type) => (
                  <Button
                    key={type.value}
                    variant="outline"
                    onClick={() => handleAddField(type.value)}
                    className="justify-start"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {type.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <FieldEditorDialog
        field={editingField}
        isOpen={isFieldDialogOpen}
        onClose={() => {
          setIsFieldDialogOpen(false);
          setEditingField(null);
        }}
        onSave={handleSaveField}
        onChange={setEditingField}
      />
    </div>
  );
}

function FieldEditorDialog({
  field,
  isOpen,
  onClose,
  onSave,
  onChange,
}: {
  field: FormField | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  onChange: (field: FormField) => void;
}) {
  const [choicesText, setChoicesText] = useState("");

  useEffect(() => {
    if (field && field.options?.choices) {
      setChoicesText(field.options.choices.join("\n"));
    } else {
      setChoicesText("");
    }
  }, [field]);

  if (!field) return null;

  const needsOptions = ["SELECT", "RADIO", "CHECKBOX"].includes(field.type);
  const isLayout = ["HEADING", "PARAGRAPH", "DIVIDER", "SPACER"].includes(field.type);

  const handleChoicesChange = (text: string) => {
    console.log("=== Choices Change ===");
    console.log("Raw text:", text);
    console.log("Text length:", text.length);
    
    setChoicesText(text);
    
    const choices = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    console.log("Parsed choices:", choices);
    console.log("Number of choices:", choices.length);

    onChange({
      ...field,
      options: {
        ...field.options,
        choices,
      },
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Field</DialogTitle>
          <DialogDescription>
            Configure the field settings
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Field Type</Label>
            <Input value={field.type} disabled />
          </div>

          {!isLayout && (
            <>
              <div className="space-y-2">
                <Label htmlFor="field-label">Label *</Label>
                <Input
                  id="field-label"
                  value={field.label}
                  onChange={(e) =>
                    onChange({ ...field, label: e.target.value })
                  }
                  placeholder="Enter field label"
                />
              </div>

              {!needsOptions && field.type !== "FILE" && field.type !== "DATE" && (
                <div className="space-y-2">
                  <Label htmlFor="field-placeholder">Placeholder</Label>
                  <Input
                    id="field-placeholder"
                    value={field.placeholder || ""}
                    onChange={(e) =>
                      onChange({ ...field, placeholder: e.target.value })
                    }
                    placeholder="Enter placeholder text"
                  />
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Switch
                  id="field-required"
                  checked={field.required}
                  onCheckedChange={(checked) =>
                    onChange({ ...field, required: checked })
                  }
                />
                <Label htmlFor="field-required">Required field</Label>
              </div>
            </>
          )}

          {isLayout && (
            <div className="space-y-2">
              <Label htmlFor="field-label">Content</Label>
              <Textarea
                id="field-label"
                value={field.label}
                onChange={(e) =>
                  onChange({ ...field, label: e.target.value })
                }
                placeholder="Enter content"
                rows={3}
              />
            </div>
          )}

          {needsOptions && (
            <div className="space-y-3">
              <div>
                <Label htmlFor="field-choices">
                  Options * (one per line)
                </Label>
                <p className="text-xs text-muted-foreground mt-1 mb-2">
                  Press Enter after each option to add it to a new line
                </p>
              </div>
              <Textarea
                id="field-choices"
                value={choicesText}
                onChange={(e) => handleChoicesChange(e.target.value)}
                rows={8}
                className="font-mono text-sm"
              />
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                  {field.options?.choices?.length || 0} option(s) configured
                </p>
              </div>
              {field.options?.choices && field.options.choices.length > 0 && (
                <div className="p-3 bg-muted rounded-md">
                  <p className="text-xs font-medium mb-2">Current options:</p>
                  <ul className="text-sm space-y-1">
                    {field.options.choices.map((choice, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="text-muted-foreground">{idx + 1}.</span>
                        <span>{choice}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSave}>Save Field</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}