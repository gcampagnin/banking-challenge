import { describe, it, expect } from "vitest"
import { SignUpUser } from "../../src/application/usecases/SignUpUser"
import { InMemoryUserRepository } from "../doubles/InMemoryUserRepository"

describe("SignUpUser", () => {
  it("cria um usuário válido", async () => {
    const repo = new InMemoryUserRepository()
    const uc = new SignUpUser(repo)
    const out = await uc.exec({ name: "Maria Silva", email: "maria@ex.com", document: "935.411.347-80" })
    expect(out.userId).toBeTypeOf("string")
    expect(repo.items.size).toBe(1)
  })

  it("nega email duplicado", async () => {
    const repo = new InMemoryUserRepository()
    const uc = new SignUpUser(repo)
    await uc.exec({ name: "A B", email: "x@y.com", document: "93541134780" })
    await expect(uc.exec({ name: "C D", email: "x@y.com", document: "93541134780" }))
      .rejects.toThrow(/already in use/i)
  })
})
