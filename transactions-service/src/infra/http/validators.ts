import z from "zod"

export const createTxSchema = z.object({
  senderUserId: z.string().uuid(),
  receiverUserId: z.string().uuid(),
  amount: z.number().positive(),
  description: z.string().max(255).optional()
})
