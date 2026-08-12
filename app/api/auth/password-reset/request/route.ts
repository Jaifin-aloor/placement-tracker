import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { requestPasswordReset } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = await requestPasswordReset(body);

    if (process.env.NODE_ENV === "development" && token) {
      const baseUrl = (process.env.AUTH_URL ?? "http://localhost:3000").replace(
        /\/$/,
        "",
      );

      console.info(`Password reset URL: ${baseUrl}/reset-password?token=${token}`);
    }

    return NextResponse.json({
      success: true,
      message: "If an account exists for that email, a reset link has been created.",
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email address",
        },
        { status: 400 },
      );
    }

    console.error("Password reset request error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      { status: 500 },
    );
  }
}
