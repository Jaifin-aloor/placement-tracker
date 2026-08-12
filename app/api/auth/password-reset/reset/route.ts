import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { resetPassword } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    await resetPassword(body);

    return NextResponse.json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid password reset data",
        },
        { status: 400 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "Invalid or expired reset token"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This reset link is invalid or has expired",
        },
        { status: 400 },
      );
    }

    console.error("Password reset error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      { status: 500 },
    );
  }
}
