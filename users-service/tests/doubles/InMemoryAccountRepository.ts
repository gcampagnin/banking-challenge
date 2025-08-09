import { AccountRepository } from "../../src/domain/repositories/AccountRepository"
import { Account } from "../../src/domain/entities/Account"

export class InMemoryAccountRepository implements AccountRepository {
  items = new Map<string, Account>()

  async create(account: Account): Promise<void> {
    this.items.set(account.id, account)
  }

  async findByUserId(userId: string): Promise<Account | null> {
    const found = Array.from(this.items.values()).find(a => a.userId === userId)
    return found ?? null
  }
}
