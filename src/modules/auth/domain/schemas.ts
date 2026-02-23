import { z } from "zod";

export const signUpSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["BUYER", "SELLER"]).default("BUYER"),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

