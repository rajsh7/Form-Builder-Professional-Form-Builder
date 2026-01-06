// Save as: app/api/forms/route.ts

import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { FieldType } from "@prisma/client";
import bcrypt from "bcryptjs";

// GET - List all forms for the logged-in user
export async function GET() {
  try {
    console.log("=== GET /api/forms START ===");

    const authData = await auth();
    const userId = authData.userId;

    if (!userId) {
      console.log("No userId found - Unauthorized");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("User ID:", userId);

    // Get Clerk user data for proper email
    const clerkUser = await currentUser();
    const userEmail = clerkUser?.emailAddresses?.[0]?.emailAddress || `${userId}@clerk.user`;
    const userName = clerkUser?.firstName || clerkUser?.username || "User";

    console.log("Clerk user email:", userEmail);

    // Upsert user with Clerk data
    const hashedPassword = await bcrypt.hash(`clerk_${userId}_password`, 12);
    
    await prisma.user.upsert({
      where: { id: userId },
      update: {
        name: userName,
        email: userEmail,
      },
      create: {
        id: userId,
        email: userEmail,
        name: userName,
        password: hashedPassword,
      },
    });

    console.log("User synced successfully");

    // Fetch forms with FormField (not Field)
    const forms = await prisma.form.findMany({
      where: { userId },
      include: {
        fields: { 
          orderBy: { order: "asc" } 
        },
        _count: { 
          select: { submissions: true } 
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    console.log(`Found ${forms.length} forms for user ${userId}`);

    return NextResponse.json(forms, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/forms ERROR:", error);
    console.error("Error details:", {
      message: error?.message,
      code: error?.code,
      meta: error?.meta,
      stack: error?.stack,
    });
    
    return NextResponse.json(
      { 
        error: "Failed to fetch forms", 
        message: error?.message || "Unknown error",
        code: error?.code,
        details: process.env.NODE_ENV === "development" ? error?.stack : undefined
      },
      { status: 500 }
    );
  }
}

// POST - Create a new form
export async function POST(request: Request) {
  try {
    console.log("=== POST /api/forms START ===");

    const authData = await auth();
    const userId = authData.userId;

    if (!userId) {
      console.log("No userId - Unauthorized");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("Creating form for user:", userId);

    // Get Clerk user data
    const clerkUser = await currentUser();
    const userEmail = clerkUser?.emailAddresses?.[0]?.emailAddress || `${userId}@clerk.user`;
    const userName = clerkUser?.firstName || clerkUser?.username || "User";

    // Upsert user with Clerk data
    const hashedPassword = await bcrypt.hash(`clerk_${userId}_password`, 12);
    
    await prisma.user.upsert({
      where: { id: userId },
      update: {
        name: userName,
        email: userEmail,
      },
      create: {
        id: userId,
        email: userEmail,
        name: userName,
        password: hashedPassword,
      },
    });

    const body = await request.json();
    console.log("Request body:", JSON.stringify(body, null, 2));

    const { title, description, fields, published } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Missing required field: title" },
        { status: 400 }
      );
    }

    if (!fields || !Array.isArray(fields)) {
      return NextResponse.json(
        { error: "Missing required field: fields (must be an array)" },
        { status: 400 }
      );
    }

    // Validate field types
    const validFieldTypes = Object.values(FieldType);
    for (const field of fields) {
      if (!validFieldTypes.includes(field.type)) {
        return NextResponse.json(
          { error: `Invalid field type: ${field.type}. Valid types: ${validFieldTypes.join(", ")}` },
          { status: 400 }
        );
      }
    }

    const form = await prisma.form.create({
      data: {
        title,
        description: description || null,
        userId,
        published: published || false,
        fields: {
          create: fields.map((field: any, index: number) => ({
            label: field.label,
            type: field.type as FieldType,
            placeholder: field.placeholder || null,
            required: field.required || false,
            options: field.options || null,
            order: field.order !== undefined ? field.order : index,
          })),
        },
      },
      include: { 
        fields: {
          orderBy: { order: "asc" }
        },
        _count: {
          select: { submissions: true }
        }
      },
    });

    console.log("Form created successfully:", form.id);

    return NextResponse.json(form, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/forms ERROR:", error);
    console.error("Error details:", {
      message: error?.message,
      code: error?.code,
      meta: error?.meta,
      stack: error?.stack,
    });
    
    return NextResponse.json(
      { 
        error: "Failed to create form", 
        message: error?.message || "Unknown error",
        code: error?.code,
        details: process.env.NODE_ENV === "development" ? error?.stack : undefined
      },
      { status: 500 }
    );
  }
}