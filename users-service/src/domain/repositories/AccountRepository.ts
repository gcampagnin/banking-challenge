import { Account } from "../entities/Account"
export interface AccountRepository {
  create(account: Account): Promise<void>
  findByUserId(userId: string): Promise<Account | null>
}
