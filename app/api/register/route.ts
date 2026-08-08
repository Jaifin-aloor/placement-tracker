import { NextResponse } from "next/server";

import { registerUser } from "@/services/auth.service";
import { registerSchema } from "@/schemas/register.schema";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const input = registerSchema.parse(body);

    const user = await registerUser(input);

    return NextResponse.json(
      {
        success: true,
        data: user,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid registration data",
        },
        { status: 400 },
      );
    }

    if (
      error instanceof Error &&
      error.message === "User already exists"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A user with this email already exists",
        },
        { status: 409 },
      );
    }

    console.error("Registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      { status: 500 },
    );
  }
}
