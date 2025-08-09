// tests/http/transactions.http.spec.ts
import { describe, it, expect, vi } from "vitest"
import { fastify } from "fastify"
import { registerRoutes } from "../../src/infra/http/routes"
import { TransactionController } from "../../src/infra/http/TransactionController"
import { InMemoryTxRepository } from "../doubles/InMemoryTxRepository"
import { CreateTransaction } from "../../src/application/usecases/CreateTransaction"
import { GetTransactionById } from "../../src/application/usecases/GetTransactionById"
import { ListTransactionsByUser } from "../../src/application/usecases/ListTransactionsByUser"
import { randomUUID } from "node:crypto"

vi.mock("amqplib", () => ({
  default: {
    connect: vi.fn().mockResolvedValue({
      createChannel: async () => ({ assertExchange: async () => {}, publish: () => {}, close: async () => {} }),
      close: async () => {}
    })
  }
}))

describe("Transactions HTTP", () => {
  it("POST /api/transactions e GET by id", async () => {
    const app = fastify()
    const repo = new InMemoryTxRepository()
    const createTx = new CreateTransaction(repo as any, "amqp://localhost")
    const getById = new GetTransactionById(repo as any)
    const listByUser = new ListTransactionsByUser(repo as any)

    const controller = new TransactionController(createTx, getById, listByUser)
    await registerRoutes(app, { tx: controller })

    const senderId = randomUUID()
    const receiverId = randomUUID()

    const res = await app.inject({
      method: "POST",
      url: "/api/transactions",
      payload: { senderUserId: senderId, receiverUserId: receiverId, amount: 99.99, description: "pix" }
    })
    expect(res.statusCode).toBe(200)
    const id = res.json().transactionId as string

    const got = await app.inject({ method: "GET", url: `/api/transactions/${id}` })
    expect(got.statusCode).toBe(200)
    expect(got.json().amount).toBe(99.99)
  })
})
