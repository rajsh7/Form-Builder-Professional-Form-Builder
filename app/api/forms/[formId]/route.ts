import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { FieldType } from "@prisma/client";

// =========================================================
// GET - Fetch a single form with fields
// =========================================================
export async function GET(
  request: Request,
  context: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await context.params;

    const form = await prisma.form.findUnique({
      where: { id: formId },
      include: {
        fields: { orderBy: { order: "asc" } },
      },
    });

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    return NextResponse.json(form, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching form:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// =========================================================
// DELETE - Delete a form (and cascade delete related data)
// =========================================================
export async function DELETE(
  request: Request,
  context: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await context.params;
    const authData = await auth();
    const userId = authData.userId;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const form = await prisma.form.findUnique({ where: { id: formId } });

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    if (form.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.form.delete({ where: { id: formId } });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("Error deleting form:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// =========================================================
// PUT / PATCH - Update a form (including fields)
// =========================================================
async function updateForm(
  request: Request,
  context: { params: Promise<{ formId: string }> }
) {
  try {
    const { formId } = await context.params;
    console.log("=== Update Form START ===");
    console.log("Form ID:", formId);

    const authData = await auth();
    const userId = authData.userId;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    console.log("Update data received:", {
      title: body.title,
      hasFields: !!body.fields,
      fieldsCount: body.fields?.length,
    });

    const form = await prisma.form.findUnique({ where: { id: formId } });

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    if (form.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // If fields exist in body — replace existing ones
    if (body.fields && Array.isArray(body.fields)) {
      await prisma.formField.deleteMany({ where: { formId } });

      const updatedForm = await prisma.form.update({
        where: { id: formId },
        data: {
          title: body.title,
          description: body.description || null,
          published: body.published ?? form.published,
          fields: {
            create: body.fields.map((field: any, index: number) => ({
              label: field.label,
              type: field.type as FieldType,
              placeholder: field.placeholder || null,
              required: field.required || false,
              options: field.options || null,
              order: field.order !== undefined ? field.order : index,
            })),
          },
        },
        include: { fields: { orderBy: { order: "asc" } } },
      });

      console.log("=== Update Form SUCCESS (with fields) ===");
      return NextResponse.json(updatedForm, { status: 200 });
    }

    // Update only metadata (no field structure changes)
    const updatedForm = await prisma.form.update({
      where: { id: formId },
      data: {
        title: body.title,
        description: body.description,
        published: body.published,
      },
      include: { fields: { orderBy: { order: "asc" } } },
    });

    console.log("=== Update Form SUCCESS (metadata only) ===");
    return NextResponse.json(updatedForm, { status: 200 });
  } catch (error: any) {
    console.error("=== Update Form ERROR ===", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: process.env.NODE_ENV === "development" ? error?.message : undefined,
      },
      { status: 500 }
    );
  }
}

// Bind PUT + PATCH to shared handler
export async function PUT(
  request: Request,
  context: { params: Promise<{ formId: string }> }
) {
  return updateForm(request, context);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ formId: string }> }
) {
  return updateForm(request, context);
}
