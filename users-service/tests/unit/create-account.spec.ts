import { describe, it, expect } from "vitest"
import { InMemoryUserRepository } from "../doubles/InMemoryUserRepository"
import { InMemoryAccountRepository } from "../doubles/InMemoryAccountRepository"
import { CreateAccount } from "../../src/application/usecases/CreateAccount"
import { User } from "../../src/domain/entities/User"

describe("CreateAccount", () => {
  it("cria conta para usuário existente", async () => {
    const users = new InMemoryUserRepository()
    const accounts = new InMemoryAccountRepository()
    const uc = new CreateAccount(accounts, users as any)

    const u = new User({ id: "u1", name: "João Silva", email: "joao@ex.com", document: "93541134780" })
    await users.create(u)

    const out = await uc.exec({ userId: "u1", branch: 1001, checkingAccount: 9999 })
    expect(out.accountId).toBeTypeOf("string")
  })

  it("falha se usuário não existir", async () => {
    const uc = new CreateAccount(new InMemoryAccountRepository(), new InMemoryUserRepository() as any)
    await expect(uc.exec({ userId: "nope", branch: 1, checkingAccount: 2 }))
      .rejects.toThrow(/not found/i)
  })
})
