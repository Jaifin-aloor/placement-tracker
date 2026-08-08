import {
  createUser,
  findUserByEmail,
} from "@/repositories/user.repository";

import {
  loginSchema,
  type LoginInput,
} from "@/schemas/login.schema";

import {
  registerSchema,
  type RegisterInput,
} from "@/schemas/register.schema";

export async function registerUser(input: RegisterInput) {
  const data = registerSchema.parse(input);

  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    throw new Error("User already exists");
  }

  const argon2 = await import("argon2");

  const passwordHash = await argon2.hash(data.password);

  const user = await createUser({
    name: data.name,
    email: data.email,
    passwordHash,
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

export async function authenticateUser(input: LoginInput) {
  const data = loginSchema.parse(input);

  const user = await findUserByEmail(data.email);

  if (!user) {
    return null;
  }

  const argon2 = await import("argon2");

  const passwordValid = await argon2.verify(
    user.passwordHash,
    data.password,
  );

  if (!passwordValid) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}