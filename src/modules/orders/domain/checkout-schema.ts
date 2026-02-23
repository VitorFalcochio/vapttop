import { z } from "zod";

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1),
      })
    )
    .min(1),
  paymentMethod: z.enum(["PIX", "CARD", "PAYPAL", "COD"]),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

