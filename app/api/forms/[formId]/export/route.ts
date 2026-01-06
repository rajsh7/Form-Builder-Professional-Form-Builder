// Save as: app/api/forms/[formId]/export/route.ts

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

function convertToCSV(data: Record<string, unknown>[], headers: string[]): string {
  const escapeCSV = (value: unknown): string => {
    if (value === null || value === undefined) return "";
    const stringValue = String(value);
    if (
      stringValue.includes(",") ||
      stringValue.includes('"') ||
      stringValue.includes("\n")
    ) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const csvHeaders = headers.map(escapeCSV).join(",");
  const csvRows = data.map((row) =>
    headers.map((header) => escapeCSV(row[header])).join(",")
  );

  return [csvHeaders, ...csvRows].join("\n");
}

export async function GET(
  request: Request,
  context: { params: Promise<{ formId: string }> }
) {
  try {
    const params = await context.params;
    const authData = await auth();
    const userId = authData.userId;

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check if form belongs to user
    const form = await prisma.form.findUnique({
      where: { id: params.formId },
      include: {
        fields: {
          orderBy: { order: "asc" },
        },
        submissions: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!form) {
      return NextResponse.json(
        { error: "Form not found" },
        { status: 404 }
      );
    }

    if (form.userId !== userId) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "csv";

    if (format !== "csv") {
      return NextResponse.json(
        { error: "Only CSV format is supported" },
        { status: 400 }
      );
    }

    // Prepare data for export
    const inputFields = form.fields.filter(
      (field) =>
        !["HEADING", "PARAGRAPH", "DIVIDER", "SPACER"].includes(field.type)
    );

    // Create headers
    const headers = [
      "Submission ID",
      "Submitted At",
      "IP Address",
      ...inputFields.map((field) => field.label),
    ];

    // Create rows
    const rows = form.submissions.map((submission) => {
      const row: Record<string, unknown> = {
        "Submission ID": submission.id,
        "Submitted At": new Date(submission.createdAt).toLocaleString(),
        "IP Address": submission.ipAddress || "Unknown",
      };

      inputFields.forEach((field) => {
        const submissionData = submission.data as Record<string, unknown>;
        const value = submissionData[field.id];
        if (Array.isArray(value)) {
          row[field.label] = value.join("; ");
        } else if (value !== undefined && value !== null) {
          row[field.label] = value;
        } else {
          row[field.label] = "";
        }
      });

      return row;
    });

    // Convert to CSV
    const csv = convertToCSV(rows, headers);

    // Return CSV file
    const filename = `${form.title.replace(/[^a-z0-9]/gi, "_")}_submissions_${
      new Date().toISOString().split("T")[0]
    }.csv`;

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Error exporting submissions:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}