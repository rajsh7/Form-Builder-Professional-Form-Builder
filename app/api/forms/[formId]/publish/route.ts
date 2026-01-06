// Save as: app/api/forms/[formId]/publish/route.ts

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function POST(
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

    const body = await request.json();
    const { published } = body;

    // Check if form belongs to user
    const form = await prisma.form.findUnique({
      where: { id: params.formId },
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

    // Update publish status
    const updatedForm = await prisma.form.update({
      where: { id: params.formId },
      data: { published },
    });

    return NextResponse.json(updatedForm, { status: 200 });
    
  } catch (error: any) {
    console.error("Error updating form publish status:", error);
    return NextResponse.json(
      { 
        error: "Internal Server Error",
        message: error?.message || "Unknown error"
      }, 
      { status: 500 }
    );
  }
}