import Redis from "ioredis"
import { PgUserRepository } from "../infra/db/PgUserRepository"
import { PgAccountRepository } from "../infra/db/PgAccountRepository"
import { SignUpUser } from "../application/usecases/SignUpUser"
import { CreateAccount } from "../application/usecases/CreateAccount"
import { GetUserDetails } from "../application/usecases/GetUserDetails"
import { PatchUser } from "../application/usecases/PatchUser"
import { UserController } from "../infra/http/UserController"
import { AccountController } from "../infra/http/AccountController"

export function build() {
  const users = new PgUserRepository()
  const accounts = new PgAccountRepository()
  const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379")
  const ttl = Number(process.env.CACHE_TTL_SECONDS || 60)
  const mqUrl = process.env.RABBIT_URL || "amqp://localhost:5672"

  const signUpUser = new SignUpUser(users)
  const createAccount = new CreateAccount(accounts, users)
  const getUserDetails = new GetUserDetails(users, accounts, redis as any, ttl)
  const patchUser = new PatchUser(users, accounts, mqUrl)

  const uploadDir = process.env.UPLOAD_DIR || "./uploads"
  const userController = new UserController(signUpUser, getUserDetails, patchUser, uploadDir)
  const accountController = new AccountController(createAccount)

  return { userController, accountController }
}
