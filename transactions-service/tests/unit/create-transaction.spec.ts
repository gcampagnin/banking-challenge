import { describe, it, expect, vi } from "vitest"
import { InMemoryTxRepository } from "../doubles/InMemoryTxRepository"
import { CreateTransaction } from "../../src/application/usecases/CreateTransaction"

vi.mock("amqplib", () => ({
  default: { connect: vi.fn().mockResolvedValue({ createChannel: async () => ({ assertExchange: async()=>{}, publish: ()=>{}, close: async()=>{} }), close: async()=>{} }) }
}))

describe("CreateTransaction", () => {
  it("cria uma transação válida", async () => {
    const repo = new InMemoryTxRepository()
    const uc = new CreateTransaction(repo as any, "amqp://localhost")
    const out = await uc.exec({ senderUserId: "u1", receiverUserId: "u2", amount: 10.5, description: "teste" })
    expect(out.transactionId).toBeTypeOf("string")
    expect(repo.items.size).toBe(1)
  })

  it("não permite sender == receiver", async () => {
    const uc = new CreateTransaction(new InMemoryTxRepository() as any, "amqp://localhost")
    await expect(uc.exec({ senderUserId: "x", receiverUserId: "x", amount: 1 }))
      .rejects.toThrow(/must differ/i)
  })
})
