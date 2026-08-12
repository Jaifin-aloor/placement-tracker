import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { getCurrentUserId } from "@/lib/auth";
import {
  createCompanyForUser,
  getCompaniesForUser,
} from "@/services/company.service";
import { companyCreateSchema, companyQuerySchema } from "@/schemas/company.schema";

export async function POST(request: Request) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = companyCreateSchema.parse(body);
    const company = await createCompanyForUser(userId, input);

    return NextResponse.json({ data: company }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "Invalid company data" },
        { status: 400 },
      );
    }

    console.error("Create company error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const input = companyQuerySchema.parse({
      search: request.nextUrl.searchParams.get("search") ?? undefined,
    });
    const companies = await getCompaniesForUser(userId, input);

    return NextResponse.json({ data: companies });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "Invalid company search" },
        { status: 400 },
      );
    }

    console.error("List companies error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
