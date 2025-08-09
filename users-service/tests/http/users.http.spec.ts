import { describe, it, expect, vi } from "vitest"
import { fastify } from "fastify"
import { registerRoutes } from "../../src/infra/http/routes"
import { UserController } from "../../src/infra/http/UserController"
import { AccountController } from "../../src/infra/http/AccountController"
import { InMemoryUserRepository } from "../doubles/InMemoryUserRepository"
import { InMemoryAccountRepository } from "../doubles/InMemoryAccountRepository"
import FakeRedis from "../doubles/FakeRedis"
import { SignUpUser } from "../../src/application/usecases/SignUpUser"
import { CreateAccount } from "../../src/application/usecases/CreateAccount"
import { GetUserDetails } from "../../src/application/usecases/GetUserDetails"
import { PatchUser } from "../../src/application/usecases/PatchUser"

vi.mock("amqplib", () => ({
  default: { connect: vi.fn().mockResolvedValue({ createChannel: async () => ({ assertExchange: async()=>{}, publish: ()=>{}, close: async()=>{} }), close: async()=>{} }) }
}))

describe("Users HTTP", () => {
  it("POST /signup e /account e GET /api/users/:id", async () => {
    const app = fastify()
    const users = new InMemoryUserRepository()
    const accounts = new InMemoryAccountRepository()
    const redis = new FakeRedis()

    const signUpUser = new SignUpUser(users)
    const createAccount = new CreateAccount(accounts as any, users as any)
    const getUserDetails = new GetUserDetails(users as any, accounts as any, redis as any, 60)
    const patchUser = new PatchUser(users as any, accounts as any, "amqp://localhost")

    const userController = new UserController(signUpUser, getUserDetails, patchUser, "./tmp")
    const accountController = new AccountController(createAccount)

    await registerRoutes(app, { user: userController, account: accountController })

    const signup = await app.inject({
      method: "POST",
      url: "/signup",
      payload: { name: "Joao Silva", email: "joao@ex.com", document: "935.411.347-80" }
    })
    expect(signup.statusCode).toBe(200)
    const userId = signup.json().userId as string

    const acc = await app.inject({
      method: "POST",
      url: "/account",
      payload: { userId, branch: 1234, checkingAccount: 56789 }
    })
    expect(acc.statusCode).toBe(200)

    const details = await app.inject({ method: "GET", url: `/api/users/${userId}` })
    expect(details.statusCode).toBe(200)
    expect(details.json().bankingDetails.branch).toBe(1234)
  })
})
