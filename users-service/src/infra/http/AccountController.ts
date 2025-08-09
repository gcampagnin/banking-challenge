import { FastifyReply, FastifyRequest } from "fastify"
import { CreateAccount } from "../../application/usecases/CreateAccount"
import { createAccountSchema } from "./validators"
import { AppError } from "../../application/errors"

export class AccountController {
  constructor(private createAccount: CreateAccount) {}
  create = async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      const data = createAccountSchema.parse(req.body)
      const result = await this.createAccount.exec(data)
      return reply.send(result)
    } catch (e:any) {
      const status = e instanceof AppError ? e.status : 422
      return reply.status(status).send({ error: e.message })
    }
  }
}
