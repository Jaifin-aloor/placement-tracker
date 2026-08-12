import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { getCurrentUserId } from "@/lib/auth";
import {
  deleteCompanyForUserById,
  updateCompanyForUserById,
} from "@/services/company.service";
import { companyIdSchema, companyUpdateSchema } from "@/schemas/company.schema";

type CompanyRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
  request: Request,
  context: CompanyRouteContext,
) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = companyIdSchema.parse(await context.params);
    const body = await request.json();
    const input = companyUpdateSchema.parse(body);
    const company = await updateCompanyForUserById(userId, id, input);

    return NextResponse.json({ data: company });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "Invalid company data" },
        { status: 400 },
      );
    }

    if (error instanceof Error && error.message === "Company not found") {
      return NextResponse.json({ message: "Company not found" }, { status: 404 });
    }

    console.error("Update company error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: CompanyRouteContext,
) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = companyIdSchema.parse(await context.params);

    await deleteCompanyForUserById(userId, id);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "Invalid company id" },
        { status: 400 },
      );
    }

    if (error instanceof Error && error.message === "Company not found") {
      return NextResponse.json({ message: "Company not found" }, { status: 404 });
    }

    console.error("Delete company error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
