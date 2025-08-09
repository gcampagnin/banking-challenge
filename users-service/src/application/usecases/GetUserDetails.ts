import { UserRepository } from "../../domain/repositories/UserRepository"
import { AccountRepository } from "../../domain/repositories/AccountRepository"
import Redis from "ioredis"

export class GetUserDetails {
  constructor(private users: UserRepository, private accounts: AccountRepository, private redis: Redis, private ttlSeconds:number) {}
  async exec(userId: string) {
    const cacheKey = `users:details:${userId}`
    const cached = await this.redis.get(cacheKey)
    if (cached) return JSON.parse(cached)
    const user = await this.users.findById(userId); if (!user) return null
    const account = await this.accounts.findByUserId(userId)
    const result = {
      userId: user.id,
      name: user.name,
      email: user.email,
      address: user.address ?? {},
      bankingDetails: account ? { branch: account.branch, checkingAccount: account.checkingAccount } : null,
      profilePicture: user.profilePicturePath ?? null
    }
    await this.redis.set(cacheKey, JSON.stringify(result), "EX", this.ttlSeconds)
    return result
  }
}
