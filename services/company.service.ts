import {
  createCompany,
  deleteCompanyForUser,
  findCompaniesByUserId,
  findCompanyByIdForUser,
  updateCompanyForUser,
} from "@/repositories/company.repository";
import {
  companyCreateSchema,
  companyQuerySchema,
  companyUpdateSchema,
  type CompanyCreateInput,
  type CompanyQueryInput,
  type CompanyUpdateInput,
} from "@/schemas/company.schema";

export async function createCompanyForUser(
  userId: string,
  input: CompanyCreateInput,
) {
  const data = companyCreateSchema.parse(input);

  return createCompany(userId, data);
}

export async function getCompaniesForUser(
  userId: string,
  input: CompanyQueryInput,
) {
  const { search } = companyQuerySchema.parse(input);

  return findCompaniesByUserId(userId, search);
}

export async function updateCompanyForUserById(
  userId: string,
  id: string,
  input: CompanyUpdateInput,
) {
  const data = companyUpdateSchema.parse(input);
  const result = await updateCompanyForUser(id, userId, data);

  if (result.count === 0) {
    throw new Error("Company not found");
  }

  return findCompanyByIdForUser(id, userId);
}

export async function deleteCompanyForUserById(userId: string, id: string) {
  const result = await deleteCompanyForUser(id, userId);

  if (result.count === 0) {
    throw new Error("Company not found");
  }
}
