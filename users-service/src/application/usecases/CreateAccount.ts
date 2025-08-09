import { randomUUID } from "node:crypto"
import { AppError } from "../errors"
import { AccountRepository } from "../../domain/repositories/AccountRepository"
import { UserRepository } from "../../domain/repositories/UserRepository"
import { Account } from "../../domain/entities/Account"
import { CreateAccountInput, CreateAccountOutput } from "../dto"

export class CreateAccount {
  constructor(private accounts: AccountRepository, private users: UserRepository) {}
  async exec(input: CreateAccountInput): Promise<CreateAccountOutput> {
    const { userId, branch, checkingAccount } = input
    if (!userId) throw new AppError("userId is required", 422)
    if (!Number.isInteger(branch) || !Number.isInteger(checkingAccount)) throw new AppError("branch/checkingAccount must be integers", 422)
    const user = await this.users.findById(userId); if (!user) throw new AppError("User not found", 404)
    const existing = await this.accounts.findByUserId(userId); if (existing) throw new AppError("User already has an account", 409)
    const acc = new Account({ id: randomUUID(), userId, branch, checkingAccount }); await this.accounts.create(acc)
    return { accountId: acc.id }
  }
}
