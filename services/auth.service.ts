import {
  createUser,
  findUserByEmail,
} from "@/repositories/user.repository";

import {
  consumePasswordResetToken,
  findPasswordResetTokenByHash,
  replacePasswordResetToken,
} from "@/repositories/password-reset-token.repository";

import {
  loginSchema,
  type LoginInput,
} from "@/schemas/login.schema";

import {
  registerSchema,
  type RegisterInput,
} from "@/schemas/register.schema";

import {
  passwordResetRequestSchema,
  passwordResetSchema,
  type PasswordResetInput,
  type PasswordResetRequestInput,
} from "@/schemas/password-reset.schema";

const PASSWORD_RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

function createPasswordResetToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

async function hashPasswordResetToken(token: string) {
  const bytes = new TextEncoder().encode(token);
  const hash = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(
    new Uint8Array(hash),
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");
}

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

export async function requestPasswordReset(input: PasswordResetRequestInput) {
  const data = passwordResetRequestSchema.parse(input);

  const user = await findUserByEmail(data.email);

  if (!user) {
    return null;
  }

  const token = createPasswordResetToken();
  const tokenHash = await hashPasswordResetToken(token);
  const expires = new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS);

  await replacePasswordResetToken({
    userId: user.id,
    tokenHash,
    expires,
  });

  return token;
}

export async function resetPassword(input: PasswordResetInput) {
  const data = passwordResetSchema.parse(input);
  const tokenHash = await hashPasswordResetToken(data.token);
  const resetToken = await findPasswordResetTokenByHash(tokenHash);
  const now = new Date();

  if (!resetToken || resetToken.usedAt || resetToken.expires <= now) {
    throw new Error("Invalid or expired reset token");
  }

  const argon2 = await import("argon2");
  const passwordHash = await argon2.hash(data.password);

  const consumed = await consumePasswordResetToken({
    id: resetToken.id,
    userId: resetToken.userId,
    passwordHash,
    now,
  });

  if (!consumed) {
    throw new Error("Invalid or expired reset token");
  }
}
