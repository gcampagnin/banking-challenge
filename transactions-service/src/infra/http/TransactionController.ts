import { FastifyReply, FastifyRequest } from "fastify"
import { createTxSchema } from "./validators"
import { CreateTransaction } from "../../application/usecases/CreateTransaction"
import { GetTransactionById } from "../../application/usecases/GetTransactionById"
import { ListTransactionsByUser } from "../../application/usecases/ListTransactionsByUser"
import { AppError } from "../../application/errors"

export class TransactionController {
  constructor(
    private createTx: CreateTransaction,
    private getByIdUC: GetTransactionById,
    private listByUserUC: ListTransactionsByUser
  ) {}

  health = async () => ({ alive: true })

  create = async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      const data = createTxSchema.parse(req.body)
      const out = await this.createTx.exec(data)
      return reply.send(out)
    } catch (e:any) {
      const status = e instanceof AppError ? e.status : 422
      return reply.status(status).send({ error: e.message })
    }
  }

  getById = async (req: FastifyRequest, reply: FastifyReply) => {
    const { transactionId } = req.params as { transactionId: string }
    const data = await this.getByIdUC.exec(transactionId)
    if (!data) return reply.status(404).send({ error: "Not found" })
    return reply.send(data)
  }

  listByUser = async (req: FastifyRequest, reply: FastifyReply) => {
    const { userId } = req.params as { userId: string }
    const data = await this.listByUserUC.exec(userId)
    return reply.send(data)
  }
}
