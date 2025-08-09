import z from 'zod'

export const signUpSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  document: z.string().min(11),
})

export const userPatchSchema = z.object({
  name: z.string().min(3).optional(),
  email: z.string().email().optional(),
  address: z.any().optional(),
  bankingDetails: z
    .object({ branch: z.number().int(), checkingAccount: z.number().int() })
    .optional(),
})

export const createAccountSchema = z.object({
  userId: z.string().uuid(),
  branch: z.coerce.number().int(),
  checkingAccount: z.coerce.number().int(),
})
