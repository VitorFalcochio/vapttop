import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { signUpSchema, type SignUpInput } from "@/modules/auth/domain/schemas";

export async function registerUser(rawInput: SignUpInput) {
  const input = signUpSchema.parse(rawInput);
  const exists = await prisma.user.findUnique({ where: { email: input.email } });

  if (exists) {
    throw new Error("E-mail já cadastrado.");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
    },
  });
}

