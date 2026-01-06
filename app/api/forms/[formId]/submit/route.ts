// Save as: app/api/forms/[formId]/submit/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Validation helper functions
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

interface FieldForValidation {
  type: string;
  required: boolean;
  label: string;
  options?: unknown;
}

function validateField(field: FieldForValidation, value: unknown): string | null {
  // Skip layout fields
  if (["HEADING", "PARAGRAPH", "DIVIDER", "SPACER"].includes(field.type)) {
    return null;
  }

  // Required field validation
  if (field.required) {
    if (value === undefined || value === null || value === "") {
      return `${field.label} is required`;
    }
    if (Array.isArray(value) && value.length === 0) {
      return `${field.label} requires at least one selection`;
    }
  }

  // If not required and empty, skip further validation
  if (!value) return null;

  // Type-specific validation
  switch (field.type) {
    case "EMAIL":
      if (typeof value === "string" && !validateEmail(value)) {
        return "Invalid email address";
      }
      break;

    case "NUMBER":
      const numValue = Number(value);
      if (isNaN(numValue)) {
        return "Must be a valid number";
      }
      break;

    case "TEXT":
    case "TEXTAREA":
      if (typeof value !== "string") {
        return "Must be text";
      }
      break;

    case "SELECT":
    case "RADIO":
      // Validate against allowed options if available
      if (field.options && typeof field.options === "object" && field.options !== null) {
        const opts = field.options as { choices?: string[] };
        if (opts.choices && typeof value === "string") {
          if (!opts.choices.includes(value)) {
            return "Invalid option selected";
          }
        }
      }
      break;

    case "CHECKBOX":
      if (!Array.isArray(value)) {
        return "Must be an array";
      }
      // Validate against allowed options if available
      if (field.options && typeof field.options === "object" && field.options !== null) {
        const opts = field.options as { choices?: string[] };
        if (opts.choices) {
          const invalidOptions = value.filter(
            (v: unknown) => typeof v === "string" && !opts.choices!.includes(v)
          );
          if (invalidOptions.length > 0) {
            return "Invalid options selected";
          }
        }
      }
      break;

    case "DATE":
      if (typeof value === "string") {
        const dateValue = new Date(value);
        if (isNaN(dateValue.getTime())) {
          return "Invalid date";
        }
      }
      break;
  }

  return null;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ formId: string }> }
) {
  try {
    const params = await context.params;
    console.log("=== Form Submission START ===");
    console.log("Form ID:", params.formId);

    const body = await request.json();
    const { data } = body;

    console.log("Submission data:", data);

    if (!data || typeof data !== "object") {
      return NextResponse.json(
        { error: "Invalid submission data" },
        { status: 400 }
      );
    }

    // Check if form exists and is published
    const form = await prisma.form.findUnique({
      where: { id: params.formId },
      include: {
        fields: true,
      },
    });

    if (!form) {
      console.log("Form not found");
      return NextResponse.json(
        { error: "Form not found" },
        { status: 404 }
      );
    }

    if (!form.published) {
      console.log("Form not published");
      return NextResponse.json(
        { error: "Form is not published" },
        { status: 403 }
      );
    }

    console.log("Form found and is published");

    // Validate all fields
    const validationErrors: Record<string, string> = {};

    for (const field of form.fields) {
      const value = (data as Record<string, unknown>)[field.id];
      const error = validateField(field, value);
      
      if (error) {
        validationErrors[field.id] = error;
      }
    }

    // If there are validation errors, return them
    if (Object.keys(validationErrors).length > 0) {
      console.log("Validation errors:", validationErrors);
      return NextResponse.json(
        { 
          error: "Validation failed",
          validationErrors 
        },
        { status: 400 }
      );
    }

    console.log("Validation passed");

    // Get client information
    const userAgent = request.headers.get("user-agent") || "Unknown";
    const forwarded = request.headers.get("x-forwarded-for");
    const ipAddress = forwarded ? forwarded.split(",")[0] : "Unknown";

    // Create submission
    const submission = await prisma.submission.create({
      data: {
        formId: params.formId,
        data: data,
        ipAddress,
        userAgent,
      },
    });

    console.log("Submission created:", submission.id);
    console.log("=== Form Submission SUCCESS ===");

    return NextResponse.json({
      success: true,
      submissionId: submission.id,
      message: "Form submitted successfully",
    }, { status: 201 });
    
  } catch (error) {
    console.error("=== Form Submission ERROR ===");
    console.error("Error:", error);
    console.error("Error message:", error instanceof Error ? error.message : String(error));
    
    return NextResponse.json(
      { 
        error: "Internal server error",
        message: process.env.NODE_ENV === "development" && error instanceof Error ? error.message : undefined
      },
      { status: 500 }
    );
  }
}