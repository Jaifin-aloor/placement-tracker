import { prisma } from "@/lib/prisma";

export async function replacePasswordResetToken(data: {
  userId: string;
  tokenHash: string;
  expires: Date;
}) {
  return prisma.$transaction(async (transaction) => {
    await transaction.passwordResetToken.deleteMany({
      where: {
        userId: data.userId,
        usedAt: null,
      },
    });

    return transaction.passwordResetToken.create({
      data,
    });
  });
}

export async function findPasswordResetTokenByHash(tokenHash: string) {
  return prisma.passwordResetToken.findUnique({
    where: {
      tokenHash,
    },
  });
}

export async function consumePasswordResetToken(data: {
  id: string;
  userId: string;
  passwordHash: string;
  now: Date;
}) {
  return prisma.$transaction(async (transaction) => {
    const result = await transaction.passwordResetToken.updateMany({
      where: {
        id: data.id,
        userId: data.userId,
        usedAt: null,
        expires: {
          gt: data.now,
        },
      },
      data: {
        usedAt: data.now,
      },
    });

    if (result.count === 0) {
      return false;
    }

    await transaction.user.update({
      where: {
        id: data.userId,
      },
      data: {
        passwordHash: data.passwordHash,
      },
    });

    return true;
  });
}
