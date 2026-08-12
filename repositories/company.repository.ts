import { prisma } from "@/lib/prisma";
import type {
  CompanyCreateInput,
  CompanyUpdateInput,
} from "@/schemas/company.schema";

export async function createCompany(
  userId: string,
  data: CompanyCreateInput,
) {
  return prisma.company.create({
    data: {
      ...data,
      userId,
    },
  });
}

export async function findCompaniesByUserId(userId: string, search?: string) {
  return prisma.company.findMany({
    where: {
      userId,
      ...(search
        ? {
            name: {
              contains: search,
              mode: "insensitive",
            },
          }
        : {}),
    },
    orderBy: {
      name: "asc",
    },
  });
}

export async function findCompanyByIdForUser(id: string, userId: string) {
  return prisma.company.findFirst({
    where: {
      id,
      userId,
    },
  });
}

export async function updateCompanyForUser(
  id: string,
  userId: string,
  data: CompanyUpdateInput,
) {
  return prisma.company.updateMany({
    where: {
      id,
      userId,
    },
    data,
  });
}

export async function deleteCompanyForUser(id: string, userId: string) {
  return prisma.company.deleteMany({
    where: {
      id,
      userId,
    },
  });
}
