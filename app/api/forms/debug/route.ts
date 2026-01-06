// Save as: app/api/forms/debug/route.ts

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

interface DebugInfo {
  timestamp: string;
  env: {
    nodeEnv: string | undefined;
    hasDatabaseUrl: boolean;
  };
  auth?: {
    success: boolean;
    userId?: string | null;
    hasUserId?: boolean;
    error?: string;
  };
  database?: {
    connected: boolean;
    userExists?: boolean;
    formCount?: number;
    error?: string;
  };
}

export async function GET() {
  const debug: DebugInfo = {
    timestamp: new Date().toISOString(),
    env: {
      nodeEnv: process.env.NODE_ENV,
      hasDatabaseUrl: !!process.env.DATABASE_URL,
    },
  };

  try {
    // Test auth
    const authResult = await auth();
    debug.auth = {
      success: true,
      userId: authResult?.userId,
      hasUserId: !!authResult?.userId,
    };
  } catch (error) {
    debug.auth = {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }

  try {
    // Test database connection
    await prisma.$connect();
    debug.database = {
      connected: true,
    };

    // Test query
    if (debug.auth?.userId) {
      const userCount = await prisma.user.count({
        where: { id: debug.auth.userId },
      });
      debug.database.userExists = userCount > 0;

      const formCount = await prisma.form.count({
        where: { userId: debug.auth.userId },
      });
      debug.database.formCount = formCount;
    }
  } catch (error) {
    debug.database = {
      connected: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }

  return NextResponse.json(debug, { status: 200 });
}