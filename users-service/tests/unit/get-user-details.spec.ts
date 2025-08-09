import { describe, it, expect } from "vitest"
import { InMemoryUserRepository } from "../doubles/InMemoryUserRepository"
import { InMemoryAccountRepository } from "../doubles/InMemoryAccountRepository"
import FakeRedis from "../doubles/FakeRedis"
import { GetUserDetails } from "../../src/application/usecases/GetUserDetails"
import { User } from "../../src/domain/entities/User"
import { Account } from "../../src/domain/entities/Account"

describe("GetUserDetails (com cache)", () => {
  it("retorna do db e popula cache", async () => {
    const users = new InMemoryUserRepository()
    const accounts = new InMemoryAccountRepository()
    const redis = new FakeRedis()
    const uc = new GetUserDetails(users as any, accounts as any, redis as any, 60)

    const u = new User({ id: "u1", name: "Ana Maria", email: "ana@ex.com", document: "93541134780" })
    await users.create(u)
    const a = new Account({ id: "a1", userId: "u1", branch: 10, checkingAccount: 20 })
    await accounts.create(a)

    const first = await uc.exec("u1")
    expect(first?.bankingDetails?.branch).toBe(10)

    await accounts.create(new Account({ id: "a1", userId: "u1", branch: 9999, checkingAccount: 8888 }))
    const cached = await uc.exec("u1")
    expect(cached?.bankingDetails?.branch).toBe(10)
  })
})
