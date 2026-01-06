"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FormBuilderProvider } from "@/components/form-builder/form-builder-context";
import { FieldPalette } from "@/components/form-builder/field-palette";
import { FormCanvas } from "@/components/form-builder/form-canvas";
import { FieldProperties } from "@/components/form-builder/field-properties";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save, Eye } from "lucide-react";
import Link from "next/link";

export default function FormBuilderPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [formTitle, setFormTitle] = useState("Untitled Form");
  const [formDescription, setFormDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  return (
    <FormBuilderProvider>
      <div className="flex flex-col h-screen">
        {/* Header */}
        <div className="border-b bg-background p-4">
          <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-semibold">{formTitle}</h1>
                {formDescription && (
                  <p className="text-sm text-muted-foreground">
                    {formDescription}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setShowSaveDialog(true)}>
                <Eye className="mr-2 h-4 w-4" />
                Preview
              </Button>
              <Button onClick={() => setShowSaveDialog(true)}>
                <Save className="mr-2 h-4 w-4" />
                Save Form
              </Button>
            </div>
          </div>
        </div>

        {/* Main Builder Area */}
        <div className="flex flex-1 overflow-hidden">
          <FieldPalette />
          <FormCanvas />
          <FieldProperties />
        </div>
      </div>

      {/* Save Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Form</DialogTitle>
            <DialogDescription>
              Give your form a title and description
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Form Title</Label>
              <Input
                id="title"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Enter form title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Enter form description"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowSaveDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                // TODO: Implement save functionality in next milestone
                setIsSaving(true);
                setTimeout(() => {
                  setIsSaving(false);
                  setShowSaveDialog(false);
                  alert("Form saved successfully!");
                }, 1000);
              }}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Form"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </FormBuilderProvider>
  );
}