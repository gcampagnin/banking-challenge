import { randomUUID } from "node:crypto"
import { AppError } from "../errors"
import { TransactionRepository } from "../../domain/repositories/TransactionRepository"
import { Transaction } from "../../domain/entities/Transaction"
import amqplib from "amqplib"

export class CreateTransaction {
  constructor(private repo: TransactionRepository, private mqUrl: string) {}
  async exec(input: { senderUserId:string; receiverUserId:string; amount:number; description?:string }) {
    const { senderUserId, receiverUserId, amount, description } = input
    if (!senderUserId || !receiverUserId) throw new AppError("senderUserId/receiverUserId required", 422)
    if (senderUserId === receiverUserId) throw new AppError("sender and receiver must differ", 422)
    if (!(amount > 0)) throw new AppError("amount must be > 0", 422)

    const tx = new Transaction({ id: randomUUID(), senderUserId, receiverUserId, amount, description: description ?? null, createdAt: new Date() })
    await this.repo.create(tx)

    const conn = await amqplib.connect(this.mqUrl)
    const ch = await conn.createChannel()
    const ex = "transactions.events"
    await ch.assertExchange(ex, "topic", { durable: true })
    await ch.publish(ex, "transaction.completed", Buffer.from(JSON.stringify({
      transactionId: tx.id,
      senderUserId,
      receiverUserId,
      amount,
      occurredAt: new Date().toISOString()
    })))
    await ch.close(); await conn.close()

    return { transactionId: tx.id }
  }
}
